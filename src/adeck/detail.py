# SPDX-License-Identifier: GPL-3.0-or-later
"""Generate native scale detail views of a room, with the same lens shift as the whole plate."""
from pathlib import Path
import json,sys
room,photo,letter=sys.argv[1:]
cam=json.load(open('parts/adeck/cameras.json'))[photo]
w,h=cam['size']
d=Path('reviews/adeck-crops')/room
d.mkdir(exist_ok=True,parents=True)
crops=json.load(open('src/adeck/crops.json'))
if photo=='F79':
    crops={'t-first-bay':['t',477,340,468,309],'t-starboard':['t',1250,248,555,412],'t-oval':['t',706,10,960,240]}
batch=[]
for name,(p,x,y,a,b,*rest) in crops.items():
    if p!=letter:continue
    k=1500/w
    a=min(a,1495)
    b=min(b,1495)
    X,Y,W,H=[round(v*k) for v in (x,y,a,b)]
    W=min(W,1500-X)
    H=min(H,round(k*h)-Y)
    batch.append(dict(out=str(d/(name+'.png')),photo=photo,width=round(W/k),crop=f'{W}x{H}+{X}+{Y}',pair=str(d/(name+'-pair.png'))))
json.dump(batch,open(d/(photo+'-batch.json'),'w'),indent=1)
