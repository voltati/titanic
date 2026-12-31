# SPDX-License-Identifier: GPL-3.0-or-later
"""Exported GLB coordinates in ship feet. Every comparison uses actual transformed vertices."""
import os,sys,struct,json,math,csv
from pathlib import Path
import solve_photos as fit
from math import hypot,cos,sin
sys.path.insert(0,'src/ddeck')
import solve_reception as recv
J=lambda f:json.load(open(f))
K=J('src/stair/dims.json');datum=J('records/datum.json')
out=Path('parts/stair');src=Path(os.environ.get('STAIR_DEST','export'))
def z(deck,x,y):
 a=datum['decks_amidships'][deck];k=datum['sheer']['k']['DEFG' if deck in ['D','E'] else 'CBA']
 return a['z_side_ft']+k['fwd']*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
def glb(zn):
 b=(src/f'stair-{zn}-full.glb').read_bytes()
 end=20+int.from_bytes(b[12:16],'little');d=json.loads(b[20:end])
 for n in d['nodes']:
  if not 'mesh'in n:continue
  label=n['extras']['label']
  if label not in ['Clock panel','Clock dial','Dome glass','Carved urn finial','Foot newel of the middle balustrade','Bowl light rim','Oak column','Stair treads','Stair risers','Lift gate','Step edging','Window frames','Wall panelling','Oak newel','Dome cornice','Cherub lamp shade']:continue
  assert 'rotation' not in n and 'scale' not in n and 'matrix' not in n
  X,Z,Y=n.get('translation',[0,0,0]);points=[]
  for p in d['meshes'][n['mesh']]['primitives']:
   a=d['accessors'][p['attributes']['POSITION']];v=d['bufferViews'][a['bufferView']];off=end+8+v.get('byteOffset',0)
   for x,h,y in struct.iter_unpack('<fff',b[off:off+12*a['count']]):
    points.append(((x+X)/.3048,-(y+Y)/.3048,(h+Z)/.3048))
  yield label,n['extras'],(X/.3048,-Y/.3048,Z/.3048),points
items={k:list(glb(k)) for k in ('A','boat','BC','D','lifts')}
P=J('parts/stair-cameras.json');p=P['params'];sd=P['sd']
X0=K['X0'];fitted={};rows=[]
def row(n,k,q,ref,s,v,c,check='no second source',comment=''):
 rows.append([n,k,round(q,4),ref,round(s,4),round(v,4),round(v-q,4),c,check,comment if abs(q-v)>s else ''])
def pts(zone,label):return [v for a,b,t,l in items[zone] if a==label for v in l]
def loc(q,deck='A'):
 x,y,h=q;return x,y,h-z(deck,x,y)
def mid(ps):return [(min(t)+max(t))/2 for t in zip(*ps)]
def projected(c,q):
 x,y,h=q
 return fit.proj(p,c,((x-X0)*2,y*2,h*2))
def ref(n):
 return 'Olympic '+', '.join(f'{c} {x}/{y} px' for c,k,x,y,_ in fit.obs if k==n)
def fitrow(name,q,conf='B'):
 fitted[name]=q
 a,b,h=fit.pt(name,p);expect=(X0+a/2,b/2,h/2)
 for i,k in enumerate(['X','Y','Z above A']):
  key=k.lower()[0]+'_'+name.split(':')[0];se=sd.get(key,.7)/2
  if name.startswith(('m:','mp:')):
   if i==0:se=hypot(sd['XW'],sd['prot'] if name.startswith('mp:') else 0)/2
   elif i==1:se=sd['y_ledge']/2 if name.startswith('mp:') else 0.05
   else:se=sd['z_'+name.split(':')[1]]/2
  if se>10:continue
  check='no second source'
  if i<2 and name.startswith(('lnew','fnew')):
   side='port' if name.endswith('P') else 'starboard';part='landing' if name.startswith('l') else 'foot'
   check='PLAN-A '+str(J('records/rooms-grand-staircase-forward.json')['plan_points_A'][side+' '+part+' newel'][i])
  row(name,k,expect[i],ref(name),se,q[i],conf,check,'The fit treats the dial and key as flush. The relief projects past the wall shared with the shaft. The shelf is wider and higher than the fitted tips.')
for label,ex,t,points in items['A']:
 if label=='Carved urn finial':
  name=('lnew' if t[0]<318 else 'fnew')+(':P' if t[1]<0 else ':S')
  fitrow(name,loc(t) if name.startswith("l") else (*t[:2],max(loc(q)[2] for q in points)))
for label,ex,t,points in items['boat']:
 if label=='Oak column' and abs(t[1])>9.6 and t[0]<333:
  name='col'+str(1+round((t[0]-X0)/7.5))+(':P' if t[1]<0 else ':S')
  if any(k==name for c,k,*_ in fit.obs):fitrow(name,loc(t))
