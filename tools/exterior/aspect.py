# SPDX-License-Identifier: GPL-3.0-or-later
# vertical/horizontal scale of each photo from the plane-to-image rotation constraint, as a function of focal length
import sys,math; sys.argv=['x']; exec(open('tools/exterior/heights.py').read().split("print('drawing'")[0])
SZ={'cobh':(1920,(987-75)),'port':(1701,1409),'stern':(3000,2261)}; OFF={'cobh':(960,(1975/2-75)),'port':(850,704),'stern':((3000-250),(2261-100))}
OFF={'cobh':(960,987.5/1-75-0),'port':(850,704),'stern':(1500-250,1131-100)}
def H(o,r,f,m):
    p=P[o]; S=[(142+(f-238.6)/6,f),(740.5+(m-238.8)/6,m)]+[rim(x,r) for x in F]; D=[p['ft'],p['mt']]+p['f']
    if 'stem' in p: S+=[(0,86),(1.5,p['wz'])]; D+=[p['stem'],p['wl']]
    else: S.append((880,79)); D.append(p['ens'])
    return solveH(S,D,[1]*len(S))
for o,(r,m) in {'cobh':(165,239),'port':(166,239),'stern':(164,239)}.items():
    f=H(o,r,m,m); cx,cy=OFF[o]
    # recover homogeneous columns numerically: fit 3x3 exactly from 4 points
    pts=[(100,60),(800,60),(800,220),(100,220)]; R=[];b=[]
    for X,Z in pts:
        x,y=f((X,Z)); x-=cx;y-=cy; u,v=X/100,Z/100
        R.append([u,v,1,0,0,0,-u*x,-v*x]);b.append(x);R.append([0,0,0,u,v,1,-u*y,-v*y]);b.append(y)
    h=grid.solve(R,b)+[1]; h1=(h[0],h[3],h[6]);h2=(h[1],h[4],h[7])
    W=(1920,1701,3000)[('cobh','port','stern').index(o)]
    num=h1[0]*h2[0]+h1[1]*h2[1]; den=h1[2]*h2[2]; print(o,'f from orthogonality', (-num/den)**.5/W if num*den<0 else None, end='  ')
    for q in(1,1.25,1.5,2,2.5,3,4,6):
        F2=(q*W)**2; s=math.sqrt((h2[0]**2+h2[1]**2+F2*h2[2]**2)/(h1[0]**2+h1[1]**2+F2*h1[2]**2)); print(f'f/W={q}: true z scale x{s:.3f}',end='; ')
    print()
