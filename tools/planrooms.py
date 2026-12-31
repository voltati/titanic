# SPDX-License-Identifier: GPL-3.0-or-later
"""planrooms.py <deck...>: closed white regions of a rectified plan = rooms, corridors, stair treads. Glyphs inside are collected for reading.
Writes refs/below/rooms/<deck>.json  {regions:[{id,x0,x1,y0,y1 (ft), area, fill, poly}], glyphs:[{x,y,w,h,bits,region}], stairs:[...]}"""
import sys,json,os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K=10
def ccl(bits,W,H,val,conn8=False):
    """run length connected components. bits: list of bytes rows"""
    par=[];runs=[];prev=[]
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    e=1 if conn8 else 0
    for y in range(H):
        row=bits[y]; cur=[]; x=0
        while True:
            a=row.find(val,x)
            if a<0: break
            b=row.find(1-val,a); b=W if b<0 else b
            i=len(par); par.append(i); runs.append((y,a,b)); cur.append((a,b,i)); x=b
            if x>=W: break
        j=0
        for a,b,i in cur:
            while j<len(prev) and prev[j][1]+e<=a: j+=1
            k=j
            while k<len(prev) and prev[k][0]<b+e:
                p,q=f(prev[k][2]),f(i)
                if p!=q: par[max(p,q)]=min(p,q)
                k+=1
        prev=cur
    C={}
    for i,r in enumerate(runs): C.setdefault(f(i),[]).append(r)
    return list(C.values())
def box(c): return min(r[1] for r in c),min(r[0] for r in c),max(r[2] for r in c),max(r[0] for r in c)+1
def poly(c,tol=4):
    """left and right outline by rows, merged where the edge moves less than tol px: orthogonal polygon"""
    L={}
    for y,a,b in c:
        p=L.get(y); L[y]=(min(a,p[0]),max(b,p[1])) if p else (a,b)
    ys=sorted(L); st=[]
    for y in ys:
        a,b=L[y]
        if st and abs(st[-1][2]-a)<=tol and abs(st[-1][3]-b)<=tol: st[-1][1]=y+1
        else: st.append([y,y+1,a,b])
    st=[s for s in st if s[1]-s[0]>=5] or st[:1]
    for i in range(len(st)-1): st[i+1][0]=st[i][1]
    r=[]; l=[]
    for y0,y1,a,b in st: r+=[(b,y0),(b,y1)]; l+=[(a,y0),(a,y1)]
    return r+l[::-1]
def main(d):
    im=Image.open(f'{R}/refs/below/plans/PLAN-{d}.png').point(lambda v:1 if v<140 else 0); W,H=im.size; raw=im.tobytes(); bits=[raw[y*W:(y+1)*W] for y in range(H)]
    X=lambda c:round(888-c/K,1); Y=lambda r:round(r/K-52,1)
    reg=[];sl=[]
    for c in ccl(bits,W,H,0):
        A=sum(b-a for _,a,b in c)
        if A<60: continue
        x0,y0,x1,y1=box(c)
        if A>2_000_000: continue
        w,h=x1-x0,y1-y0; thin=min(w,h)
        if A<900 or thin<11:
            if 3<=thin<=13 and 15<=max(w,h)<=90 and A>.7*w*h: sl.append((x0,y0,x1,y1))
            continue
        reg.append(dict(px=[x0,y0,x1,y1],x0=X(x1),x1=X(x0),y0=Y(y0),y1=Y(y1),area=round(A/100,1),fill=round(A/(w*h),2),poly=[(X(a),Y(b)) for a,b in poly(c)] if A/(w*h)<.86 else None))
    reg.sort(key=lambda r:(r['x0'],r['y0']))
    for i,r in enumerate(reg): r['id']=i
    # stairs: chains of slivers side by side
    st=[];left=sorted(sl)
    while left:
        g=[left.pop(0)];ch=True
        while ch:
            ch=False
            for s in left:
                if any(min(s[2],q[2])-max(s[0],q[0])>-9 and min(s[3],q[3])-max(s[1],q[1])>-9 and (abs(s[1]-q[1])<6 or abs(s[0]-q[0])<6) for q in g): g.append(s); left.remove(s); ch=True; break
        if len(g)>=4:
            x0,y0,x1,y1=min(s[0] for s in g),min(s[1] for s in g),max(s[2] for s in g),max(s[3] for s in g)
            st.append(dict(x0=X(x1),x1=X(x0),y0=Y(y0),y1=Y(y1),treads_drawn=len(g)))
    gl=[]
    for c in ccl(bits,W,H,1,True):
        x0,y0,x1,y1=box(c); w,h=x1-x0,y1-y0
        if not(12<=h<=48 and 3<=w<=48): continue
        g=Image.new('L',(w,h),0); p=g.load()
        for y,a,b in c:
            for x in range(a,b): p[x-x0,y-y0]=255
        n=g.resize((12,16),Image.BOX); cx,cy=(x0+x1)/2,(y0+y1)/2; own=[r for r in reg if r['px'][0]<cx<r['px'][2] and r['px'][1]<cy<r['px'][3]]
        gl.append(dict(x=X(cx),y=Y(cy),w=w,h=h,n=n.tobytes().hex(),r=min(own,key=lambda r:r['area'])['id'] if own else None))
    json.dump(dict(regions=reg,stairs=st,glyphs=gl),open(f'{R}/refs/below/rooms/{d}.json','w')); print(d,len(reg),'regions',len(st),'stairs',len(gl),'glyphs',flush=True)
if __name__=='__main__':
    for d in sys.argv[1:]: main(d)
