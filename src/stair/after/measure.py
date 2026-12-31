# SPDX-License-Identifier: GPL-3.0-or-later
"""Measure compacted vertices, not scene inputs. Render the deck plans from the same triangles."""
from pathlib import Path
import struct,json,csv,math,sys,collections
from PIL import Image,ImageDraw
from fit import P,z,fit,obs
R=Path('renders/stair/after')
J=lambda p:json.load(open(p))
M=J(P/'export/stair-manifest.json');S=J(P/'solution.json');d=J('records/datum.json')
rows=[];summary={};uv=collections.Counter()
def Z(deck,x,y):
 a=d['decks_amidships'][deck];k=d['sheer']['k']['CBA' if deck in ['A','B','C','boat'] else 'DEFG']
 return a['z_side_ft']+k['aft' if x>=426 else 'fwd']*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
def row(item,axis,v,source,error,got,grade='D',check='no second source',note=''):
 rows.append([item,axis,round(v,5),source,error,round(got,5),round(got-v,5),grade,check,note if abs(got-v)>error else ''])
def get(zone):
 b=(P/'export'/zone['full']).read_bytes();end=20+int.from_bytes(b[12:16],'little');j=json.loads(b[20:end])
 def buf(i,fmt):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];pos=end+8+v.get('byteOffset',0)+a.get('byteOffset',0)
  t='<'+fmt;return struct.iter_unpack(t,b[pos:pos+struct.calcsize(t)*a['count']])
 for n in j['nodes']:
  if not 'mesh'in n:continue
  label=n['extras']['label'];X,H,Y=n.get('translation',[0,0,0])
  if 'matrix' in n or 'scale' in n:raise RuntimeError(n['name'])
  r=n.get('rotation',[0,0,0,1]);a=2*math.atan2(r[1],r[3]);c,s=math.cos(a),math.sin(a)
  for p in j['meshes'][n['mesh']]['primitives']:
   uv['charted' if 'TEXCOORD_1' in p['attributes'] else label]+=1
   points=[((c*x+s*y+X)/.3048,(s*x-c*y-Y)/.3048,(h+H)/.3048) for x,h,y in buf(p['attributes']['POSITION'],'fff')]
   fmt='H' if j['accessors'][p['indices']]['componentType']==5123 else 'I'
   yield label,n['name'],points,[i for i, in buf(p['indices'],fmt)]
def limits(q):
 return [(min(a),max(a)) for a in zip(*q)]
