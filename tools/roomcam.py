#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""roomcam.py: solve one camera per room photograph against plan positions (pure Python Levenberg-Marquardt),
then write grid.py homography calibrations for the floor and one wall. World: X aft, Y starboard, Z above that deck."""
import json,os
from math import sin,cos,hypot
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/refs/below/sections/'
def proj(p,w,pp):
    cx,cy,cz,yaw,pit,rol,f=p[:7]
    d=(cos(yaw)*cos(pit),sin(yaw)*cos(pit),sin(pit)); r=(sin(yaw),-cos(yaw),0.)
    u=(-cos(yaw)*sin(pit),-sin(yaw)*sin(pit),cos(pit))
    v=(w[0]-cx,w[1]-cy,w[2]-cz); a,b,c=[sum(i*j for i,j in zip(v,q)) for q in (r,u,d)]
    if c<.5: c=.5
    x,y=f*1000*a/c,-f*1000*b/c
    return pp[0]+x*cos(rol)-y*sin(rol),pp[1]+x*sin(rol)+y*cos(rol)
def solve(A,b):
    n=len(b);M=[r[:]+[v] for r,v in zip(A,b)]
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(M[r][i]));M[i],M[p]=M[p],M[i]
        for r in range(n):
            if r!=i:
                k=M[r][i]/M[i][i];M[r]=[a-k*c for a,c in zip(M[r],M[i])]
    return [M[i][n]/M[i][i] for i in range(n)]
def lm(res,p,it=400):
    l=1e-2;r=res(p);e=sum(x*x for x in r)
    for _ in range(it):
        J=[]
        for i in range(len(p)):
            h=1e-5*max(1,abs(p[i]));q=p[:];q[i]+=h;J.append([(a-b)/h for a,b in zip(res(q),r)])
        A=[[sum(a*b for a,b in zip(J[i],J[j])) for j in range(len(p))] for i in range(len(p))];g=[-sum(a*b for a,b in zip(J[i],r)) for i in range(len(p))]
        for i in range(len(p)): A[i][i]*=1+l;A[i][i]+=1e-9
        q=[a+b for a,b in zip(p,solve(A,g))];r2=res(q);e2=sum(x*x for x in r2)
        if e2<e:
            if e-e2<1e-9*e: return q,e2
            p,r,e=q,r2,e2;l=max(l/4,1e-9)
        else: l*=5
        if l>1e12: break
    return p,e
def run(name,pp,pts,starts,extra,labels):
    best=None
    def res(p):
        o=[]
        for n,x,y,fn,wt in pts:
            a,b=proj(p,fn(p[7:]),pp); o+= [(a-x)*wt,(b-y)*wt]
        for i,(m,s) in extra.items(): o.append((p[i]-m)/s*3)
        return o
    for s in starts:
        try: q,e=lm(res,s[:])
        except ZeroDivisionError: continue
        if best is None or e<best[1]: best=(q,e)
    p,e=best; print(name,'cost',round(e,1)); print(' ',{l:round(v,3) for l,v in zip(['camX','camY','camZ','yaw','pitch','roll','f/1000']+labels,p)})
    err=[]
    for n,x,y,fn,wt in pts:
        a,b=proj(p,fn(p[7:]),pp);err.append(hypot(a-x,b-y)); print(f'  {err[-1]:6.1f} px {n}{" (check)" if not wt else ""}')
    return p,(sum(v*v for v,q in zip(err,pts) if q[4])/sum(1 for q in pts if q[4]))**.5
def cal(name,img,view,origin,plane,quad,p,pp,k,note):
    j=dict(image=img,view=view,model='homography',origin=origin,extent=[min(a for a,_ in quad),min(b for _,b in quad),max(a for a,_ in quad),max(b for _,b in quad)],
     points=[dict(name=f'{a},{b}',px=[round(c*k,1) for c in proj(p,plane(a,b),pp)],ship=[a,b]) for a,b in quad],note=note)
    json.dump(j,open(R+name+'.json','w'),indent=1)
if __name__=='__main__':
    # Fig 113, second class dining saloon, looking aft; readings on the 2268 px wide view; extra unknowns h (cornice), xp, g
    pp=(1127,757);k=2800/2268
    pts=[('stbd hatch block inner corner top',918,700,lambda q:(q[3],q[4],q[0]),1),('block outer corner top',718,688,lambda q:(q[3],q[5],q[0]),1),
     ('block side meets wall, top',668,722,lambda q:(q[6],q[5],q[0]),1),('ship side meets wall, top',318,718,lambda q:(q[6],43.3,q[0]),1),
     ('port block inner corner top',1795,755,lambda q:(695.3,-25.2,q[0]),1),('port block outer corner top',1878,757,lambda q:(695.3,-31.2,q[0]),1),
     ('entrance casing corner top',1950,600,lambda q:(668,10.8,q[0]),1),
     ('pillar 1 base moulding, if on the floor',1378,972,lambda q:(q[1],q[7],0),0),('pillar 1 top',1365,478,lambda q:(q[1],q[7],q[2]),1),
     ('pillar 2 top',1085,620,lambda q:(q[1]+q[8],q[7],q[2]),1),('pillar 3 top',960,685,lambda q:(q[1]+2*q[8],q[7],q[2]),1),
     ('pillar 2 foot',1088,908,lambda q:(q[1]+q[8],q[7],0),0),('centre doors meet, sill to head middle',1258,835,lambda q:(710,0,4.5),0)]
    st=[[X,Y,5,yaw,0.,0.,f,9.5,X+18,8.5,695.3,25,32,705,24,9] for X in(645,655,665) for Y in(30,35) for yaw in(-.2,-.5) for f in(1.2,1.8)]
    p,rm=run('fig113',pp,pts,st,{7:(9.5,.2),9:(8.8,.3),10:(695.3,.8),11:(25.2,.8),12:(31.9,.8),13:(705,.8),14:(24,1.5),15:(9,1)},['h','pillar1 X','girder underside','block X','block Y in','block Y out','cabin wall X','girder Y','pillar spacing']); print('  rms px',round(rm,1))
    n=f'Shipbuilder 1911 Fig 113 (Olympic, retouched). Camera solved from plan positions on PLAN-D by tools/roomcam.py, rms {rm:.1f} px on a 2268 px view.'
    cal('fig113-elev-aft','fig113-second-dining.png','ROOM-second-dining/ELEV-aft',[-45,0],lambda a,b:(695.3,a,b),[(43,0),(-31,0),(-31,p[7]),(43,p[7])],p,pp,k,n+' Plane X 695.3, the face of the No 4 hatch blocks. u = Y.')
    cal('fig113-plan','fig113-second-dining.png','ROOM-second-dining/PLAN',[635,-45],lambda a,b:(a,b,0),[(668,40),(705,40),(705,-20),(675,10)],p,pp,k,n+' Floor plane.')
    # Fig 119, third class general room, looking forward; readings on the 1009 px wide view; unknowns top of pillars, X of near pillar, rows
    pp=(470,690);k=2017/1009
    P=lambda n,x,y,i,row:(n,x,y,(lambda q,i=i,row=row:(q[1]-q[4]*i,q[2+row],q[0])),1)
    pts=[P('row 1 pillar 1 top',535,570,0,0),P('row 1 pillar 2 top',395,585,1,0),P('row 1 pillar 3 top',292,597,2,0),P('row 2 pillar 1 top',778,598,0,1),P('row 2 pillar 2 top',640,607,1,1),P('row 2 pillar 4 top',440,617,3,1),
     ('row 1 pillar 1 foot',532,908,lambda q:(q[1],q[2],0),1),('row 1 girder meets forward wall',212,602,lambda q:(792,q[2],q[0]),1),('forward wall meets side, top',605,622,lambda q:(792,38.8,q[0]),1)]
    st=[[X,Y,5,3.14159+s*.6,0.,0.,f,7.5,X-10,Y+3,Y+13,sp] for X in(822,832) for Y in(10,18) for s in(1,-1) for f in(.6,.9,1.3) for sp in(5,7,9)]
    p,rm=run('fig119',pp,pts,st,{0:(824,3),7:(7.7,.3)},['pillar top','pillar X','row1 Y','row2 Y','pillar spacing']); print('  rms px',round(rm,1))
    n=f'Shipbuilder 1911 Fig 119 (Olympic). Camera solved by tools/roomcam.py from the plan of C deck, with the girder underside taken as 7.7 ft over the deck, rms {rm:.1f} px on a 1009 px view.'
    cal('fig119-elev-fore','fig119-third-general.png','ROOM-third-general/ELEV-fore',[13,0],lambda a,b:(792,a,b),[(14,0),(38,0),(38,8),(14,8)],p,pp,k,n+' Forward wall, X 792. u = Y.')
    cal('fig119-plan','fig119-third-general.png','ROOM-third-general/PLAN',[792,0],lambda a,b:(a,b,0),[(792,15),(792,38),(812,38),(812,18)],p,pp,k,n+' Floor plane.')
