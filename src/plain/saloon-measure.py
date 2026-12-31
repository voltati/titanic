# SPDX-License-Identifier: GPL-3.0-or-later
import json
import sys
sys.path.insert(0,'tools')
from grid import lsq
from PIL import Image
im=Image.open('refs/below/plans/PLAN-D.png').convert('L').load()
for y0,y1 in [(-44,-34),(-25,-17),(17,25),(34,44)]:
    lo,hi=520+y0*10,520+y1*10
    ink=[sum(im[u,v]<140 for v in range(lo,hi)) for u in range(4030,4110)]
    px=4030+ink.index(max(ink))
    print('PLAN-D',y0,y1,px,round((8880-px)/10,2),int(max(ink)),hi-lo)
x=516-(5064-4681)*(516-.6)/(10607-4681)
print('p319 D, GA anchor fit at u5064',x)
cal=json.load(open('refs/rooms/cal/saloon-plan.json'))['points']
fit=[p for p in cal if not p['check'] and 'saloon aft' not in p['name']]
coef=lsq([p['px']+[1] for p in fit],[p['ship'][0] for p in fit])
for p in cal:
    if 'saloon aft' in p['name']: print('Fig 76, omitted aft anchors',p['name'],p['px'],sum(a*b for a,b in zip(p['px']+[1],coef)))
