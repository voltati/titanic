# SPDX-License-Identifier: GPL-3.0-or-later
"""Simultaneous pinhole adjustment. X relative to top main nose. Z relative to B."""
from pathlib import Path
import math,sys,json,csv
sys.path.insert(0,'src/stair')
import solve_photos as fit
from math import sin,cos,atan2,asin
P=Path('parts/stair/after')
d=json.load(open('records/datum.json'))
def z(deck,x,y):
 a=d['decks_amidships'][deck];k=d['sheer']['k']['CBA']
 return a['z_side_ft']+k['aft']*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
def unit(v):return [a/math.hypot(*v) for a in v]
def cross(a,b):return unit([a[(j+1)%3]*b[(j+2)%3]-b[(j+1)%3]*a[(j+2)%3] for j in range(3)])
W={'l':(860,653),'h':(850,641)}
init={'wall':(-5.4,.65),'side':(4.4,.45),'gs':(.88,.09),'g':(.94,.09),'w':(.22,.04),'y1':(10,.5),'x2':(9.1,1),'x1':(0,.35),'face':(11.5,1.3),'key':(16.6,.7),'fnew':(9.6,.65),'fw':(7.5,.65),'ch':(3.55,.3),'rise':(3.1,.18),'end':(9.4,.75),'top':(3.18,.2),'cent':(3.05,.2),'centx':(.35,.25),'newH':(3.76,.25),'topX':(.12,.18),'ywing':(.375,.07)}
for c,cam in [('l',[16,-6,5.3,.57,.0,0,830,430,330]),('h',[9,-10,11.8,.85,0,0,730,425,320])]:
 for k,v,s in zip('x y z yaw pitch roll f cx cy'.split(),cam,[5,6,2,.48,.018,.009,280,75,120]):init[c+'.'+k]=(v,s)
def obs(p,n):
 r=9/(n+7);L=n*r
 for i,(u,v) in enumerate([(141,312),(160,337),(176,362),(196,394),(217,428),(242,467),(271,511),(304,564),(335,624)]):
  yield 'l','centre%d'%i,(p['g']*i,-p['w'],L-r*i),u,v,3 if i<8 else 7
 for i,(u,v) in enumerate([(234,535),(253,510),(271,486),(288,464),(308,444),(317,425),(335,408)]):
  yield 'h','return%d'%i,(p['wall']+.07,p['side']+i*p['gs'],L+r*(i+1)),u,v,4 if i<5 else 7
 for i,(u,v) in enumerate([(308,320),(331,339),(355,359),(382,381),(414,406),(446,431),(483,458),(520,485),(562,512),(605,540)]):
  yield 'l','wing%d'%i,(p['g']*i,p['side']-.21+p['ywing']*i,L-r*i),u,v,5 if i<4 else 8
 for name,pt,lo,hi,s in [
 ('clock',(p['wall']+.46,0,p['face']),(72,58),(122,325),4),
 ('key',(p['wall']+.3,0,p['key']),None,(126,169),7),
 ('post',(p['topX'],p['side'],L+p['top']),(315,178),(401,451),4),
 ('near',(p['topX'],-p['side'],L+p['top']),None,(129,607),8),
 ('centre',(p['centx'],0,L+p['cent']),(150,174),(345,551),6),
 ('column1',(p['x1'],p['y1'],9+p['rise']),(460,120),(467,338),4),
 ('column2',(p['x2'],p['y1'],9+p['rise']),(707,53),(730,354),6),
 ('wingpost',(p['fnew'],p['fw'],p['newH']),(641,394),None,6),
 ('cherub',(p['end'],0,p['ch']),(404,469),None,6),
 ('flame',(p['end']+.03,0,p['ch']+4.9),(423,26),None,18)]:
  for c,v in [('l',lo),('h',hi)]:
   if v:yield c,name,pt,*v,s
def residual(p,n):
 return [(p[k]-v)/s for k,(v,s) in init.items()]+[(a-b)/s for c,name,pt,x,y,s in obs(p,n) for a,b in zip(fit.proj(p,c,pt),(x,y))]+[(p['side']+6*p['gs']-p['y1'])/.33,(p['end']-(n-1.6)*p['g'])/.34,(p['fnew']-p['end'])/.34]
def run(n):
 fit.res=lambda p:residual(p,n)
 p={k:v for k,(v,s) in init.items()}
 p,c,A=fit.lm(p,list(p),35)
 print(n,round(c,2),{k:round(p[k],3) for k in ('g','gs','wall','side','end','face','ch','x2','l.f','h.f')})
 return c,n,p
if __name__=='__main__':
 cost,n,p=min(run(n) for n in [11,12,13])
 json.dump(dict(params=p,n=n,cost=cost),open(P/'solution.json','w'),indent=2)
 out={}; err={}
 for c,nam,img in [('l','H1576','H1576'),('h','H1579','upper')]:
  x,y,h,yaw,pitch,roll,f,cx,cy=[p[c+'.'+k] for k in 'x y z yaw pitch roll f cx cy'.split()];x+=548.2
  sl=z('B',x+.5,y)-z('B',x-.5,y)
  F=unit([-cos(yaw)*cos(pitch),sin(yaw)*cos(pitch),sin(pitch)-sl*cos(yaw)*cos(pitch)])
  U=cross([sin(yaw),cos(yaw),sl*sin(yaw)],F);R=cross(F,U)
  r=[a*cos(roll)+b*sin(roll) for a,b in zip(R,U)];u=[b*cos(roll)-a*sin(roll) for a,b in zip(R,U)]
  w,m=W[c]
  out[nam]=dict(pos_ft=[x,y,h+z('B',x,y)],euler=[atan2(u[2],-F[2]),-asin(r[2]),atan2(r[1],r[0])],size=W[c],shift=[cx/w-.5,cy/m-.5],lens_mm=f*36/w,image='../../../renders/stair/after/'+img+'.jpg')
  err[c]=[]
 json.dump(out,open(P/'cameras.json','w'),indent=2)
 with open(P/'controls.csv','w') as file:
  w=csv.writer(file);w.writerow('view point X_ft Y_ft Z_above_B_ft u v du dv'.split())
  for c,name,q,x,y,s in obs(p,n):
   u,v=fit.proj(p,c,q);e=(round(u-x,1),round(v-y,1));err[c].append(math.hypot(*e))
   w.writerow([c,name,q[0]+548.2,*q[1:],x,y,*e])
   if math.hypot(*e)>7:print(c,name,e)
 for k,e in err.items(): print(k,len(e),round((sum(t*t for t in e)/len(e))**.5,2),max(e))