def mean(t):return sum(t)/len(t)
def length(t):return max(t)-min(t)
cam='H1576 and H1579, controls.csv'
def inspect(zone,meshes):
 name=zone['id'];deck=zone['deck']
 def pts(l):return [q for label,_,m,_ in meshes if label==l for q in m]
 if name=='after-A':
  g=pts('Dome glass');v=limits(g)
  row('Dome','centre X',552.4,'Plate III Boat, casing',.8,mean(v[0]),check='H1579 radial intersections, height conditional on centre')
  row('Dome','outer glass diameter',20.4,'Plate III Boat, outside cover',1.8,length(v[1]),note='Glass must lie inside casing')
  crown=max(h-Z('boat',x,y) for x,y,h in g);row('Dome','crown above Boat, upper bound',3.598,'Hull underside ray minimum',.5,crown)
  assert crown<3.598
  dial=limits(pts('Clock dial'))
  for i,key,ref in [(0,'X',542.776),(1,'Y',0),(2,'height above B',12.54)]:row('Clock',key,ref,cam,.41,mean(dial[i])-(Z('B',mean(dial[0]),0) if i==2 else 0))
  for j,(_,_,v,_) in enumerate(t for t in meshes if t[0]=='Oak column'):
   x,y,_=limits(v);row('A column '+str(j),'X',548.28 if mean(x)<553 else 556.52,cam,.45,mean(x));row('A column '+str(j),'abs Y',9.67,cam,.45,abs(mean(y)),check='Plate III near Y10')
 if name in ['after-B','after-C']:
  g=pts('Main treads');h0=Z(deck,548.2,0)
  top=sorted(set(round(h-Z(deck,x,y),3) for x,y,h in g),reverse=True)
  assert len(top)==10,(deck,top)
  for i,t in enumerate(top):
   q=[x for x,y,h in g if abs(h-Z(deck,x,y)-t)<.001 and abs(y)<.1]
   row(name+' tread '+str(i+1),'X centre nose',548.2+(i+1)*S['params']['g'],cam,.15,max(q))
   row(name+' tread '+str(i+1),'Z above '+deck,(10-i)/2,'Datum 9 ft split 11 plus 7',.05,t,check='H1576 successive centre edges' if deck=='B' else 'no second source')
  for e in [-1,1]:
   g=[(x,y,h) for x,y,h in pts('Return treads') if e*y>0]
   for i in range(6):
    V=[abs(y) for x,y,h in g if abs(h-Z(deck,x,y)-6-i*.5)<.004]
    row(name+' return '+str(e)+' '+str(i+1),'abs Y',3.979+.949*i,'H1579 return '+str(i),.25,min(V))
  if deck=='B':
   K=limits(pts('Centre newel'));row('Cherub base','X',556.38,cam,.3,mean(K[0]),check='G10671 centre newel design');row('Cherub base','Z above B',3.652,cam,.23,K[2][1]-Z('B',mean(K[0]),0))
 if name=='forward-lift':
  b=limits(pts('Waygood passenger lift'))
  for i,(l,k) in enumerate([(6,'length'),(16/3,'width'),(7,'height')]):
   row('Waygood car',k,l,'Shipbuilder p107 approximate first class size transferred',.05,length(b[i])-(.24 if i==2 else 0),note='Roof and base excluded')
  for label,n,v,ix in meshes:
   if label=='Collapsible lift gate':
    x,y,h=limits(v);deck=n.split('_')[-1];row(n,'Z above sill',0,'Datum at gate',.05,h[0]-Z(deck,mean(x),0))
 if name.startswith(('forward-','aft-')) and name!='forward-lift':
  g=pts('Half landing')
  if g:
   a,b,_=limits(g);v=(642.3,648.6,-9.6,9.8) if name.startswith('forward') else (727.2,733.4,-9.2,9.6)
   for k,l,u in zip(('X1','X2','Y1','Y2'),v,(*a,*b)):row(name+' landing',k,l,'1911 PLAN-'+deck+' and shared openings',1.2,u)
  for t in ['Lower','Upper','Port connection']:
   g=pts(t+' treads')
   if not g:continue
   levels=sorted(set(round(q[2],4) for q in g))
   for i,h in enumerate(levels[1:]):row(name+' '+t+' '+str(i+1),'step height upper limit',.65,'Walk limit 0.2 m',.16,h-levels[i])
 if name=='trim-D':
  for k,l,v in [('forward',308.9,0),('after',324,1)]:
   x=limits(pts('Well edge lining'))[0][v];row(k+' fascia','X',l,'D deck well, seam-list.csv',.05,x)
