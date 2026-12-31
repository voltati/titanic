# SPDX-License-Identifier: GPL-3.0-or-later
import json,sys,collections
from PIL import Image
S=sys.argv[1]
COL={'24x19':(0,250,250),'19.75':(0,51,204),'17':(200,0,155),'15':(250,10,10),'14':(255,153,0),'12':(255,255,0),'10':(51,255,0),'9':(5,153,5)}
def cls(p):
    if max(p)-min(p)<60: return None
    # undo blending with black/grey: compare direction only
    m=min(p); q=[c-m for c in p]; M=max(q); q=[c/M for c in q]
    def D(k):
        c=COL[k]; m=min(c); r=[a-m for a in c]; M=max(r); r=[a/M for a in r]; return sum((a-b)**2 for a,b in zip(q,r))
    b=min((k for k in COL if k not in('10','9')),key=D)
    g=min(D('10'),D('9'))
    if g<D(b): b='10' if max(p)>200 else '9'
    return b
def load(f):
    im=Image.open(f).convert('RGB'); w,h=im.size; px=im.load(); seen=set(); out=[]
    C={}
    for y in range(130,330):
        for x in range(w):
            k=cls(px[x,y])
            if k: C[x,y]=k
    for p in C:
        if p in seen: continue
        st=[p]; seen.add(p); q=[]
        while st:
            a,b=st.pop(); q.append((a,b))
            for c in ((a+i,b+j) for i in(-1,0,1) for j in(-1,0,1)):
                if c in C and c not in seen and (C[c]==C[p] or {C[c],C[p]}=={'9','10'}): seen.add(c); st.append(c)
        if len(q)<2: continue
        xs=[a for a,b in q]; ys=[b for a,b in q]; W=max(xs)-min(xs)+1; H=max(ys)-min(ys)+1
        v=collections.Counter(C[t] for t in q); k=v.most_common(1)[0][0]
        if {'9','10'}&set(v): k='10' if v['10']>=2 else '9'
        out.append((k,(min(xs)+max(xs))/2,(min(ys)+max(ys))/2,len(q),W,H))
    return out
for s in ('port','star'):
    o=load(f'refs/exterior/trma/sidelight-{s}.gif'); 
    print(s,len(o),collections.Counter(a[0] for a in o),collections.Counter((a[4],a[5]) for a in o).most_common(12))
    old=[a for a in json.load(open(f'{S}/l_{s}.json')) if a[0]=='win']
    if s=='port': o=[a for a in o if not(362<a[1]<462 and a[2]>255 and a[0] in('15','19.75'))]
    keep=[a for a in o if a[4]<=11 and a[5]<=13]
    # merge fragments closer than 4 px
    fin=[]
    for a in sorted(keep,key=lambda a:-a[3]):
        if all(abs(a[1]-b[1])>4 or abs(a[2]-b[2])>4.5 for b in fin): fin.append(a)
    json.dump([a[:4] for a in fin]+old,open(f'{S}/l_{s}.json','w')); print(len(fin),collections.Counter(a[0] for a in fin))
