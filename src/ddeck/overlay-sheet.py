# SPDX-License-Identifier: GPL-3.0-or-later
from pathlib import Path
from PIL import Image,ImageDraw
D=Path('parts/ddeck/cameras')
O=Path('reviews/ddeck-crops/overlay')
names='rau port stair walker uu browne plate bain neil late bay crest'.split()
for key in ['edges','colour']:
 sheet=Image.new('RGB',(1260,4*342),'#202020')
 draw=ImageDraw.Draw(sheet)
 for k,n in enumerate(names):
  for kind in ['edges','colour','half','pair']:
   im=Image.open(O/(n+'-'+kind+'.png'));im.verify()
  im=Image.open(O/(n+'-'+key+'.png')).convert('RGB');im.thumbnail((417,318))
  x=k%3*420;y=k//3*342
  draw.text((x+4,y+2),n,fill='white')
  sheet.paste(im,(x,y+19))
 sheet.save(D/(key+'.jpg'),quality=92)
im=Image.open(O/'crest-pair.png');im.thumbnail((760,1030));im.convert('RGB').save(D/'crest-check.jpg',quality=94)
