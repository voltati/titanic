# SPDX-License-Identifier: GPL-3.0-or-later
import sys;sys.path.insert(0,'src/ddeck')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import solve_saloon as S
from cam import *
for s,sb in((9,390.5),(9,392),(9,388.5),(8.25,390.5)):
    b=io.StringIO()
    with contextlib.redirect_stdout(b): p=S.run(False,s,sb)
    print(s,sb,[l for l in b.getvalue().split('\n') if l.startswith('FWD')][0][:420])
    # second row pillar: find X,Y with floor z=0 at (2562,1290), cap at (2562,1021)
    for name,base,cap in(('q2',(2562,1290),(2562,1021)),):
        best=min(((project(p,'w',(X/4,Y/4,0))[0]-base[0])**2+(project(p,'w',(X/4,Y/4,0))[1]-base[1])**2,X/4,Y/4) for X in range(1560,1760) for Y in range(40,180))
        print(name,best,project(p,'w',(best[1],best[2],p['cap'])))
S.json.dump(p,open('parts/ddeck/walker-cam.json','w'),indent=1)
