# SPDX-License-Identifier: GPL-3.0-or-later
"""GLB instances in feet, matched to Figure 76. No use of Blender object locations."""
import csv,json,math
from pathlib import Path
from statistics import mean
D=Path('parts/ddeck')
j=lambda p: json.loads(Path(p).read_text())
r=j(D/'readback.json')
S=j('records/datum.json')
def z(x,y):
 k=S['sheer']['k']['DEFG']['fwd' if x<426 else 'aft']
 return S['decks_amidships']['D']['z_side_ft']+k*((x-426)/425)**2+.25*(1-(y/46)**2)
def R(t):return round(t,4) if type(t) in (float,int) else t
rows=[]
def row(n,a,v,source,error,got,c='D',note='',second='no second source'):
 delta=got-v if v!=None else None
 if delta!=None and error!=None and abs(delta)>error+.0002 and not note:note='Outside calibration. Check placement.'
 rows.append([n,a,R(v),source,error,R(got),R(delta),c,second,note])
def pos(n,x,y,src,t,o,grade,note='',h=0):
 for a,v,g in zip('XY',[x,y],o[4:6]):row(n,a,v,src,t,g,grade,note)
 row(n,'Z above keel',z(x,y)+h,'D deck datum at the plan position plus '+str(h)+' ft',.05,o[6],grade if not h else 'D',note)
I=r['instances']
def idx(o):return int(o[1].split('_')[-1].split('.')[0])
T=sorted([o for o in I if o[1].startswith(('table_r_','table_o_','table_s_')) or o[1].startswith('side_table_') and '_darktop_' in o[1]],key=idx)
C=sorted([o for o in I if o[1].startswith('dining_chair_leather_')],key=idx)
F=j(D/'saloon-seats.json')
print('tables and chairs',len(T),len(C))
assert len(T)==len(F) and len(C)==532
L=sorted([o for o in I if o[1].startswith('table_lamp_shade_')],key=idx)
A=sorted([o for o in I if o[1].startswith('place_setting_china_')],key=idx)
assert len(L)==52 and len(A)==532
for f,o in zip(F,T):
 x,y=f['x_ft'],f['y_ft'];n=f['id'];src='The Shipbuilder 1911 Fig 76 pixel '+str(f['px']);adj=abs(o[4]-x)+abs(o[5]-y)>.002
 assert math.hypot(o[4]-x,o[5]-y)<1.3,(n,o[:6])
 pos(n,x,y,src,1.258,o,'D' if adj or not f['seats'] else 'B','Adjusted for clearance' if adj else '')
 if f['seats']:
  for i,key in enumerate(['size_fore_aft_ft','size_athwart_ft']):
   lo,hi=o[7][i];row(n,key,f[key],src,1.258,hi-lo,'B','The edge uses a shared profile')
 if f['seats']>=5:
  lo=L.pop(0)
  assert math.dist(lo[4:6],o[4:6])<.001
  pos(n+' lamp',x,y,src+' and Plate II',1.258,lo,'D','Selection of tables with lamps assumed',h=2.53)
 for i,(dx,dy,rot) in enumerate(f['chairs']):
  co=C.pop(0);ao=A.pop(0)
  assert math.dist(ao[4:6],co[4:6])<4
  for a,v in zip('XYZ',ao[4:7]):row(n+' setting '+str(i+1),a,None,'Plate II shows a laid table but does not fix a place centre',None,v)
  row(n+' chair '+str(i+1),'width',None,'Walker rear leather panel',None,co[7][1][1]-co[7][1][0])
  row(n+' chair '+str(i+1),'crest above floor',None,'Walker rear leather panel',None,co[7][2][1])
  assert math.hypot(co[4]-x-dx,co[5]-y-dy)<1.5,(n,co[:6])
  pos(n+' chair '+str(i+1),x+dx,y+dy,src+' chair mark relative to the table centre',1.258,co,'D','Seat side follows the print. Stand off and rotation are estimates.')
