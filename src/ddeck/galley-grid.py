# SPDX-License-Identifier: GPL-3.0-or-later
"""Plan measurements and side elevations. Draw the GLB envelopes over PLAN-D in ship feet."""
import json,subprocess
from pathlib import Path
src=Path('parts/ddeck/galley')
out=Path('reviews/ddeck-crops/galley');out.mkdir(parents=True,exist_ok=True)
items=json.loads((src/'installed-full.json').read_text())
d=json.loads((src/'trace.json').read_text())['data']
font=subprocess.check_output(['fc-match','sans','-f','%{file}'],text=True)
def box(x,y,a,b):return f'rectangle {x},{y} {a},{b}'
def line(x,y,a,b):return f'line {x},{y} {a},{b}'
def label(x,y,t):return f"text {x},{y} '{t}'"
for name,title,start,top in [
 ('pantry-port','First pantry, port',482,-48),('pantry-starboard','First pantry, starboard',482,9),
 ('port','Silver and port scullery',518,-47),('starboard','Larder and vegetable room',531,9),
 ('ranges','Common galley',535,-19),('bake','Bakers and butchers',572,-48),
 ('plate','Plate and china rooms',573,7),('after','Second pantry',599,-22),
 ('fuel','Fuel and preparation',543,-47),('passage','Doorways to the second saloon',598,-38)]:
 # A 46 ft by 39 ft field. The plan faces forward to the right.
 a=start+46;b=top+39;X=lambda v:round(48+30*(a-v),2);Y=lambda v:round(86+30*(v-top),2)
 Z=lambda v:round(1520-30*(v-55),2)
 draw=["stroke none fill '#14263a' font-size 25",label(46,31,title+'    /    PLAN-D    /    X aft, Y starboard, feet'),
       'font-size 17',label(46,58,'Red shows the exported fittings. Blue marks door openings. All fittings are D. Minor grid 1 ft, major grid 5 ft.')]
 for x in range(start,a+1):
  draw+=["stroke '#2c536f55' stroke-width 1"if x%5==0 else "stroke '#2c536f20' stroke-width 1",line(X(x),86,X(x),1256),line(X(x),1280,X(x),1520)]
  if x%5==0:draw+=['stroke none',label(X(x)-13,81,x)]
 for y in range(top,b+1):
  draw+=["stroke '#2c536f55'"if y%5==0 else "stroke '#2c536f20'",line(48,Y(y),1428,Y(y))]
  if y%5==0:draw+=['stroke none',label(7,Y(y)+6,y)]
 for z in range(55,64):
  draw+=["stroke '#2c536f55'",line(48,Z(z),1428,Z(z)),'stroke none',label(7,Z(z)+6,z)]
 draw+=["stroke '#1676bb' stroke-width 6"]
 for r in d.values():
  for e in r['edges']:
   for u,v,k in e['doors']:
    if all(start<=x<=a and top<=y<=b for x,y in [u,v]):draw.append(line(X(u[0]),Y(u[1]),X(v[0]),Y(v[1])))
 for i,q in enumerate(items):
  x0,x1,y0,y1,z0,z1=q['box']
  if x0>=a or x1<=start or y0>=b or y1<=top:continue
  l,r=X(min(a,x1)),X(max(start,x0));u,v=Y(max(top,y0)),Y(min(b,y1))
  draw+=["stroke '#b82228' fill '#cd35332c' stroke-width 2",box(l,u,r,v),box(l,Z(z1),r,Z(z0))]
  if r-l>24 and v-u>24:
   x=(l+r)/2;y=(u+v)/2
   draw+=["stroke none fill '#ffffffeb'",box(x-12,y-11,x+12,y+11),"fill '#a21b20'",label(x-10,y+6,'%02d'%(i+1))]
 draw+=["stroke none fill '#14263a'",label(46,1550,'Z above the keel, feet. The lower view projects all fittings in this field along Y. Numbers follow the installed list.')]
 subprocess.run(['magick',str(src/'plan.png'),'-crop',f'460x390+{6440-a*10}+{495+top*10}','+repage','-resize','300%','-gravity','NorthWest','-background','white','-extent','1476x1570-48-86','-gravity','Forget','-font',font,'-draw','\n'.join(draw),str(out/(name+'.png'))],check=True)
 print(name)
