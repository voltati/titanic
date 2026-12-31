# SPDX-License-Identifier: GPL-3.0-or-later
"""Olympic, Shipbuilder 1911 Fig 79. Crop 1104x1826+225+86, clockwise 90 degrees. Planes in ship feet."""
import sys,json,math
sys.path.append('src/ddeck')
from cam import project,solve
p=dict(zip(['t.'+k for k in 'x y z h pitch roll f cx cy'.split()],[425,-11,5,255,0,0,1000,913,552]))
o=[]
def a(n,q,x,y=None,s=7):o.append(('t',n,lambda p:q,x,y,s))
a('forward column',(420.7,9.8,10.8),421,299)
a('after column',(441.1,9.8,10.8),1284,318)
a('forward screen',(420.9,18.75,10.8),469,383,10)
a('centre screen',(442,18.75,10.8),1064,385)
a('casing',(449.7,10.2,10.8),1517,321,12)
a('bay 1 forward oval',(429.07,31.5,9.12),636,463)
a('bay 1 after oval',(434.13,31.5,9.12),742,463)
a('forward alcove',(416.4,28.1,9.12),372,448,10)
a('forward window',(424.75,29.8,8.48),545,478)
a('after window',(438.6,29.8,8.48),846,470)
a('second bay',(459.3,29.8,8.48),1190,467,10)
a('beam boss',(431.45,9.8,10.8),879,310,15)
a('end medallion',(425.4,0,11.1),594,165,18)
a('ceiling centre',(438.4,0,12.25),1264,136,30)
a('centre pier dado',(442,18.75,3.17),1064,605)
a('bay dado',(431.6,31.5,3.17),None,587,10)
a('aft column dado',(441.1,9.8,3.17),1286,625,12)
pri=[('t.pitch',0,1.5),('t.roll',0,.5),('t.z',5,.7),('t.cx',913,170),('t.cy',552,120)]
# Use structural controls. Keep the unverified casing corner, second bay, ceiling and screen trim as checks.
controls=[0,1,3,5,6,7,8,9,14,15,16]
q,c,sd=solve(p,list(p),[o[i] for i in controls],pri)
print(q,sd)
err=[]
for i,(_,n,fn,u,v,s) in enumerate(o):
    x,y=project(q,'t',fn(q));d=[round(a-b,2) for a,b in [(x,u),(y,v)] if b is not None];print(n,u,v,d,'control' if i in controls else 'check');err+=d if i in controls else []
print('rms',math.sqrt(sum(x*x for x in err)/len(err)))
json.dump(q,open('parts/adeck/fig79-cam.json','w'),indent=1)
