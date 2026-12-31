# SPDX-License-Identifier: GPL-3.0-or-later
"""Camera of figure 81 (Olympic, 1911), upright crop 1815 x 1145 of sb-272.jpg. Ship feet, Z above the A deck floor. x and y of the walls from figure 80 set between the end walls of PLAN-A."""
import sys,json,os
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));sys.path.append(R+'/src/ddeck')
from cam import project,solve
X=lambda P:411.9-(P-845)*.09975
Y=lambda Q:(Q-984.8)/9.75
p={'s.x':400.,'s.y':9.,'s.z':5.,'s.h':85.,'s.pitch':0.,'s.roll':0.,'s.f':1000.,'s.cx':907.,'s.cy':572.,'top':12.25,'col':-12.,'colx':398.,'fw':387.}
o=[]
def a(n,q,px=None,py=None,s=6): o.append(('s',n,q if callable(q) else (lambda p,q=q:q),px,py,s))
a('aft port corner',(411.6,-28,6),342,None,8);a('corner ceiling',lambda p:(411.6,-28,p['top']),None,588,10);a('corner floor',(411.6,-28,0),None,852,12)
a('arch jamb port',lambda p:(386.3,-24.1,6),978,None,10);a('arch jamb stbd',lambda p:(386.3,-14.1,6),1203,None,10)

a('column',lambda p:(p['colx'],p['col'],5),857,None,4);a('column foot',lambda p:(p['colx'],p['col'],0),None,968,8);a('column head',lambda p:(p['colx'],p['col'],p['top']-1.3),None,392,10)
a('beam at fwd wall',lambda p:(p['fw'],p['col'],p['top']-1.3),1385,460,14);a('beam at aft wall',lambda p:(411.6,p['col'],p['top']-1.3),225,345,16)
a('fwd wall foot',lambda p:(p['fw'],-10.5,0),1280,920,18)
a('sofa far foot',(389.2,-9.9,0),1287,948,8);a('sofa near foot',(389.2,-4.4,0),1583,1015,10)
a('plinth stbd end',lambda p:(p['fw'],Y(886),2),1283,None,10)
a('mantel far end',(409.972,-12.95,4.3),293,738,14);a('mantel near end',(409.972,-6.25,4.3),145,728,14)
a('bow aft end',(406.5,-28,6),412,None,8)
a('mantel side return',(410.7,-6.25,4.3),96,716,14)
pri=[('s.pitch',0,3),('s.roll',0,1),('s.cx',907,250),('s.cy',572,200),('s.z',5,.7),('top',12.25,.05),('fw',387.6,.1),('col',-9.4,.15),('colx',399.3,.15)]
# Reserve both ends of the mantel, the plinth, sofa and bow as checks.
controls=list(range(11))
if __name__=='__main__':
    best=None
    for h in(75,85,95):
        for f in(900,1100):
            p0=dict(p);p0['s.h']=h;p0['s.f']=f;q,c,sd=solve(p0,list(p),o[:11],pri)
            if best is None or c<best[1]:best=(q,c,sd)
    q,c,sd=best;print('cost',round(c,2))
    for k in sd:print(k,round(q[k],3),'+-',round(sd[k],3))
    for _,n,fn,px,py,s in o:print(n,[round(t) for t in project(q,'s',fn(q))],px,py)
    json.dump(q,open(R+'/parts/adeck/reading-cam.json','w'),indent=1)
