# SPDX-License-Identifier: GPL-3.0-or-later
"""Convert the ship sight lines into viewer/shot.mjs cameras, with lens offsets."""
import json,math
from pathlib import Path
from PIL import Image
P=Path('parts/adeck')
datum=json.load(open('records/datum.json'))
def deck(x,y):
    K=datum['sheer']['k']['CBA']
    return datum['decks_amidships']['A']['z_side_ft']+.25*(1-(y/46)**2)+K['fwd' if x<426 else 'aft']*((x-426)/425)**2
out={}
for name,room,key,img in [('H1546','lounge','r','../../refs/rooms/commons/1stClassLounge.jpg'),('F79','fig79','t','fig79.png'),('F81','reading','s','fig81-upright.png'),('F82','smoking','m','fig82-scaled.png')]:
    path=P/(room+'-cam.json')
    if not path.exists():continue
    a=json.load(open(path))
    x,y,z,h,p,r,f,u,v=[a[key+'.'+s] for s in 'x y z h pitch roll f cx cy'.split()]
    w,b=Image.open(P/img).size
    h,p,r=map(math.radians,(h,p,r))
    C,S=math.cos,math.sin
    R=[-S(h)*C(r)+C(h)*S(p)*S(r),C(h)*C(r)+S(h)*S(p)*S(r),C(p)*S(r)]
    angles=[math.atan2(C(p)*C(r),-S(p)), -math.asin(R[2]),math.atan2(R[1],R[0])]
    out[name]=dict(pos_ft=[x,y,z+deck(x,y)],euler=angles,lens_mm=f*36/max(w,b),size=[w,b],shift=[u/w-.5,v/b-.5],image=img)
json.dump(out,open(P/'cameras.json','w'),indent=2)
