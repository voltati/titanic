#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Reads on Fig 76 at which sides of each saloon table the chairs stand. Writes parts/ddeck/saloon-seats.json and a check overlay."""
import json,sys,math
from PIL import Image,ImageDraw,ImageFilter
F=json.load(open('records/rooms-dining-saloon.json'))['furniture']
im=Image.open('refs/rooms/shipbuilder1911/sb-265.jpg').convert('L');W,H=im.size;px=im.load()
K=9.79*0+ (1828.5-457.1)/(482.69-340.92)     # px per ft along X
KY=(1149.5-257.9)/92.0
def ink(cx,cy,rx,ry):
    n=t=0
    for y in range(int(cy-ry),int(cy+ry)+1):
        for x in range(int(cx-rx),int(cx+rx)+1):
            if 0<=x<W and 0<=y<H:n+=1;t+=(255-px[x,y])/255
    return t/max(1,n)
out=[];d=ImageDraw.Draw(rgb:=im.convert('RGB').resize((W*2,H*2)));tot=0;warn=[]
for t in F:
    x,y=t['px'];sx=t['size_fore_aft_ft']*K/2;sy=t['size_athwart_ft']*KY/2;n=t.get('seats') or 0;T=t['type'];ch=[]
    if not n:out.append({**t,'chairs':[]});continue
    if 'round' in T or 'oval' in T:
        a,b=t['size_fore_aft_ft']/2,t['size_athwart_ft']/2
        if 'round' in T:ch=[(a+.95,i*2*math.pi/n,None) for i in range(n)];P=[((a+.95)*math.cos(q),(b+.95)*math.sin(q)) for _,q,_ in ch]
        else:
            # equal steps along the outline, first chair at the fore end
            L=[(math.cos(i/720*2*math.pi)*(a+1.1),math.sin(i/720*2*math.pi)*(b+1.1)) for i in range(721)] if 'centre' in T else None
            if L is None:
                s=a-b;L=[]
                for i in range(181):L.append((s+(b+1.1)*math.cos((i-90)/180*math.pi),(b+1.1)*math.sin((i-90)/180*math.pi)))
                for i in range(181):L.append((-s+(b+1.1)*math.cos((i+90)/180*math.pi),(b+1.1)*math.sin((i+90)/180*math.pi)))
                L=L[90:]+L[1:91]
            C=[0]
            for i in range(1,len(L)):C.append(C[-1]+math.dist(L[i],L[i-1]))
            P=[]
            for k in range(n):
                g=C[-1]*k/n;i=next(i for i,c in enumerate(C) if c>=g);P.append(L[i])
        for u,v in P:
            if 'round' in T:nx,ny=u,v
            elif 'centre' in T:nx,ny=u/(a*a),v/(b*b)
            else:s=a-b;nx,ny=(u-max(-s,min(s,u)),v)
            ch.append if 0 else None;out_=math.atan2(-ny,-nx);t.setdefault('_c',[]).append([round(u,2),round(v,2),round(math.degrees(out_),1)])
        ch=t.pop('_c')
    else:
        a,b=t['size_fore_aft_ft']/2,t['size_athwart_ft']/2
        sides={'F':(-1,0,sy,b),'A':(1,0,sy,b),'P':(0,-1,sx,a),'S':(0,1,sx,a)};best=None;sc={}
        for k,(ex,ey,half,hw) in sides.items():
            cx=x+ey*(sy+9);cy=y+ex*(sx+9);sc[k]=ink(cx,cy,(half*.8 if ex else 4),(4 if ex else half*.8))
        import itertools
        # layouts that occur on the plan, order fore, aft, port, starboard
        LAY={2:[(1,1,0,0),(0,0,2,0),(0,0,0,2)],4:[(2,2,0,0),(0,0,2,2),(1,1,1,1)],5:[(2,2,1,0),(2,2,0,1),(1,0,2,2),(0,1,2,2)],6:[(2,2,1,1),(1,1,2,2)],8:[(2,2,2,2)]}
        for c in LAY[n]:
            if c==(2,2,0,0) and abs(t['y_ft'])>14 or n==5 and 406<t['x_ft']<443 and 33<abs(t['y_ft']) and c[2]!=2 or c==(1,1,1,1) and abs(t['y_ft'])>5 or n==2 and (c==(1,1,0,0))==(t['x_ft']<372 and 34<abs(t['y_ft'])<41):continue
            v=0
            for (k,(ex,ey,half,hw)),m in zip(sides.items(),c):
                pos=[] if m==0 else [0] if m==1 else [-hw*.5,hw*.5]
                pass
                if m:v+=sum(ink(x+ey*(sy+9)+(ex!=0)*p*KY,y+ex*(sx+9)+(ey!=0)*p*K,4,4) for p in pos)-m*.13
                # empty side should be blank
                if m==0:v-=sc[k]
                if m==2:v-=.5*ink(x+ey*(sy+9),y+ex*(sx+9),1.5,1.5)
            if best is None or v>best[0]:best=(v,c)
        for (k,(ex,ey,half,hw)),m in zip(sides.items(),best[1]):
            for p in [] if m==0 else [0] if m==1 else [-hw*.52,hw*.52]:
                u,v=(ex*(a+.95),p) if ex else (p,ey*(b+.95));ch.append([round(u,2),round(v,2),{'F':0,'A':180,'P':90,'S':270}[k]])
        if best[0]<.05*n:warn.append((t['id'],best))
    tot+=len(ch);out.append({**t,'chairs':ch})
    for u,v,_ in ch:
        X,Y=2*(x+v*KY),2*(y+u*K);d.ellipse([X-6,Y-6,X+6,Y+6],outline='red',width=3)
json.dump(out,open('parts/ddeck/saloon-seats.json','w'))
print(tot,'chairs',len(warn),warn[:6])
if len(sys.argv)>1:rgb.crop((400,1360,2400,3740)).resize((1600,1904)).save(sys.argv[1])
