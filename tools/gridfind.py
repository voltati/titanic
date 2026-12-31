#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Find bulkhead lines on a Shipbuilder deck plan and write a grid.py calibration.
gridfind.py IMAGE VIEW OUT.json XSCALE(px/ft) X0(px of X=0) YFWD(px centre line at X=100) YAFT(px centre line at X=800) IDS   (bow on the right)
For each bulkhead id it searches 3.5 ft around the predicted column, separately port and starboard, for the column with the longest dark line.
Side lines are searched amidships at 46.25 ft half breadth."""
import sys,json,os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
img,view,out,s,x0,yf,ya,ids=sys.argv[1:9]; s,x0,yf,ya=map(float,(s,x0,yf,ya))
im=Image.open(img).convert('L'); bh={b['id']:b for b in json.load(open(ROOT+'/records/datum.json'))['bulkheads']}
yc=lambda X:yf+(ya-yf)*(X-100)/700
def prof(box,axis):
    c=im.crop(tuple(int(round(v)) for v in box)); r=c.resize((c.width,1) if axis=='x' else (1,c.height),Image.BOX); return [255-v for v in r.tobytes()]
def peak(p):
    m=max(p); i=[k for k,v in enumerate(p) if v>.75*m]; k=p.index(m); g=[k]
    while g[0]-1 in i: g.insert(0,g[0]-1)
    while g[-1]+1 in i: g.append(g[-1]+1)
    return sum(g)/len(g),m
pts=[]
def xf(b): return b.get('x_ft',b.get('x'))
for i in ids:
    X=xf(bh[i]); cx=x0-s*X; best=[]
    for sgn in (-1,1):
        cand=[]
        for off in (8,14,20,26):
            y=yc(X)+sgn*off*s; p=prof((cx-3.5*s,y-3*s,cx+3.5*s,y+3*s),'x'); k,m=peak(p); cand.append((m,cx-3.5*s+k,y,sgn*off))
        m,px,y,off=max(cand)
        if m>140: pts.append({'name':f'bulkhead {i} {"stbd" if sgn>0 else "port"} ({m})','px':[round(px,1),round(y,1)],'ship':[X,round(off,1)],'_x':1})
for X in (330,430,470):
    for sgn in (-1,1):
        cx=x0-s*X; y=yc(X)+sgn*46.25*s; p=prof((cx-4*s,y-3*s,cx+4*s,y+3*s),'y'); k,m=peak(p)
        pts.append({'name':f'side {"stbd" if sgn>0 else "port"} at {X} ({m})','px':[round(cx,1),round(y-3*s+k,1)],'ship':[X,sgn*46.25],'_y':1})
json.dump({'view':view,'image':os.path.relpath(img,os.path.dirname(out)),'find':pts},open(out+'.find','w'),indent=0)
# x from bulkheads, y from sides:  px = a+b*X+c*Y ; py = d+e*X+f*Y
sys.path.insert(0,ROOT+'/tools'); from grid import lsq
def robust(rows,rhs,names,unit):
    idx=list(range(len(rows)))
    while True:
        c=lsq([rows[i] for i in idx],[rhs[i] for i in idx]); r=[(abs(sum(a*b for a,b in zip(c,rows[i]))-rhs[i])/unit,i) for i in idx]; w=max(r)
        if w[0]>1.6 and len(idx)>5: idx.remove(w[1]); continue
        return c,idx
xp=[p for p in pts if '_x' in p]; yp=[p for p in pts if '_y' in p]
sl=(ya-yf)/700  # square drawing: the skew of X with Y is the tilt of the centre line
cx,ix=robust([[1,p['ship'][0]] for p in xp],[p['px'][0]-sl*p['ship'][1] for p in xp],xp,s); cx=list(cx)+[sl]
cy,iy=robust([[1,p['ship'][0],p['ship'][1]] for p in yp],[p['px'][1] for p in yp],yp,s)
if len(sys.argv)>9: cy=[yf+(yf-ya)*100/700, (ya-yf)/700, cy[2]] 
f=lambda X,Y:[round(cx[0]+cx[1]*X+cx[2]*Y,1),round(cy[0]+cy[1]*X+cy[2]*Y,1)]
res=[((p['px'][0]-f(*p['ship'])[0])/cx[1]) for p in xp]
ry=[((p['px'][1]-f(*p['ship'])[1])/cy[2]) for p in yp]
rms=lambda v:(sum(a*a for a in v)/len(v))**.5
kept=[res[i] for i in ix]
note=f'X from {len(ix)} of {len(xp)} bulkhead hits, rms {rms(kept):.2f} ft, max {max(map(abs,kept)):.2f} ft. Y from the deck side amidships, rms {rms([ry[i] for i in iy]):.2f} ft. Scale {-cx[1]:.3f} px/ft along, {cy[2]:.3f} px/ft across.'
json.dump({'image':os.path.relpath(img,os.path.dirname(out)),'view':view,'model':'affine','extent':[-5,-50,890,50],'note':note,
 'points':[{'name':n,'px':f(X,Y),'ship':[X,Y]} for n,X,Y in (('fitted line 100/P40',100,-40),('fitted line 100/S40',100,40),('fitted line 800/P40',800,-40),('fitted line 800/S40',800,40))]
 +[{'name':p['name'],'px':[p['px'][0],f(*p['ship'])[1]],'ship':p['ship'],'check':True} for i,p in enumerate(xp) if i in ix]},open(out,'w'),indent=1)
os.remove(out+'.find')
print(view,note); print('  dropped:',[(xp[i]['name'],round(res[i],1)) for i in range(len(xp)) if i not in ix])
