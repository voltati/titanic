# SPDX-License-Identifier: GPL-3.0-or-later
"""Read the installed galley models in feet. The plate fixes only two pantry axes."""
from pathlib import Path
import math,json,struct,csv
root=Path('parts/ddeck')
d=root/'galley'
plan=json.loads((d/'fittings.json').read_text())
src='The Shipbuilder, June 1911, kitchens, digitised text lines 30104 to 30111'
def coords(q):return [q[0]/.3048,-q[2]/.3048,q[1]/.3048]
def vertices(n):
 x,y,z,w=n.get('rotation',(0,0,0,1));t=n['translation']
 assert 'scale' not in n or all(abs(a-1)<.00001 for a in n['scale'])
 for prim in g['meshes'][n['mesh']]['primitives']:
  a=g['accessors'][prim['attributes']['POSITION']];b=g['bufferViews'][a['bufferView']]
  assert a['componentType']==5126 and a['type']=='VEC3'
  for i in range(a['count']):
   u,v,l=struct.unpack_from('<fff',buf,b.get('byteOffset',0)+a.get('byteOffset',0)+i*b.get('byteStride',12))
   h,j,k=2*(y*l-z*v),2*(z*u-x*l),2*(x*v-y*u)
   yield coords([u,v,l]),coords([t[0]+u+w*h+y*k-z*j,t[1]+v+w*j+z*h-x*k,t[2]+l+w*k+x*j-y*h])
def span(a):return max(a)-min(a)
def row(name,axis,v,source=src,ref='',err='',conf='D',note='Estimated. The source does not fix this dimension.'):
 diff=round(v-ref,5)if ref!='' else ''
 if diff!='': assert abs(diff)<=err,(name,axis,diff)
 rows.append(['Galley '+name,axis,ref,source,err,round(v,5),diff,conf,'no second source',note])
for level in ['full','light']:
 with open(root/('services/export/ddeck/ddeck-galley-'+level+'.glb'),'rb')as f:
  f.seek(12);size,=struct.unpack('<I',f.read(4));f.read(4);g=json.loads(f.read(size));f.read(8);buf=f.read()
 groups={};meshes={};faces=[];rows=[];output=[];tri=0
 for n in g['nodes']:
  if 'mesh' not in n:continue
  assert n['extras']['conf']=='D'and n['extras']['src'] and n['extras']['label']
  kind,i=n['name'].rsplit('_',1)
  assert meshes.setdefault(kind,n['mesh'])==n['mesh']
  groups.setdefault(int(i),[]).append(n)
  tri+=sum(g['accessors'][p['indices']]['count']//3 for p in g['meshes'][n['mesh']]['primitives'])
 assert len(groups)==len(plan)==69
 for i,t in enumerate(plan):
  local=[];world=[];name='D-'+t['room']+' '+t['kind']+' '+str(i+1)
  for n in groups[i]:
   origin=coords(n['translation'])
   assert math.dist(origin[:2],[t['x'],t['y']])<.001
   pairs=list(vertices(n));loc=[q for q,w in pairs]
   local.extend(loc);world.extend(w for q,w in pairs)
   if t['kind']=='range'and '_grate_' in n['name']:width=span([q[0]for q in loc])
   if t['kind']=='range'and '_sheet_' in n['name']:
    # Bottom two corners on the outer face of each distinct oven front.
    for sign in (-1,1):
     marks=sorted({round(x,4)for x,y,z in loc if abs(z-.43)<.0001 and abs(sign*y-2.405)<.0001})
     assert len(marks)in [8,10]
     faces.append((width,len(marks)//2))
     for j in range(0,len(marks),2):
      row(name+' face '+str(sign)+' oven '+str(1+j//2),'width',marks[j+1]-marks[j])
  xyz=list(zip(*world));bounds=[v for a in xyz for v in [min(a),max(a)]]
  dims=list(map(span,zip(*local)))
  output.append(dict(room=t['room'],kind=t['kind'],centre=origin,box=bounds,size=dims,mesh=[n['mesh']for n in groups[i]]))
  for axis,v in zip(['X','Y','Z','length','width','height'],origin+dims):
   if t['room'] in ['118','119'] and axis=='Y':
    ref,pixel=(-27.8,217)if t['room']=='119'else(26.9,764)
    row(name,axis,v,'PLAN-D, galley crop row '+str(pixel),ref,.5,note='The rule gives a line only. Division and use are estimates.')
   else:row(name,axis,v,'PLAN-D, room D-'+t['room'])
 assert len(faces)==4
 for kind,v,ref in [('range',sum(t['kind']=='range'for t in plan),2),('silver grill',sum(t['kind']=='silver grill' for t in plan),4),('roaster',sum(t['kind']=='roaster'for t in plan),2),('range ovens',sum(a[1] for a in faces),19),('range frontage',sum(a[0]for a in faces),96)]:
  row(kind,'length'if ref==96 else 'count',v,src,ref,.05 if ref==96 else 0,'B','The published total applies to both ships. The arrangement is D.')
 print(level,len(output),'fittings',len({q['room']for q in output}),'rooms',tri,'triangles',len(set(meshes.values())),'distinct meshes',len(g['nodes']),'nodes')
 print('Installed range faces in feet and number of fronts',faces)
 (d/('installed-'+level+'.json')).write_text(json.dumps(output,indent=1))
 if level=='full':full=rows
path=root/'measurements.csv'
base=[v for v in csv.reader(open(path))if not v[0].startswith('Galley ')]
with open(path,'w')as file:csv.writer(file).writerows(base+full)
print(len(full),'measurements')
