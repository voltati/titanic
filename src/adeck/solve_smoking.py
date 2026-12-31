# SPDX-License-Identifier: GPL-3.0-or-later
"""Camera of figure 82 (Olympic, 1911), upright crop 1811 x 1104 of sb-273.jpg, parts/adeck/fig82-upright.png. Looks aft and to starboard from the port side of the casing. Ship feet, h above the A deck floor."""
import sys,json,os
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));sys.path.append(R+'/src/ddeck')
from cam import project,solve
p={'m.x':597.,'m.y':-22.,'m.z':5.,'m.h':225.,'m.pitch':0.,'m.roll':0.,'m.f':1000.,'m.cx':905.,'m.cy':552.,'sof':11.3,'px':618.,'top':12.0}
o=[]
def a(n,q,px=None,py=None,s=6): o.append(('m',n,q if callable(q) else (lambda p,q=q:q),px,py,s))
a('casing corner foot',(603.0,-10.9,0),316,893,8)
a('fire wall port corner',(632.8,-10.7,6),1686,None,8);a('fire wall stbd corner',(632.8,10.2,6),953,None,10)
a('aft wall stbd corner',(637.4,27.8,6),709,None,10);a('bay corner',(630.6,27.8,6),605,None,14)
a('post A foot',lambda p:(p['px'],-10.8,0),1165,822,8);a('post B foot',lambda p:(p['px'],10.0,0),521,741,8)
a('post A head',lambda p:(p['px'],-10.8,p['sof']),1163,335,8);a('post B head',lambda p:(p['px'],10.0,p['sof']),521,425,8)
a('beam at fire wall',lambda p:(632.8,-10.8,p['sof']),1660,388,12);a('beam 2 at fire wall',lambda p:(632.8,10.0,p['sof']),965,440,12)
a('beam over casing',lambda p:(603.,-10.8,p['sof']),310,243,10)
pri=[('m.pitch',0,3),('m.roll',0,1),('m.cx',905,150),('m.cy',552,150),('m.z',5,.8),('sof',11.2,.6),('px',618,4),('top',12,.1)]
if __name__=='__main__':
    best=None
    for h in(215,228,240):
        for x in(585,597):
            p0=dict(p);p0['m.h']=h;p0['m.x']=x;q,c,sd=solve(p0,list(p),o,pri)
            if best is None or c<best[1]:best=(q,c,sd)
    q,c,sd=best;print('cost',round(c,2))
    for k in sd:print(k,round(q[k],3),'+-',round(sd[k],3))
    for _,n,fn,px,py,s in o:print(n,[round(t) for t in project(q,'m',fn(q))],px,py)
    json.dump(q,open(R+'/parts/adeck/smoking-cam.json','w'),indent=1)
