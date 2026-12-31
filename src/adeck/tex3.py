#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Drawn textures for the smoking room. Patterns after figures 82 and 84 of The Shipbuilder, 1911. Colours are choices. tools/bk --run python3 src/adeck/tex3.py"""
import os,random,math
from PIL import Image,ImageDraw,ImageChops,ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));O='parts/adeck/tex/';random.seed(9)
def grain(im,n=14,b=1):
    z=Image.effect_noise(im.size,n).filter(ImageFilter.GaussianBlur(b)).point(lambda v:max(0,min(255,226+(v-128))));return ImageChops.multiply(im,Image.merge('RGB',(z,)*3))
def save(im,n,q=90):im.save(O+n,quality=q);print(n,im.size)
# floor, one 2 ft unit: pale lattice bands, dark borders, light field with a four petal flower
N=512;S=2;im=Image.new('RGB',(N*S,N*S),(206,190,160));d=ImageDraw.Draw(im);B=lambda a,b,c:d.rectangle([a*S,a*S,b*S,b*S],fill=c)
B(34,478,(44,58,92));B(66,446,(206,190,160));B(80,432,(132,48,40));B(150,362,(206,190,160))
for i in range(4):
    a=i*math.pi/2+math.pi/4;P=[]
    for t in range(25):
        u=t/24*2*math.pi;r=62*math.cos(u);w=26*math.sin(u);P.append(((256+math.cos(a)*(62+r)-math.sin(a)*w)*S,(256+math.sin(a)*(62+r)+math.cos(a)*w)*S))
    d.polygon(P,fill=(44,58,92))
d.ellipse([(256-20)*S,(256-20)*S,(256+20)*S,(256+20)*S],fill=(132,48,40))
for k in(80,150,362,432):
    d.line([(k*S,80*S),(k*S,432*S)],fill=(74,40,34),width=3);d.line([(80*S,k*S),(432*S,k*S)],fill=(74,40,34),width=3)
for x,y in((0,0),(512,0),(0,512),(512,512)):d.polygon([((x+a)*S,(y+b)*S) for a,b in((-34,0),(0,-34),(34,0),(0,34))],fill=(132,48,40))
save(grain(im.resize((N,N),Image.LANCZOS)),'smoke-floor.jpg')
# leather: small mottled pattern seen on the chairs of figure 82
im=Image.new('RGB',(512,512),(104,34,34));d=ImageDraw.Draw(im)
for i in range(1500):
    x,y,r=random.randrange(512),random.randrange(512),random.randint(3,8);c=random.choice([(86,26,28),(118,42,38),(94,30,31)])
    for ox in(-512,0,512):
        for oy in(-512,0,512):d.ellipse([x+ox-r,y+oy-r*.7,x+ox+r,y+oy+r*.7],fill=c)
save(grain(im.filter(ImageFilter.GaussianBlur(1.2)),20,1),'leather.jpg')
# inlay strip, scroll of leaves in mother of pearl on mahogany, repeats along x
W,H=768,192;im=Image.new('RGB',(W*2,H*2),(66,28,16));d=ImageDraw.Draw(im);pe=(222,218,200)
pt=lambda t:(t*W*2,H+math.sin(t*4*math.pi)*H*.42)
d.line([pt(i/160) for i in range(-3,164)],fill=pe,width=11,joint='curve')
for k in range(4):
    t=(k+.5)/4;x,y=pt(t-.125);s=1 if k%2 else -1;cx=(k+.5)/4*W*2;cy=H-s*H*.12*(-1)
    P=[(cx+math.cos(a)*(8+a*13),cy+s*math.sin(a)*(8+a*11)) for a in [j/12*math.pi for j in range(0,25)]];d.line(P,fill=pe,width=9,joint='curve');d.ellipse([cx-17,cy-17,cx+17,cy+17],fill=pe)
    for q in range(5):
        a=q*2*math.pi/5;X,Y=cx+math.cos(a)*24,cy+math.sin(a)*24;d.ellipse([X-10,Y-10,X+10,Y+10],fill=pe)
