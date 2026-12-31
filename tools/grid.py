#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Ship-coordinate grids on references and renders. python3 + Pillow only. All ship lengths in feet.

grid.py fit  CAL.json                              solve the calibration, print residuals
grid.py draw CAL.json OUT.png [--max W]            draw the labelled grid
grid.py cell CAL.json CELL OUT.png [--pad F] [--px N]   crop one cell (rectified for homographies)
grid.py pair REF.json RENDER.json CELL OUT.png     same cell, reference left, render right
grid.py at   CAL.json X Y [--inv]                  pixel -> ship (u,v), or ship -> pixel with --inv
grid.py ortho RENDER.png VIEW U0 V0 U1 V1 OUT.json    make a calibration for an orthographic render from its
                                                   bounds: U0,V0 = ship coords at the top left corner of the image, U1,V1 = bottom right.
                                                   add --m if the bounds are in metres

CAL.json: {"image": path (absolute or relative to the json), "view": VIEW, "model": "affine"|"similarity"|"homography",
  "points": [{"name","px":[x,y],"ship":[u,v],"check":false}], optional "extent":[umin,vmin,umax,vmax], "note"}
Points with "check": true are left out of the fit and only used to report error.
VIEW and its (u,v):
  PROFILE        u = X aft of stem, v = Z above base        rows are decks (follow the sheer), columns C00..C17 of 50 ft
  PLAN-<deck>    u = X, v = Y to starboard                  rows P5..P1,S1..S5 of 10 ft, columns C00..C17
  SECTION-<any>  u = Y, v = Z                               columns P5..S5, rows are decks at "x" (default 426)
  ROOM-<name>/PLAN   u = X, v = Y, needs "origin":[X,Y]     5 ft cells, letters fore to aft from origin, numbers port to starboard
  ROOM-<name>/ELEV-<fore|aft|port|stbd>  u along the wall, v = height over the floor, needs "origin":[u0,0]
                                                            5 ft letters along the wall, 2 ft numbered rows from the floor
