#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Flat textures for the corridor, reading room and later rooms, all drawn. The chintz follows figure 81 of The Shipbuilder, 1911: branches with blossoms on a pale ground, colours are choices. tools/bk --run python3 src/adeck/tex2.py"""
import os,random,math
from PIL import Image,ImageDraw,ImageChops,ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));O='parts/adeck/tex/';random.seed(4)
def grain(im,n=16,b=1):
    z=Image.effect_noise(im.size,n).filter(ImageFilter.GaussianBlur(b)).point(lambda v:max(0,min(255,226+(v-128))));return ImageChops.multiply(im,Image.merge('RGB',(z,)*3))
# lino tiles, 18 inches, red and cream. 2 x 2 tiles in the picture
im=Image.new('RGB',(1024,1024));d=ImageDraw.Draw(im)
for i in range(2):
    for j in range(2):d.rectangle([i*512,j*512,i*512+511,j*512+511],fill=(126,48,38) if (i+j)%2 else (222,208,180))
for v in(0,512):d.line([(v,0),(v,1024)],fill=(70,48,40),width=3);d.line([(0,v),(1024,v)],fill=(70,48,40),width=3)
grain(im).save(O+'lino.jpg',quality=88)
# chintz, wraps in both directions, drawn 3 x too large
S=3;W,H=512,680;im=Image.new('RGB',(W*S,H*S),(234,226,204));d=ImageDraw.Draw(im)
def rep(P,fn):
    for ox in(-W,0,W):
        for oy in(-H,0,H):
            Q=[((x+ox)*S,(y+oy)*S) for x,y in P]
            if max(q[0] for q in Q)>-60 and min(q[0] for q in Q)<W*S+60 and max(q[1] for q in Q)>-60 and min(q[1] for q in Q)<H*S+60:fn(Q)
def leaf(x,y,a,L,w,c,v=None):
    P=[]
    for s in(1,-1):
        for i in range(13):
            t=i/12 if s>0 else 1-i/12;b=w*math.sin(math.pi*t**.8);P.append((x+math.cos(a)*L*t-math.sin(a)*b*s,y+math.sin(a)*L*t+math.cos(a)*b*s))
    rep(P,lambda Q:d.polygon(Q,fill=c))
    if v:rep([(x+math.cos(a)*L*t,y+math.sin(a)*L*t) for t in(.1,.9)],lambda Q:d.line(Q,fill=v,width=S))
def flower(x,y,r,c,e,n=6):
    a0=random.random()*6
    for i in range(n):leaf(x,y,a0+i*2*math.pi/n,r,r*.36,c,e)
    for i in range(n):leaf(x,y,a0+.5+i*2*math.pi/n,r*.6,r*.22,e)
    rep([(x-r*.16,y-r*.16),(x+r*.16,y+r*.16)],lambda Q:d.ellipse([*Q[0],*Q[1]],fill=(206,168,78)))
G=[(96,112,66),(122,134,84),(80,96,62)];R=[((178,72,80),(214,130,128)),((196,108,104),(226,164,150)),((112,122,150),(160,168,186))]
for x0,ph,sg in((120,0,1),(376,2.2,-1)):
    P=[(x0+62*math.sin(y/H*2*math.pi+ph)+10*math.sin(y/H*6*math.pi),y) for y in range(0,H+1,8)]
    rep(P,lambda Q:d.line(Q,fill=(112,84,56),width=5*S,joint='curve'))
    for k in range(6):
        i=(5+k*14)%len(P);x,y=P[i];s=sg*(1 if k%2 else -1);a=-math.pi/2+s*1.0;T=[(x+math.cos(a+s*.5*t)*70*t,y+math.sin(a+s*.5*t)*70*t) for t in [j/8 for j in range(9)]]
        rep(T,lambda Q:d.line(Q,fill=(112,84,56),width=3*S,joint='curve'))
        for j in(3,5,7):leaf(*T[j],a+s*(.9 if j%2 else -.7),34,8,G[(k+j)%3],(160,168,112))
        c,e=R[k%3];flower(*T[8],30-5*(k%3),c,e)
        leaf(x,y,a+s*2.2,40,9,G[k%3],(160,168,112));leaf(x,y,-math.pi/2-s*.5,36,8,G[(k+1)%3],(160,168,112))
grain(im.resize((W,H),Image.LANCZOS),14,.8).save(O+'chintz.jpg',quality=90)
