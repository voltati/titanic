# SPDX-License-Identifier: GPL-3.0-or-later
"""Counts from the private GLB, including all instance transforms in ship feet."""
from pathlib import Path
import math,json,struct,csv,sys
D=Path('parts/ddeck/second')
p=json.loads((D/'plan.json').read_text())
for level in ['full','light']:
 g={'nodes':[]}
 for k,path in enumerate(sorted(Path('parts/ddeck/next/export/ddeck').glob('ddeck-second*-'+level+'.glb'))):
  f=open(path,'rb');f.seek(12);size,=struct.unpack('<I',f.read(4));f.read(4);part=json.loads(f.read(size))
  for n in part['nodes']:
   if 'mesh' in n:n['mesh']=(k,n['mesh'])
  g['nodes']+=part['nodes']
 def xyz(n):
  x,z,y=n['translation'];return (x/.3048,-y/.3048,z/.3048)
 def of(prefix,mat):
  return [(n['name'],n['mesh'],*xyz(n))for n in g['nodes']if n['name'].startswith(prefix)and '_'+mat+'_'in n['name']]
 c=of('fixed_revolving','hide');t=of('linen','cloth');a=of('turned_column','oak');b=of('second_lamp','rim')
 assert [len(c),len(t),len(a),len(b)]==[394,32,20,80]
 print('chair meshes, one per file',len({z[1] for z in c}))
 assert all(n.get('extras',{}).get('src') and n['extras'].get('label')and n['extras'].get('conf')for n in g['nodes']if 'mesh'in n)
 with open(D/('instances-'+level+'.csv'),'w')as file:
  w=csv.writer(file);w.writerow(['name','mesh','X_ft','Y_ft','Z_ft','dx_ft','dy_ft','chair to post clearance_ft'])
  for things,ref in [(c,[(q['x'],q['y'])for q in p['seats']]),(t,[(q['x'],q['y'])for q in p['tables']]),(a,p['columns']),(b,p['lamps'])]:
   ref=list(ref)
   for name,m,x,y,z in things:
    q=min(ref,key=lambda q:math.hypot(x-q[0],y-q[1]));ref.remove(q)
    assert math.hypot(x-q[0],y-q[1])<.001
    edge=min(math.hypot(max(0,abs(x-u)-.52),max(0,abs(y-v)-.52))-.83 for _,_,u,v,_ in a) if things==c else ''
    w.writerow([name,m,x,y,z,x-q[0],y-q[1],edge])
    assert edge=='' or edge>.02
 dist=lambda x,y,u,v,dx,dy: math.hypot(max(abs(x-u)-dx,0),max(abs(y-v)-dy,0))
 print(level,len(c),'chairs',len(t),'tables',len(a),'columns',len(b),'lamps')
 print('chair spacing',min(math.hypot(x-u,y-v)for i,(_,_,x,y,_)in enumerate(c) for _,_,u,v,_ in c[i+1:]))
 print('chair clearance to post',min(dist(x,y,u,v,.52,.52)-.83 for _,_,x,y,_ in c for _,_,u,v,_ in a))
 tc=min(dist(q['x'],q['y'],u,v,*([q['length']/2,1.5][::(-1 if q['angle'] else 1)]))-.73 for q in p['tables'] for _,_,u,v,_ in a)
 print('table clearance to post',tc)
 assert tc>0
 print('chair clearance to table',min(dist(q['x'],q['y'],u,v,*([q['length']/2,1.5][::(-1 if q['angle'] else 1)]))-.83 for q in p['tables'] for _,_,u,v,_ in c))
