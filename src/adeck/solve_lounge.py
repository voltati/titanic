# SPDX-License-Identifier: GPL-3.0-or-later
"""Camera of H1546 (Olympic, 4903x3696). Ship feet, Z above the A deck floor. x from Fig 80 fitted between the end walls of PLAN-A."""
import sys,json,os
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));sys.path.append(R+'/src/ddeck')
from cam import project,solve
p={'r.x':418.,'r.y':-13.,'r.z':5.,'r.h':172.,'r.pitch':0.,'r.roll':0.,'r.f':3200.,'r.cx':2451.,'r.cy':1848.,'dado':3.2,'beam':10.8,'dy':-13.4}
o=[]
def a(n,q,px=None,py=None,s=6): o.append(('r',n,q if callable(q) else (lambda p,q=q:q),px,py,s))
a('colPA l',(440.6,-9.3,8),2439);a('colPA c',(440.6,-10.3,8),2542);a('colPA r',(441.6,-10.3,8),2583)
a('colSA l',(440.6,10.4,8),385,None,10);a('colSA c',(440.6,9.4,8),445,None,8);a('colSA r',(441.6,9.4,8),525,None,10)
a('casing port tip',(449.7,-10.1,8),2827,None,20);a('casing stbd tip',(449.7,10.2,8),1085,None,25)
a('door sill',(471.5,-13.4,0),None,2162,8);a('ceiling aft',(471.0,-13.4,11.25),None,1380,20)
a('pier2',(441.8,-18.6,6),3880,None,10);a('pier3',(461.3,-18.8,6),3803,None,12)
a('casing/aft wall',(471.5,-10.2,0),3168,2162,10)
a('dado pier2',lambda p:(441.8,-18.6,p['dado']),None,2112,8);a('dado pier3',lambda p:(461.3,-18.8,p['dado']),None,1975,8)
a('dado casing aft',lambda p:(471.5,-10.2,p['dado']),None,1966,8)
pri=[('r.pitch',0,1.5),('r.roll',0,.5),('r.cx',2451,60),('r.cy',1848,400),('r.z',5,.8)]
if __name__=='__main__':
    q,c,sd=solve(p,['r.x','r.y','r.z','r.h','r.pitch','r.roll','r.f','r.cx','r.cy','dado'],[m for m in o if m[1]!='ceiling aft'],pri)
    for k in sd:print(k,round(q[k],3),'+-',round(sd[k],3))
    for _,n,fn,px,py,s in o:
        A=project(q,'r',fn(q));print(n,[round(t) for t in A],px,py)
    json.dump(q,open(R+'/parts/adeck/lounge-cam.json','w'),indent=1)
