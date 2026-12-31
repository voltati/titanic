# SPDX-License-Identifier: GPL-3.0-or-later
import sys,json,struct,collections
from pathlib import Path
def read(p):
 with open(p,'rb') as f:f.seek(12);size,=struct.unpack('<I',f.read(4));f.read(4);return json.loads(f.read(size))
def count(root,pattern):
 result={}
 for lod in ['full','light','collision']:
  tris=chairs=0
  use=collections.Counter()
  for f in sorted(Path(root).glob(pattern+'-'+lod+'.glb')):
   g=read(f);m=g['meshes'];a=g['accessors']
   sizes=[sum(a[t['indices']]['count']//3 if 'indices'in t else a[t['attributes']['POSITION']]['count']//3 for t in s['primitives']) for s in m]
   ids=set()
   for n in g['nodes']:
    if 'mesh' not in n:continue
    ix=n['mesh'];tris+=sizes[ix]
    assert all(n['extras'].get(k) for k in ['conf','src','label']), (f,n.get('name'))
    if n.get('name','').startswith('dining_chair_oak_'):ids.add(ix);chairs+=1;use[sizes[ix]]+=1
   assert len(ids)<=1,(f,ids)
  result[lod]=[tris,chairs,dict(use)]
 print(root,pattern,result)
 return result
if __name__=='__main__':
 if len(sys.argv)>1:count(*sys.argv[1:])
 else:
  base,normal,near=[count(root+'export/ddeck','ddeck-saloon*') for root in ('','parts/ddeck/next/','parts/ddeck/near/')]
  assert base['full']==normal['full'] and base['light']==normal['light'] and normal['full'][0]<300000
  assert normal['light']==near['light'] and normal['collision']==near['collision']
  assert 0<near['full'][0]-normal['full'][0]<=300*532 and near['full'][1]==532
