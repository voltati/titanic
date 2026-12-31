# SPDX-License-Identifier: GPL-3.0-or-later
"""Bake the beaded scrolls and panel foliage on a nine foot repeat, in developed cove coordinates."""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from math import *
for name,b,off in [('centre',10.3,5.15),('inner',9,4.7),('outer',7.85,0)]:
    w,h=864,round(192*(b+.36));H=Image.new('L',(w,h));d=ImageDraw.Draw(H)
    def line(P,width=.2):
        pts=[(round(x*96),round(h/2-y*96)) for x,y in P]
        for k in range(10,0,-1):
            d.line(pts,fill=round(120*(11-k)/10),width=max(1,round(width*k*9.6)),joint='curve')
        carry=0
        for (x,y),(u,v) in zip(pts,pts[1:]):
            l=hypot(u-x,v-y)
            while carry<l:
                a=x+(u-x)*carry/l;c=y+(v-y)*carry/l
                d.ellipse((a-3,c-3,a+3,c+3),155)
                carry+=9.6
            carry-=l
    for i in range(4):
        t=i*pi/2;P=[]
        for j in range(161):
            a=radians(-101.5+401.5*j/160);r=1.4-.98*(max(0,(a-1.77)/3.47)**.8)
            u=(1.65+r*cos(a))*(.95 if i%2 else 1);v=r*sin(a)
            P.append((4.5+u*cos(t)-v*sin(t),u*sin(t)+v*cos(t)))
        line(P)
    for sign in (-1,1):
        cv=lambda x,v:(x,sign*(b+.36-v))
        for e in (-1,1):
            P=[]
            for j in range(121):
                a=radians(-28+313*j/120);r=1.4-.9*max(0,(a-2.6)/2.4)
                P.append(cv(4.5+e*(1.72+r*cos(a)),1.05+r*sin(a)))
            line(P)
        line([cv(4.5+1.3*cos(radians(t)),2.3+1.2*sin(radians(t))) for t in range(-20,201,2)])
        for x in (0,9):
            y=sign*off
            d.ellipse(((x-1)*96,h/2-y*96-96,(x+1)*96,h/2-y*96+96),fill=0)
            for e in (-1,1):
                for f in (-1,1):
                    for j in range(9):
                        a=x+e*(.9+j*.062);c=y+f*(.55+j*.05);r=14*sin(pi*(j+1)/10)
                        d.ellipse((a*96-r,h/2-c*96-r,a*96+r,h/2-c*96+r),fill=60+j*6)
    H=H.filter(ImageFilter.GaussianBlur(1.05))
    def diff(x,y):return ImageChops.subtract(ImageChops.offset(H,x,y),ImageChops.offset(H,-x,-y),.68,128)
    Image.merge('RGB',(diff(1,0),diff(0,-1),Image.new('L',H.size,240))).save('parts/ddeck/tex/'+name+'-n.png')
    base=H.point(lambda x:round(226-min(38,x*.25)))
    Image.merge('RGB',(base,base.point(lambda x:x-4),base.point(lambda x:x-16))).save('parts/ddeck/tex/'+name+'.jpg',quality=92)
