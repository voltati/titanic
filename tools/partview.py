# SPDX-License-Identifier: GPL-3.0-or-later
"""partview.py OUTDIR deck...: unread regions marked with their id on the plan, for the reading pass"""
import json,sys,os
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P=json.load(open(R+'/records/partitions.json'))
f=ImageFont.truetype('/usr/share/fonts/dejavu-sans-fonts/DejaVuSans-Bold.ttf',17) if os.path.exists('/usr/share/fonts/dejavu-sans-fonts/DejaVuSans-Bold.ttf') else ImageFont.load_default(17)
for d in sys.argv[2:]:
    im=Image.open(f'{R}/refs/below/plans/PLAN-{d}.png').convert('RGB'); dr=ImageDraw.Draw(im)
    for r in P['decks'][d]['rooms']:
        if r['read']!='shape only': continue
        x0,x1=(888-r['x1'])*10,(888-r['x0'])*10; y0,y1=(r['y0']+52)*10,(r['y1']+52)*10
        dr.rectangle([x0,y0,x1,y1],outline=(255,0,0),width=2); t=r['id'].split('-')[1]; b=dr.textbbox((0,0),t,font=f); dr.rectangle([x0+2,y0+2,x0+b[2]+6,y0+b[3]+4],fill=(255,255,0)); dr.text((x0+4,y0+2),t,fill=(200,0,0),font=f)
    n=4
    for i in range(n): im.crop((i*2210,30,i*2210+2300,1010)).resize((1840,784),Image.LANCZOS).save(f'{sys.argv[1]}/pv_{d}{i}.png')
