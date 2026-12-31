# SPDX-License-Identifier: GPL-3.0-or-later
"""Project ship foot grids onto the same planes in the source and viewer render."""
import sys,json,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
sys.path.append('src/ddeck')
from cam import project
from cameras import deck
defs={
 'H1546':('lounge','lounge','r',[
 ('aft wall',(471.6,-25,0),(0,1,0),(0,0,1),15,11),
 ('bookcase',(453.25,-5,0),(0,1,0),(0,0,1),10,11),
 ('floor',(425,-20,0),(1,0,0),(0,1,0),20,30),
 ('oval plane',(430,-5,12.25),(1,0,0),(0,1,0),17,10)]),
 'F79':('lounge','fig79','t',[
 ('first bay',(426.1,31.5,0),(1,0,0),(0,0,1),11,11),
 ('columns',(420.7,9.8,0),(1,0,0),(0,0,1),21,11),
 ('floor',(418,0,0),(1,0,0),(0,1,0),30,25)]),
 'F81':('reading','reading','s',[
 ('bow',(394,-30.88,0),(1,0,0),(0,0,1),8,11),
 ('forward screen',(386,-28,0),(0,1,0),(0,0,1),10,11),
 ('floor',(390,-25,0),(1,0,0),(0,1,0),20,30)])}
for view in sys.argv[1:]:
    folder,file,k,planes=defs[view]
    p=json.load(open('parts/adeck/'+file+'-cam.json'))
    dir=Path('reviews/adeck-crops')/folder
    pair=Image.open(dir/(view+'-pair.png')).convert('RGB')
    w,h=pair.width,pair.height//2
    W,H=json.load(open('parts/adeck/cameras.json'))[view]['size']
    def pr(q):
        x,y,z=q
        u,v=project(p,k,(x,y,z+deck(x,y)-deck(p[k+'.x'],p[k+'.y'])))
        return (u*w/W,v*h/H)
    for step in (1,5):
        im=pair.copy()
        for row in (0,h):
            part=im.crop((0,row,w,row+h))
            draw=ImageDraw.Draw(part,'RGBA')
            for n,(name,a,u,v,L,M) in enumerate(planes):
                col=[(255,191,0),(0,201,255),(63,240,100),(242,111,250)][n]
                xy=lambda i,j:pr([a[b]+i*u[b]+j*v[b] for b in range(3)])
                for count,fn in [(L,lambda i:[xy(i,0),xy(i,M)]),(M,lambda j:[xy(0,j),xy(L,j)])]:
                    for i in sorted(set(range(0,count,step))|{count}):
                        draw.line(fn(i),fill=(*col,170 if i%5==0 else 68),width=2 if i%5==0 else 1)
                draw.text((10,12+16*n),f'{name}, origin {a}, {step} ft',fill=col,stroke_width=2,stroke_fill='black')
            im.paste(part,(0,row))
        im.save(dir/f'{view}-{step}ft.png')
