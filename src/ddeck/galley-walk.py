# SPDX-License-Identifier: GPL-3.0-or-later
import json,math
from pathlib import Path
out=Path('parts/ddeck/services/parts/ddeck')
p=json.load(open('parts/ddeck/galley/trace.json'))['data']
items=json.load(open('parts/ddeck/galley/fittings.json'))
d=json.load(open('records/datum.json'));a=d['decks_amidships']['D'];k=d['sheer']['k']['DEFG']['aft']
def point(x,y):
 h=a['z_side_ft']+k*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
 return [round(.3048*t,4)for t in (x,y,h)]
r={}
for room in sorted(set(t['room']for t in items)|{'158'}):
 for edge in p[room]['edges']:
  nb=edge['nb'][2:]
  for u,v,kind in edge['doors']:
   name='_'.join(sorted([room,nb]))
   x,y=[(a+b)/2 for a,b in zip(u,v)]
   name+=f'_{x:.1f}_{y:.1f}'
   if name in r or math.dist(u,v)<1.9:continue
   dx,dy=(v[1]-u[1])/math.dist(u,v),(u[0]-v[0])/math.dist(u,v)
   if name.startswith('124_u939_'):y=8.31
   r[name]=[(x-s*dx,y-s*dy)for s in [-1.25,1.25]]
r['galley']=[(533,-20.2),(541,-20.2),(541,0),(572,0),(572,12.4),(578.5,12.4),(578.5,21.07),(583.6,21.07),(583.6,22.64),(586,22.64)]
r['portservice']=[(579,-26.44),(585,-26.44),(586.5,-25),(618.55,-25),(618.55,-19.5)]
r['central']=[(541,-13.1),(571,-13.1),(571,12.5),(541,12.5)]
r['second']=[(618.55,-19.5),(618.55,17.1)]
r['routeport']=[(480,-27.5),(486,-27.5),(486,-13.2),(492,-13.2),(492,-18.68),(522.85,-18.68),(524,-20.19),(540,-20.19)]
r['routestarboard']=[(480,27.5),(486,27.5),(486,14.78),(492,14.78),(492,18.55),(523,18.55),(523,24.3),(540,24.3)]
r['aft']=[(618.55,-19.5),(618.55,-25),(630.8,-25),(630.8,-23.13),(640.15,-23.13)]
for n,v in r.items():json.dump([point(*q)for q in v],open(out/('route-service'+n+'.json'),'w'))
print(' '.join('service'+k for k in r))
