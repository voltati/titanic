# SPDX-License-Identifier: GPL-3.0-or-later
"""One foot grid on the same three ship planes, drawn on each half of a solved pair."""
import json,math
from math import sin,cos
from pathlib import Path
from PIL import Image,ImageDraw
d=json.load(open('records/datum.json'));out=Path('renders/stair/r3/photos')
def deck(x,y,dk):
 a=d['decks_amidships'][dk];k=d['sheer']['k']['DEFG' if dk=='D' else 'CBA']
 return a['z_side_ft']+k['fwd']*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
def project(q):
 x,y,h=q
 v=[x,y,h+deck(x,y,dk)];v=[x-y for x,y in zip(v,c['pos_ft'])]
 dot=lambda p:sum(x*y for x,y in zip(v,p));t=-dot(back)
 if t<.25:return None
 return w*(.5+c['shift'][0])+f*dot(right)/t,hp*(.5+c['shift'][1])-f*dot(up)/t
for name,c in json.load(open('parts/stair/viewer-cameras.json')).items():
 dk='D' if name=='reception' else 'A'
 pair=Image.open(out/(name+'-pair.png')).convert('RGB');w,hp=Image.open(out/(name+'.png')).size
 a,b,g=c['euler'];ca,sa,cb,sb,cg,sg=cos(a),sin(a),cos(b),sin(b),cos(g),sin(g)
 right=[cg*cb,sg*cb,-sb];up=[cg*sb*sa-sg*ca,sg*sb*sa+cg*ca,cb*sa];back=[cg*sb*ca+sg*sa,sg*sb*ca-cg*sa,cb*ca]
 f=max(w,hp)*c['lens_mm']/36
 grid=Image.new('RGBA',(w,hp));draw=ImageDraw.Draw(grid)
 def line(p,q,colour,major):
  a,b=project(p),project(q)
  if a and b:draw.line([a,b],fill=colour+((160 if major else 65),),width=2 if major else 1)
 X=(245,151,66);Y=(66,215,248);Z=(230,108,211)
 x0,x1,y0,y1,H=(320,335,-5,15,10) if dk=='D' else (309,329,-10,10,20)
 for x in range(x0,x1+1):
  line((x,y0,0),(x,y1,0),Y,x%5==0)
  line((x,y0,0),(x,y0,H),Z,x%5==0)
 for y in range(y0,y1+1):
  line((x0,y,0),(x1,y,0),X,y%5==0)
  line((x0,y,0),(x0,y,H),Z,y%5==0)
 for h in range(1,H+1):
  line((x0,y0,h),(x0,y1,h),Y,h%5==0)
  line((x0,y0,h),(x1,y0,h),X,h%5==0)
 draw.rectangle((0,0,410,24),fill=(0,0,0,185))
 draw.text((8,5),f'{dk}   1 ft / 5 ft',fill='white')
 for i,(l,col) in enumerate([(f'X {x0} to {x1}',X),(f'Y {y0} to {y1}',Y),(f'Z above {dk}  0 to {H}',Z)]):draw.text((104+92*i,5),l,fill=col+(255,))
 for pos in [(0,0),(pair.width-w,pair.height-hp)]:pair.paste(grid,pos,grid)
 pair.save(out/(name+'-xyz.jpg'),quality=94)
