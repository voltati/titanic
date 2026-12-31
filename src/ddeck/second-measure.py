# SPDX-License-Identifier: GPL-3.0-or-later
"""Read all positions and the actual cloth corners back in the viewer axes."""
from pathlib import Path
import math,struct,json,runpy,csv
root=Path('parts/ddeck'); d=root/'second'
p=json.loads((d/'plan.json').read_text())
r=runpy.run_path('src/ddeck/second-trace.py')
def project(q):
 u,v=r['cast'](*q[:2],q[2]-r['floor'](*q[:2]))
 return ((u/.84-87)*1360/1312,(v/.84-98)*1360/1312)
f=open(root/'next/export/ddeck/ddeck-second-full.glb','rb')
f.seek(12);size,=struct.unpack('<I',f.read(4));f.read(4);g=json.loads(f.read(size));f.read(8);start=f.tell()
def coords(q):return [q[0]/.3048,-q[2]/.3048,q[1]/.3048]
def verts(n):
 x,y,z,w=n.get('rotation',(0,0,0,1));t=n.get('translation',(0,0,0))
 for prim in g['meshes'][n['mesh']]['primitives']:
  a=g['accessors'][prim['attributes']['POSITION']];b=g['bufferViews'][a['bufferView']]
  assert a['componentType']==5126 and a['type']=='VEC3'
  for i in range(a['count']):
   f.seek(start+b.get('byteOffset',0)+a.get('byteOffset',0)+i*b.get('byteStride',12))
   u,v,l=struct.unpack('<fff',f.read(12));h,j,k=2*(y*l-z*v),2*(z*u-x*l),2*(x*v-y*u)
   yield coords([t[0]+u+w*h+y*k-z*j,t[1]+v+w*j+z*h-x*k,t[2]+l+w*k+x*j-y*h])
def node(pre,mat=''):
 return [n for n in g['nodes'] if n['name'].startswith(pre)and (not mat or '_'+mat+'_'in n['name'])]
out=[]
def row(n,axis,value,src,err,got,reason='',grade='D',second='no second source'):
 out.append(['Second class '+n,axis,value,src,err,round(got,4),round(got-value,4) if value!='' else '',grade,second,reason])
src='The Shipbuilder, June 1911, figure 113, Olympic'
for pre,mat,expected,h in [('fixed_revolving','hide',p['seats'],0),('linen','cloth',p['tables'],0),('turned_column','oak',p['columns'],0),('second_lamp','brass',p['lamps'],9.4)]:
 pool=node(pre,mat)
 for i,o in enumerate(expected):
  xy=[o['x'],o['y']]if isinstance(o,dict)else o
  n=min(pool,key=lambda n:math.dist(coords(n['translation'])[:2],xy));pool.remove(n)
  q=coords(n['translation'])
  for axis,v in zip('XYZ',q):row(pre+' '+str(i+1),axis,'',src,'',v,'The plate does not fix each station. Z is above the keel.')
 assert not pool
row('saloon','places',394,'The Shipbuilder, June 1911, p. 98',0,len(node('fixed_revolving','hide')),grade='B')
V=list(verts(node('Lit_inner_sidelights')[0]))
for o in p['ports']:
 vals=[v for v in V if v[1]*o['y']>0 and abs(v[0]-o['x'])<1.01]
 assert vals,o['id']
 for axis,target,vec in [('X',o['x'],[v[0]for v in vals]),('height',o['h'],[v[2]-r['floor'](*v[:2]) for v in vals])]:
  row(o['id'],axis,target,'Hull opening station and figure 114, Olympic',.05,(min(vec)+max(vec))/2,'Hull spacing. The inner reveal is an estimate.')
# The first three cloth controls are measured on the 1360 px crop, not in the mesh.
# Plate offsets 2268 grid to 1500 crop. Correct locally against the nearest pillar.
controls=list(csv.DictReader(open(d/'controls.csv')))
samples=[]
for c in controls:
 if not int(c['weight']):continue
 u,v=[(float(c[t])*1500/2268-a)*1360/1312 for t,a in [('u',87),('v',98)]]
 offsets=[float(c[t])*1500/2268*1360/1312 for t in ('du','dv')]
 samples.append((u,v,*offsets))
