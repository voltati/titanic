# SPDX-License-Identifier: GPL-3.0-or-later
"""Refit the existing Olympic plate on the ship datum. Do not write to the source grids."""
from pathlib import Path
import math,json,csv,sys
from math import sin,cos,atan2,asin
sys.path.insert(0,'tools')
from roomcam import proj,lm
out=Path('parts/ddeck/second')
# Use the fixed observation list only. The original homographies assume a flat floor.
s=Path('tools/roomcam.py').read_text()
import textwrap
exec(textwrap.dedent(s[s.index('    pp=(1127'):s.index("    p,rm=run('fig113'")]))
d=json.load(open('records/datum.json'));a=d['decks_amidships']['D'];k=d['sheer']['k']['DEFG']['aft']
def floor(x,y):return a['z_side_ft']+k*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
def world(x,y,h):return x,y,h+floor(x,y)
def err(p):
 r=[]
 for n,x,y,fn,w in pts:
  i,j=proj(p,world(*fn(p[7:])),pp)
  r += [w*(i-x),w*(j-y)]
 for idx,target,delta in [(7,9.42,.2),(9,8.85,.35),(10,694.72,.6),(11,25.39,.6),(12,31.98,.6),(13,703.67,.65),(14,24,1.5),(15,9,.75),(2,floor(p[0],p[1])+5.1,.65)]:r.append((p[idx]-target)*5/delta)
 return r
for q in st:q[2]+=floor(*q[:2])
p,cost=min([lm(err,q,it=70) for q in st[:8]],key=lambda t:t[1])
print([round(t,3)for t in p],floor(*p[:2]))
with (out/'controls.csv').open('w') as f:
 wri=csv.writer(f);wri.writerow('name,X,Y,h,u,v,du,dv,weight'.split(','))
 for n,x,y,fn,w in pts:
  q=fn(p[7:]);i,j=proj(p,world(*q),pp)
  wri.writerow([n,*q,x,y,round(i-x,2),round(j-y,2),w])
  print(n,round(i-x,2),round(j-y,2))
r=err(p)[:2*len(pts)]
h=p[3]+math.pi;pi=p[4];ro=p[5];rx=-sin(h)*cos(ro)+cos(h)*sin(pi)*sin(ro);ry=cos(h)*cos(ro)+sin(h)*sin(pi)*sin(ro)
W,H=2800,2017
cam=dict(pos_ft=p[:3],euler=[atan2(cos(pi)*cos(ro),-sin(pi)),asin(-cos(pi)*sin(ro)),atan2(ry,rx)],lens_mm=p[6]*1000*36/2268,size=[W,H],shift=[pp[0]/2268-.5,pp[1]*2800/2268/H-.5],image='../../../refs/below/sections/fig113-second-dining.png',rms_px=math.sqrt(sum(t*t for t in r)/sum(q[-1] for q in pts))*2800/2268,peak_px=max(map(abs,r))*2800/2268)
json.dump({'olympic':cam},open(out/'cameras.json','w'),indent=1)
json.dump(p,open(out/'solution.json','w'))
