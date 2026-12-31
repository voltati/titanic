# SPDX-License-Identifier: GPL-3.0-or-later
import json,sys,os
from cameras import deck
from pathlib import Path
out=Path('reviews/adeck-crops')/sys.argv[1]
out.mkdir(parents=True,exist_ok=True)
views=json.load(open('src/adeck/views.json'))
batch=[]
for view in sys.argv[2:]:
    if view in views:
        a,b,*l=views[view]
        def m(p):return [p[0]*.3048,p[1]*.3048,(p[2]+deck(*p[:2]))*.3048]
        j=dict(camera=dict(position=m(a),target=m(b),fovY=54),size='1050x700')
    else:j=dict(photo=view,width=1500,pair=str(out/(view+'-pair.png')))
    j['out']=str(out/(view+'.png'));batch.append(j)
json.dump(batch,open(out/'batch.json','w'),indent=1)
