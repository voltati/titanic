# SPDX-License-Identifier: GPL-3.0-or-later
import os
import json
from pathlib import Path
out=Path('parts/ddeck') / os.getenv('DDECK_STAGE','next') / 'parts/ddeck'
p=json.load(open('parts/ddeck/second/plan.json'));d=json.load(open('records/datum.json'));a=d['decks_amidships']['D'];k=d['sheer']['k']['DEFG']['aft']
def point(x,y):
 h=a['z_side_ft']+k*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
 return [round(.3048*t,4)for t in (x,y,h)]
r={'centre':[(671.9,0),(707,0),(715,0),(719,0)]}
for sign in [1,-1]:
 y=lambda t:t*sign
 r['inner'+str(sign)]=[(640.16,y(11.98)),(673,y(11.98)),(674.1,y(11.98)),(675.5,y(12.1)),(693,y(12.1)),(706.9,y(12.1)),(706.9,0)]
 r['outer'+str(sign)]=[(641.7,y(34.73)),(693.67,y(34.73)),(701.3,y(34.73))]
 r['cross'+str(sign)]=[(640.14,y(13.45)),(640.14,y(29.5))]
 r['rear'+str(sign)]=[(707.01,0),(707.01,y(21.3))]
 for i,t in enumerate([e for e in p['edges']if e['nb']=='D-158']):
  x0,y0=t['a'];x1,y1=t['b']
  if sign*y0<0:continue
  for j,o in enumerate(t['openings']):
   import math
   c=(o['t0']+o['t1'])/2/math.hypot(x1-x0,y1-y0);u=y0+(y1-y0)*c
   r['service'+str(sign)+'_'+str(j)]=[(636,u),(640.15,u)]
r['portstair']=[(661.96,-8.7),(661.96,-11.72)]
r['starboardstair']=[(661.24,9.12),(661.24,12.0)]
r['hospital']=[(635.8,35.14),(640.15,35.14)]
r['piano']=[(670.94,-11.92),(671.37,-9.6),(671.37,9.9),(670.94,11.92)]
r['portend']=[(692.05,-34.73),(692.05,-23.45),(695.6,-23.45),(695.6,-12.1)]
r['stbdend']=[(692.72,34.73),(692.72,23.9),(695.6,23.9),(695.6,12.1)]
for n,v in r.items():json.dump([point(*q) for q in v],open(out/('route-check'+n+'.json'),'w'))
print(' '.join('check'+k for k in r))
