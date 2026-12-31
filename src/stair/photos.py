# SPDX-License-Identifier: GPL-3.0-or-later
"""Convert the room bundle and D deck solution to viewer cameras and list photo residuals."""
from pathlib import Path
import math,json,sys,csv,os
from math import sin,cos,atan2,asin
import solve_photos as fit
P=Path('parts/stair');out=Path('renders/stair/r3/photos');out.mkdir(exist_ok=True)
J=lambda f:json.load(open(f))
K=J('src/stair/dims.json');d=J('records/datum.json')
def z(deck,x,y):
 a=d['decks_amidships'][deck];k=d['sheer']['k']['DEFG' if deck=='D' else 'CBA']
 return a['z_side_ft']+k['fwd']*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
def unit(v):return [a/math.hypot(*v) for a in v]
def cross(a,b):return unit([a[(j+1)%3]*b[(j+2)%3]-b[(j+1)%3]*a[(j+2)%3] for j in range(3)])
def camera(x,y,h,yaw,pitch,roll,f,cx,cy,size,img,deck='A'):
 sl=z(deck,x+.5,y)-z(deck,x-.5,y)
 F=unit([-cos(yaw)*cos(pitch),sin(yaw)*cos(pitch),sin(pitch)-sl*cos(yaw)*cos(pitch)])
 U=cross([sin(yaw),cos(yaw),sl*sin(yaw)],F);R=cross(F,U)
 r=[a*cos(roll)+b*sin(roll) for a,b in zip(R,U)];u=[b*cos(roll)-a*sin(roll) for a,b in zip(R,U)]
 W,H=size
 return dict(pos_ft=[x,y,h+z(deck,x,y)],euler=[atan2(u[2],-F[2]),-asin(r[2]),atan2(r[1],r[0])],size=size,shift=[cx/W-.5,cy/H-.5],lens_mm=f*36/max(W,H),image=os.path.relpath(img,P))
ims={'rau':next(Path('refs/rooms/commons').glob('Grand_Staircase*Rau*')),'ofs':'refs/rooms/commons/Olympic_First_Class_Staircase.jpg','stA':'refs/earlier-film/stairA.jpg'}
cams={};p=J('parts/stair-cameras.json')['params'];rows=[]
for n,img in ims.items():
 q=lambda k:p[n+'.'+k];cams[n]=camera(q('x')/2+K['X0'],q('y')/2,q('z')/2,*[q(k) for k in ('yaw','pitch','roll','f','cx','cy')],fit.W[n],img)
 for c,name,x,y,s in fit.obs:
  if c!=n:continue
  pt=fit.pt(name,p);a,b=fit.proj(p,c,pt);pxft=2*q('f')/fit.front(p,c,pt)
  rows.append([n,name,x,y,round(a-x,2),round(b-y,2),round(pxft,3),s])
 a=[math.hypot(*r[4:6]) for r in rows if r[0]==n];print(n,len(a),'RMS',round(math.sqrt(sum(u*u for u in a)/len(a)),2))
with open(P/'camera-residuals.csv','w') as f:
 w=csv.writer(f);w.writerow(['camera','point','source_x','source_y','fit_dx_px','fit_dy_px','px_per_ft_approx','input_sigma_px']);w.writerows(rows)
r=J('parts/ddeck/rau-cam-model.json');q=lambda k:r['r.'+k]
cams['reception']=camera(q('x'),q('y'),q('z'),-math.radians(q('h')),math.radians(q('pitch')),math.radians(q('roll')),q('f'),q('cx'),q('cy'),[3874,2831],'refs/rooms/ddeck/rau-reception.jpg','D')
json.dump(cams,open(P/'viewer-cameras.json','w'),indent=1)
src=Path(os.environ.get("STAIR_DEST","export"))
m=J(src/'stair-manifest.json')
for zone in m['zones']:
 for k in ('full','light','collision'):zone[k]=os.path.relpath(src/zone[k],P)
m['zones']=[z for z in m['zones'] if z['id']!='ext-boat']+[z for z in J('export/ddeck-manifest.json')['zones'] if z['id']=='ddeck-reception']
json.dump(m,open(P/'photo-manifest.json','w'))
jobs=[dict(photo=n,width=1500,pair=str(out/(n+'-pair.png')),out=str(out/(n+'.png'))) for n in cams]
json.dump(jobs,open(P/'photo-jobs.json','w'))
# The Shipbuilder figures are drawings. Check form and count without pretending they are cameras.
def xyz(t):
 u,y,h=t;x=u+K['X0']
 return [a*.3048 for a in (x,y,z('A',x,y)+h)]
room=[]
for name,eye,aim,angle in [
 ('ddfoot',[18.5,6,-23.5],[10,-1,-26.5],46),
 ('lobB',[-15,8,-4],[-23,-3,-7],64),
 ('B-seats',[-14,-9,-3.6],[-22,0,-6],65),
 ('lift',[-22.75,0,5.25],[-13,0,4],73),
 ('dome',[14,4,11],[4,-3,21],76),
 ('under',[14,16,5.4],[0,6,6],52),
 ('cherub-eye',[14,2,5.7],[10,0,5.7],52),
 ('panels',[5.5,-1.5,9.3],[-5.7,-6.8,11.75],54),
 ('C-casing',[18,0,-13],[28,0,-14],53)]:
 room.append(dict(camera=dict(position=xyz(eye),target=xyz(aim),fovY=angle),size='1040x740',out=str(out/(name+'.png'))))
json.dump(room,open(P/'checks-jobs.json','w'))
detail=[]
for n,(x,y,w,h) in J('src/stair/crops.json').items():
 u,v,a,b=[round(t*1500/3888) for t in (x,y,w,h)]
 detail.append(dict(photo='rau',width=w,crop=f'{a}x{b}+{u}+{v}',pair=str(out/(n+'-pair.png')),out=str(out/(n+'.png'))))
json.dump(detail,open(P/'crop-jobs.json','w'))
