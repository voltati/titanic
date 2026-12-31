# SPDX-License-Identifier: GPL-3.0-or-later
"""unproj(px,py,h=.. | u=..) in 1550 px photo pixels -> (u,y,h) in feet on that plane, from the solved Rau camera."""
import json,os
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))+'/'; os.chdir(R)
exec(open('src/stair/solve_photos.py').read().split("if __name__")[0])
P=json.load(open('parts/stair-cameras.json'))['params'];K=json.load(open('src/stair/dims.json'));S=1550/3888
def pr(u,y,h): a=proj(P,'rau',(u*2,y*2,h*2));return a[0]*S,a[1]*S
def unproj(x,y,h=None,u=None,g=(6,0)):
    a,b=g
    f=(lambda a,b:pr(a,b,h)) if h is not None else (lambda a,b:pr(u,a,b))
    for _ in range(60):
        c=f(a,b);d=1e-3;ca=f(a+d,b);cb=f(a,b+d)
        A,B,C,D=(ca[0]-c[0])/d,(cb[0]-c[0])/d,(ca[1]-c[1])/d,(cb[1]-c[1])/d;t=A*D-B*C
        ex,ey=x-c[0],y-c[1];s=min(1,2/(abs((D*ex-B*ey)/t)+abs((A*ey-C*ex)/t)+1e-9))
        a+=s*(D*ex-B*ey)/t;b+=s*(A*ey-C*ex)/t
    return (a,b,h) if h is not None else (u,a,b)
