# SPDX-License-Identifier: GPL-3.0-or-later
import sys;sys.path.insert(0,'src/ddeck')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import solve_saloon as S
    p=S.run(False,9,388.5)
from cam import *
import json;json.dump(p,open('parts/ddeck/walker-cam.json','w'),indent=1)
from PIL import Image,ImageDraw
im=Image.open('refs/rooms/ddeck/walker-saloon.jpg').convert('RGB').resize((2048,1513));d=ImageDraw.Draw(im)
def L(a,b,c):
    u,v=project(p,'w',a),project(p,'w',b);d.line([u[0]/2,u[1]/2,v[0]/2,v[1]/2],fill=c,width=2)
for X in(397,406,415,424,433,442):
    for Y,c in((10.7,'red'),(-10.7,'red'),(29.2,'yellow'),(20,'cyan')):
        L((X,Y,0),(X,Y,6.85),c);u=project(p,'w',(X,Y,6.85));d.text((u[0]/2,u[1]/2-12),f'{X},{Y}',fill=c)
for Y in(29.2,46):
    L((391,Y,6.85),(442,Y,6.85),'lime' if Y>40 else 'yellow');L((391,Y,0),(442,Y,0),'lime' if Y>40 else 'yellow')
L((406,29.2,0),(406,46,0),'orange');L((406,29.2,7),(406,46,7),'orange')
for z in(8,9,9.5): L((388.5,-10.4,z),(388.5,10.4,z),'white')
im.save(sys.argv[1])
