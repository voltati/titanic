# SPDX-License-Identifier: GPL-3.0-or-later
import json,csv,struct
rows=list(csv.DictReader(open('parts/hull/work/skin/test05/collision-wrong.csv')))
for base in ['','parts/ddeck/next/']:
 f=open(base+'export/ddeck/ddeck-reception-collision.glb','rb')
 f.seek(12);size,=struct.unpack('<I',f.read(4));f.read(4);g=json.loads(f.read(size));f.read(8);buf=f.read()
 def read(i):
  a=g['accessors'][i];b=g['bufferViews'][a['bufferView']];pos=b.get('byteOffset',0)+a.get('byteOffset',0)
  fmt='<'+{5123:'H',5125:'I',5126:'fff'}[a['componentType']]
  return [struct.unpack_from(fmt,buf,pos+j*b.get('byteStride',struct.calcsize(fmt))) for j in range(a['count'])]
 t=[]
 for m in g['meshes']:
  for p in m['primitives']:
   idx=read(p['indices']);xy=[(x/.3048,-y/.3048,z/.3048) for x,z,y in read(p['attributes']['POSITION'])]
   t.extend([xy[i] for i, in idx[k:k+3]] for k in range(0,len(idx),3))
 print(base or 'release',len(t),'faces, outermost Y',max(abs(y)for f in t for x,y,z in f))
 if not base:
  tri=[t[int(r['face'])] for r in rows]
  print(len(tri),'flagged faces, max Z spread',max(max(p[2]for p in f)-min(p[2]for p in f)for f in tri))
  print('example',tri[0])
 # A wall must intersect the walker's body all along each affected side.
 walls=[f for f in t if min(p[2]for p in f)<56 and max(p[2]for p in f)>56]
 def hits(x,z,e):
  for (a,b,c),(d,f,h),(i,j,k) in walls:
   det=(d-a)*(k-c)-(i-a)*(h-c)
   if abs(det)<.00001:continue
   u=((x-a)*(k-c)-(z-c)*(i-a))/det;v=((d-a)*(z-c)-(x-a)*(h-c))/det
   if min(u,v,1-u-v)>=-1e-6:yield e*(b+u*(f-b)+v*(j-b))
 for e in [-1,1]:
  vals=[]
  for step in range(3251):
   x=327.75+step/100
   y=[s for s in hits(x,56,e)if 40<s<45.99]
   if not y: print('open',e,x);break
   vals.append(max(y))
  print(e,len(vals),'wall samples',min(vals,default=None),max(vals,default=None))
