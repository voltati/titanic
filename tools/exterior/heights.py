# SPDX-License-Identifier: GPL-3.0-or-later
import sys,json,math
sys.path.insert(0,'tools'); import grid
sh=lambda x:(11.5 if x<426 else 4)*((x-426)/425)**2
def rim(x,z): return (x+(z-92.5-sh(x))/6,z)
F=(245.6,363,481.4,597.9)
P={}
P['cobh']=dict(ft=(1629,117),mt=(378,44),f=[(1424,262),(1200,253),(956,244),(697,239)],stem=(1875,427),wl=(1870,533),wz=33.5)
P['port']=dict(ft=(684,62),mt=(1414,575),f=[(907,545),(1083,613),(1218,674),(1317,724)],stem=(152,784),wl=(149,1168),wz=33.7)
P['stern']=dict(ft=(1555,810),mt=(941,160),f=[(1492,995),(1410,938),(1303,868),(1166,781)],ens=(520,1072))
P['so3']=dict(ft=(1310,15),mt=(262,358),f=[(1003,433),(763,476),(566,516),(403,552)],stem=(1773,740),wl=(1753,1022),wz=33.7)
def norm(p,q): return p
def solveH(src,dst,W):
    # ship->px, iterated linear least squares, normalised
    sx=lambda s:((s[0]-430)/430,(s[1]-120)/120); cx=sum(d[0] for d in dst)/len(dst); cy=sum(d[1] for d in dst)/len(dst); k=600
    wt=[1]*len(src)
    for it in range(4):
        R=[];b=[]
        for (s,d,w,ww) in zip(src,dst,wt,W):
            u,v=sx(s); x=(d[0]-cx)/k; y=(d[1]-cy)/k; w*=ww
            R.append([w*a for a in(u,v,1,0,0,0,-u*x,-v*x)]); b.append(w*x); R.append([w*a for a in(0,0,0,u,v,1,-u*y,-v*y)]); b.append(w*y)
        h=grid.lsq(R,b); wt=[1/(h[6]*sx(s)[0]+h[7]*sx(s)[1]+1) for s in src]
    def f(s):
        u,v=sx(s); D=h[6]*u+h[7]*v+1; return ((h[0]*u+h[1]*v+h[2])/D*k+cx,(h[3]*u+h[4]*v+h[5])/D*k+cy)
    return f
def run(rz,fz,mz,show=0,stemz=86,only=None,rx=1/6):
    tot=0;n=0
    for nm,p in P.items():
        if only and nm not in only: continue
        S=[(142+(fz-238.6)/6,fz),(740.5+(mz-238.8)/6,mz)]+[rim(x,rz) for x in F]; D=[p['ft'],p['mt']]+p['f']
        if 'stem' in p: S+=[(0,stemz),(1.5,p['wz'])]; D+=[p['stem'],p['wl']]
        else: S.append((880,79)); D.append(p['ens'])
        f=solveH(S,D,[1]*len(S)); e=[]
        for s,d in zip(S,D):
            a=f(s); g=f((s[0],s[1]+1)); sc=math.hypot(g[0]-a[0],g[1]-a[1]); e.append((round((a[0]-d[0])/sc,1),round((a[1]-d[1])/sc,1)))
        tot+=sum(a*a+b*b for a,b in e); n+=len(e)
        if show: print(nm,e)
    return (tot/n)**.5
print('drawing',run(173,238.6,238.8,1))
best=sorted((run(r,f,m),r,f,m) for r in range(160,184,2) for f in range(222,252,3) for m in range(222,252,3))[:6]; print(best)
for o in P: print(o,sorted((round(run(r,f,m,only=[o]),2),r,f,m) for r in range(160,184,2) for f in range(222,252,3) for m in range(222,252,3))[:3])
_,r,f,m=best[0]; run(r,f,m,1)
print('masts fixed at printed 205 ft above 34.5 ft (z 239.5): best rim per photo, rms ft')
for sz in (84,86,88):
    for o in list(P)+[None]:
        q=min((round(run(r,239.5,239.5,only=[o] if o else None,stemz=sz),2),r) for r in range(158,182)); print('stem head',sz,o or 'all',q)
# rim if the drawing is right about funnels and masts are free
q=min((run(173,f,m),f,m) for f in range(236,264,2) for m in range(236,264,2)); print('rim 173 needs masts',q)