row('seated places','count',532,'The Shipbuilder 1911 dining saloon description',0,r['chairs'],'B',second='532 chair marks in Fig 76 as interpreted in seats.py')
seen=set()
for o in I:
 zone,key,label,grade,x,y,h,b=o
 if '-seats-' in zone or (zone,idx(o)) in seen:continue
 seen.add((zone,idx(o)))
 if label=='Octagonal pillar' or label=='Square pillar':
  sal=label.startswith('Oct');xp=min(range(397,452,9) if sal else [323.4,332.4,341.4,350.4,359.4],key=lambda t:abs(t-x))
  yp=math.copysign(10.6 if abs(y)<20 else (29.2 if sal else 31),y)
  if sal and abs(y)>20:xp=min([385.9,464.2,475.6],key=lambda t:abs(t-x))
  pos(zone+' pier '+str(idx(o)),xp,yp,'Walker capitals at y 862 to 1047 px on 9 ft repeat' if sal else 'Rau reception, four post controls at y 432 to 2050 px',1.5,o,grade,'Outer or obscured positions extrapolated where grade D')
 elif key.startswith('ceiling_lamp'):
  sal=zone.endswith('saloon');mid=abs(y)<10.6
  X=([395.5+9*i for i in range(7)] if mid else range(370,479,9)) if sal else [319.35+9*i for i in range(6)]
  Y=([5.15] if mid else [15.2,24.6,37.35]) if sal else [4.5,15.8,24.8,33.8,42.8]
  xp=min(X,key=lambda t:abs(t-x));yp=math.copysign(min(Y,key=lambda t:abs(t-abs(y))),y)
  name=zone+' lamp '+str(idx(o));src='Walker panel centres near 1200 and 2695 px, on ceiling plane' if sal else 'Rau 1911 ceiling grid on the ceiling plane'
  for a,v,g in [('X',xp,x),('Y',yp,y)]:row(name,a,v,src,1.5,g,'D' if not mid and sal else grade,'Repeated positions are estimates')
  row(name,'Z above keel',z(x,y)+9.57,'D datum and assumed ceiling drop of 0.93 ft below C',.2,h,'D','Height follows C deck sheer')
 elif key.startswith('candelabrum'):
  pos('Stair light',326.45,0,'Rau 1911 stair foot, top of newel',.25,o,'B',h=3.57)
 elif zone=='ddeck-reception' and 'table' in label.lower():
  f=min([t for t in j('records/rooms-reception-room.json')['furniture'] if 'table' in t['type']],key=lambda t:math.hypot(t['x_ft']-x,t['y_ft']-y))
  if math.hypot(x-f['x_ft'],y-f['y_ft'])<1.261:pos(f['id'],f['x_ft'],f['y_ft'],'Fig 76 pixel '+str(f['px']),1.261,o,grade)
  else:
   t=min([(328,36.1),(330.4,22.2),(321.6,31.8),(337,31.4)],key=lambda p:math.hypot(x-p[0],y-p[1]))
   pos('Rau table '+str(idx(o)),*t,'Rau 1911 table top plane, unrau.py',1,o,grade,'Photograph used in place of printed arrangement')
for i,G in enumerate(r['glass']):
 for e,side in [(-1,'port'),(1,'starboard')]:
  s=sorted({x for x,y,z0 in G if e*y>0});clusters=[]
  for x in s:
   if not clusters or x-clusters[-1][-1]>(.6 if not i else .01):clusters.append([])
   clusters[-1].append(x)
  if i:clusters=[s[k:k+2] for k in range(0,len(s),2)]
  holes=[o for o in j('records/openings.json')['openings'] if o.get('deck')=='D' and o['kind']=='sidelight' and o['side']==side]
  print(side,'saloon' if i else 'reception',len(clusters))
  for k,c in enumerate(clusters):
   pts=[p for p in G if p[0] in c and e*p[1]>0];x=(min(c)+max(c))/2;y=mean(t[1] for t in pts)
   name=('saloon ' if i else 'reception ')+side+' glass '+str(k+1)
   bow=i and (377<x<390 or 454.5<x<467.5);lights=[o for o in holes if abs(x-o['x_ft'])<1]
   if lights and not bow:row(name,'X',mean(o['x_ft'] for o in lights),'Bob Read rev 9, '+', '.join(o['id'] for o in lights),.1,x,'D','Inner frame assumed centred on shell lights')
   else:row(name,'X',None,'Fig 75 has no proven frame station',None,x,'D','Bow station inferred from Fig 76')
   row(name,'Y',None,'Fig 75 and Rau do not give lining depth',None,y,'D')
   for k1,v,fn in [('sill',3.1 if bow else 3.2 if i else 3.5,min),('head',7.5 if bow else 7.4 if i else 8.2,max)]:row(name,k1+' above floor',v,'Fig 75, glass plane' if i else 'Olympic room photograph, shell lining plane',.6,fn(p[2]-z(*p[:2]) for p in pts),'D','Estimated reveal')
for n,a,b in [('tapestry',340.85,341.4),('after',455.9,456),('fore',388.5,385.2)]:
 which=1 if n=='after' else 0
 row(n,'X',a,'Fig 76 casing outline and finish allowance',1.258,r['boxes'][n][0][which],'D','Hull clearance measured separately')
