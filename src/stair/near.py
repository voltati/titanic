# SPDX-License-Identifier: GPL-3.0-or-later
import json,sys,math,pathlib
r=sys.argv[1]
d=pathlib.Path('renders/stair/r3/'+r)
d.mkdir(exist_ok=True)
shots=[]
for n,t,b in [('urn',[98.328,-2.637,26.99],[1,-.75,.05]),('capital',[97.981,-3.063,27.90],[.05,-1,-.6]),('iron',[97.45,-1.7,26.91],[0,-1,.1])]:
 pos=[a+2*x/math.hypot(*b) for a,x in zip(t,b)]
 shots.append(dict(camera=dict(position=pos,target=t,fovY=28),size='900x650',out=str(d/(n+'.png'))))
json.dump(shots,open(d/'near.json','w'))
