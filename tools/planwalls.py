# SPDX-License-Identifier: GPL-3.0-or-later
"""planwalls.py: straight wall segments from a 1-bit deck plan crop (black lines on white).
usage: planwalls.py plate.png x0 y0 x1 y1 minlen out.json
Vertical and horizontal openings by shifted ANDs (fast in Pillow), then run merging. Pixels are plate pixels."""
import sys,json
from PIL import Image, ImageChops as C
Image.MAX_IMAGE_PIXELS=None
def load(p,box): return C.invert(Image.open(p).convert('L').crop(box)).convert('1',dither=0)
def shift(im,dx,dy):
    o=Image.new('1',im.size,0); o.paste(im,(dx,dy)); return o
def opening(im,n,v):
    e=im; have=1
    while have<n:
        s=min(have,n-have); e=C.logical_and(e,shift(e,0,-s) if v else shift(e,-s,0)); have+=s
    have=1
    while have<n:
        s=min(have,n-have); e=C.logical_or(e,shift(e,0,s) if v else shift(e,s,0)); have+=s
    return e
def runs(im,v):
    """list of (c,a,b): line coordinate c, extent a..b, for each column (v) or row"""
    if v: im=im.transpose(Image.Transpose.TRANSPOSE)
    w,h=im.size; data=im.convert('L').tobytes(); out=[]
    on=b'\xff'; 
    for r in range(h):
        row=data[r*w:(r+1)*w]; i=row.find(on)
        while i>=0:
            j=row.find(b'\x00',i); j=w if j<0 else j
            out.append((r,i,j)); i=row.find(on,j)
    return out
def merge(rs):
    """join touching runs on adjacent lines into segments: centre, start, end, thickness"""
    segs=[]; act=[]
    cur=None; rows={}
    for c,a,b in rs: rows.setdefault(c,[]).append((a,b))
    prev=[]
    for c in sorted(rows):
        now=[]
        for a,b in rows[c]:
            hit=None
            for s in prev:
                if s['l']==c-1 and min(b,s['b'])-max(a,s['a'])>0.5*min(b-a,s['b']-s['a']): hit=s;break
            if hit is None:
                hit={'f':c,'a':a,'b':b,'sum':0,'w':0,'l':c}; segs.append(hit)
            hit['l']=c; hit['a']=min(hit['a'],a); hit['b']=max(hit['b'],b); hit['sum']+=c*(b-a); hit['w']+=b-a
            if hit not in now: now.append(hit)
        prev=now
    return [dict(c=round(s['sum']/s['w'],1),a=s['a'],b=s['b'],t=s['l']-s['f']+1) for s in segs]
if __name__=='__main__':
    p,x0,y0,x1,y1,n,out=sys.argv[1:]; box=tuple(map(int,(x0,y0,x1,y1))); n=int(n)
    im=load(p,box); res={'plate':p,'box':box}
    for k,v in (('v',True),('h',False)):
        s=merge(runs(opening(im,n,v),v))
        ox,oy=(box[0],box[1]) if v else (box[1],box[0])
        for q in s: q['c']=round(q['c']+ox,1); q['a']+=oy; q['b']+=oy
        res[k]=s
    json.dump(res,open(out,'w')); print(out,len(res['v']),'v',len(res['h']),'h')
