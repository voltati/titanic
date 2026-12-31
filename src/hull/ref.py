#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Rectified crop of a calibrated reference with a fine labelled grid, for private measuring.
ref.py CAL.json u0 v0 u1 v1 pxperft OUT.png [step]
u always grows to the right. v grows up for PROFILE and SECTION, down for PLAN."""
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../tools'))
import grid
from PIL import Image,ImageDraw
def crop(cal,u0,v0,u1,v1,s,step=10):
    C=grid.Cal(cal); W,H=round((u1-u0)*s),round((v1-v0)*s); plan=C.kind()=='plan'
    O=[[s,0,-u0*s],[0,s,-v0*s],[0,0,1]] if plan else [[s,0,-u0*s],[0,-s,v1*s],[0,0,1]]
    T=grid.mul(C.H,grid.inv(O)); k=T[2][2]; c=[T[0][0]/k,T[0][1]/k,T[0][2]/k,T[1][0]/k,T[1][1]/k,T[1][2]/k,T[2][0]/k,T[2][1]/k]
    im=C.open().transform((W,H),Image.PERSPECTIVE,c,Image.BICUBIC,fillcolor=(210,210,210)); d=ImageDraw.Draw(im); f=grid.font(13)
    x=-(-u0//step)*step
    while x<=u1:
        p=(x-u0)*s; d.line([(p,0),(p,H)],fill=(230,60,60) if x%50==0 else (255,170,170)); d.text((p+2,1),f'{x:g}',fill=(200,0,0),font=f); x+=step
    y=-(-v0//step)*step
    while y<=v1:
        p=(y-v0)*s if plan else (v1-y)*s; d.line([(0,p),(W,p)],fill=(60,60,230) if y%50==0 else (170,170,255)); d.text((2,p-14),f'{y:g}',fill=(0,0,200),font=f); y+=step
    return im
if __name__=='__main__':
    a=sys.argv; im=crop(a[1],*map(float,a[2:7]),float(a[8]) if len(a)>8 else 10); im.save(a[7]); print(a[7],im.size)
