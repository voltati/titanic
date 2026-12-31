# SPDX-License-Identifier: GPL-3.0-or-later
"""Audit grids actually referenced by viewer cameras in the private A deck snapshot."""
from pathlib import Path
import json,struct,statistics,sys
snap=Path('parts/adeck/snapshot/public')
m=json.loads((snap/'lit.json').read_text())
for z in m['zones']:
    if not z['id'].startswith('adeck-'):continue
    a=z['probe']
    f=Path(a['file'].removeprefix('@/'))
    assert f.resolve().is_relative_to(snap.resolve())
    data=f.read_bytes()
    n=len(data)//18
    assert len(data)==18*n and n==a['dims'][0]*a['dims'][1]*a['dims'][2]
    lamp=[q[3] for q in struct.iter_unpack('<4e',data[:n*8])]
    sky=[q[0] for q in struct.iter_unpack('<e',data[8*n:10*n])]
    print(z['id'],n,'cells','lamp max',round(max(lamp),4),'sky max',round(max(sky),4),'nonzero',sum(1 for x,y in zip(lamp,sky) if x>0 or y>0))
    assert max(lamp)>0 or max(sky)>0