with open(d/'corners.csv','w')as file:
 w=csv.writer(file);w.writerow(['name','photo u','photo v','render u','render v','local camera du','local camera dv','X ft','Y ft','Z ft','corrected u ft','corrected v ft'])
 for j,(u,v,x) in enumerate([(557,754,660.5),(410,597,669.1),(362,550,679.5)]):
  n=min(node('linen','cloth'),key=lambda a:math.dist(coords(a['translation'])[:2],[x-1.5,30.29]))
  corner=min(verts(n),key=lambda q:math.dist(q,[x,33.65,r['floor'](x,33.65)+2.52]))
  U,V=project(corner)
  _,_,a,b=min(samples,key=lambda t:math.dist(t[:2],(u,v)))
  px=math.dist(project([corner[0],corner[1],corner[2]+.01]),(U,V))*100
  w.writerow(['cloth '+str(j+1),u,v,U,V,a,b,*corner,(U-u-a)/px,(V-v-b)/px])
  for axis,sourceVal,val in zip('XY',[x,33.7 if j==0 else 33.6],corner):row('corner '+str(j+1),axis,sourceVal,src+' at '+str((u,v)),.5,val,'Back projected at a presumed table height of 2.52 ft.')
path=root/'measurements.csv'
base=[v for v in csv.reader(open(path)) if not v[0].startswith('Second class ')]
with open(path,'w')as file: csv.writer(file).writerows(base+out)
print(len(out),'rows')
# Actual exported wall and column geometry. Use independent controls for the local error.
walls=list(verts(node('Oak_wall_planes')[0]));posts=node('turned_column','oak')
def closest(x,y,h):
 return min(walls,key=lambda p:math.dist(p,[x,y,h+r['floor'](x,y)]))
def overhead(x,y):
 a=min(node('second_lamp','brass'),key=lambda a:math.dist(coords(a['translation'])[:2],[x,y]))
 q=coords(a['translation']);return [q[0],q[1],q[2]-.1]
with open(d/'offsets.csv','w') as file:
 w=csv.writer(file)
 w.writerow(['object','source u','source v','render u','render v','camera du','camera dv','across_ft','down_ft','ft per px','raw du','raw dv'])
 def obs(name,u,v,q):
  U,V=project(q);_,_,a,b=min(samples,key=lambda t:math.dist(t[:2],(u,v)))
  px=math.dist(project([q[0],q[1],q[2]+.01]),(U,V))*100
  w.writerow([name,*[round(t,4)for t in (u,v,U,V,a,b,(U-u-a)/px,(V-v-b)/px,1/px,U-u,V-v)]])
 for i,c in enumerate(controls):
  if not int(c['weight']):continue
  u,v=[(float(c[t])*1500/2268-a)*1360/1312 for t,a in [('u',87),('v',98)]]
  x,y,h=[float(c[t])for t in ('X','Y','h')]
  if 'pillar' in c['name']:
   z=min(posts,key=lambda a:math.dist(coords(a['translation'])[:2],[x,y]))
   x,y,t=coords(z['translation']);q=[x,y,t+9.04]
  else:q=closest(x,y,h)
  obs(c['name'],u,v,q)
 for j,(u,v)in enumerate([(47,163),(161,299),(210,359),(294,54),(307,264),(504,222),(436,315),(790,160),(600,293),(520,351),(965,197),(972,287),(1150,231),(1288,260)]):
  x,y=r['unproject']((u*1312/1360+87)*.84,(v*1312/1360+98)*.84,9.3)
  if min(math.dist(coords(n['translation'])[:2],[x,y])for n in node('second_lamp','brass'))>2:continue
  obs('lamp '+str(j+1),u,v,overhead(x,y))
