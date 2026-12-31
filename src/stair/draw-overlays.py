# SPDX-License-Identifier: GPL-3.0-or-later
"""shot.mjs puts portrait frames beside one another. tools/overlay needs a vertical stack."""
import json,subprocess,sys
from PIL import Image
for job in json.load(open('parts/stair/'+sys.argv[1]+'-jobs.json')):
 p=job['pair']
 with Image.open(job['out']) as single: w,h=single.size
 with Image.open(p) as pair:
  if pair.size==(2*w,h):
   vertical=Image.new(pair.mode,(w,2*h))
   for i in [0,1]:vertical.paste(pair.crop((i*w,0,(i+1)*w,h)),(0,i*h))
   vertical.save(p)
  else:
   assert pair.size==(w,2*h)
   if 'portrait' in sys.argv:continue
 subprocess.run(['tools/overlay',p,p.removesuffix('-pair.png')],check=True)
