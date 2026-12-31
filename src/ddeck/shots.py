#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""shots.py NAME...  viewer pictures at the cameras of views.json, plus rau and wal. Output renders/ddeck/v-NAME.png"""
import json,math,os,subprocess,sys
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));os.chdir(R);F=.3048
exec(open('src/ddeck/finish.py').read().split("import math\n")[1].split("have=")[0]) if 0 else None
d=json.load(open('records/datum.json'));k=d['sheer']['k']['DEFG'];a=d['decks_amidships']['D']
def pt(x,y,h):
    t=(x-426)/425;z=a['z_side_ft']+(k['fwd'] if x<426 else k['aft'])*t*t+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2);return [x*F,y*F,(z+h)*F]
V=json.load(open('src/ddeck/views.json'));J=[]
for n in sys.argv[1:]:
    if n in('rau','wal'):
        c,W,H,o,f=('r',3874,2831,(1500,1096),'rau-cam-model')if n=='rau' else('w',4096,3026,(1500,1108),'walker-cam')
        p=json.load(open(f'parts/ddeck/{f}.json'));q=lambda s:p[c+'.'+s];h,pi=math.radians(q('h')),math.radians(q('pitch'));P=pt(q('x'),q('y'),q('z'));sl=(pt(q('x')+1,0,0)[2]-pt(q('x'),0,0)[2])/F
        v=[-math.cos(h)*math.cos(pi),-math.sin(h)*math.cos(pi),math.sin(pi)];v[2]+=sl*v[0]
        J.append({'camera':{'position':P,'target':[P[i]+10*v[i] for i in range(3)],'fovY':2*math.degrees(math.atan(H/2/q('f'))),'roll':q('roll'),'shift':[q('cx')/W-.5,q('cy')/H-.5]},'size':'%dx%d'%o,'out':f'{R}/renders/ddeck/v-{n}.png'});continue
    A,B,*r=V[n];lens=r[0] if r else 22;w,h=(r[1],r[2]) if len(r)>2 else (1200,800)
    J.append({'camera':{'position':pt(*A),'target':pt(*B),'fovY':2*math.degrees(math.atan(18/lens*h/w)),'roll':0,'shift':[0,0]},'size':f'{w}x{h}','out':f'{R}/renders/ddeck/v-{n}.png'})
json.dump(J,open('parts/ddeck/shots.json','w'))
sys.exit(subprocess.call(['../tools/bk','--run','env','SHIP_BUILD=../parts/ddeck/view','node','shot.mjs','--data',os.environ.get('DATA','ddeck'),'--batch','../parts/ddeck/shots.json'],cwd='viewer'))
