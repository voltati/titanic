#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Three-photo bundle adjustment of the forward stair (Olympic 1911). Pure python.
Unit = one riser. x aft from the landing nosing, y starboard, z above A deck floor at the foot. Stair assumed symmetric about y=0.
Cameras: position, yaw, pitch, roll, focal (px), principal point (weak prior: photo centre, view cameras can shift).
Usage: solve_photos.py [out.json]"""
import math,json,sys
# name: (x,y,z) builder from parameter dict p
P={} ; obs=[]   # obs: (cam, name, px, py, sigma)
params={'w':.5,'g':1.95,'XW':-9.,'gs':1.8,'y13':8.}
Y0={2:20,3:18,4:15.5,5:13.5,6:12,7:11,8:10.3,9:9.7,10:9.2,11:9,12:8.8}
for k,v in Y0.items(): params[f'Y{k}']=v
for k in range(2,9): params[f'b{k}']=.05
def pt(name,p):
    a=name.split(':')
    s=-1 if a[-1]=='P' else 1
    if a[0]=='c': return ((12-int(a[1]))*p['g'],s*p['w'],int(a[1]))
    if a[0]=='o': return ((12-int(a[1]))*p['g']-p.get('b'+a[1],0),s*p['Y'+a[1]],int(a[1]))
    if a[0]=='s': return (p['XW']+.2,s*(p['y13']+(int(a[1])-13)*p['gs']),int(a[1]))
    if a[0]=='m': return (p['XW'],0,p['z_'+a[1]])
    if a[0]=='mp': return (p['XW']+p['prot'],s*p['y_'+a[1]],p['z_'+a[1]])
    q=a[0]; return (p['x_'+q],s*p['y_'+q],p['z_'+q])
def new(q,x,y,z): params['x_'+q]=x;params['y_'+q]=y;params['z_'+q]=z
def O(cam,sig,**kw): pass
def add(cam,sig,d):
    for n,(x,y) in d.items(): obs.append((cam,n,x,y,sig))
params['z_clock']=20; 
params['prot']=.6; params['y_ledge']=3.6;params['z_ledge']=15.5
new('lnew',0,8.8,18.5);new('fnew',20,18,9);new('col1',0,20,25.5);new('col2',12,20,25.5);new('col3',30,20,25.5)
add('rau',4,{f'c:{k}:S':v for k,v in {11:(2095,1683),10:(2050,1752),9:(2000,1827),8:(1945,1905),7:(1888,1993),6:(1823,2093),5:(1753,2199),4:(1677,2315)}.items()})
add('rau',6,{f'o:{k}:S':v for k,v in {7:(2682,2008),6:(2715,2117),5:(2775,2235),4:(2877,2370),3:(3062,2513),2:(3293,2670)}.items()})
add('rau',6,{f'o:{k}:P':v for k,v in {2:(480,2405),3:(655,2320),4:(835,2232),5:(1000,2140),6:(1130,2055),7:(1250,1970),8:(1352,1893),11:(1587,1692),12:(1657,1628)}.items()})
add('rau',6,{'s:15:P':(1770,1506),'s:16:P':(1693,1461),'m:clock':(2350,925),'mp:ledge:P':(2176,1207),'mp:ledge:S':(2522,1180),
 'lnew:S':(2738,1078),'lnew:P':(1626,1166),'fnew:S':(3355,1666),'fnew:P':(496,1703),'col1:P':(1110,905),'col2:P':(430,650)})
add('ofs',2,{f'c:{k}:P':v for k,v in {11:(727,544),10:(742,567),9:(758,590),8:(777,617),7:(798,646),6:(820,677),5:(846,712),4:(875,753)}.items()})
add('ofs',3,{f'o:{k}:P':v for k,v in {7:(533,654),6:(523,692),5:(502,731),4:(466,780),3:(402,835)}.items()})
add('ofs',3,{f'o:{k}:S':v for k,v in {12:(870,526),11:(893,546),10:(918,566),9:(944,588),8:(970,611),7:(1007,637),6:(1050,663),5:(1100,692),4:(1157,723),3:(1221,754),2:(1283,780)}.items()})
add('ofs',3,{'s:15:S':(829,490),'s:16:S':(853,475),'m:clock':(637,303),'mp:ledge:P':(588,397),'mp:ledge:S':(703,397),
 'lnew:P':(512,344),'lnew:S':(878,373),'fnew:P':(283,537),'fnew:S':(1273,541),'col1:S':(1044,285)})
add('stA',2.5,{'m:clock':(223,431),'mp:ledge:P':(190,497),'mp:ledge:S':(262,502),'col1:S':(490,437),'col2:S':(633,444),'col2:P':(140,493),'col3:P':(410,537)})
add('rau',5,{'m:key':(2328,405)});add('ofs',2.5,{'m:key':(639,134)});add('stA',2.5,{'m:key':(231,312)})
params['z_key']=30
# dome: 1 = joint of white cornice and oak ring, 2 = foot of the glass. Points read on the photos, residual = distance to the projected ellipse
params.update(xd=20,rA1=25,rB1=21,rz1=36,rA2=22,rB2=18,rz2=40)
ring=[('rau',1,4,[(1500,336),(1800,350),(2100,339),(2429,297),(1200,257),(1100,211),(1000,154)]),('rau',2,4,[(2007,196),(1871,190),(1700,169),(1500,131)]),
('stA',1,2.5,[(158,288),(234,302),(334,308),(487,308),(599,300),(699,288),(799,269),(875,242),(102,263)]),('stA',2,2.5,[(164,250),(234,267),(334,276),(487,277),(593,266),(699,251),(799,231),(864,213)]),
('ofs',1,2.5,[(650,97),(850,99),(950,64),(750,112),(550,57)]),('ofs',2,2.5,[(700,59),(780,59),(613,41),(873,43),(960,11)])]
# plan values (1911 GA, both ships), feet x2 = risers: name, value, sigma
plan=[('g',1.96,.08),('XW',-10.8,.8),('y_fnew',17.8,.5),('y_lnew',8.4,.5),('y_col1',20.5,.4),('y_col2',20.5,.4)]
W={'rau':(3888,3183),'ofs':(1385,1067),'stA':(960,745)}
cam0={'rau':dict(x=34,y=8,z=9.5,yaw=-.2,pitch=0,roll=0,f=3000,cx=1944,cy=1591),
      'ofs':dict(x=34,y=-8,z=9.5,yaw=.2,pitch=0,roll=0,f=1100,cx=692,cy=533),
      'stA':dict(x=40,y=-26,z=30,yaw=.55,pitch=0,roll=0,f=750,cx=480,cy=372)}
use=sys.argv[2].split(',') if len(sys.argv)>2 else ['rau','ofs','stA']
obs=[o for o in obs if o[0] in use]
for c in use:
    for k,v in cam0[c].items(): params[c+'.'+k]=v
def proj(p,c,q):
    dx,dy,dz=q[0]-p[c+'.x'],q[1]-p[c+'.y'],q[2]-p[c+'.z']
    yw,pi,ro=p[c+'.yaw'],p[c+'.pitch'],p[c+'.roll']
    # forward = -x (towards the bow), right = +y ; yaw>0 turns to starboard
    F=(-math.cos(yw)*math.cos(pi),math.sin(yw)*math.cos(pi),math.sin(pi))
    R=(math.sin(yw),math.cos(yw),0)
    U=(R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0])
    U=tuple(-u for u in U) if U[2]<0 else U
    d=dx*F[0]+dy*F[1]+dz*F[2]; r=dx*R[0]+dy*R[1]+dz*R[2]; u=dx*U[0]+dy*U[1]+dz*U[2]
    d=max(d,.5); r,u=r*math.cos(ro)+u*math.sin(ro),-r*math.sin(ro)+u*math.cos(ro)
    f=p[c+'.f']; return p[c+'.cx']+f*r/d, p[c+'.cy']-f*u/d
def front(p,c,q): return -(q[0]-p[c+'.x'])*math.cos(p[c+'.yaw'])+(q[1]-p[c+'.y'])*math.sin(p[c+'.yaw'])
def res(p):
    out=[]
    for c,n,x,y,s in obs:
        a,b=proj(p,c,pt(n,p)); 
        for e in ((a-x)/s,(b-y)/s):
            out.append(e if abs(e)<6 or not robust else math.copysign(math.sqrt(12*abs(e)-36),e))
    for c in use:
        out.append((p[c+'.cx']-W[c][0]/2)/(W[c][0]*.04)); out.append((p[c+'.cy']-W[c][1]/2)/(W[c][1]*.08))
        out.append(p[c+'.roll']/.02)
    for k in range(2,9): out.append(p[f'b{k}']/(2.5 if k<4 else .5 if k<6 else .15))
    out.append((p['prot']-.6)/.4)
    for k,v,e in plan: out.append((p[k]-v)/e)
    if dome:
        for c,i,sg,pts in ring:
            if c not in use: continue
            a,b,z=p[f'rA{i}'],p[f'rB{i}'],p[f'rz{i}']; q=[(p['xd']+a*math.cos(t*math.pi/45),b*math.sin(t*math.pi/45),z) for t in range(91)]; ok=[front(p,c,v)>3 for v in q]; poly=[proj(p,c,v) for v in q]
            for x,y in pts:
                best=None
                for j in range(90):
                    if not(ok[j] and ok[j+1]): continue
                    (x0,y0),(x1,y1)=poly[j],poly[j+1]
                    ux,uy=x1-x0,y1-y0; L=ux*ux+uy*uy+1e-9; t=max(0,min(1,((x-x0)*ux+(y-y0)*uy)/L)); ex,ey=x-x0-t*ux,y-y0-t*uy; d=ex*ex+ey*ey
                    if best is None or d<best[0]: best=(d,math.copysign(math.sqrt(d),ex*uy-ey*ux))
                e=(best[1] if best else 999)/sg; out.append(e if abs(e)<6 else math.copysign(math.sqrt(12*abs(e)-36),e))
    # weak priors for params seen badly
    out.append((p['y_col1']-p['y_col2'])/1.5); 
    return out
robust=True;dome=False
def solve(A,b):
    n=len(b);M=[r[:]+[v] for r,v in zip(A,b)]
    for i in range(n):
        j=max(range(i,n),key=lambda r:abs(M[r][i]));M[i],M[j]=M[j],M[i]
        pv=M[i][i] or 1e-12
        for r in range(i+1,n):
            f=M[r][i]/pv
            if f:
                Mi=M[i];Mr=M[r]
                for c in range(i,n+1):Mr[c]-=f*Mi[c]
    x=[0]*n
    for i in range(n-1,-1,-1): x[i]=(M[i][n]-sum(M[i][c]*x[c] for c in range(i+1,n)))/(M[i][i] or 1e-12)
    return x
def lm(p,keys,it=60):
    lam=1e-2; r=res(p); c=sum(e*e for e in r)
    for _ in range(it):
        J=[]
        for k in keys:
            h=1e-5*max(1,abs(p[k])); q=dict(p); q[k]+=h; J.append([(a-b)/h for a,b in zip(res(q),r)])
        A=[[sum(x*y for x,y in zip(a,b)) for b in J] for a in J]; g=[-sum(x*y for x,y in zip(a,r)) for a in J]
        ok=False
        for _ in range(8):
            B=[row[:] for row in A]
            for i in range(len(B)): B[i][i]*=1+lam; B[i][i]+=1e-9
            d=solve(B,g); q=dict(p)
            for k,v in zip(keys,d): q[k]+=v
            rq=res(q); cq=sum(e*e for e in rq)
            if cq<c: ok=True; break
            lam*=4
        if not ok: break
        done=c-cq<1e-6*c; p,r,c=q,rq,cq; lam=max(lam/5,1e-9)
        if done: break
    return p,c,A if ok or True else None
def ringrep(p):
    global ring
    full=ring
    for r in full:
        ring=[(r[0],r[1],1,[q]) for q in r[3]]; n=len(res({**p}))
        ring=[(r[0],r[1],1,[q]) for q in r[3]]; a=res(p); ring=[]; b=len(res(p))-len(use)*0
        k=len(obs)*2+3*len(use)+7+1+len(plan); print(' ring',r[0],r[1],'residual px',[round(v,1) for v in a[k:k+len(r[3])]])
    ring=full
if __name__=='__main__':
    keys=list(params)
    seen=set()
    base=sum(e*e for e in res(params)); 
    r0=res(params)
    keys=[k for k in keys if any(abs(a-b)>1e-12 for a,b in zip(res({**params,k:params[k]+.01}),r0))]
    camk=[k for k in keys if '.' in k]
    p,c,_=lm(params,camk,40); print('cams only',c)
    p,c,A=lm(p,keys,150); dome=True; dk=['xd','rA1','rB1','rz1','rA2','rB2','rz2']; 
    print('before dome',c,{k:round(p[k],2) for k in ('g','XW','y_lnew','y_fnew','y_col1','z_col1','z_key','x_col2')})
    p,c,_=lm(p,dk,60); print('dome only',c,{k:round(p[k],2) for k in dk}); keys+=dk; p,c,A=lm(p,keys,80); ringrep(p);  print('all',c,'nobs',len(obs)*2,'npar',len(keys))
    n=len(keys); s2=c/max(1,len(obs)*2-n)
    sd={}
    for i,k in enumerate(keys):
        e=[0]*n;e[i]=1; sd[k]=math.sqrt(abs(solve(A,e)[i])*s2)
    for k in keys: print(f'{k:10s} {p[k]:9.3f} +- {sd[k]:.3f}')
    for cam in use:
        E=[(n,a-x,b-y) for (c,n,x,y,s) in obs if c==cam for a,b in [proj(p,c,pt(n,p))]]
        print(cam,'rms px',round(math.sqrt(sum(a*a+b*b for _,a,b in E)/len(E)),2),'worst',sorted([(round(math.hypot(a,b),1),n) for n,a,b in E])[-5:])
    if len(sys.argv)>1: json.dump({'params':p,'sd':sd,'size':W},open(sys.argv[1],'w'),indent=1)
