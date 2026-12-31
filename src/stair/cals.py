#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Grid calibrations for the Rau photograph and the renders, from the solved cameras. Writes parts/stair-cal/*.json.
Photo and render get the same wall grid (forward wall, u=-5.7) and the same floor grid (A deck), so cells can be compared one by one."""
import json,math,os,sys
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))+'/'; os.chdir(R)
exec(open('src/stair/solve_photos.py').read().split("if __name__")[0])
p=json.load(open('parts/stair-cameras.json'))['params'];K=json.load(open('src/stair/dims.json'));os.makedirs('parts/stair-cal',exist_ok=True)
X0=K['X0'];photo=os.path.abspath(sys.argv[1]);S=1550/3888
for nm,img,k in(('rau-photo',photo,1),('rau-render',R+'renders/stair/rau.png',S)):
    pr=lambda u,y,h:[v*k for v in proj(p,'rau',(u*2,y*2,h*2))]
    json.dump(dict(image=img,view='ROOM-stair/ELEV-fore',model='homography',origin=[-20,0],extent=[-14,6,10,18],
      points=[dict(name=f'{y},{h}',px=pr(K['wall'],y,h),ship=[y,h]) for y in(-14,-4,4,9) for h in(7,12,18)]),open(f'parts/stair-cal/{nm}-wall.json','w'))
    json.dump(dict(image=img,view='ROOM-stair-A/PLAN',model='homography',origin=[299,-30],extent=[X0+0,-14,X0+18,12],
      points=[dict(name=f'{u},{y}',px=pr(u,y,0),ship=[X0+u,y]) for u in(6,9,12,14) for y in(-9,0,8)]),open(f'parts/stair-cal/{nm}-floor.json','w'))
