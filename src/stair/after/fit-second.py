# SPDX-License-Identifier: GPL-3.0-or-later
"""Bedford Lemere, Olympic B deck, G10776. Solve relative to the outer post foot."""
from fit import *
from math import hypot,pi
pri={'b.x':(.1,2),'b.y':(13,3),'b.z':(4.9,.55),'b.yaw':(-pi/2,.12),'b.pitch':(0,.026),'b.roll':(0,.017),'b.f':(960,210),'b.cx':(640,50),'b.cy':(536,110),'run':(6.8,.4),'beam':(7.5,.4),'rail':(2.94,.18),'wall':(8.35,1.1),'turn':(19.2,.6),'far':(37.1,2.4),'lamp':(1.7,.8),'lampH':(7.89,.32),'lampY':(4.5,1.3),'lampPitch':(3.55,.65),'guardMargin':(.5,.2)}
def obs2(p):
 H=p['beam'];R=p['rail'];L=p['run'];W=p['wall'];D=p['turn'];V=p['far']
 yield 'post foot',(0,0,0),704,961,4
 yield 'capital',(0,0,H),699,445,5
 yield 'wall foot',(-L,0,0),1210,975,11
 yield 'beam end',(-L,0,H),1200,438,11
 yield 'opposite beam',(W,0,H),181,456,10
 yield 'end of corridor',(W,-D,H),510,554,12
 yield 'far beam',(W,-V,H),564,575,12
 yield 'far floor',(W,-V,0),566,726,14
 yield 'far corner',(0,-V,0),686,729,13
 for i,x in enumerate([747,792,838,885,932,979,1027,1076,1126,1177]):
  yield 'guard '+str(i+1),(-p['guardMargin']-(L-2*p['guardMargin'])*i/9,0,R),x,746+(x-747)*.016,4 if i else 7
 for i,(x,y) in enumerate([(233,258),(553,246),(904,226)]):
  yield 'bulb '+str(i+1),(p['lamp']+(1-i)*p['lampPitch'],p['lampY'],p['lampH']),x,y,7
def residual(p):
 return [(p[k]-v)/s for k,(v,s) in pri.items()]+[(a-b)/s for _,pt,x,y,s in obs2(p) for a,b in zip(fit.proj(p,'b',pt),(x,y))]
fit.res=residual
p,c,_=fit.lm({k:v for k,(v,s) in pri.items()},list(pri))
print(c,{k:round(v,4)for k,v in p.items()})
x,y,h,yaw,pitch,roll,f,cx,cy=[p['b.'+k]for k in 'x y z yaw pitch roll f cx cy'.split()]
X,Y=655.4,9.685
F=unit([-cos(yaw)*cos(pitch),sin(yaw)*cos(pitch),sin(pitch)])
U=cross([sin(yaw),cos(yaw),0],F);R=cross(F,U)
r=[a*cos(roll)+b*sin(roll)for a,b in zip(R,U)];u=[b*cos(roll)-a*sin(roll)for a,b in zip(R,U)]
w,m=1280,1072
out=json.load(open(P/'cameras.json'))
out['G10776']=dict(pos_ft=[x+X,y+Y,h+z('B',X,Y)],euler=[atan2(u[2],-F[2]),-asin(r[2]),atan2(r[1],r[0])],size=[w,m],shift=[cx/w-.5,cy/m-.5],lens_mm=f*36/w,image='../../../refs/stair/G10776.jpg')
json.dump(out,open(P/'cameras.json','w'),indent=2)
json.dump(p,open(P/'second-solution.json','w'),indent=2)
with open(P/'second-controls.csv','w')as file:
 w=csv.writer(file);w.writerow('point X_ft Y_ft Z_above_B_ft u v du dv sigma'.split());err=[]
 for name,t,a,b,s in obs2(p):
  i,j=fit.proj(p,'b',t);w.writerow([name,t[0]+X,t[1]+Y,t[2],a,b,i-a,j-b,s])
  err.append(hypot(i-a,j-b));print(name,round(i-a,1),round(j-b,1))
 print('rms all, without bulbs',math.sqrt(sum(i*i for i in err)/len(err)),math.sqrt(sum(i*i for i in err[:-3])/(len(err)-3)))
