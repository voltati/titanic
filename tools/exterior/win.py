# SPDX-License-Identifier: GPL-3.0-or-later
import json,sys
from PIL import Image
S=sys.argv[1]; wp=json.load(open(S+'/warp.json'))['off']; wp={int(k):v for k,v in wp.items()}
def W(X):
    c=min(max(X,0),849); a=int(c//50)*50; t=(c-a)/50; return X+wp[a]*(1-t)+wp.get(a+50,wp[a])*t
out={}
for s in('port','star'):
    im=Image.open(f'refs/exterior/trma/sidelight-{s}.gif').convert('RGB'); px=im.load(); w=im.size[0]
    fill=lambda p:min(p)>225 or p==(204,204,204)
    seen=set(); L=[]
    for y in range(148,215):
        for x in range(w):
            if (x,y) in seen or not fill(px[x,y]): continue
            st=[(x,y)]; seen.add((x,y)); q=[]; big=False
            while st:
                a,b=st.pop(); q.append((a,b))
                for c in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                    if 0<=c[0]<w and 100<=c[1]<330 and c not in seen and fill(px[c]): seen.add(c); st.append(c)
            xs=[a for a,b in q]; ys=[b for a,b in q]; ww=max(xs)-min(xs)+1; hh=max(ys)-min(ys)+1
            if 4<=ww<=18 and 7<=hh<=28 and len(q)>.8*ww*hh:
                white=min(px[q[len(q)//2]])>225; cx=(min(xs)+max(xs))/2; X=(cx-21)/3.3555 if s=='port' else (2970-cx)/3.3555
                L.append((round(W(X),1),round((min(ys)+max(ys))/2),ww,hh,'window' if white else 'door'))
    L.sort(); out[s]=L
    for nm,t in(('B',lambda l:l[1]<182),('C',lambda l:l[1]>=182)):
        q=[l for l in L if t(l)]; print(s,nm,len(q),[(l[0],l[2],l[3]) if l[4]=='window' else ('DOOR',l[0],l[2],l[3]) for l in q])
json.dump(out,open(S+'/win.json','w'))