Cell ids: PROFILE/C07/D, PLAN-B/C05/S2, ROOM-reading/ELEV-aft/C3. Row "D" is the space between D deck and the deck above.
Rows below G: O (orlop), T (tank top), K (keel to tank top). Above the boat deck: H (house, 0-10 ft), R1.. each 10 ft.
"""
import sys,json,os,math
from PIL import Image,ImageDraw,ImageFont
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Image.MAX_IMAGE_PIXELS=400_000_000
_D=None
def datum():
    global _D
    if _D is None: _D=json.load(open(ROOT+'/records/datum.json'))
    return _D
def sheer(x,g):
    k=datum()['sheer']['k'][g]; d=(x-426)/425
    return (k['fwd'] if d<0 else k['aft'])*d*d
ROWS=['K','T','O','G','F','E','D','C','B','A','H']+[f'R{i}' for i in range(1,14)]
def deck_z(row,x):
    """height at side of the lower edge of a row at X"""
    dk=datum()['decks_amidships']
    if row=='K': return 0.0
    if row=='T': return datum()['tank_top']['z_centre_ft']
    if row=='O': return dk['orlop']['z_side_ft']+sheer(x,'DEFG')
    if row in 'GFED': return dk[row]['z_side_ft']+sheer(x,'DEFG')
    if row in 'CBA': return dk[row]['z_side_ft']+sheer(x,'CBA')
    b=dk['boat']['z_side_ft']+sheer(x,'CBA')
    return b if row=='H' else b+10*int(row[1:])
def solve(A,b):
    n=len(A); M=[r[:]+[v] for r,v in zip(A,b)]
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(M[r][i])); M[i],M[p]=M[p],M[i]
        if abs(M[i][i])<1e-12: raise SystemExit('calibration points are degenerate')
        for r in range(n):
            if r!=i:
                f=M[r][i]/M[i][i]; M[r]=[a-f*c for a,c in zip(M[r],M[i])]
    return [M[i][n]/M[i][i] for i in range(n)]
def lsq(rows,rhs):
    n=len(rows[0]); return solve([[sum(r[i]*r[j] for r in rows) for j in range(n)] for i in range(n)],[sum(r[i]*y for r,y in zip(rows,rhs)) for i in range(n)])
def fit(pts,model):
    """returns 3x3 H, ship -> pixel. Coordinates are normalised first so the normal equations stay well conditioned."""
    def norm(P):
        cx=sum(p[0] for p in P)/len(P); cy=sum(p[1] for p in P)/len(P)
        s=max(1e-9,sum(math.hypot(p[0]-cx,p[1]-cy) for p in P)/len(P)); return [[1/s,0,-cx/s],[0,1/s,-cy/s],[0,0,1]]
    S=[p['ship'] for p in pts]; I=[p['px'] for p in pts]; Ts,Ti=norm(S),norm(I)
    s=[ap(Ts,*q) for q in S]; q=[ap(Ti,*p) for p in I]; R=[];Y=[]
    need={'similarity':2,'affine':3,'homography':4}[model]
    if len(pts)<need: raise SystemExit(f'{model} needs {need} points')
    if model=='similarity':      # image y runs down, ship v runs up (or either way: try both)
        best=None
        for sg in(-1,1):
            R=[];Y=[]
            for (u,v),(x,y) in zip(s,q): R+=[[u,v,1,0],[sg*v,-sg*u,0,1]]; Y+=[x,y]
            a,b,c,d=lsq(R,Y); H=[[a,b,c],[-sg*b,sg*a,d],[0,0,1]]
            e=sum(math.dist(ap(H,*w),z) for w,z in zip(s,q))
            if best is None or e<best[0]: best=(e,H)
        H=best[1]
    elif model=='affine':
        rx=lsq([[u,v,1] for u,v in s],[p[0] for p in q]); ry=lsq([[u,v,1] for u,v in s],[p[1] for p in q]); H=[rx,ry,[0,0,1]]
    else:
        for (u,v),(x,y) in zip(s,q):
            R+=[[u,v,1,0,0,0,-u*x,-v*x],[0,0,0,u,v,1,-u*y,-v*y]]; Y+=[x,y]
        h=lsq(R,Y); H=[h[:3],h[3:6],h[6:]+[1]]
    return mul(inv(Ti),mul(H,Ts))
def mul(A,B): return [[sum(A[i][k]*B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
def inv(m):
    a,b,c=m[0];d,e,f=m[1];g,h,i=m[2]; D=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g)
    return [[(e*i-f*h)/D,(c*h-b*i)/D,(b*f-c*e)/D],[(f*g-d*i)/D,(a*i-c*g)/D,(c*d-a*f)/D],[(d*h-e*g)/D,(b*g-a*h)/D,(a*e-b*d)/D]]
def ap(H,u,v):
    w=H[2][0]*u+H[2][1]*v+H[2][2]
    return ((H[0][0]*u+H[0][1]*v+H[0][2])/w,(H[1][0]*u+H[1][1]*v+H[1][2])/w)
class Cal:
    def __init__(s,path):
        s.path=path; s.j=json.load(open(path)); s.view=s.j['view']; im=s.j['image']
        s.image=im if os.path.isabs(im) else os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(path)),im))
        s.pts=s.j['points']; use=[p for p in s.pts if not p.get('check')]
        s.H=fit(use,s.j.get('model','affine')); s.Hi=inv(s.H)
        s.res=[(p['name'],math.dist(ap(s.Hi,*p['px']),p['ship']),bool(p.get('check'))) for p in s.pts]
        s.im=None
    def open(s):
        if s.im is None: s.im=Image.open(s.image).convert('RGB')
        return s.im
    def report(s):
        def rms(v): return math.sqrt(sum(e*e for e in v)/len(v)) if v else None
        f=[e for _,e,c in s.res if not c]; c=[e for _,e,k in s.res if k]
        return {'rms_fit_ft':round(rms(f),3),'max_fit_ft':round(max(f),3),'rms_check_ft':round(rms(c),3) if c else None,'max_check_ft':round(max(c),3) if c else None,'n_fit':len(f),'n_check':len(c)}
    def extent(s):
        if 'extent' in s.j: return s.j['extent']
        W,H=s.open().size; c=[ap(s.Hi,x,y) for x in(0,W) for y in(0,H)]
        return [min(p[0] for p in c),min(p[1] for p in c),max(p[0] for p in c),max(p[1] for p in c)]
    def kind(s):
        v=s.view
        if v=='PROFILE': return 'profile'
        if v.startswith('PLAN'): return 'plan'
        if v.startswith('SECTION'): return 'section'
        if v.startswith('ROOM') and '/PLAN' in v: return 'rplan'
        if v.startswith('ROOM') and '/ELEV' in v: return 'relev'
        raise SystemExit('unknown view '+v)
    def lines(s):
        """(polyline in ship coords, label, label position) for each grid line; and cell label list"""
        k=s.kind(); u0,v0,u1,v1=s.extent(); L=[]
        def lo(a,st): return math.ceil(a/st-1e-6)*st
        def rng(a,b,st):
            x=lo(a,st)
            while x<=b+1e-6: yield x; x+=st
        if k=='profile':
            for x in rng(max(u0,0),min(u1,900),50): L.append(([(x,v0),(x,v1)],f'C{int(x//50):02d} {int(x)}'))
            for r in ROWS:
                P=[(x,deck_z(r,x)) for x in [u0+(u1-u0)*i/60 for i in range(61)]]
                if v0<=P[30][1]<=v1: L.append((P,r))
        elif k=='plan':
            for x in rng(max(u0,0),min(u1,900),50): L.append(([(x,v0),(x,v1)],f'C{int(x//50):02d} {int(x)}'))
            for y in rng(v0,v1,10): L.append(([(u0,y),(u1,y)],'CL' if abs(y)<1e-6 else ('S' if y>0 else 'P')+f'{abs(int(y))}ft'))
        elif k=='section':
            X=s.j.get('x',426)
            for y in rng(u0,u1,10): L.append(([(y,v0),(y,v1)],'CL' if abs(y)<1e-6 else ('S' if y>0 else 'P')+f'{abs(int(y))}ft'))
            for r in ROWS:
                z=deck_z(r,X)
                if v0<=z<=v1: L.append(([(u0,z),(u1,z)],r))
        else:
            ou,ov=s.j['origin']; st=5 if k=='rplan' else 2
            for x in rng(u0-ou,u1-ou,5): L.append(([(x+ou,v0),(x+ou,v1)],chr(65+int(round(x/5)))if x>=0 else ''))
            for y in rng(v0-ov,v1-ov,st): L.append(([(u0,y+ov),(u1,y+ov)],str(int(round(y/st))+1) if y>=0 else ''))
        return L
    def bounds(s,cell):
        """cell id (with or without the view prefix) -> polygon in ship coords, 4 corners: top-left, top-right, bottom-right, bottom-left"""
        k=s.kind(); c=cell[len(s.view)+1:] if cell.startswith(s.view+'/') else cell
        p=c.split('/')
        if k in('profile','plan'):
            if len(p)!=2: raise SystemExit(f'cell {cell} is not in view {s.view}')
            a=int(p[0][1:])*50; b=a+50
            if k=='profile':
                i=ROWS.index(p[1]); f=lambda x:(deck_z(ROWS[i+1],x),deck_z(p[1],x))
                (ta,ba),(tb,bb)=f(a),f(b); return [(a,ta),(b,tb),(b,bb),(a,ba)]
            n=int(p[1][1:]); y0=(n-1)*10 if p[1][0]=='S' else -n*10; return [(a,y0),(b,y0),(b,y0+10),(a,y0+10)]
        if k=='section':
            n=int(p[0][1:]); y0=(n-1)*10 if p[0][0]=='S' else -n*10; i=ROWS.index(p[1]); X=s.j.get('x',426)
            t,b=deck_z(ROWS[i+1],X),deck_z(p[1],X); return [(y0,t),(y0+10,t),(y0+10,b),(y0,b)]
        ou,ov=s.j['origin']; a=ou+(ord(c[0])-65)*5; n=int(c[1:])-1
        if k=='rplan': y=ov+n*5; return [(a,y),(a+5,y),(a+5,y+5),(a,y+5)]
        z=ov+n*2; return [(a,z+2),(a+5,z+2),(a+5,z),(a,z)]
def font(n):
    for f in('/usr/share/fonts/dejavu-sans-fonts/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','DejaVuSans-Bold.ttf'):
        try: return ImageFont.truetype(f,n)
        except OSError: pass
    return ImageFont.load_default(n)
def tag(d,xy,t,f,W,H,col):
    b=d.textbbox((0,0),t,font=f); w,h=b[2]+6,b[3]+4; x=min(max(xy[0],0),W-w); y=min(max(xy[1],0),H-h)
    d.rectangle([x,y,x+w,y+h],fill=(255,255,255),outline=col); d.text((x+3,y+1),t,fill=col,font=f)
def paint(cal,im,H,scale=1.0,only=None):
    d=ImageDraw.Draw(im); W,Hh=im.size; f=font(max(11,min(26,W//110))); lw=max(1,W//1600)
    for i,(P,lab) in enumerate(cal.lines()):
        q=[ap(H,*p) for p in P]; vert=abs(q[-1][0]-q[0][0])<abs(q[-1][1]-q[0][1]); col=(200,0,40) if vert else (0,70,200)
        d.line(q,fill=col,width=lw)
        ins=[]
        for (xa,ya),(xb,yb) in zip(q,q[1:]):
            ins+=[(xa+(xb-xa)*t/40,ya+(yb-ya)*t/40) for t in range(41) if 0<=xa+(xb-xa)*t/40<=W and 0<=ya+(yb-ya)*t/40<=Hh]
        if not ins or not lab: continue
        if vert:
            t=min(ins,key=lambda p:p[1]); tag(d,(t[0]+2,t[1]+2),lab,f,W,Hh,col)
        else:
            l=min(ins,key=lambda p:p[0]); tag(d,(l[0]+2,l[1]-f.size-6),lab,f,W,Hh,col)
    return im
def draw(cal,out,maxw=0):
    im=cal.open().copy(); H=cal.H
    if maxw and im.width>maxw:
        s=maxw/im.width; im=im.resize((maxw,round(im.height*s)),Image.LANCZOS); H=mul([[s,0,0],[0,s,0],[0,0,1]],H)
    paint(cal,im,H).save(out); return im.size
def cellimg(cal,cell,pad=.15,px=700):
    P=cal.bounds(cell); us=[p[0] for p in P]; vs=[p[1] for p in P]; w=max(us)-min(us); h=max(vs)-min(vs)
    u0,u1=min(us)-w*pad,max(us)+w*pad; v0,v1=min(vs)-h*pad,max(vs)+h*pad
    s=px/max(u1-u0,v1-v0); W,Hh=round((u1-u0)*s),round((v1-v0)*s)
    down=cal.kind() in('plan','rplan')         # v grows down the page in plans, up in elevations
    # output pixel -> ship -> source pixel. PROFILE cells are shown stem to the right, as on the plan, when the reference is.
    m=cal.H[0][0]*1>0; ax=s if m else -s; bx=-u0*s if m else u1*s
    ay,by=(s,-v0*s) if down else (-s,v1*s)
    if down and cal.H[1][1]<0 : ay,by=-s,v1*s
    O=[[ax,0,bx],[0,ay,by],[0,0,1]]; T=mul(cal.H,inv(O)); k=T[2][2]
    c=[T[0][0]/k,T[0][1]/k,T[0][2]/k,T[1][0]/k,T[1][1]/k,T[1][2]/k,T[2][0]/k,T[2][1]/k]
    im=cal.open().transform((W,Hh),Image.PERSPECTIVE,c,Image.BICUBIC,fillcolor=(210,210,210))
    paint(cal,im,O); d=ImageDraw.Draw(im); q=[ap(O,*p) for p in P]; d.line(q+[q[0]],fill=(230,120,0),width=2)
    return im
def pair(a,b,cell,out,**k):
    x,y=cellimg(a,cell,**k),cellimg(b,cell,**k)
    if (a.H[0][0]>0)!=(b.H[0][0]>0): raise SystemExit('reference and render face opposite ways: render the same side')
    f=font(18); W=x.width+y.width+12; im=Image.new('RGB',(W,max(x.height,y.height)+28),(255,255,255)); im.paste(x,(0,28)); im.paste(y,(x.width+12,28)); d=ImageDraw.Draw(im)
    d.text((4,3),f'REFERENCE {cell}',fill=0,font=f); d.text((x.width+16,3),'RENDER',fill=0,font=f); im.save(out)
def main(a):
    if not a or a[0] in('-h','--help'): print(__doc__); return
    def opt(n,d,t=float):
        if n in a: i=a.index(n); v=t(a[i+1]); del a[i:i+2]; return v
        return d
    mx=opt('--max',0,int); pad=opt('--pad',.15); px=opt('--px',700,int); flag=lambda n:n in a and (a.remove(n) or True)
    c=a[0]; 
    if c=='ortho':
        m=flag('--m'); u0,v0,u1,v1=[float(v)/(0.3048 if m else 1) for v in a[3:7]]; W,H=Image.open(a[1]).size
        j={'image':os.path.abspath(a[1]),'view':a[2],'model':'affine','points':[{'name':n,'px':p,'ship':s} for n,p,s in(('tl',[0,0],[u0,v0]),('tr',[W,0],[u1,v0]),('bl',[0,H],[u0,v1]),('br',[W,H],[u1,v1]))],'extent':[min(u0,u1),min(v0,v1),max(u0,u1),max(v0,v1)],'note':'orthographic render, bounds given'}
        json.dump(j,open(a[7],'w'),indent=1); print('wrote',a[7]); return
    cal=Cal(a[1])
    if c=='fit':
        print(cal.report())
        for n,e,k in cal.res: print(f'  {e:6.2f} ft  {"check" if k else "fit  "} {n}')
    elif c=='draw': print(draw(cal,a[2],mx),cal.report())
    elif c=='cell': cellimg(cal,a[2],pad,px).save(a[3]); print('wrote',a[3])
    elif c=='pair': pair(cal,Cal(a[2]),a[3],a[4],pad=pad,px=px); print('wrote',a[4])
    elif c=='at':
        i=flag('--inv'); print([round(v,2) for v in ap(cal.H if i else cal.Hi,float(a[2]),float(a[3]))])
    else: raise SystemExit(__doc__)
if __name__=='__main__': main(sys.argv[1:])
