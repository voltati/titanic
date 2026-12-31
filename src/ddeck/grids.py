# SPDX-License-Identifier: GPL-3.0-or-later
"""Project world lines and measured reference points onto both halves of each pair."""
from pathlib import Path
import math,csv,sys,json
from PIL import Image,ImageDraw,ImageFont
from cam import project
D=Path('parts/ddeck');O=Path('reviews/ddeck-crops/overlay')
P=json.load(open(D/'cameras/fits.json'));C=json.load(open(D/'cameras.json'))
ctrl=list(csv.DictReader(open(D/'cameras/controls.csv')))
crops={'stair':(1250,844,114,134),'plate':(1380,660,39,66),'bay':(1164,831,219,574)}
def z(x,y,h):return 54.5+(13 if x<426 else 5)*((x-426)/425)**2-.25*(y/46)**2+h
def make(n):
 pair=Image.open(O/(n+'-pair.png')).convert('RGB');w,h=pair.width,pair.height//2
 W,H=C[n]['size'];cw,ch,ox,oy=crops.get(n,(1500,round(1500*H/W),0,0))
 def map2(u,v):return ((1500*u/W-ox)*w/cw,(1500*v/W-oy)*h/ch)
 def xyz(x,y,t):return map2(*project(P[n],'c',(x,y,z(x,y,t))))
 # Each fixed plane lies in the room. Keep the two grids apart at their intersection.
 a,b,c,d,wall,step={
 'rau':(318,340,-10,31,31,1),'port':(330,368,31,45,31,1),'stair':(320,340,-31,10,10,1),
 'walker':(390,445,-10,30,10,5),'uu':(390,445,-10,30,10,5),
 'plate':(370,455,-30,45,-10,5),'neil':(370,455,-30,45,-10,5),'bain':(370,455,-30,45,-10,5),
 'late':(390,445,-10,30,10,5),'browne':(390,430,-45,-10,-10,5),'bay':(376,396,-45,-34,-45,1)}[n]
 for half in [0,1]:
  layer=pair.crop((0,h*half,w,h*(half+1)))
  draw=ImageDraw.Draw(layer,'RGBA')
  def line(pts,col):
   pts=[xyz(*p) for p in pts]
   for A,B in zip(pts,pts[1:]):
    if max(map(abs,A+B))<20000:draw.line([A,B],fill=col,width=1)
  for x in range(a,b+1,step):
   line([(x,y,0) for y in range(c,d+1)],(76,220,239,125))
   line([(x,wall,0),(x,wall,9)],(254,165,42,110))
   u,v=xyz(x,wall,8)
   if x%5==0:draw.text((u,v),str(x),fill='white',stroke_width=1,stroke_fill='black')
  for y in range(c,d+1,step):line([(x,y,0) for x in range(a,b+1)],(76,220,239,110))
  for t in range(10):line([(x,wall,t) for x in range(a,b+1)],(254,165,42,115))
  for m in ctrl:
   if m['photo']!=n or not m['u'] or not m['v']:continue
   u,v=map2(float(m['projected_u'] if half else m['u']),float(m['projected_v'] if half else m['v']))
   draw.ellipse([u-4,v-4,u+4,v+4],outline='yellow',width=2)
  draw.text((8,8),f"{n}   {'Model' if half else 'Photograph'}   Floor grid every {step} ft. Vertical grid at Y {wall} ft. Height every foot above D.",fill='white',stroke_width=2,stroke_fill='black')
  pair.paste(layer,(0,h*half))
 pair.save(O/(n+'-grid.jpg'),quality=92)
 pair.thumbnail((680,1260));pair.save(D/'cameras'/(n+'-compare.jpg'),quality=89)
 if n in ['walker','rau']:
  pair=Image.open(O/(n+'-pair.png')).convert('RGB')
  for tag,(key,x,y,ww,hh,*_) in json.load(open('src/ddeck/crops.json')).items():
   if n[0]!=key:continue
   u,v=map2(x,y);t,l=map2(x+ww,y+hh);u,v,t,l=round(u),round(v),min(w,round(t)),min(h,round(l))
   im=Image.new('RGB',(t-u,2*(l-v)))
   for i in [0,1]:im.paste(pair.crop((u,v+i*h,t,l+i*h)),(0,i*(l-v)))
   im.save(O.parent/(tag+'.jpg'),quality=96)
for n in sys.argv[1:] or P:
 if (O/(n+'-pair.png')).exists():make(n)
