# SPDX-License-Identifier: GPL-3.0-or-later
"""Rau camera against the built 9 ft pillar grid, with the deck camber and with the measured edges on the near faces of the pillars.
Camera, soffit height and pedestal height move. Writes parts/ddeck/rau-cam-model.json for the renders."""
import sys,json;sys.path.insert(0,'src/ddeck');from solve_reception import *
p0=json.load(open('parts/ddeck/rau-cam.json'));p=dict(p0);p.update(x1=332.4,x2=323.4,x3=332.4,yn=31,y2=10.6,sof=8.72,led=2.72)
near={'sof':.47,'led':.61,'floor':.47};cb=lambda y:.25*(1-(y/46)**2)
def wrap(n,fn):
    d=near.get(n.split()[-1],0)
    def f(p):
        x,y,h=fn(p);y+=d;return x,y,h+cb(y)-cb(p['r.y'])
    return f
o=[(c,n,wrap(n,f),a,b,s) for c,n,f,a,b,s in ob if n not in('newel','fwd post','white post 18')];fr=['r.'+k for k in('x','y','z','h','pitch','roll','f','cx','cy')]
free=fr+['xp','sof','led']
p,c,sd=solve(p,free,o,[('r.cx',1937,150),('r.cy',1415,250),('r.roll',0,1),('xp',323.3,.7)])
for c_,n,fn,a,b,s in o:
    u=project(p,'r',fn(p));print(n,[round(u[0]-(a or u[0]),1),round(u[1]-(b or u[1]),1)],end='; ')
print({k:(round(v,2),round(sd.get(k,0),2)) for k,v in p.items()});json.dump(p,open('parts/ddeck/rau-cam-model.json','w'),indent=1)
