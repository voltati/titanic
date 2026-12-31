# SPDX-License-Identifier: GPL-3.0-or-later
import re,sys,json,collections
S=sys.argv[1]; segs=[]
for p in re.findall(r'<path ([^>]*)/>',open(S+'/t9.svg').read()):
    if 'transform' not in p: continue
    d=re.search(r' d="([^"]*)"',' '+p).group(1); a=[float(v) for v in re.search(r'matrix\(([^)]*)\)',p).group(1).split(',')]
    n=[float(v) for v in re.findall(r'-?\d+\.?\d*(?:e-?\d+)?',d)]; P=[(a[0]*x+a[2]*y+a[4],a[1]*x+a[3]*y+a[5]) for x,y in zip(n[::2],n[1::2])]
    segs.append(P)
par={}
def f(k):
    while par.setdefault(k,k)!=k: par[k]=par[par[k]]; k=par[k]
    return k
key=lambda q:(round(q[0]*5),round(q[1]*5))
def near(q):
    k=key(q)
    for dx in(0,-1,1):
        for dy in(0,-1,1):
            if (k[0]+dx,k[1]+dy) in par: return (k[0]+dx,k[1]+dy)
    return k
for P in segs:
    ks=[near(q) for q in P]
    for k in ks: f(k)
    for k in ks[1:]: par[f(k)]=f(ks[0])
C=collections.defaultdict(list)
for P in segs: C[f(near(P[0]))].append(P)
out=[]
for c in C.values():
    q=[p for P in c for p in P]; out.append([min(p[0] for p in q),min(p[1] for p in q),max(p[0] for p in q),max(p[1] for p in q),len(c)])
json.dump(out,open(S+'/comp.json','w')); json.dump(segs,open(S+'/segs.json','w'))
small=[o for o in out if o[4]>=6 and 1.2<o[2]-o[0]<20 and 1.2<o[3]-o[1]<20]
print(len(out),len(small)); print(collections.Counter((round(o[2]-o[0],1),round(o[3]-o[1],1),o[4]) for o in small).most_common(40))
# frame ticks: across-page segments touching the base line
t=[P for P in segs if len(P)==2 and abs(P[0][1]-P[1][1])<.05 and 525<min(P[0][0],P[1][0]) and max(P[0][0],P[1][0])<580 and 5<abs(P[0][0]-P[1][0])<20]
ys=sorted(set(round(P[0][1],1) for P in t)); print(len(ys),ys[:6],ys[-6:]); d=[round(b-a,2) for a,b in zip(ys,ys[1:])]; print(d)
