#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Quarter sawn oak of the lounge, drawn: fine straight grain, soft bands, pale ray flecks, no strong stripe. Structure after photograph H1546, where the
oak is pale and quiet. The honey tone is a choice (conf D): the panelling at the White Swan Hotel is brown today, but it has aged and may be restored.
One picture covers 3.6 by 11.8 ft and repeats without a seam. tools/bk --run python3 src/adeck/tex4.py"""
import random,os,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));random.seed(11);W=1024
im=Image.new('L',(W,W),128);d=ImageDraw.Draw(im,'L')
# soft bands of growth: sums of whole waves, so that the edges meet
ph=[(k,random.random()*6.28,1/k**.5) for k in(3,5,8,13,21,34,55)]
band=[128+7*sum(a*math.sin(2*math.pi*k*x/W+p) for k,p,a in ph) for x in range(W)]
px=im.load()
for x in range(W):
    for y in range(W):px[x,y]=int(band[int(x+3*math.sin(2*math.pi*y/W+x*.01*0))%W])
def stroke(l,x,y,dx,dy,c,w):
    for ox in(-W,0,W):
        for oy in(-W,0,W):
            if -90<x+ox<W+90 and -300<y+oy<W+300:l.line([x+ox,y+oy,x+ox+dx,y+oy+dy],fill=c,width=w)
pores=Image.new('L',(W,W),128);p=ImageDraw.Draw(pores)
for i in range(5200):stroke(p,random.randrange(W),random.randrange(W),random.choice((-1,0,0,1)),random.randint(25,140),random.randint(102,120),1)
ray=Image.new('L',(W,W),128);r=ImageDraw.Draw(ray)
for i in range(420):
    x,y=random.randrange(W),random.randrange(W);n=random.randint(14,52);stroke(r,x,y,n,random.randint(-9,9),random.randint(140,152),random.choice((1,2,2,3)))
ray=ray.filter(ImageFilter.GaussianBlur(1.2));pores=pores.filter(ImageFilter.GaussianBlur(.5))
g=ImageChops.add(ImageChops.add(im,pores,1,-128),ray,1,-128)
def tone(c,k):return g.point(lambda v:max(0,min(255,int(c*(1+(v-122)/128*k)))))
oak=Image.merge('RGB',(tone(190,.8),tone(154,.95),tone(104,1.15)))
oak.save('parts/adeck/tex/oak.jpg',quality=93)
# Darker recessed soffit in H1546. Shade uncertain.
Image.merge('RGB',(tone(139,.7),tone(107,.85),tone(71,.98))).save('parts/adeck/tex/soffit.jpg',quality=93)
