# SPDX-License-Identifier: GPL-3.0-or-later
from PIL import Image,ImageDraw,ImageOps
from pathlib import Path
import json
D=Path('parts/ddeck/cameras'); base=Path('refs/rooms')
files=dict(rau='ddeck/rau-reception',walker='ddeck/walker-saloon',uu='ddeck/uu-saloon',neil='ddeck/neil-saloon',bain='ddeck/bain-saloon',late='ddeck/saloon-1928',browne='commons/Titanic_first_class_dinning_room',port='commons/RMS_Olympic_Reception_Room',plate='shipbuilder1911/sb-267',bay='shipbuilder1911/sb-264',stair='shipbuilder1911/sb-266')
out={}
for n,s in files.items():
 f=base/(s+'.jpg');im=Image.open(f);w,h=im.size
 out[n]=[str(f),w,h]
 im.draft('RGB',(1000,round(1000*h/w)));im=im.convert('RGB').resize((1000,round(1000*h/w)),Image.Resampling.LANCZOS)
 im=ImageOps.autocontrast(im,cutoff=.15)
 d=ImageDraw.Draw(im,'RGBA')
 for x in range(0,1000,100):
  d.line((x,0,x,im.height),fill=(255,170,0,85));d.text((x,0),str(x),fill='red')
 for y in range(100,im.height,100):
  d.line((0,y,1000,y),fill=(255,170,0,85));d.text((0,y),str(y),fill='red')
 im.save(D/(n+'.jpg'),quality=92)
json.dump(out,open(D/'photos.json','w'),indent=1)
