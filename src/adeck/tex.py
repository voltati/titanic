#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Flat textures of the A deck lounge, all drawn. Damask, carpet and cushion net follow photograph H1546 (Olympic 1911), glass follows the
surviving Olympic windows at the White Swan Hotel, Alnwick. Colours of cloth and carpet are choices (conf D). tools/bk --run python3 src/adeck/tex.py"""
import math,random,os
from PIL import Image,ImageDraw,ImageFilter,ImageOps,ImageChops
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));O='parts/adeck/tex/'
S=3
def bez(a,b,c,d,n=30):
    return [tuple((1-t)**3*a[k]+3*(1-t)**2*t*b[k]+3*(1-t)*t*t*c[k]+t**3*d[k] for k in(0,1)) for t in [i/n for i in range(n+1)]]
class Cloth:
    """half pattern, mirrored on x=0 and x=W/2, wraps in y. units px of the final picture, y down"""
    def __init__(s,W,H,bg):
        s.W,s.H=W,H;s.im=Image.new('RGB',(W*S,H*S),bg);s.d=ImageDraw.Draw(s.im)
    def rep(s,x,y):
        for e in(1,-1):
            for ox in(0,s.W):
                for oy in(-s.H,0,s.H):yield e,ox,oy
    def poly(s,P,c,o=None,w=2):
        for e,ox,oy in s.rep(0,0):
            q=[((ox+e*x)*S,(y+oy)*S) for x,y in P]
            if max(p[1] for p in q)<0 or min(p[1] for p in q)>s.H*S:continue
            s.d.polygon(q,fill=c)
            if o:s.d.line(q+[q[0]],fill=o,width=w*S,joint='curve')
    def line(s,P,c,w):
        n=len(P)
        for e,ox,oy in s.rep(0,0):
            for i,(x,y) in enumerate(P):
                r=(w(i/(n-1)) if callable(w) else w)*S/2;X,Y=(ox+e*x)*S,(y+oy)*S;s.d.ellipse([X-r,Y-r,X+r,Y+r],fill=c)
                if i:
                    x0,y0=P[i-1];s.d.line([(ox+e*x0)*S,(y0+oy)*S,X,Y],fill=c,width=max(1,int(2*r)))
    def leaf(s,x,y,a,L,w,c,o=None,vein=None,lob=0):
        L*=1.22;w*=1.38;P=[];n=16
        for sg in(1,-1):
            for i in range(n+1):
                t=i/n if sg>0 else 1-i/n;b=w*math.sin(math.pi*t**.75)**.8*(1+(.22*math.cos(t*math.pi*lob*2) if lob else 0));P.append((x+math.cos(a)*L*t-math.sin(a)*b*sg,y+math.sin(a)*L*t+math.cos(a)*b*sg))
        s.poly(P,c,o)
        if vein:s.line([(x+math.cos(a)*L*t,y+math.sin(a)*L*t) for t in(.1,.5,.85)],vein,2)
    def flower(s,x,y,r,c,o,v):
        for i in range(5):
            a=-math.pi/2+i*2*math.pi/5;s.leaf(x,y,a,r,r*.42,c,o,v)
        s.leaf(x-r*.18,y,0,r*.36,r*.17,o)
    def save(s,name,noise=22):
        im=s.im.resize((s.W,s.H),Image.LANCZOS);nz=Image.effect_noise((s.W,s.H),noise).point(lambda v:max(0,min(255,215+(v-128)//2)));im=ImageChops.multiply(im,Image.merge('RGB',(nz,)*3));im.save(O+name,quality=88)
def damask():
    bg=(206,190,138);G=(78,98,52);D=(56,76,42);L=(176,176,104);c=Cloth(512,680,bg);W=256;pi=math.pi
    # flower axis x=0
    c.leaf(0,690,-pi/2,66,26,G,L,None,2)
    for a,l in((-.5,84),(-1.05,66)):c.leaf(8,150,a,l,15,G,None,L,3)
    c.leaf(0,150,-pi/2,44,14,G,L);c.leaf(12,150,.15,60,13,D,None,L,2)
    c.line(bez((14,156),(70,150),(110,120),(120,70)),G,lambda t:18*(1-t)+5);c.line(bez((14,156),(70,150),(110,120),(120,70)),L,2)
    # big five petal flower
    for a,l,w in((-pi/2,66,28),(-.72,72,27),(.05,74,25),(.85,58,22)):c.leaf(6,268,a,l,w,G,L,L,2)
    c.leaf(-12,262,0,24,12,L)
    for k in range(5):c.line(bez((2,206),(8+k*9,178),(18+k*14,160),(26+k*17,152-k*3)),L,3)   # wheat fan
    c.flower(78,168,34,G,L,L);c.flower(110,240,24,G,L,L);c.leaf(86,300,.5,40,15,G,L,L);c.leaf(118,280,-.2,30,12,D,None,L)
    # rose medallion over it
    c.line(bez((0,520),(70,520),(96,470),(60,420)),G,lambda t:13);c.line(bez((60,420),(40,392),(14,400),(0,410)),G,9);c.leaf(0,500,-pi/2,60,24,D,L,L,3);c.leaf(4,480,-.6,40,14,G,L,L)
    for x,y,r in((96,520,17),(116,484,14),(112,446,12),(84,556,15),(46,566,13)):c.leaf(x-r,y,0,2*r,r*.9,G,L)
    c.line(bez((0,390),(30,380),(60,340),(44,320)),G,8);c.leaf(40,360,.3,46,14,G,L,L,2);c.flower(52,612,26,G,L,L)
    # scroll axis x=W
    X=W
    c.line(bez((X-4,250),(X-30,120),(X-120,110),(X-104,196)),D,lambda t:16+10*math.sin(pi*t));c.line(bez((X-104,196),(X-96,240),(X-52,238),(X-54,206)),D,lambda t:15*(1-t)+8);c.line(bez((X-8,248),(X-34,132),(X-114,122),(X-100,194)),L,4)
    c.leaf(X-52,206,-pi/2,30,15,bg,D);c.leaf(X-70,150,2.4,46,16,G,L,L,3);c.leaf(X-12,262,2.2,70,19,G,L,L,3);c.leaf(X-10,262,1.75,52,16,G,L,L,2);c.leaf(X,268,pi/2,70,18,D,L,L,3)
    # lozenge with a trellis, acanthus either side
    P=[(X+0,440),(X-52,496),(X,552),(X+52,496)];c.poly(P,D,L,4)
    for k in range(-3,4):
        for s_ in(1,-1):
            x0,y0=k*13,0
            c.line([(X+k*7-22*s_,496+k*7*s_-22),(X+k*7+22*s_,496+k*7*s_+22)],L,2)
    c.line(bez((X-56,496),(X-120,470),(X-150,540),(X-104,560)),G,lambda t:24*(1-t)+9);c.line(bez((X-56,496),(X-120,470),(X-150,540),(X-104,560)),L,3);c.leaf(X-70,470,-2.3,62,18,G,L,L,3);c.leaf(X-74,530,2.5,58,18,G,L,L,3);c.leaf(X-10,430,-2.0,60,16,G,L,L,3);c.leaf(X,420,-pi/2,60,16,D,L,L,3);c.leaf(X-14,566,2.0,54,15,G,L,L,2);c.leaf(X,572,pi/2,54,13,D,L,L,2)
    c.leaf(X-70,340,.5,40,14,G,L,L);c.leaf(X-34,330,1.2,38,13,G,L,L);c.flower(X-86,372,22,G,L,L);c.leaf(X-60,640,-.4,44,14,G,L,L);c.flower(X-96,650,20,G,L,L)
    # fill between the axes and over the top of the repeat
    c.leaf(X-8,76,-2.2,66,18,G,L,L,3);c.leaf(X,84,-pi/2,70,20,D,L,L,3);c.leaf(X-10,20,2.4,54,16,G,L,L,2);c.flower(X-92,50,24,G,L,L);c.flower(X-150,300,22,G,L,L);c.leaf(X-146,250,-2.0,44,14,G,L,L);c.line(bez((64,40),(96,20),(120,40),(104,60)),G,9)
    c.leaf(60,40,-.7,40,14,G,L,L);c.leaf(52,34,.9,42,13,G,L,L);c.leaf(110,340,1.2,60,18,G,L,L,3);c.leaf(136,420,.6,44,14,G,L,L);c.leaf(128,600,-.3,46,14,G,L,L,2);c.leaf(34,350,1.9,40,14,D,None,L);c.leaf(X-40,390,-2.4,44,14,G,L,L)
    c.save('damask.jpg')
def net():
    c=Cloth(256,256,(212,196,150));L=(150,132,84);G=(96,112,66)
    for x,y in((0,64),(128,192)):
        c.line(bez((x,y-74),(x+92,y-46),(x+92,y+46),(x,y+74)),L,9);c.line(bez((x,y-74),(x+92,y-46),(x+92,y+46),(x,y+74)),(238,228,192),3);c.leaf(x,y+30,-math.pi/2,58,18,G)
    c.save('net.jpg')
def carpet():
    random.seed(5);W=1024;im=Image.new('RGB',(W*2,W*2),(106,120,82));d=ImageDraw.Draw(im);L=(142,152,110);M=(122,134,92);D=(90,106,72)
    def wrap(f):
        for ox in(-2*W,0,2*W):
            for oy in(-2*W,0,2*W):f(ox,oy)
    def rope(P,w,c):
        def f(ox,oy):
            for i,(x,y) in enumerate(P):
                r=w*(.45+.9*math.sin(math.pi*i/(len(P)-1)))/2;d.ellipse([x+ox-r,y+oy-r,x+ox+r,y+oy+r],fill=c)
        wrap(f)
    def lf(x,y,a,l,w,c):
        P=[]
        for sg in(1,-1):
            for i in range(9):
                t=i/8 if sg>0 else 1-i/8;b=w*math.sin(math.pi*t)*(1+.25*math.cos(t*18));P.append((x+math.cos(a)*l*t-math.sin(a)*b*sg,y+math.sin(a)*l*t+math.cos(a)*b*sg))
        wrap(lambda ox,oy:d.polygon([(p[0]+ox,p[1]+oy) for p in P],fill=c))
    def spiral(cx,cy,r,a0,q,turns=1.25):return [(cx+r*(1-.78*t)*math.cos(a0+q*turns*2*math.pi*t),cy+r*(1-.78*t)*math.sin(a0+q*turns*2*math.pi*t)) for t in [i/90 for i in range(91)]]
    cells=[(x,y) for x in range(4) for y in range(4)]
    for k in range(150):lf(random.random()*2048,random.random()*2048,random.random()*7,90+random.random()*110,26,random.choice((M,D,M)))
    for x,y in cells:
        q=1 if (x+y)%2 else -1;cx=256+512*x+(random.random()-.5)*60;cy=256+512*y+(random.random()-.5)*60;a=(x*2.1+y*1.3)%6.28;P=spiral(cx,cy,205,a,q);rope(P,44,D);rope(P,30,L)
        for i in(6,16,26,36,48,60):
            p=P[i];b=math.atan2(P[i+1][1]-p[1],P[i+1][0]-p[0]);lf(p[0],p[1],b-q*.9,120-i,24,L);lf(p[0],p[1],b-q*.5,80-i*.8,12,D)
        lf(cx,cy,a,60,20,L);T=spiral(cx+230*math.cos(a+2),cy+230*math.sin(a+2),110,a+3,-q);rope(T,20,L)
    im=im.resize((W,W),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.1));nz=Image.effect_noise((W,W),40).point(lambda v:max(0,min(255,220+(v-128)//2)));ImageChops.multiply(im,Image.merge('RGB',(nz,)*3)).save(O+'carpet.jpg',quality=88)
def oak():
    g=Image.open('parts/stair-tex/oak.jpg').convert('L');g=ImageOps.autocontrast(g,cutoff=1)
    ImageOps.colorize(g,(176,148,108),(212,190,152),mid=(196,170,130)).resize((1024,1024),Image.LANCZOS)   # oak.jpg now comes from tex4.py
    ImageOps.colorize(g,(34,15,9),(92,44,25),mid=(60,27,16)).resize((768,768),Image.LANCZOS).save(O+'mahogany.jpg',quality=88)
LD=(58,54,46)
def hexglass():
    # honeycomb of long hexagons in lead, daylight behind. one repeat 64 x 220
    W,H=64,220;k=6;im=Image.new('RGB',(W*k,H*k),(226,236,240));d=ImageDraw.Draw(im);q=20;L=110-q
    for x,y in((0,0),(64,0),(32,110),(-32,110),(96,110),(0,220),(64,220),(32,-110)):
        for A,B in(((x,y+q),(x,y+q+L)),((x,y+q),(x+32,y)),((x,y+q),(x-32,y)),((x,y+q+L),(x+32,y+110+q)),((x,y+q+L),(x-32,y+110+q))):d.line([A[0]*k,A[1]*k,B[0]*k,B[1]*k],fill=LD,width=3*k)
    im.resize((W*2,H*2),Image.LANCZOS).save(O+'hexglass.jpg',quality=92)
def painted():
    # sheet: oval light | corner light | lunette. pale yellow painted glass with leads
    n=2;W,H=1024,512;im=Image.new('RGB',(W*n,H*n),(236,232,190));d=ImageDraw.Draw(im);Y=[(240,226,140),(236,214,110),(228,232,170),(244,238,188)];random.seed(9)
    def el(cx,cy,a,b,**k):d.ellipse([(cx-a)*n,(cy-b)*n,(cx+a)*n,(cy+b)*n],**k)
    def ln(P,w,c=LD):d.line([(x*n,y*n) for x,y in P],fill=c,width=int(w*n),joint='curve')
    # oval 0..512 x 0..300
    cx,cy,a,b=256,150,250,145;el(cx,cy,a,b,fill=Y[0],outline=LD,width=6*n)
    for r in(.8,.52):
        el(cx,cy,a*r,b*r,fill=Y[1] if r>.6 else Y[2],outline=LD,width=3*n)
    for i in range(18):
        q=i*math.pi/9;ln([(cx+a*.8*math.cos(q),cy+b*.8*math.sin(q)),(cx+a*math.cos(q),cy+b*math.sin(q))],3)
        if i%2:ln([(cx+a*.52*math.cos(q),cy+b*.52*math.sin(q)),(cx+a*.8*math.cos(q),cy+b*.8*math.sin(q))],3)
    # figure is not legible in the source: a plain wreath stands in
    for i in range(14):
        q=i*math.pi/7;x,y=cx+a*.33*math.cos(q),cy+b*.33*math.sin(q);el(x,y,15,9,fill=(170,170,88),outline=(120,116,60),width=2*n)
    # corner light 520..820 x 0..300: scrolls
    d.rectangle([520*n,0,820*n,300*n],fill=(238,234,196))
    def sc(cx,cy,r,a0,q,w=9):ln([(cx+r*(1-.8*t)*math.cos(a0+q*8*t),cy+r*(1-.8*t)*math.sin(a0+q*8*t)) for t in [i/50 for i in range(51)]],w,(128,122,62))
    for cx,cy,r,a0,q in((600,80,62,2,1),(720,90,70,4,-1),(610,215,66,0,-1),(735,225,60,1,1)):sc(cx,cy,r,a0,q)
    for i in range(26):
        x,y=535+random.random()*270,15+random.random()*270;el(x,y,9,6,fill=(158,152,78))
    d.rectangle([520*n,0,820*n,300*n],outline=LD,width=5*n)
    # lunette 0..512 x 310..510
    d.rectangle([0,306*n,512*n,512*n],fill=(238,234,196))
    for cx,cy,r,a0,q in((90,430,60,2,1),(422,430,60,1.1,-1),(150,360,40,0,-1),(362,360,40,3.1,1),(60,350,30,1,1),(452,350,30,2,-1)):sc(cx,cy,r,a0,q)
    el(256,412,72,92,fill=Y[0],outline=LD,width=5*n);el(256,412,40,58,fill=Y[2],outline=(120,116,60),width=3*n)
    for i in range(12):
        q=i*math.pi/6;el(256+56*math.cos(q),412+75*math.sin(q),8,8,fill=(158,152,78))
    ln([(184,412),(120,412)],4);ln([(328,412),(392,412)],4);ln([(20,470),(184,470)],3);ln([(328,470),(492,470)],3)
    im.resize((W,H),Image.LANCZOS).save(O+'painted.jpg',quality=90)
def books():
    random.seed(8);W,H=1024,256;im=Image.new('RGB',(W,H),(20,12,8));d=ImageDraw.Draw(im);x=0;pal=[(120,72,40),(150,104,62),(92,42,32),(70,78,56),(168,132,86),(108,60,40)];c=random.choice(pal);left=0
    while x<W:
        if left==0:c=random.choice(pal);left=random.randint(6,16);w0=random.randint(15,24);h0=random.randint(190,236)
        left-=1;w=w0
        for i in range(w):
            t=abs(i/(w-1)*2-1);f=1.05-.55*t*t;d.line([x+i,H-h0,x+i,H],fill=tuple(int(v*f) for v in c))
        for y in(.12,.16,.36,.4,.62,.86,.9):d.line([x+2,H-h0+h0*y,x+w-3,H-h0+h0*y],fill=(196,160,88),width=2)
        d.rectangle([x+3,H-h0*.80,x+w-4,H-h0*.68],fill=(70,26,20));x+=w+1
    im.save(O+'books.jpg',quality=88)
for f in(damask,net,carpet,oak,hexglass,painted,books):f()
