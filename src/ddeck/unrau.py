# SPDX-License-Identifier: GPL-3.0-or-later
"""unrau.py   ground points of the 1911 reception photograph with the corrected camera. w(px,py,h) gives X and Y at height h, at(px,Y) gives X and h in the plane Y."""
import json,math,sys;sys.path.insert(0,'src/ddeck');from cam import project
p=json.load(open('parts/ddeck/rau-cam-model.json'));cb=lambda y:.25*(1-(y/46)**2)
def inv(px,py,mk):
    a,b=mk[1]
    for _ in range(60):
        f=lambda a,b:project(p,'r',mk[0](a,b));u,v=f(a,b);e=1e-3;ua,va=f(a+e,b);ub,vb=f(a,b+e);A,B,C,D=(ua-u)/e,(ub-u)/e,(va-v)/e,(vb-v)/e;d=A*D-B*C
        if abs(d)<1e-12:return None
        s=max(-4,min(4,((px-u)*D-(py-v)*B)/d));t=max(-4,min(4,((py-v)*A-(px-u)*C)/d));a+=s;b+=t
        if abs(s)+abs(t)<1e-6:break
    return a,b
c0=cb(p['r.y'])
w=lambda px,py,h:inv(px,py,(lambda x,y:(x,y,h+cb(y)-c0),(327.,25.)))
at=lambda px,py,Y:inv(px,py,(lambda x,z:(x,Y,z+cb(Y)-c0),(327.,3.)))
