# SPDX-License-Identifier: GPL-3.0-or-later
"""A D placement for the documented galley inventory on the shared PLAN-D trace."""
import json,math
from pathlib import Path
out=Path('parts/ddeck/galley')
trace=json.load(open(out/'trace.json'))
data=trace['data']; items=[]
def inside(loop,x,y):
 return sum((a[1]>y)!=(b[1]>y) and x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]) for a,b in zip(loop,loop[1:]+loop[:1]))%2
def add(room,kind,x,y,L,W,H,rot=0,count=0):
 r=data[str(room)];dx,dy=([L/2,W/2] if rot%180==0 else [W/2,L/2])
 bb=[x-dx,x+dx,y-dy,y+dy]
 for i in range(math.ceil(dx*2)+1):
  for j in range(math.ceil(dy*2)+1):
   a=x-dx+2*dx*i/math.ceil(dx*2);b=y-dy+2*dy*j/math.ceil(dy*2)
   assert sum(inside(q,a,b)for q in r['rings'])==1,(room,kind,a,b)
 for id,u,v,s,t in trace['wells']:
  assert min(v,bb[1])<=max(u,bb[0]) or min(t,bb[3])<=max(s,bb[2]),(id,kind,x,y)
 for o in items:
  u,v,s,t=o['bb']
  assert min(v,bb[1])<=max(u,bb[0]) or min(t,bb[3])<=max(s,bb[2]),(o,kind,x,y)
 for e in r['edges']:
  for a,b,k in e['doors']:
   near=math.hypot(max(0,min(a[0],b[0])-bb[1],bb[0]-max(a[0],b[0])),max(0,min(a[1],b[1])-bb[3],bb[2]-max(a[1],b[1])))
   if near<2.6:print('check swing',room,kind,e['nb'],round(near,2))
 items.append(dict(room=str(room),kind=kind,x=x,y=y,L=L,W=W,H=H,rot=rot,count=count,bb=bb,conf='D'))
# Each island has two working faces, each 24 ft long. The ends remain clear.
add(139,'range',556,-8,24,5,3.05,0,10)
add(139,'range',556,8,24,5,3.05,180,9)
for i in range(4):add(139,'silver grill',544+4*i,-16.2,3.7,2.4,3.6)
for x in [562,567]:add(139,'roaster',x,-16.2,4.6,2.4,4.2)
for x in [544,548]:add(139,'steam oven',x,16.3,3.7,2.6,5.75,180)
for x in [553,557,561]:add(139,'stockpot',x,16.3,3,3,3.4,180)
for x,k in [(565.9,'hot closet'),(572.6,'water bath')]:add(139,k,x,16.3,6,2.5,3.05,180)
for i,k in enumerate(['slicer','mincer','triturator','whisk','freezer']):add(139,k,550+4.3*i,-31,2.4,2.5,3.8)
add(139,'work table',560,-39.8,8,3,3)
for sign,room in [(-1,119),(1,118)]:
 for i,k in enumerate(['hot closet','water bath','work table']):
  step=9.35 if sign<0 else 7.5
  add(room,k,489.35+step*(i+.5),-27.8 if sign<0 else 26.9,step-.12,2.6,3,180 if sign>0 else 0)
 for x,k in [(500,'hot closet'),(508,'water bath'),(518,'work table')]:
  add(124,k,x,sign*15.25,7,2.5,3,180 if sign>0 else 0)
 add(124,'work table',514,sign*39.4,12,3,3)
for x in [615.1,623]:
 for y,k in [(-9,'hot closet'),(0,'water bath'),(9,'work table')]:
  add(167,k,x,y,8,2.7,3,90 if x>620 else -90)
for i,x,y,L,a in [(120,490.8,40.5,8,0),(172,621.8,-19.5,4,90)]:add(i,'bar counter',x,y,L,2,3.5,a)
for i,x,y,L,a in [(142,544.8,-37,10,90),(146,567.3,37,11,90),(146,561,42.6,8,180)]:add(i,'sink',x,y,L,2.5,3,a)
for i,x,y,L,a in [(136,535.3,-39,8,90),(141,543,-23.15,6,180),(132,535.22,13.05,3.8,90),(133,532.8,-11.65,5.5,180),(135,531.3,20.54,6,180),(140,538.3,38.6,10,-90),(161,601.9,14.1,5.5,90),(166,605.1,14.1,5.5,-90),(162,602.6,-14.9,6,90)]:
 add(i,'cupboard' if i in (141,133,135)else 'rack',x,y,L,1.45 if i==135 else 1.8,5.8,a)
add(147,'peeler',571.9,37.7,2.6,2.6,3.7)
add(147,'work table',575.4,41,5,2.4,3,90)
for i,x,y in [(143,549.1,40.1),(149,577.3,-38.45)]:add(i,'coal bin',x,y,6,5,3)
add('u185','coke bin',579,-30.88,4,3.8,3)
for i,x,y,L in [('u1303',530.9,34.4,5.5),('u1391',530.9,37.25,5.5),('u1005',584.7,11.67,4),('u1026',591.85,11.67,6)]:
 add(i,'cupboard' if i=='u1303' else 'rack',x,y,L,1.8,5.8,180 if i=='u1303' else 0)
add(157,'dough mixer',585.5,-14.4,3.25,3.25,4.1)
for x in (591.9,595.6):add(157,'water tube oven',x,-13.1,3.5,4.1,6,180)
add('u64','work table',597,-36,12,3,3)
add(169,'butcher block',615,-36.7,6,3.5,3)
assert sum(i['count']for i in items)==19
assert sum(2*i['L']for i in items if i['kind']=='range')==96
print(len(items),'fittings',len(set(i['room']for i in items)),'rooms')
(out/'fittings.json').write_text(json.dumps(items,indent=1))