for y in(12,H*2-12):d.line([(0,y),(W*2,y)],fill=pe,width=6)
save(grain(im.resize((W,H),Image.LANCZOS)),'inlay.jpg')
# one leaded casement, 21 x 34 parts: brick border, hexagon field, shaped medallion with a landscape in soft colours (figure 84)
def glass(W,H,med,name):
    s=2;im=Image.new('RGB',(W*s,H*s),(228,222,196));d=ImageDraw.Draw(im);L=(38,34,30);C=[(232,226,200),(222,214,182),(214,218,200),(236,224,184),(206,212,190)]
    h=34*s;r=0
    y=0
    while y<H*s+h:
        x=-(h*1.5 if r%2 else 0)-h
        while x<W*s+h:
            P=[(x+h*.5,y),(x+h*1.5,y),(x+h*2,y+h*.5),(x+h*1.5,y+h),(x+h*.5,y+h),(x,y+h*.5)];d.polygon(P,fill=random.choice(C));d.line(P+[P[0]],fill=L,width=3*s//2);x+=h*3
        y+=h*.5;r+=1
    b=26*s;bc=[(196,146,74),(172,92,64),(120,140,110),(206,170,96)]
    for side in range(4):
        n=(W if side<2 else H)//46;l=(W if side<2 else H)*s/n
        for i in range(n):
            R=[(i*l,0,(i+1)*l,b),(i*l,H*s-b,(i+1)*l,H*s),(0,i*l,b,(i+1)*l),(W*s-b,i*l,W*s,(i+1)*l)][side];d.rectangle(R,fill=random.choice(bc),outline=L,width=3)
    cx,cy=W*s/2,H*s/2;a,c=med[0]*s,med[1]*s;k=a*.35;P=[(cx-a,cy-c+k),(cx-a+k,cy-c+k),(cx-a+k,cy-c)];P=[]
    for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)):
        q=[(cx+sx*a,cy+sy*(c-k)),(cx+sx*(a-k),cy+sy*(c-k*.8)),(cx+sx*(a-k),cy+sy*c)];P+=q if sx*sy>0 else q[::-1]
    d.polygon(P,fill=(160,190,206))
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon(P,fill=255);sc=Image.new('RGB',im.size,(178,202,212));e=ImageDraw.Draw(sc)
    e.rectangle([0,cy+c*.1,W*s,H*s],fill=(112,146,150));e.polygon([(0,cy+c*.1),(cx-a*.3,cy-c*.12),(cx+a*.2,cy+c*.02),(cx+a,cy-c*.06),(W*s,cy+c*.1)],fill=(120,136,104));e.rectangle([0,cy+c*.55,W*s,H*s],fill=(128,132,88))
    im.paste(sc.filter(ImageFilter.GaussianBlur(5)),(0,0),m);d=ImageDraw.Draw(im);d.line(P+[P[0]],fill=(196,146,74),width=13*s//2);d.line(P+[P[0]],fill=L,width=3)
    save(im.resize((W,H),Image.LANCZOS),name)
glass(420,680,(105,190),'leaded.jpg');glass(420,300,(120,72),'leaded-top.jpg')
# half round light: roundels with a rosette
W,H=700,400;im=Image.new('RGB',(W,H),(232,226,204));d=ImageDraw.Draw(im);L=(44,38,32)
for r in range(6):
    for i in range(10):
        x,y=35+i*70,35+r*70;d.ellipse([x-33,y-33,x+33,y+33],fill=(236,230,206),outline=L,width=3);d.ellipse([x-9,y-9,x+9,y+9],outline=(170,160,130),width=2)
for q in range(9):
    a=math.pi+q*math.pi/8;X,Y=350+math.cos(a)*92,H+math.sin(a)*92;d.ellipse([X-34,Y-34,X+34,Y+34],fill=(206,170,96),outline=L,width=3)
d.pieslice([350-80,H-80,350+80,H+80],180,360,fill=(222,206,160),outline=L,width=4);save(im,'lunette.jpg')
# tall panel: roundel border, plain blocks behind a robed standing figure with a lyre. The figure is a simple shape, its drawing is not copied
def figure(W,H,name,border=1,arch=0):
    s=2;im=Image.new('RGB',(W*s,H*s),(236,230,206));d=ImageDraw.Draw(im);b=int(W*.15*s) if border else 0
    if border:
        n=round(H*s/b);h=H*s/n
        for i in range(n+1):
            for x in(b/2,W*s-b/2):d.ellipse([x-b*.46,i*h+h/2-b*.46,x+b*.46,i*h+h/2+b*.46],fill=(240,234,210),outline=L,width=4)
        n=round(W*s/b)
        for i in range(n+1):
            for y in(b/2,H*s-b/2):d.ellipse([i*b+b/2-b*.46,y-b*.46,i*b+b/2+b*.46,y+b*.46],fill=(240,234,210),outline=L,width=4)
    x0,y0,x1,y1=b,b,W*s-b,H*s-b;d.rectangle([x0,y0,x1,y1],fill=(206,190,140),outline=L,width=8);p=b*.45 if border else 10;x0+=p;y0+=p;x1-=p;y1-=p;d.rectangle([x0,y0,x1,y1],fill=(140,128,96),outline=L,width=6)
    r=0;y=y0;bh=(y1-y0)/11
    while y<y1-2:
        for i in range(-1,4):
            X=x0+(i+(r%2)*.5)*(x1-x0)/3;a,c=max(x0,X),min(x1,X+(x1-x0)/3)
            if c-a>6:d.rectangle([a,y,c,min(y1,y+bh)],fill=random.choice([(140,128,96),(128,120,92),(150,138,104)]),outline=(70,62,50),width=3)
        y+=bh;r+=1
    cx=(x0+x1)/2;w=(x1-x0)*.24;h=(y1-y0);Y=lambda t:y0+h*t
    robe=[(cx-w*.45,Y(.2)),(cx+w*.5,Y(.2)),(cx+w*.8,Y(.36)),(cx+w*.62,Y(.5)),(cx+w*.95,Y(.93)),(cx-w*1.05,Y(.93)),(cx-w*.6,Y(.5)),(cx-w*.78,Y(.34))];d.polygon(robe,fill=(228,214,182),outline=L)
    for t in(-.6,-.25,.1,.45):d.line([(cx+w*t*.6,Y(.42)),(cx+w*t*1.2,Y(.91))],fill=(176,158,122),width=5)
    d.line([(cx-w*.6,Y(.47)),(cx+w*.62,Y(.47))],fill=(172,92,64),width=9);d.ellipse([cx-w*.3,Y(.085),cx+w*.3,Y(.195)],fill=(214,176,140),outline=L,width=4);d.pieslice([cx-w*.36,Y(.07),cx+w*.36,Y(.18)],180,360,fill=(120,78,44))
    lx=cx+w*.75;d.arc([lx-w*.35,Y(.16),lx+w*.35,Y(.36)],20,160,fill=(196,146,74),width=12)
    for e in(-1,1):d.line([(lx+e*w*.33,Y(.29)),(lx+e*w*.2,Y(.17))],fill=(196,146,74),width=10)
    for e in(-.1,0,.1):d.line([(lx+e*w,Y(.18)),(lx+e*w,Y(.35))],fill=L,width=2)
    im=im.resize((W,H),Image.LANCZOS);save(im,name)
figure(440,900,'figure.jpg');figure(260,560,'figure-small.jpg',0)
# painting over the fire: harbour haze only. The real picture is not known in our references
W,H=900,560;im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
for y in range(H):
    t=y/H;c=[round(a+(b-a)*(t/.6)) for a,b in zip((150,164,172),(212,200,172))] if t<.6 else [round(a+(b-a)*((t-.6)/.4)) for a,b in zip((150,158,152),(74,92,96))];d.line([(0,y),(W,y)],fill=tuple(c))
d.polygon([(0,336),(0,300),(120,290),(260,312),(420,326),(620,322),(760,300),(900,284),(900,336)],fill=(150,152,144));im=im.filter(ImageFilter.GaussianBlur(3));save(grain(im,18,2),'harbour.jpg')
