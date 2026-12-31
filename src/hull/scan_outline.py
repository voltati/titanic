#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Reads the deck edge of the forecastle and poop on Plate IV (planB.json) and writes src/hull/deck-edge.json (ft)."""
import sys,os,json
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); sys.path.insert(0,R+'/tools'); import grid
C=grid.Cal(R+'/refs/exterior/cal/planB.json'); im=C.open().convert('L'); px=im.load(); W,H=im.size
def edge(x,sg,lo,hi):
    y=hi
    while y>lo:                       # from outside inwards to the first dark run
        u,v=grid.ap(C.H,x,sg*y); u=int(round(u)); v=int(round(v))
        if 0<=u<W and 0<=v<H and px[u,v]<110: return y-.1
        y-=.05
out=[]
for x in [3,5,7.5,10,15,20,25,30,40,50,60,70,80,90,100,110,120,124]+[777,785,795,805,815,825,835,845,851,855,860,865,870,873,876,878,880,881,882]:
    g=lambda s:edge(x,s,.5,(45 if x<500 else 45))
    a,b=g(-1),g(1); out.append([x,a and round(a,2),b and round(b,2)])
for r in out: print(r)
json.dump({'src':'Shipbuilder 1911 Plate IV through refs/exterior/cal/planB.json, conf B, columns x, port, starboard half breadth in ft','rows':out},open(R+'/src/hull/deck-edge.json','w'))
