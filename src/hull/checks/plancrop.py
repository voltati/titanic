#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
# plancrop.py DECK X0 X1 Y0 Y1 OUT.png [scale]  Part of a deck plan with a 10 ft grid (5 ft thin). Forward is right.
import sys
from PIL import Image,ImageDraw
d,x0,x1,y0,y1,out=sys.argv[1],*map(float,sys.argv[2:6]),sys.argv[6]; k=float(sys.argv[7]) if len(sys.argv)>7 else 1.6
im=Image.open(f'refs/below/plans/PLAN-{d}.png').convert('L').crop((int(8880-10*x1),int(520+10*y0),int(8880-10*x0),int(520+10*y1)))
im=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS).convert('RGB'); D=ImageDraw.Draw(im)
x=5*int(x0/5)
while x<=x1:
    p=(x1-x)*10*k; m=x%10==0; D.line([(p,0),(p,im.height)],fill=(230,60,60) if m else (250,190,190)); 
    if m: D.text((p+2,2),str(int(x)),fill=(200,0,0))
    x+=5
y=5*int(y0/5)-5
while y<=y1:
    p=(y-y0)*10*k; m=y%10==0; D.line([(0,p),(im.width,p)],fill=(60,90,230) if m else (190,200,250))
    if m: D.text((2,p+1),str(int(y)),fill=(0,0,200))
    y+=5
im.save(out)
