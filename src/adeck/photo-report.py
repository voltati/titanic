# SPDX-License-Identifier: GPL-3.0-or-later
"""Record actual draw counts for the two entire plates, and verify all requested crops."""
from pathlib import Path
from PIL import Image
import json,re,sys
room,*plates=sys.argv[1:]
work=Path('parts/adeck')
d=Path('reviews/adeck-crops')/room
def check(log,expected,whole):
    results={}
    for line in log.read_text().splitlines():
        if not (m:=re.search(r'([^/ ]+)\.png (\{"calls":.*\})',line)):continue
        r=json.loads(m[2])
        results[m[1]]=r
        print(m[1], r['triangles'],r['calls'], 'exposure', round(r['exposure'],4))
        if whole: assert r['triangles']<=300000
    for v in expected:
        assert v in results
        with Image.open(d/(v+'.png')) as im:
            w,h=im.size
        for suffix in ('pair','edges','colour','half',*(['1ft','5ft'] if whole else [])):
            with Image.open(d/(v+'-'+suffix+'.png')) as im:
                if suffix=='pair':assert im.size==(w,h*2),(im.size,w,h)
                im.verify()
check(work/(room+'-batch-shot.log'),plates,True)
n=0
for v in plates:
    for fn in sorted(d.glob(v+'-part*.json')):
        rows=json.loads(fn.read_text())
        check(work/(fn.stem+'.log'),[Path(r['out']).stem for r in rows],False)
        n+=len(rows)
assert n>=8,n
print(n,'detail pairs checked')
