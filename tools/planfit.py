# SPDX-License-Identifier: GPL-3.0-or-later
"""planfit.py: calibrate each deck strip of Shipbuilder 1911 Plates III-V. Writes refs/below/grid/calib.json.
Decks T O G F E: piecewise linear between the bulkhead lines found on the plate. Decks D C B A BOAT: least squares line
through the stem, the stair and lift wells and the boiler casings, which are vertical shafts shared with E and B.
Bow is to the right on the plates, so X falls as px rises. Y = (py - centreline)/scale, starboard is down."""
import json,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BK=dict(A=46.5,B=93,C=144,D=195,E=249,F=306,G=363,H=420,J=480,K=516,L=585,M=642,N=705,O=759,P=816.5)
SRC=dict(BOAT=(317,2600,2930,8650,4250),A=(317,2000,4260,8650,5460),B=(319,300,400,10750,1600),C=(319,300,1700,10750,2900),D=(319,400,2920,10750,4100),E=(319,500,4200,10650,5420),F=(321,400,440,10450,1640),G=(321,400,1750,10450,2900),O=(321,400,3000,10450,4160),T=(321,400,4340,10350,5500))
PW=dict(T=dict(A=9752,B=9209,C=8617,D=8025.8,E=7384,F=6727,G=6068.1,H=5410.5,J=4718.7,K=4300,L=3511.4,M=2839.8,N=2098.2,O=1466),
 O=dict(B=9286,C=8680.6,D=8086.9,E=7450,F=6786,G=6124,H=5466,J=4768,K=4357,L=3561,N=2156.5,O=1524),
 G=dict(A=9859,C=8723.1,D=8125,E=7487,F=6819,G=6161,H=5495,J=4798,K=4385,L=3597,M=2898,N=2178,O=1551.7),
 F=dict(A=9862,C=8728,D=8130.7,E=7488,H=5497.6,J=4795,K=4379,L=3598,M=2914,N=2173,O=1533),
 E=dict(K=4541,L=3739.6,M=3072,N=2333,O=1697.1,P=1040,stem=10560))
STEM=1.0
# shafts, X measured on B (B itself is set by the overall length, stem 0 to stern 882.75) and E/F
SH=dict(st2a=723.5,lift2=652.0,c1f=462.6,c2a=378.2,c2f=345.7,c3a=261.0,c3f=228.3)
LS=dict(B=dict(stem=(10680,0),stern=(380,882.75),st2a=2235,lift2=3082,c1f=5283,c2a=6267,c2f=6647,c3a=7634,c3f=8016),
 C=dict(stem=(10626,.4),st2a=2235,lift2=3076,c1f=5273,c2a=6253,c2f=6633,c3a=7602,c3f=7986),
 D=dict(stem=(10600,.7),st2a=2238,lift2=3075,c2a=6226,c2f=6626,c3a=7580,c3f=7974),
 A=dict(lift2=3092,c1f=5264,c2a=6253,c2f=6639,c3a=7611,c3f=7989),BOAT=dict(lift2=3106,c1f=5284,c2a=6277,c2f=6665,c3a=7639,c3f=8021))
def lsq(pts):
    n=len(pts); mx=sum(p for p,_ in pts)/n; my=sum(x for _,x in pts)/n
    b=sum((p-mx)*(x-my) for p,x in pts)/sum((p-mx)**2 for p,_ in pts); return my-b*mx,b
def lines(d):
    j=json.load(open(f'{R}/refs/below/walls/{d}.json')); cl=[]
    for s in sorted(j['v'],key=lambda s:s['c']):
        L=s['b']-s['a']
        if cl and s['c']-cl[-1][0]<6: cl[-1][1]+=L; cl[-1][2]=max(cl[-1][2],s['t'])
        else: cl.append([s['c'],L,s['t']])
    return cl
def centre(d):
    """centreline from the long dash-dot strokes: lsq on horizontal strokes near the middle, refined 4 times"""
    p,x0,y0,x1,y1=SRC[d]; H=json.load(open(f'{R}/refs/below/walls/{d}.json'))['h']
    best=None
    for c0 in range(y0+300,y1-300,8):
        for sl in (-6e-3,-4e-3,-2e-3,0,2e-3):
            S=[h for h in H if abs(h['c']-(c0+sl*((h['a']+h['b'])/2-(x0+x1)/2)))<7 and h['b']-h['a']>60 and h['t']<8]
            w=sum(h['b']-h['a'] for h in S)
            if S and (best is None or w>best[0]): best=(w,c0,sl)
    w,c0,sl=best; c0-=sl*(x0+x1)/2
    for tol in (10,8,6,6):
        S=[h for h in H if abs(h['c']-(c0+sl*(h['a']+h['b'])/2))<tol and h['b']-h['a']>60 and h['t']<8]
        c0,sl=lsq([((h['a']+h['b'])/2,h['c']) for h in S for _ in range((h['b']-h['a'])//40)])
    r=(sum((h['c']-c0-sl*(h['a']+h['b'])/2)**2 for h in S)/len(S))**.5
    return c0,sl,r,len(S)
class Map:
    def __init__(s,c):
        s.c=c; s.A=sorted(map(tuple,c['anchors_px_x'])) ; s.k=c['px_per_ft']
    def x(s,p):
        c=s.c
        if c['model']=='linear': return c['a']+c['b']*p
        A=s.A
        if p<=A[0][0]: return A[0][1]+(A[0][0]-p)/s.k
        if p>=A[-1][0]: return A[-1][1]-(p-A[-1][0])/s.k
        for (p0,x0),(p1,x1) in zip(A,A[1:]):
            if p<=p1: return x0+(x1-x0)*(p-p0)/(p1-p0)
    def px(s,x):
        lo,hi=0,12000
        for _ in range(40):
            m=(lo+hi)/2
            if s.x(m)>x: lo=m
            else: hi=m
        return lo
    def cy(s,p): return s.c['cl0']+s.c['cl1']*p
    def ship(s,p,q): return s.x(p),(q-s.cy(p))/s.k
def load(): return {d:Map(c) for d,c in json.load(open(f'{R}/refs/below/grid/calib.json')).items() if d!='_note'}
if __name__=='__main__':
    out={'_note':__doc__}
    for d in SRC:
        if d in PW:
            an={k:(p,STEM if k=='stem' else BK[k]) for k,p in PW[d].items()}
        else: an={k:(v if isinstance(v,tuple) else (v,SH[k])) for k,v in LS[d].items()}
        a,b=lsq(list(an.values())); res={k:round(a+b*p-x,2) for k,(p,x) in an.items()}
        c0,sl,r,n=centre(d)
        out[d]=dict(plate=f'refs/below/plates/p{SRC[d][0]}.png',box=SRC[d][1:],model='piecewise' if d in PW else 'linear',a=a,b=b,px_per_ft=round(-1/b,3),anchor_names=list(an),anchors_px_x=list(an.values()),
          linear_residual_ft=res,linear_rms_ft=round((sum(v*v for v in res.values())/len(res))**.5,2),cl0=c0,cl1=sl,cl_rms_px=round(r,1),cl_strokes=n)
        print(d,out[d]['px_per_ft'],out[d]['linear_rms_ft'],res,'CL',round(c0),round(sl,5),round(r,1),n)
    json.dump(out,open(f'{R}/refs/below/grid/calib.json','w'),indent=1)
