# SPDX-License-Identifier: GPL-3.0-or-later
"""Small repeat tiles. The shapes follow the early photograph. Pigments are conjectural."""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
import math
folder=Path('parts/ddeck/tex')
n=768
p=Image.new('RGB',(n,n),(211,187,154));d=ImageDraw.Draw(p)
for j in range(2):
 for i in range(2):
  x,y=384*i,384*j
  for a,w,c in [(0,4,'#42362a'),(12,13,'#6d4634'),(34,5,'#4e3932'),(49,4,'#845640')]:
   d.rectangle((x+a,y+a,x+383-a,y+383-a),outline=c,width=w)
  for t in range(4):
   a=t*math.pi/2
   poly=[(x+192+int(u*math.cos(a)-v*math.sin(a)),y+192+int(u*math.sin(a)+v*math.cos(a))) for u,v in [(0,-16),(110,-122),(122,-110),(78,-4),(122,110),(110,122)]]
   d.polygon(poly,fill='#854831' if (i+j)%2 else '#544039')
  d.polygon([(x+192+u,y+192+v)for u,v in ((-53,0),(0,53),(53,0),(0,-53))],fill='#d5bc8d')
p.resize((512,512),Image.Resampling.LANCZOS).save(folder/'second-floor.jpg',quality=95)
# Figure 113 shows stepped offsets between arcs. A module is 1.95 ft on the D plan.
n=1024
g=Image.new('L',(n,n),0);d=ImageDraw.Draw(g)
for i in range(-1,4):
 for j in range(-1,4):
  xy=[]
  for k in range(4):
   a=k*math.pi/2
   arc=[(160+96*math.cos(m*math.pi/64),96*math.sin(m*math.pi/64))for m in range(-32,33)]
   for x,y in arc+[(158,96),(158,158),(96,158)]:
    xy.append((i*512+x*math.cos(a)-y*math.sin(a),j*512+x*math.sin(a)+y*math.cos(a)))
  for w,h in [(25,82),(20,230),(12,160),(6,241)]:d.line(xy+[xy[0]],fill=h,width=w,joint='curve')
def relief(g,name,base,shade):
 g=g.filter(ImageFilter.GaussianBlur(2.15))
 def grad(a,b):
  return ImageChops.subtract(ImageChops.offset(g,a,b),ImageChops.offset(g,-a,-b),scale=1.28,offset=128)
 nx,ny=grad(3,0),grad(0,-3)
 Image.merge('RGB',(nx,ny,Image.new('L',g.size,215))).save(folder/('second-'+name+'-n.png'))
 # The shallow moulding also needs an occlusion edge under indirect light.
 tone=ImageChops.add(nx,ny,scale=2)
 occ=ImageChops.subtract(g.filter(ImageFilter.GaussianBlur(6)),g)
 def channel(v):
  h=ImageChops.subtract(tone.point(lambda x:v+(x-128)*shade),occ.point(lambda x:x*.48))
  return ImageChops.add(h,g.point(lambda x:x*.038))
 Image.merge('RGB',tuple(channel(v) for v in base)).save(folder/('second-'+name+'.jpg'),quality=96)
relief(g,'strap',[249,247,240],.96)
# The photograph supports an alternating run of upright recessed shapes under the cornice.
g=Image.new('L',(768,288),105);d=ImageDraw.Draw(g)
for i in range(4):
 x=192*i+96
 for w,t in [(78,35),(65,210),(54,53)]:
  d.rounded_rectangle((x-w,30+78-w,x+w,256-78+w),radius=w,fill=t)
 d.ellipse((x-25,88,x+25,203),fill=179)
 for y in [10,274]:d.line((0,y,768,y),fill=239,width=9)
relief(g,'frieze',[123,79,43],1.3)
