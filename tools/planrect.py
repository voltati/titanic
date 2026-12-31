# SPDX-License-Identifier: GPL-3.0-or-later
"""planrect.py [deck...]: resample each plan strip to true ship coordinates, 10 px per ft, bow to the right, starboard down.
Column px = (888-X)*10, row = (Y+52)*10. Writes refs/below/plans/PLAN-<deck>.png and the grid.py calibration beside it."""
import sys,json,os
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import planfit as pf
Image.MAX_IMAGE_PIXELS=None
K=10; W=893*K; H=104*K; XM=888
def main(ds):
    M=pf.load(); os.makedirs(pf.R+'/refs/below/plans',exist_ok=True); src={}
    for d in ds:
        m=M[d]; p=pf.SRC[d]
        if p[0] not in src: src={p[0]:Image.open(f'{pf.R}/refs/below/plates/p{p[0]}.png').convert('L')}
        im=src[p[0]]; out=Image.new('L',(W,H),255); st=20
        for c in range(0,W,st):          # 2 ft strips, each an affine quad
            xa,xb=XM-c/K,XM-(c+st)/K; pa,pb=m.px(xa),m.px(xb); k=m.k
            q=(pa,m.cy(pa)-52*k, pa,m.cy(pa)+52*k, pb,m.cy(pb)+52*k, pb,m.cy(pb)-52*k)
            if pb<p[1]-60 or pa>p[3]+60: continue
            out.paste(im.transform((st,H),Image.QUAD,q,Image.BICUBIC,fillcolor=255),(c,0))
        out.save(f'{pf.R}/refs/below/plans/PLAN-{d}.png')
        cal=dict(image=f'PLAN-{d}.png',view=f'PLAN-{d}',model='affine',extent=[-5,-52,888,52],points=[dict(name=f'X{x} Y{y}',px=[(XM-x)*K,(y+52)*K],ship=[x,y]) for x,y in((0,0),(850,-40),(850,40),(0,40))],
          note=f"rectified from {m.c['plate']}, linear rms {m.c['linear_rms_ft']} ft before the piecewise correction, anchors {m.c['anchor_names']}, see ../grid/calib.json")
        json.dump(cal,open(f'{pf.R}/refs/below/plans/PLAN-{d}.json','w'),indent=1); print(d,flush=True)
main(sys.argv[1:] or list(pf.SRC))
