# SPDX-License-Identifier: GPL-3.0-or-later
"""glyphs.py sheet OUT.png: cluster glyphs of all decks, contact sheet of clusters. Writes refs/below/rooms/_clusters.json"""
import json,sys,os
from PIL import Image,ImageDraw
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D='BOAT A B C D E F G O T'.split()
cl=[];n=0
for d in D:
    for i,g in enumerate(json.load(open(f'{R}/refs/below/rooms/{d}.json'))['glyphs']):
        b=bytes.fromhex(g['n']); v=0
        for q in b: v=v*2+(q>110)
        a=g['w']/g['h']; n+=1; best=None
        for c in cl:
            if abs(c[1]-a)>.3 or abs(c[2]-g['h'])>9: continue
            h=(c[0]^v).bit_count()
            if best is None or h<best[0]: best=(h,c)
        if best and best[0]<=38: best[1][3].append((d,i))
        else: cl.append([v,a,g['h'],[(d,i)],b,g['w']])
cl.sort(key=lambda c:-len(c[3])); print(n,len(cl),sum(len(c[3]) for c in cl if len(c[3])>=3),len([c for c in cl if len(c[3])>=3]))
json.dump([c[3] for c in cl],open(f'{R}/refs/below/rooms/_clusters.json','w'))
N=int(sys.argv[2]) if len(sys.argv)>2 else 330
im=Image.new('RGB',(30*52,(N//30+1)*66),'white'); dr=ImageDraw.Draw(im)
for k,c in enumerate(cl[:N]):
    x,y=k%30*52,k//30*66; g=Image.frombytes('L',(12,16),c[4]).resize((c[5],c[2])).point(lambda v:255-v); im.paste(g,(x+4,y+2)); dr.text((x+2,y+51),f'{k}:{len(c[3])}',fill=(200,0,0))
im.save(sys.argv[1])