clock=mid([loc(q) for q in pts('boat','Clock dial')]);fitrow('m:clock',clock,'D')
for zone,n in [('A',12),('D',14)]:
 ed=[loc(v,zone) for v in pts(zone,'Step edging')]
 
 last=None
 for i in range(1,n+1):
  # Decimation can remove middle samples along a straight edge. Read the
  # highest and forwardmost surviving vertices of the same rolled strip.
  band=[t for t in ed if abs(t[2]-i*(.5 if zone=='A' else .494))<.055 and t[0]>X0-.08]
  x=max(t[0] for t in band);h=max(t[2] for t in band)-.006
  r=ref('c:'+str(i)+':S') if zone=='A' else 'Rau reception, inferred count'
  if r=='Olympic ':r='Rau, count and landing height'
  row(f'{zone} centre {i}','rise',.5,r,.035,h if not last else h-last[1],'D' if zone=='D' else 'B',comment='Riser split at the D deck reference station.')
  if last:row(f'{zone} centre {i}','going',p['g']/2,r,sd['g']/2,last[0]-x,'D' if zone=='D' else 'B',comment='Last nosing is the landing.')
  if zone=='A':
   for sign in ('P','S'):fitted[f'c:{i}:{sign}']=(x,(1 if sign=='S' else -1)*p['w']/2,h)
   for sign,s in [('P',-1),('S',1)]:
    hit=max((t for t in band),key=lambda t:(s*t[1],t[0]),default=None)
    name=f'o:{i}:{sign}'
    if hit and i>1 and any(k==name for _,k,*_ in fit.obs):
     fitted[name]=hit
     row(name,'Y end',s*p['Y'+str(i)]/2,ref(name),sd['Y'+str(i)]/2,hit[1],'B',comment='The string covers the last part of the edging.')
  last=x,h
print('dial',clock,'post',fitted['fnew:P'])
for k in range(13,20):
 for sign,e in [('P',-1),('S',1)]:
  q=[loc(v) for v in pts('A','Step edging') if v[0]<310 and e*v[1]>4 and abs(loc(v)[2]-k/2)<.05]
  if not q:continue
  name=f's:{k}:{sign}'
  a,b,h=fit.pt(name,p)
  x,y,t=min(q,key=lambda v:e*v[1])
  fitted[name]=x,y,max(r[2] for r in q)-.006
  row(name,'Y return',b/2,'Olympic side fit, risers 15 and 16',math.hypot(sd['y13'],(k-13)*sd['gs'])/2,y,'B',comment='Side flight is bounded by the landing and the deck opening. The last riser follows the deck.')
pl=[loc(v) for v in pts('boat','Clock panel')]
for sign,e in [('P',-1),('S',1)]:
 edge=max((v for v in pl if 10.1<v[2]<10.45 and v[0]>309.35),key=lambda q:(e*q[1],q[2]))
 fitrow('mp:ledge:'+sign,edge)
key=max((q for q in pl if abs(q[1])<.15),key=lambda t:t[2])
fitrow('m:key',(key[0],0,key[2]))
for nm,i in [('Dome cornice',1),('Dome glass',2)]:
 ps=[loc(v) for v in pts('boat',nm)]
 for k,a in [('xd',mid(ps)[0]-X0),('rA'+str(i),(max(x for x,y,h in ps)-min(x for x,y,h in ps))/2),('rB'+str(i),max(y for x,y,h in ps)),('rz'+str(i),min(h for x,y,h in ps))]:
  row(nm,k,p[k]/2,'Olympic three-view ellipse fit, solve_photos.py ring points',sd[k]/2,a,'D',comment='The model seats the glass inside the ring. The near rim hides the transverse spring line.')
ps=[loc(v,'D') for v in pts('D','Foot newel of the middle balustrade')]
r=J('parts/ddeck/rau-cam-model.json')
for k,b,a,s in [('X',r['xn'],mid(ps)[0],.25),('Y',0,mid(ps)[1],.12),('Z above D',3.36,max(h for x,y,h in ps),.2)]:
 row('D pedestal',k,b,'Rau reception, D deck solution',s,a,'D',comment='Top agreed with D deck candelabrum at 3.57 ft. The trim partly conceals the joint.')
for name,ex,t,ps in items['lifts']:
 if name!='Lift gate':continue
 deck=min('ABCDE',key=lambda dk:abs(t[2]-z(dk,*t[:2])))
 i=round(t[1]/6.57);nm=deck+' gate '+str(i+2)
 for k,q,v in [('Y',i*6.57,t[1]),('height',6.55,max(v[2]-t[2] for v in ps)),('width',3.1,max(y for x,y,h in ps)-min(y for x,y,h in ps))]:
  row(nm,k,q,'Plan '+deck+' bank. Gate leaf and outline inferred from Fig 74',.3,v,'D',comment='Leaves overlap the jambs.')
with open(out/'measurements.csv','w') as f:
 w=csv.writer(f);w.writerow(['object','axis or size','source ft','source','error ft','GLB ft','difference ft','conf','independent reading','outside tolerance']);w.writerows(rows)
with open(out/'overlay-residuals.csv','w') as f:
 w=csv.writer(f);w.writerow(['camera','point','source x','source y','fit dx px','fit dy px','GLB dx px','GLB dy px','net dx ft','net dy ft','sigma px'])
 for c,k,x,y,s in fit.obs:
  q=fit.pt(k,p);a,b=fit.proj(p,c,q);u,v=projected(c,fitted[k]);scale=2*p[c+'.f']/fit.front(p,c,q)
  w.writerow([c,k,x,y,*[round(t,4) for t in (a-x,b-y,u-x,v-y,(u-a)/scale,(v-b)/scale,s)]])
 for c,n,fn,a,b,s in recv.ob:
  if n in ('newel','fwd post','white post 18'):continue
  x,y,h=fn(r);y+={'sof':.47,'led':.61,'floor':.47}.get(n.split()[-1],0)
  u,v=recv.project(r,'r',(x,y,h+.25*((r['r.y']/46)**2-(y/46)**2)))
  w.writerow(['reception',n,a,b,round(u-a,2) if a else '',round(v-b,2) if b else '','','','','',s])
print('rows',len(rows),'outside',[(r[0],r[1],r[6]) for r in rows if r[-1]])
