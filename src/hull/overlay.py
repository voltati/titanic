#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""overlay.py CAL.json u0 v0 u1 v1 pxperft OUT.png KEY   Draws model outlines (renders/hull/lines.json) over a rectified private reference crop. KEY: profile, section, plan:<deck>"""
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import ref
from PIL import ImageDraw
a=sys.argv; u0,v0,u1,v1,s=map(float,a[2:7]); im=ref.crop(a[1],u0,v0,u1,v1,s).convert('RGB'); d=ImageDraw.Draw(im)
J=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../renders/hull/lines.json'))); k=a[8].split(':'); L=J[k[0]] if len(k)<2 else J['plan'][k[1]]
for l in L: d.line([((x-u0)*s,(y-v0)*s if k[0]=='plan' else (v1-y)*s) for x,y in l['p']],fill={'red':(230,0,0),'blue':(0,60,255),'green':(0,150,40),'orange':(255,120,0)}[l['c']],width=2)
im.save(a[7]); print(a[7],im.size)
