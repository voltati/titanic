#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Measures deck lines on Plate III, on the 1911 profile and on Fig. 14, and compares them with the datum. No fitting of the datum."""
import sys,os,json
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'); sys.path.insert(0,R+'/tools')
import grid
D=json.load(open(R+'/records/datum.json')); K=D['sheer']['k']; ZS={d:v['z_side_ft'] for d,v in D['decks_amidships'].items()}
UP=('boat','A','B','C')
def zs(d,x):
    t=(x-426)/425; k=K['CBA' if d in UP else 'DEFG']; return ZS[d]+(k['fwd'] if t<0 else k['aft'])*t*t
def lines(im,H,x0,x1,zc,slope,half=4,st=.06,flip=False):
    # darkness of each height, following the sheer slope, over the window
    n=160; out=[]; W,Hh=im.size; px=im.load(); k=int(2*half/st)
    for i in range(k+1):
        dz=-half+i*st; s=0; c=0
        for j in range(n):
            x=x0+(x1-x0)*j/(n-1); u,v=grid.ap(H,x,zc+dz+slope*(x-(x0+x1)/2)); u,v=int(round(u)),int(round(v))
            if 0<=u<W and 0<=v<Hh: s+=px[u,v]<128; c+=1
        out.append((dz,s/max(c,1)))
    return out
def peaks(o,th):
    r=[];i=0
    while i<len(o):
        if o[i][1]>=th:
            j=i
            while j+1<len(o) and o[j+1][1]>=th: j+=1
            seg=o[i:j+1]; w=sum(b for _,b in seg); r.append((sum(a*b for a,b in seg)/w,seg[-1][0]-seg[0][0],max(b for _,b in seg))); i=j
        i+=1
    return r
if __name__=='__main__':
    C=grid.Cal(R+'/refs/exterior/cal/elevation.json'); im=C.open().convert('L'); res={}
    for d in ('orlop','G','F','E','D','C','B','A','boat'):
        row=[]
        for x in (20,70,110,150,230,300,400,430,470,540,610,670,730,800,840):
            z=zs(d,x); sl=(zs(d,x+10)-zs(d,x-10))/20; P=peaks(lines(im,C.H,x-14,x+14,z,sl,3.4),.42); row.append((x,[(round(a,2),round(t,2),round(m,2)) for a,t,m in P if t<1.1]))
        res[d]=row
        print(d,' '.join(f"{x}:"+('/'.join(f'{a:+.1f}' for a,_,_ in p) or '-') for x,p in row))
    wl=[]
    for x in range(60,840,60):
        P=peaks(lines(im,C.H,x-12,x+12,34.583,0,2),.6); wl.append(f"{x}:"+'/'.join(f'{a:+.2f}' for a,_,_ in P))
    print('waterline',*wl)
