# SPDX-License-Identifier: GPL-3.0-or-later
"""Measure image-plane offsets. Do not infer axial displacement from a single ray."""
from pathlib import Path
import math,csv,json
from cam import project
D=Path('parts/ddeck')
load=lambda f:json.loads((D/f).read_text())
P=load('cameras/fits.json');C=load('cameras.json')
r=load('readback.json');I=r['instances']
ref=list(csv.DictReader(open(D/'cameras/controls.csv')))
rows=[]
def obs(n,label,q,u,v,pick,comment):
 p=P[n];s=C[n]['size'][0]/1000;u*=s;v*=s
 x,y,z=q
 H,A=map(math.radians,[p['c.h'],p['c.pitch']])
 depth=(-(x-p['c.x'])*math.cos(H)-(y-p['c.y'])*math.sin(H))*math.cos(A)+(z-p['c.z'])*math.sin(A)
 scale=p['c.f']/depth
 U,V=project(p,'c',q);dx=U-u;dy=V-v
 near=sorted((math.hypot(u-float(t['u']),v-float(t['v'])),t) for t in ref if t['photo']==n and t['u'] and t['v'])[:3]
 def shift(a):
  w=[(1/max(s*15,d),float(t[a])) for d,t in near]
  return sum(k*v for k,v in w)/sum(k for k,v in w)
 du,dv=shift('dx_px'),shift('dy_px')
 a,b=(dx-du)/scale,(dy-dv)/scale
 tol=(C[n]['peak_px']+pick*s)/scale
 rows.append([n,label,*q,u,v,U,V,dx,dy,du,dv,dx-du,dy-dv,scale,a,b,tol,'review' if max(abs(a),abs(b))>tol else 'inside',comment])
def lamp(n,x,y,u,v):
 o=next(o for o in I if o[1].startswith('ceiling_lamp_cut')and abs(o[4]-x)<.01 and abs(o[5]-y)<.01)
 obs(n,'bowl '+str(x)+' '+str(y),(*o[4:6],o[6]+sum(o[7][2])/2),u,v,7,'Centre of lit bowl. Glare obscures the rim.')
for t in [(431.5,-5.15,290,106),(422.5,-5.15,244,158),(440.5,5.15,969,41),(431.5,5.15,658,128),(422.5,5.15,512,172),(413.5,5.15,428,192)]:lamp('walker',*t)
for t in [(337.35,24.8,100,193),(328.35,24.8,484,191),(319.35,24.8,884,187),(337.35,15.8,246,254),(328.35,15.8,499,252),(319.35,15.8,758,251)]:lamp('rau',*t)
for x,y,u,v in [(328,36.1,449,673),(330.4,22.2,416,476),(321.6,31.8,930,564)]:
 o=next(o for o in I if o[1].startswith('round_wicker_table_tabletop')and abs(o[4]-x)<.01 and abs(o[5]-y)<.01)
 obs('rau','table '+str(x),(*o[4:6],o[6]+o[7][2][1]),u,v,12,'Apparent top centre. Perspective biases the centre of an ellipse.')
t=r['boxes']['tapestry']
obs('rau','tapestry',tuple(sum(l)/2 for l in t),280,357,9,'Centre on front face of the casing')
o=next(o for o in I if o[1].startswith('candelabrum_cut'))
obs('rau','newel lamp',(*o[4:6],o[6]+sum(o[7][2])/2),548,348,9,'Centre of glare around the branches')
o=next(o for o in I if o[1]=='dining_chair_leather_1164')
obs('walker','nearest crest',(o[4]-o[7][0][0],o[5],o[6]+o[7][2][1]),470,552,6,'Fig 76 seat 080.4 compared with the loose chair nearest the camera')
for x,y,u,v in [(422.5,-5.15,618,141),(413.5,-5.15,904,184)]:lamp('browne',x,y,u,v)
with open(D/'cameras/offsets.csv','w') as f:
 w=csv.writer(f);w.writerow('photo,feature,x_ft,y_ft,z_ft,photo_u,photo_v,glb_u,glb_v,raw_u,raw_v,camera_u,camera_v,net_u,net_v,px_per_ft,across_ft,down_ft,limit_each_ft,check,note'.split(','))
 for row in rows:
  w.writerow(round(v,4) if type(v)==float else v for v in row)
  print(row[0],row[1],*[round(v,2)for v in row[16:19]],row[19])
