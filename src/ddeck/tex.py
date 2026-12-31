#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Textures of the two rooms. Drawn patterns follow rectified photographs, reliefs are rectified crops of public domain photographs
with the light fall-off divided out. Pure Pillow. Writes parts/ddeck/tex/*.jpg and atlas.json"""
import sys,json,math,random
sys.path.insert(0,'src/ddeck')
from cam import lin
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageOps
O='parts/ddeck/tex/';RAU='refs/rooms/ddeck/rau-reception.jpg';WAL='refs/rooms/ddeck/walker-saloon.jpg'
P={k:Image.open(v).convert('L') for k,v in(('r',RAU),('w',WAL))}
def quad(im,q,w,h):
    A=[];b=[]
    for (u,v),(X,Y) in zip(q,[(0,0),(w,0),(w,h),(0,h)]):A.append([X,Y,1,0,0,0,-u*X,-u*Y]);b.append(u);A.append([0,0,0,X,Y,1,-v*X,-v*Y]);b.append(v)
    return im.transform((w,h),Image.PERSPECTIVE,lin(A,b),Image.BICUBIC)
def flat(im,rad,gain,base,lo=.35,hi=1.25):
    """divide by the local mean, then tint"""
    g=im.filter(ImageFilter.GaussianBlur(.7));m=g.filter(ImageFilter.GaussianBlur(rad));a=g.tobytes();b=m.tobytes()
    L=[max(lo,min(hi,1+gain*(x/max(6,y)-1))) for x,y in zip(a,b)]
    return Image.merge('RGB',[Image.frombytes('L',im.size,bytes(min(255,int(c*v)) for v in L)) for c in base])
def normal(h,s=2.0):
    """height image -> tangent normal map (+Y up)"""
    k=ImageFilter.Kernel((3,3),(-1,0,1,-2,0,2,-1,0,1),scale=8/s,offset=128);j=ImageFilter.Kernel((3,3),(1,2,1,0,0,0,-1,-2,-1),scale=8/s,offset=128)
    x=ImageOps.invert(h.filter(k));y=ImageOps.invert(h.filter(j));return Image.merge('RGB',(x,y,Image.new('L',h.size,235)))
WHITE=(236,232,221);OAK=(134,92,54)
def r1(x,y):return (x,950+y)
def r2(x,y):return (850+x,980+y)
def r5(x,y):return (500+x*1500/1400,250+y*1500/1400)
def r7(x,y):return (2700+x/.9,1950+y/.9)
def r4(x,y):return (500+x,1950+y)
def w1(x,y):return (400+x*.893,850+y*.893)
def box(f,x0,y0,x1,y1):return [f(x0,y0),f(x1,y0),f(x1,y1),f(x0,y1)]
atlas={}
def pack(name,items,W,H):
    im=Image.new('RGB',(W,H),WHITE if 'white' in name else OAK);x=y=rowh=0
    for k,t in sorted(items.items(),key=lambda a:-a[1].size[1]):
        w,h=t.size
        if x+w>W:x=0;y+=rowh+4;rowh=0
        assert y+h<=H,(name,k,y+h)
        im.paste(t,(x,y));atlas[k]=[(x+1)/W,1-(y+h-1)/H,(x+w-1)/W,1-(y+1)/H];x+=w+4;rowh=max(rowh,h)
    im.save(O+name+'.jpg',quality=90)
def reliefs():
    W={}
    W['arab']=flat(quad(P['r'],[r1(478,320),r1(528,320),r1(528,674),r1(476,674)],128,832),30,1.5,WHITE)
    s=quad(P['r'],[r1(205,136),r1(540,136),r1(540,285),r1(205,285)],672,300);W['spand']=flat(s.crop((0,0,320,300)),40,1.5,WHITE)
    fr=quad(P['r'],[(1484-10,332),(2070-10,320),(2070-10,425),(1484-10,437)],1024,192);W['frieze']=flat(fr,60,1.6,WHITE)
    t=quad(P['r'],[r7(262,192),r7(420,195),r7(420,372),r7(262,372)],256,300);t=flat(t,45,1.5,WHITE);p=Image.new('RGB',(256,600));p.paste(t,(0,0));p.paste(ImageOps.flip(t),(0,300));W['strap']=p
    W['lancet']=flat(quad(P['r'],[r1(676,612),r1(812,612),r1(806,968),r1(676,968)],320,768),50,1.5,WHITE)
    pack('relief-white',W,1024,2048)
    K={}
    K['lion']=flat(quad(P['w'],[w1(234,232),w1(441,232),w1(441,470),w1(234,472)],512,592),60,1.15,OAK,.25,1.5)
    K['up']=flat(quad(P['w'],[w1(522,236),w1(678,236),w1(678,362),w1(522,362)],400,320),50,1.15,OAK,.25,1.5)
    K['end']=flat(quad(P['w'],[w1(48,230),w1(158,230),w1(158,476),w1(48,476)],288,640),50,1.15,OAK,.25,1.5)
    K['ofrieze']=flat(quad(P['w'],[w1(215,76),w1(462,84),w1(462,124),w1(215,120)],640,104),40,1.2,OAK,.25,1.5)
    K['opil']=flat(quad(P['w'],[w1(178,150),w1(222,150),w1(224,482),w1(178,482)],112,840),40,1.15,OAK,.25,1.5)
    K['low']=flat(quad(P['w'],[w1(546,404),w1(896,404),w1(896,494),w1(546,494)],896,230),60,1.1,OAK,.3,1.45)
    K['ospan']=flat(quad(P['w'],[w1(515,152),w1(700,152),w1(700,240),w1(515,240)],400,190),50,1.15,OAK,.25,1.5)
    pack('relief-oak',K,1024,2048)
    # tapestry: the photograph gives the picture, the colours are a guess
    t=quad(P['r'],[r2(163,212),r2(306,241),r2(303,582),r2(159,598)],768,640);t=ImageOps.autocontrast(t.filter(ImageFilter.UnsharpMask(3,120,2)),cutoff=1)
    ImageOps.colorize(t,(38,34,26),(214,196,150),mid=(112,112,74)).save(O+'tapestry.jpg',quality=90)
def damask():
    c=P['r'].crop((1500+int(1.1*352),2000+int(1.1*232),1500+int(1.1*572),2000+int(1.1*352))).resize((512,280),Image.BICUBIC)
    c=flat(c,50,1.3,(60,78,52),.6,1.9);w=Image.new('RGB',(1024,560));w.paste(c,(0,0));w.paste(ImageOps.mirror(c),(512,0));w.paste(ImageOps.flip(w.crop((0,0,1024,280))),(0,280));w.resize((512,280),Image.LANCZOS).save(O+'damask.jpg',quality=88)
def carpet():
    n=3;W,H=432*n,500*n;im=Image.new('RGB',(W,H),(84,24,24));d=ImageDraw.Draw(im);s=2.02*n   # 214x248 photo px per repeat -> 432x500
    L=(158,96,78);M=(120,52,44);DK=(58,16,20)
    def at(cx,cy):
        oct_=[(cx+100*s*math.cos(a)*.95,cy+100*s*math.sin(a)) for a in[(i+.5)*math.pi/4 for i in range(8)]]
        d.polygon(oct_,fill=(74,20,22));d.line(oct_+[oct_[0]],fill=M,width=int(2*s))
        d.ellipse([cx-19*s,cy-22*s,cx+19*s,cy+22*s],outline=L,width=int(5*s))
        for sg in(1,-1):
            fx,fy=cx+sg*42*s,cy-sg*50*s
            for k in range(7):
                a=k*2*math.pi/7;x,y=fx+17*s*math.cos(a),fy+17*s*math.sin(a);d.ellipse([x-9*s,y-9*s,x+9*s,y+9*s],outline=L,width=int(3.4*s))
            d.ellipse([fx-7*s,fy-7*s,fx+7*s,fy+7*s],fill=M)
            for q in(-1,1):
                x,y=cx+q*sg*62*s,cy+q*18*s;d.arc([x-26*s,y-26*s,x+26*s,y+26*s],0 if q*sg>0 else 180,110 if q*sg>0 else 290,fill=L,width=int(3*s))
    def fill(cx,cy):
        for i in(-1,1):
            for j in(-1,1):
                x,y=cx+i*46*s,cy+j*24*s
                for a in(35,155,275):
                    b=math.radians(a+(0 if i>0 else 60));d.line([x,y,x+15*s*math.cos(b),y+15*s*math.sin(b)],fill=L,width=int(4*s))
            d.ellipse([cx-8*s,cy+i*68*s-10*s,cx+8*s,cy+i*68*s+10*s],outline=L,width=int(3*s))
        d.ellipse([cx-9*s,cy-9*s,cx+9*s,cy+9*s],fill=M)
    at(W/2,H/2)
    for i in(0,1):
        for j in(0,1):fill(i*W,j*H)
    im=im.resize((432,500),Image.LANCZOS);nz=Image.effect_noise((432,500),26).convert('L');im=Image.composite(im,Image.eval(im,lambda v:int(v*.8)),nz.point(lambda v:min(255,v+60)));w=Image.new('RGB',(864,1000))
    for i in(0,1):
        for j in(0,1):w.paste(im,(432*i,500*j))
    w.save(O+'carpet.jpg',quality=88)
def lino():
    n=2;W=1024*n;k=W/500;im=Image.new('RGB',(W,W),(128,58,46));d=ImageDraw.Draw(im);B=(52,58,72);Y=(170,136,84);w=int(17*k)
    def line(p,c=B,wd=w):
        q=[(x*k,y*k) for x,y in p];d.line(q,fill=c,width=wd,joint='curve')
        for x,y in q:d.ellipse([x-wd/2,y-wd/2,x+wd/2,y+wd/2],fill=c)
    half=[(66,226),(54,205),(53,157),(73,130),(143,127)]
    curl=[(143,127),(143,172),(122,178),(110,166)];down=[(143,127),(143,47),(214,47),(226,70),(219,92),(200,94),(192,80)]
    fle=[[(66,226),(92,216)],[(66,226),(84,240)]]
    for sx in(0,500):
        for sy in(0,500):
            ax=1 if sx==0 else -1;ay=1 if sy==0 else -1;T=lambda p:[(sx+ax*x,sy+ay*y) for x,y in p]
            for q in[half,curl,down]+fle:line(T(q))
            # star: four lozenges round a small square
    for sx in(0,500):
        for sy in(0,500):
            for a in range(4):
                c,s=[(1,0),(0,1),(-1,0),(0,-1)][a];R=lambda u,v:(sx+u*c-v*s,sy+u*s+v*c)
                line([R(28,0),R(70,-42),R(112,0),R(70,42),R(28,0)],B,int(13*k));q=[R(52,0),R(70,-20),R(88,0),R(70,20)];d.polygon([(x*k,y*k) for x,y in q],fill=Y)
                line([R(58,58),R(96,58)],B,int(12*k));line([R(58,58),R(58,96)],B,int(12*k))
            d.rectangle([(sx-9)*k,(sy-9)*k,(sx+9)*k,(sy+9)*k],fill=B)
    for e in(0,500):
        line([(e,206),(e,294)],B,int(11*k));line([(206,e),(294,e)],B,int(11*k));
        for p in((e,206),(e,294),(206,e),(294,e),(e,250),(250,e)):line([(p[0]-12,p[1]),(p[0]+12,p[1])] if p[0]==e else [(p[0],p[1]-12),(p[0],p[1]+12)],B,int(8*k))
    line([(240,250),(260,250)],B,int(7*k));line([(250,240),(250,260)],B,int(7*k))
    im.resize((1024,1024),Image.LANCZOS).save(O+'lino.jpg',quality=88)
def glass(name,w,h,oval,archtop):
    n=2;W,H=w*n,h*n;im=Image.new('RGB',(W,H),(243,232,200));d=ImageDraw.Draw(im);lead=(66,60,50);t=5*n;m=46*n
    tint=[(238,222,176),(247,240,216),(226,214,178),(240,226,190)];random.seed(4)
    # octagon and square net
    c=64*n;cols=max(3,round((W-2*m)/c));rows=round((H-2*m)/c);cx=(W-2*m)/cols;cy=(H-2*m)/rows
    for i in range(cols):
        for j in range(rows):
            x,y=m+i*cx,m+j*cy;q=.3;o=[(x+cx*q,y),(x+cx*(1-q),y),(x+cx,y+cy*q),(x+cx,y+cy*(1-q)),(x+cx*(1-q),y+cy),(x+cx*q,y+cy),(x,y+cy*(1-q)),(x,y+cy*q)]
            d.polygon(o,fill=random.choice(tint));d.line(o+[o[0]],fill=lead,width=t)
            z=[(x+cx/2,y+cy*.18),(x+cx*.82,y+cy/2),(x+cx/2,y+cy*.82),(x+cx*.18,y+cy/2)];d.line(z+[z[0]],fill=lead,width=t)
            for a,b in((o[0],o[1]),(o[2],o[3]),(o[4],o[5]),(o[6],o[7])):
                g=((a[0]+b[0])/2,(a[1]+b[1])/2);e=min(z,key=lambda v:math.dist(v,g));d.line([g,e],fill=lead,width=t)
    # border of small squares with a disc in each
    nb=lambda L:max(3,round(L/m))
    for ax in(0,1):
        L=W if ax==0 else H;k=nb(L)
        for i in range(k):
            a,b=L*i/k,L*(i+1)/k
            for s in(0,(H if ax==0 else W)-m):
                B=[a,s,b,s+m] if ax==0 else [s,a,s+m,b];d.rectangle(B,fill=(232,214,166),outline=lead,width=t);u=m*.24;X,Y=(B[0]+B[2])/2,(B[1]+B[3])/2;d.ellipse([X-u,Y-u,X+u,Y+u],fill=(206,170,104),outline=lead,width=t)
    d.rectangle([m,m,W-m,H-m],outline=lead,width=int(t*1.6))
    if oval:
        X,Y=W/2,H/2;a,b=W*.27,H*.24
        for f,c in((1,(236,218,170)),(.82,(214,184,120)),(.6,(243,236,214)),(.3,(206,170,104))):d.ellipse([X-a*f,Y-b*f,X+a*f,Y+b*f],fill=c,outline=lead,width=int(t*1.3))
        for i in range(12):
            q=i*math.pi/6;d.line([X+a*.3*math.cos(q),Y+b*.3*math.sin(q),X+a*.6*math.cos(q),Y+b*.6*math.sin(q)],fill=lead,width=t)
            x,y=X+a*.91*math.cos(q),Y+b*.91*math.sin(q);d.ellipse([x-8*n,y-8*n,x+8*n,y+8*n],fill=(243,236,214),outline=lead,width=t)
        for s in(-1,1):
            y=Y+s*b*1.28;d.ellipse([X-a*.42,y-a*.42,X+a*.42,y+a*.42],fill=(226,200,140),outline=lead,width=t);d.ellipse([X-a*.2,y-a*.2,X+a*.2,y+a*.2],fill=(243,236,214),outline=lead,width=t)
    im.resize((w,h),Image.LANCZOS).save(O+name+'.jpg',quality=90)
def wicker():
    """v runs up the chair: plain weave, open diamond band, plain weave, open band, rim"""
    n=2;W,H=512*n,512*n;im=Image.new('RGB',(W,H),(186,152,98));d=ImageDraw.Draw(im);random.seed(2)
    def weave(y0,y1,st=8,hh=6):
        r=0;y=y0
        while y<y1:
            for i in range(-1,int(W/(st*n))+1):
                x=(i+(.5 if r%2 else 0))*st*n*1;c=random.randint(-14,14);d.ellipse([x-st*n*.62,y,x+st*n*.62,y+hh*n],fill=(196+c,162+c,108+c),outline=(128,96,56))
            y+=hh*n*.86;r+=1
    def net(y0,y1):
        d.rectangle([0,y0,W,y1],fill=(52,36,22));p=16*n;h=y1-y0
        k=-int(h/p)-2
        while k*p<W+h:
            for s in(1,-1):
                x=k*p;L=[(x,y0),(x+s*h*.55,y1)];d.line(L,fill=(120,88,50),width=6*n);d.line(L,fill=(206,172,116),width=4*n)
            k+=1
        for y in(y0,y1):d.rectangle([0,y-5*n,W,y+5*n],fill=(202,168,112));[d.line([x,y-5*n,x+5*n,y+5*n],fill=(140,106,64),width=n) for x in range(0,W,8*n)]
    b=[0,.05,.27,.42,.60,.78,.94,1];weave(0,H)
    net(.27*H,.40*H);net(.80*H,.95*H)
    for y in(0,.6*H):d.rectangle([0,y-6*n,W,y+6*n],fill=(204,170,114));[d.line([x,y-6*n,x+6*n,y+6*n],fill=(140,106,64),width=n) for x in range(0,W,8*n)]
    im.resize((512,512),Image.LANCZOS).save(O+'wicker.jpg',quality=88);im.crop((0,int(.44*H),W//2,int(.56*H))).resize((256,120)).save(O+'cane.jpg',quality=88)
    normal(im.convert('L').resize((512,512),Image.LANCZOS),1.6).save(O+'wicker-n.jpg',quality=90)
def floral():
    random.seed(7);n=2;W=512*n;im=Image.new('RGB',(W,W),(58,60,46));d=ImageDraw.Draw(im)
    for _ in range(60):
        x,y=random.random()*W,random.random()*W;c=random.choice([(98,62,50),(112,92,70),(92,52,46),(108,98,70)]);r=random.randint(14,30)*n
        for ox in(-W,0,W):
            for oy in(-W,0,W):
                for k in range(4):
                    a=k*1.6+x;X,Y=x+ox+r*1.5*math.cos(a),y+oy+r*1.5*math.sin(a);d.ellipse([X-r*.5,Y-r*.28,X+r*.5,Y+r*.28],fill=(72,78,54))
                for k in range(6):
                    a=k*math.pi/3+y;X,Y=x+ox+r*.55*math.cos(a),y+oy+r*.55*math.sin(a);d.ellipse([X-r*.45,Y-r*.45,X+r*.45,Y+r*.45],fill=c,outline=tuple(int(v*.75) for v in c),width=n)
                d.ellipse([x+ox-r*.25,y+oy-r*.25,x+ox+r*.25,y+oy+r*.25],fill=(118,104,66))
    im.resize((512,512),Image.LANCZOS).save(O+'floral.jpg',quality=88)
def bead():
    n=4;W,H=128*n,128*n;im=Image.new('RGB',(W,H),(226,222,211));d=ImageDraw.Draw(im)
    for y0,y1,c in((0,.1,(196,191,178)),(.1,.2,(238,235,226)),(.2,.28,(178,172,158)),(.72,.8,(178,172,158)),(.8,.9,(238,235,226)),(.9,1,(196,191,178))):d.rectangle([0,y0*H,W,y1*H],fill=c)
    for i in range(2):
        x=(i+.5)*W/2
        for k in range(24):
            r=(1-k/24)*.2*H;v=150+int(98*(k/24)**.7);d.ellipse([x-r-k*.4,H/2-r-k*.4,x+r-k*.4,H/2+r-k*.4],fill=(v,v-3,v-12))
    im.resize((128,128),Image.LANCZOS).save(O+'bead.jpg',quality=92)
def rug():
    # u across 3.75 ft, v along 6.9 ft and repeating. Cross stripes with a small pattern band on both sides, after the Rau photograph
    import random;rnd=random.Random(5);W,H=560,1024;im=Image.new('RGB',(W,H),(92,40,34));d=ImageDraw.Draw(im)
    y=0;cols=[(104,46,38),(74,30,30),(60,30,34),(112,66,48),(84,36,32)]
    while y<H:
        h=rnd.choice([7,9,12,16,22]);d.rectangle([90,y,W-90,y+h],fill=rnd.choice(cols));y+=h
    for x0,sg in((0,1),(W,-1)):
        X=lambda t:x0+sg*t
        d.rectangle([min(X(0),X(90)),0,max(X(0),X(90)),H],fill=(52,24,26))
        for t in(5,14,78,88):d.line([(X(t),0),(X(t),H)],fill=(134,96,66),width=3)
        for k in range(16):
            c=(k+.5)*H/16
            d.polygon([(X(46),c-26),(X(68),c),(X(46),c+26),(X(24),c)],outline=(134,96,66),fill=(92,40,34));d.polygon([(X(46),c-10),(X(55),c),(X(46),c+10),(X(37),c)],fill=(150,112,78))
    im.filter(ImageFilter.GaussianBlur(.7)).save(O+'rug.jpg',quality=88)
def chair():
    # one picture for a wicker chair after the Rau photograph. Quadrants: back outside, side outside / back inside, side inside
    N=1024;im=Image.new('RGB',(2*N,2*N),(150,118,70));d=ImageDraw.Draw(im);rnd=random.Random(4);dm=Image.open(O+'damask.jpg').convert('RGB')
    def weave(x0,y0,x1,y1,st=25,hh=8):
        r=0;y=y0
        while y<y1:
            x=x0-(st if r%2 else 0)
            while x<x1:
                c=rnd.randint(-13,13);d.ellipse([max(x0,x),y,min(x1,x+2*st),min(y1,y+hh+1)],fill=(192+c,158+c,104+c),outline=(140,108,62)) if min(x1,x+2*st)>max(x0,x) else None
                x+=2*st
            y+=hh;r+=1
        x=x0
        while x<x1:d.line([(x,y0),(x,y1)],fill=(150,118,70),width=3);x+=st
    def net(x0,y0,x1,y1,p=30):
        t=Image.new('RGB',(int(x1-x0),int(y1-y0)),(40,30,20));q=ImageDraw.Draw(t);h=t.size[1];k=-int(h/p)-2
        while k*p<t.size[0]+h:
            for sg in(1,-1):
                L=[(k*p,0),(k*p+sg*h*.55,h)];q.line(L,fill=(118,88,50),width=11);q.line(L,fill=(204,170,114),width=7)
            k+=1
        im.paste(t,(int(x0),int(y0)))
    def cane(x0,y0,x1,y1):
        d.rectangle([x0,y0,x1,y1],fill=(204,170,114));v=x1-x0<y1-y0
        for k in range(int((y1-y0 if v else x1-x0)/9)):
            L=[(x0,y0+k*9),(x1,y0+k*9+5)] if v else [(x0+k*9,y0),(x0+k*9+5,y1)];d.line(L,fill=(142,108,64),width=2)
    def cloth(x0,y0,x1,y1):
        w,h=int(x1-x0),int(y1-y0);t=dm.resize((int(1.2*N/1.85),int(1.2*N/2.45)));
        for a in range(0,w,t.size[0]):
            for b in range(0,h,t.size[1]):im.paste(t.crop((0,0,min(t.size[0],w-a),min(t.size[1],h-b))),(int(x0)+a,int(y0)+b))
    for qx in(0,1): # outside, h .74 to 3.19
        X=qx*N;Y=lambda h:N-(h-.74)/2.45*N;weave(X,0,X+N,N)
        if qx==0:
            net(X,Y(2.675),X+N,Y(2.49));net(X+40,Y(2.49),X+165,Y(1.8));net(X+N-165,Y(2.49),X+N-40,Y(1.8));net(X,Y(1.8),X+N,Y(1.65));
            for x in(160,N-172):cane(X+x,Y(2.49),X+x+13,Y(1.8))
            B=[2.69,2.48,1.81,1.64]
        else:net(X,Y(2.0),X+N,Y(1.87));net(X,Y(1.62),X+N,Y(1.46));B=[2.01,1.86,1.63,1.45]
        net(X,Y(1.01),X+N,Y(.77))
        for h in B+[1.29,1.02,.76]:cane(X,Y(h)-8,X+N,Y(h)+8)
    Y=lambda h:2*N-(h-1.3)/1.89*N
    cloth(0,N,N,2*N);net(0,Y(2.72),N,Y(2.45));net(30,Y(2.45),170,2*N);net(N-170,Y(2.45),N-30,2*N)
    for h in(2.73,2.44):cane(0,Y(h)-9,N,Y(h)+9)
    for x in(16,168,N-182,N-30):cane(x,Y(2.44),x+14,2*N)
    cloth(N,N,2*N,2*N)
    im.save(O+'chair.jpg',quality=84);normal(im.convert('L').resize((1024,1024),Image.LANCZOS),1.4).save(O+'chair-n.jpg',quality=88)
def cut():
    # cut glass seen lit from inside: diamond cutting with bright facets, one repeat .5 ft
    n=512;im=Image.new('RGB',(n,n),(255,240,208));d=ImageDraw.Draw(im);k=8;c=n/k
    for i in range(k):
        for j in range(k):
            x,y=i*c,j*c;d.polygon([(x,y),(x+c,y),(x+c/2,y+c/2)],fill=(255,246,222));d.polygon([(x,y+c),(x+c,y+c),(x+c/2,y+c/2)],fill=(226,204,166));d.polygon([(x,y),(x,y+c),(x+c/2,y+c/2)],fill=(242,224,188))
            d.line([(x,y),(x+c,y+c)],fill=(206,182,142),width=3);d.line([(x+c,y),(x,y+c)],fill=(206,182,142),width=3)
    im.save(O+'cut.jpg',quality=88)
def leather():
    """dining chair leather: left half back outside with studs, right top front plain, right bottom skirt with a stud row"""
    import random;random.seed(5);S=1024;im=Image.new('RGB',(S,S),(38,62,44));px=im.load()
    n=Image.effect_noise((S,S),26).filter(ImageFilter.GaussianBlur(1.2));m=Image.effect_noise((64,64),60).resize((S,S),Image.BICUBIC)
    for y in range(S):
        for x in range(S):
            k=1+(n.getpixel((x,y))-128)/500+(m.getpixel((x,y))-128)/900;px[x,y]=tuple(int(c*k) for c in(44,70,50))
    d=ImageDraw.Draw(im)
    # The back uses 49.2 percent of the texture width but all its height.
    # A circle on the leather needs 2.52 times as many pixels vertically.
    def stud(x,y,rx=5.5,ry=13.8):
        def patch(dx,dy,w,h,colour):
            d.ellipse([x+rx*(dx-w),y+ry*(dy-h),x+rx*(dx+w),y+ry*(dy+h)],fill=colour)
        patch(0,.15,1.22,1.18,(18,28,20))
        patch(0,0,1,1,(115,86,42))
        patch(-.08,-.14,.78,.73,(145,111,59))
        patch(-.24,-.35,.35,.32,(223,193,129))
    for i in range(23):
        x=22+i*(468/22)
        stud(x,994)
        t=(x-4.096)/251.904-1
        stud(x,crest(t)*1024+36)
    for i in range(16):
        y=150+i*793/15
        stud(20,y);stud(492,y)
    for i in range(24):stud(512+10+i*(512/24),1010,7,7)
    im.save(O+'leather.jpg',quality=88)
def crest(t):
    """drop of the back below its highest point, as a share of the picture height; same curve as DB in parts2.js"""
    a=abs(t)
    if a<.67:return .055*(1-math.cos(a/.67*math.pi))
    if a<.86:return .11-.024*(1-math.cos((a-.67)/.19*math.pi))
    return .062+.055*((a-.86)/.14)**2
def diaper():
    S=256;im=Image.new('L',(S,S),205);d=ImageDraw.Draw(im)
    for i in range(-4,9):
        for o,c in((-3,120),(0,250),(4,235)):d.line([(i*64+o,0),(i*64+256+o,256)],fill=c,width=5);d.line([(i*64+o,256),(i*64+256+o,0)],fill=c,width=5)
    for a in range(5):
        for b in range(9):
            x=a*64+(32 if b%2 else 0);y=b*32+0;d.ellipse([x-9,y-9,x+9,y+9],fill=130);d.ellipse([x-9,y-10,x+8,y+7],fill=245)
    im=im.filter(ImageFilter.GaussianBlur(1.3));Image.merge('RGB',[im.point(lambda v,k=k:int(min(255,v*k))) for k in(.965,.95,.9)]).save(O+'diaper.jpg',quality=88)
def sign():
    from PIL import ImageFont
    im=Image.new('RGB',(512,176),(238,234,222));d=ImageDraw.Draw(im);d.rectangle([10,10,501,165],outline=(60,54,46),width=5)
    f=ImageFont.load_default(100);d.text((256,86),'D. DECK.',font=f,fill=(30,26,22),anchor='mm',stroke_width=2,stroke_fill=(30,26,22));im.save(O+'sign.jpg',quality=92)
JOBS=dict(leather=leather,diaper=diaper,cut=cut,rug=rug,chair=chair,bead=bead,sign=sign,reliefs=reliefs,damask=damask,carpet=carpet,lino=lino,wicker=wicker,floral=floral,g1=lambda:glass('glass-arch',384,800,False,True),g2=lambda:glass('glass-centre',512,768,True,False),g3=lambda:glass('glass-side',300,768,True,False))
w=sys.argv[1:] or JOBS
for k in w:JOBS[k]()
if atlas:json.dump(atlas,open(O+'atlas.json','w'),indent=1)
