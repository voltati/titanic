#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Small camera solver, pure python. World in ship feet: X aft, Y starboard, Z above the room floor.
Heading h in degrees: 0 looks forward (-X, right = starboard), 90 looks to port (-Y, right = forward) , 180 looks aft, 270 looks to starboard.
project(p,cam,(X,Y,Z)) -> px. solve(params, free, obs, priors) -> params, rms"""
import math
def project(p,c,q):
    h=math.radians(p[c+'.h']);pi=math.radians(p[c+'.pitch']);ro=math.radians(p[c+'.roll'])
    F0=(-math.cos(h),-math.sin(h));R=(-math.sin(h),math.cos(h),0)
    F=(F0[0]*math.cos(pi),F0[1]*math.cos(pi),math.sin(pi));U=(-F0[0]*math.sin(pi),-F0[1]*math.sin(pi),math.cos(pi))
    d=[q[i]-p[c+'.'+'xyz'[i]] for i in range(3)]
    a=sum(u*v for u,v in zip(d,F));r=sum(u*v for u,v in zip(d,R));u=sum(s*v for s,v in zip(d,U))
    a=max(a,.2);r,u=r*math.cos(ro)+u*math.sin(ro),-r*math.sin(ro)+u*math.cos(ro)
    f=p[c+'.f'];return p[c+'.cx']+f*r/a,p[c+'.cy']-f*u/a
def lin(A,b):
    n=len(b);M=[r[:]+[v] for r,v in zip(A,b)]
    for i in range(n):
        j=max(range(i,n),key=lambda r:abs(M[r][i]));M[i],M[j]=M[j],M[i];pv=M[i][i] or 1e-12
        for r in range(i+1,n):
            f=M[r][i]/pv
            for c in range(i,n+1):M[r][c]-=f*M[i][c]
    x=[0]*n
    for i in range(n-1,-1,-1):x[i]=(M[i][n]-sum(M[i][c]*x[c] for c in range(i+1,n)))/(M[i][i] or 1e-12)
    return x
def residuals(p,obs,priors):
    o=[]
    for c,name,fn,px,py,s in obs:
        a,b=project(p,c,fn(p))
        if px is not None:o.append((a-px)/s)
        if py is not None:o.append((b-py)/s)
    for k,v,s in priors:o.append((p[k]-v)/s)
    return [e if abs(e)<8 else math.copysign(math.sqrt(16*abs(e)-64),e) for e in o]
def solve(p,free,obs,priors=(),it=120):
    lam=1e-2;r=residuals(p,obs,priors);c=sum(e*e for e in r)
    for _ in range(it):
        J=[]
        for k in free:
            h=1e-5*max(1,abs(p[k]));q=dict(p);q[k]+=h;J.append([(a-b)/h for a,b in zip(residuals(q,obs,priors),r)])
        A=[[sum(x*y for x,y in zip(a,b)) for b in J] for a in J];g=[-sum(x*y for x,y in zip(a,r)) for a in J];ok=False
        for _ in range(10):
            B=[w[:] for w in A]
            for i in range(len(B)):B[i][i]=B[i][i]*(1+lam)+1e-9
            d=lin(B,g);q=dict(p)
            for k,v in zip(free,d):q[k]+=v
            rq=residuals(q,obs,priors);cq=sum(e*e for e in rq)
            if cq<c:ok=True;break
            lam*=4
        if not ok:break
        done=c-cq<1e-7*c;p,r,c=q,rq,cq;lam=max(lam/5,1e-9)
        if done:break
    n=len(free);s2=c/max(1,len(r)-n);sd={}
    for i,k in enumerate(free):
        e=[0]*n;e[i]=1;sd[k]=math.sqrt(abs(lin(A,e)[i])*s2)
    return p,c,sd
