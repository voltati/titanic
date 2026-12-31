#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Drawn textures of the reading room. Cut glass bowl after figure 81 (Olympic). Carpet mottle and tone are a choice (D). tools/bk --light python3 src/adeck/reading-tex.py"""
import os,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));random.seed(81)
W,H=1024,512
im=Image.new('RGB',(W,H),(206,196,174));d=ImageDraw.Draw(im)
for c in range(24):
    x=(c+.5)*W/24
    d.line([(x+W/48,0),(x+W/48,H)],fill=(140,128,104),width=7)
    y=150.
    while y<H-20:
        k=1-(y-150)/(H-150)*.55;r=12*k
        d.ellipse([x-r*.8,y-r,x+r*.8,y+r],fill=(72,62,46));d.ellipse([x-r*.3,y-r*.6,x+r*.2,y-r*.1],fill=(252,246,228))
        y+=r*2.7
# dark band of ornament under the rim: the top of the picture is the rim
d.rectangle([0,0,W,112],fill=(58,46,32))
for c in range(32):
    x=(c+.5)*W/32
    d.ellipse([x-13,34,x+13,80],outline=(176,148,96),width=5);d.ellipse([x+11,50,x+21,64],fill=(176,148,96))
d.line([(0,12),(W,12)],fill=(170,142,92),width=6);d.line([(0,104),(W,104)],fill=(170,142,92),width=6)
im.save('parts/adeck/tex/reading-bowl.jpg',quality=92)
# carpet: low contrast mottle that repeats without a seam
S=512
def noise(cell):
    n=S//cell;a=Image.new('L',(n,n));a.putdata([random.randrange(256) for _ in range(n*n)])
    t=Image.new('L',(n*3,n*3))
    for i in range(3):
        for j in range(3):t.paste(a,(i*n,j*n))
    return t.resize((S*3,S*3),Image.BICUBIC).crop((S,S,S*2,S*2))
g=Image.blend(Image.blend(noise(64),noise(16),.45),noise(4),.4)
def tone(c):return g.point(lambda v:max(0,min(255,int(c+(v-128)*.34))))
Image.merge('RGB',(tone(112),tone(80),tone(80))).save('parts/adeck/tex/reading-carpet.jpg',quality=90)
