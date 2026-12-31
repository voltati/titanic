# SPDX-License-Identifier: GPL-3.0-or-later
# python3 src/hull/plancut.py PLAN x0 x1 y0 y1 scale out   Private measuring crop of a straightened plan with a 10 ft grid. Bow to the right.
import sys; from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS=None
n,x0,x1,y0,y1,s,o=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
im=Image.open(f'refs/below/plans/PLAN-{n}.png').convert('L'); c=im.crop((int((888-x1)*10),int((y0+52)*10),int((888-x0)*10),int((y1+52)*10))).resize((int((x1-x0)*s),int((y1-y0)*s)),Image.LANCZOS).convert('RGB'); d=ImageDraw.Draw(c)
g=5 if s>=10 else 10
for x in range(int(x0//g)*g,int(x1)+1,g):
    u=(x1-x)*s; d.line((u,0,u,c.height),fill=(255,90,90) if x%10==0 else (255,205,205)); 
    if x%10==0: d.text((u+2,2),str(x),fill=(200,0,0))
for y in range(int(y0//g)*g,int(y1)+1,g):
    v=(y-y0)*s; d.line((0,v,c.width,v),fill=(90,90,255) if y%10==0 else (205,205,255)); d.text((2,v+1),str(y),fill=(0,0,200))
c.save(o)