# Door origins are hinges. Face widths and heights are local mesh bounds, not casing dimensions.
doors={'iron_gate':(313.9,[20.72,24.88]),'saloon_door':(368.2,[11.14,17.86]),'after_door':(482.8,[11.12,16.68]),'service_door':(482.8,[25.92,30.52]),'screen_door':([406,442],[44.58])}
access=j('records/openings.json')['openings']
seen=set()
for o in I:
 zone,key,label,grade,x,y,h,b=o
 if (zone,idx(o)) in seen:continue
 seen.add((zone,idx(o)))
 typ=next((k for k in doors if key.startswith(k)),None)
 name=label+' '+str(idx(o))
 if typ:
  X,Y=doors[typ];xp=min(X,key=lambda a:abs(a-x)) if isinstance(X,list)else X
  yp=math.copysign(min(Y,key=lambda a:abs(a-abs(y))),y)
  pos(name,xp,yp,'Shipbuilder Fig 76, position in the opening. Hinge offsets inferred.',1.258,o,'D',h=.04 if typ=='iron_gate' else 0)
 elif key.startswith('panelled_door'):
  e=1 if y>0 else -1
  d=min([d for d in access if d['id'].startswith('shelldoor-'+('starboard' if e>0 else 'port')+'-D-')],key=lambda d:abs(x-d['x_ft']))
  pos(name,d['x_ft']+e*d['width_ft']/2,e*45.44,d['id']+' Odell view of starboard. Port mirrored.',.4,o,'D','Inner jamb inferred. The plan is 3 to 5 ft forward.',h=.04)
 elif key.startswith('flush_lamp'):
  xp=min([283.95,290,304],key=lambda a:abs(a-x))
  yp=min([-12,1,14] if xp==283.95 else [-37,-27,27,37],key=lambda a:abs(a-y))
  for ax,v,g in zip('XYZ',[xp,yp,z(xp,yp)+9.57],[x,y,h]):row(name,ax,None,'No entrance lighting plan found',None,g,'D','Assumed flush bowl')
 elif label=='Wicker armchair' or 'settee' in label.lower() or label in ['Piano','Piano stool','White post before the lifts']:
  for ax,g in zip('XYZ',[x,y,h]):row(name,ax,None,'Rau 1911 and Fig 76. No independent station or height.',None,g,'D','Position recorded for checking')
 else:continue
 if typ or key.startswith('panelled_door'):
  for a,i in [('leaf mesh width',0),('leaf mesh height',2)]:row(name,a,None,'No measured leaf detail in Fig 76',None,b[i][1]-b[i][0],'D','Includes fittings')
well=next(d for d in access if d['id']=='plain-well-D-8')
for level,vs in j(D/'coverage.json')['aperture'].items():
 for a,v,g in zip(['forward','aft','port','inboard'],well['x_ft']+well['y_ft'],vs):
  row('Stair 19 aperture '+level,a,v,'plain-well-D-8, estimated length from the stair slope',.05,g,'D','Tolerance applies to the shared boundary only')
for name,box in zip(['entrance','reception','saloon'],r['deck']):
 for i,a in enumerate(['port return','starboard return']):row(name,a,None,'Under the lining. No finish detail on the plan.',None,box[1][i])
for n,axis,i in [('tapestry','width',1),('tapestry','height',2),('fore','width',1),('after','width',1),('fore','depth',0),('after','depth',0)]:
 lo,hi=r['boxes'][n][i];row(n,axis,None,'Rau tapestry or Walker sideboard. Exact finished dimension unknown.',None,hi-lo)
for n in ['fore','after','tapestry']:
 lo,hi=r['boxes'][n][0]
 gap=lo-r['boxes']['trunk2'][0][1] if n=='fore' else r['boxes']['trunk3' if n=='after' else 'trunk2'][0][0]-hi
 row(n,'gap to hull casing',None,'Hull export, actual nearest axial extent',None,gap,'D','Includes backing and closed space')
# Record image comparisons as a separate unit. These are not axial measurements.
for t in csv.DictReader(open(D/'cameras/offsets.csv')):
 for a in ['across_ft','down_ft']:
  name=t['photo']+' '+t['feature']
  second='no second source'
  if t['photo']=='browne':
   second='Olympic, Walker. See matching station in offsets.csv. Identification depends on bay.'
  if name=='walker nearest crest':second='Fig 76, 080 chair 4 at X 445.85 Y -7.31. Movable.'
  row(name,a+' in image plane',0,'Photograph at '+t['photo_u']+','+t['photo_v']+' px, after local camera correction',float(t['limit_each_ft']),float(t[a]),'D',t['note']+' See overlay.md for exceptions.',second)
with open(D/'measurements.csv','w') as f:
 w=csv.writer(f);w.writerow('object,axis,value_ft,source,error_ft,glb_ft,difference_ft,conf,second_source,note'.split(','));w.writerows(rows)
print('rows',len(rows),'outside',sum(1 for a in rows if a[6]!=None and a[4]!=None and abs(a[6])>a[4]+.0002))