allzones={}
for zone in M['zones']:
 ms=list(get(zone));allzones[zone['id']]=ms;inspect(zone,ms)
 summary[zone['id']]=[sum(len(q[3])//3 for q in ms),sum((P/'export'/zone[k]).stat().st_size for k in ['full','light','collision'])]
with open(P/'measurements.csv','w') as f:
 w=csv.writer(f);w.writerow(['object','axis or size','source ft','source','error ft','GLB ft','difference ft','conf','independent reading','outside tolerance']);w.writerows(rows)
print('Rows',len(rows),'unexplained',[(r[0],r[1],r[6]) for r in rows if abs(r[6])>r[4] and not r[-1]][:10],uv)
print(summary)
json.dump(summary,open(P/'counts.json','w'),indent=1)
for name,a,b,decks,pre in [('after',535,575,'ABC','after'),('forward2',635,670,['boat',*'ABCDEF'],'forward'),('after2',710,740,'BCDEFG','aft')]:
 for deck in decks:
  im=Image.new('RGB',((b-a)*20,800),'white');draw=ImageDraw.Draw(im,'RGBA')
  lines=set()
  for k,meshes in allzones.items():
   if not k.startswith(pre+'-'):continue
   for label,_,v,ix in meshes:
    if not any(w in label.lower() for w in ['treads','landing','rail','centre newel','well fascia','oak lift enclosure','foot return']):continue
    for i in range(0,len(ix),3):
     t=[v[j] for j in ix[i:i+3]]
     x,y,h=t[0];dh=h-Z(deck,x,y)
     if not -6.17<dh<3.23:continue
     xy=[(round((b-x)*20),round((y+20)*20)) for x,y,_ in t]
     for u,vv in zip(xy,xy[1:]+xy[:1]):
      if math.dist(u,vv)>3:lines.add((u,vv))
  for u,v in lines:draw.line([u,v],(28,30,37,165))
  for x in range(a,b+1,5):
   u=(b-x)*20;draw.line((u,0,u,800),(200,20,10,140));draw.text((u-67,2),chr(65+(x-a)//5)+' '+str(x),(160,20,20))
  for j in range(9):draw.line((0,j*100,im.width,j*100),(20,90,220,140));draw.text((1,j*100+33),str(j+1),(0,40,130))
  stem=R/(name+'-'+deck.upper())
  im.save(str(stem)+'-glb.png')
  plan=Image.open(str(stem)+'-ref.png').convert('RGB');top=ImageDraw.Draw(plan,'RGBA')
  for u,v in lines:top.line([u,v],(198,24,16,130))
  plan.save(str(stem)+'-compare.png')
# Compute control errors on the compacted export. The height is local at each vertex.
def xyz(label,deck='B'):
 for tag,n,v,_ in allzones['after-'+deck]:
  if tag==label:yield [(x,y,h-Z('B',x,y))for x,y,h in v]
def centre(label,target,deck='B',cap=True):
 a=[limits(r) for r in xyz(label,deck)]
 x,y,h=min(a,key=lambda u:math.dist(tuple(map(mean,u[:2])),target[:2]))
 return mean(x),mean(y),h[1] if cap else h[0]
p=S['params']
def point(name,t):
 if name=='clock':return tuple(map(mean,limits(next(xyz('Clock dial','A')))))
 if name=='key':return max([v for v in next(xyz('Clock panel','A')) if abs(v[1])<.17 and v[2]<16.58],key=lambda v:v[2])
 if name in ['post','near','centre','wingpost']:return centre('Oak newel',t)
 if name.startswith('column'):return centre('Oak column',t,'A',False)
 if name=='cherub':return centre('Centre newel',t)
 if name=='flame':return max(next(xyz('Cherub lamp shade')),key=lambda v:v[2])
 if name.startswith('return'):
  if name=='return6':
   a=limits(next(xyz('Return treads')));return a[0][0],a[1][1],9
  return min(next(xyz('Return treads')),key=lambda v:math.dist(t,v))
 if name.endswith('0'):return (max(q[0] for q in next(xyz('Landing covering'))),t[1],5.5)
 # The visible wing ends at the nosing below the rail. Use the same height as the source.
 v=[q for q in next(xyz('Main treads')) if abs(q[2]-t[2])<.005]
 if name.startswith('centre'):return max(q[0]for q in v),t[1],t[2]
 return max(v,key=lambda q:q[1])
with open(P/'photo-vertices.csv','w') as f:
 w=csv.writer(f);w.writerow('view point ref_u ref_v X_ft Y_ft H_above_B_ft du_px dv_px fit_du fit_dv relative_ft tolerance_ft'.split())
 for c,name,t,u,v,sigma in obs(p,S['n']):
  a=fit.proj(p,c,t);target=(t[0]+548.2,*t[1:]);x,y,h=point(name,target);q=(x-548.2,y,h)
  b=fit.proj(p,c,q);ftpx=math.dist(q,[p[c+'.'+k]for k in 'xyz'])/p[c+'.f']
  w.writerow([c,name,u,v,*[round(k,4)for k in [x,y,h,b[0]-u,b[1]-v,a[0]-u,a[1]-v,math.dist(a,b)*ftpx,10*ftpx]]])
