# SPDX-License-Identifier: GPL-3.0-or-later
"""hull side symmetry on a rectified plan: first and last dark row per column band"""
import sys,os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for d in sys.argv[1:]:
    im=Image.open(f'{R}/refs/below/plans/PLAN-{d}.png'); o=[]
    for x in (200,260,300,360,400,450,500,560,600):
        s=im.crop(((888-x-1)*10,0,(888-x+1)*10,1040)).resize((1,1040),Image.BOX).tobytes()
        dk=[i for i,v in enumerate(s) if v<110]; a,b=(dk[0]/10-52,dk[-1]/10-52) if dk else(0,0); o.append((x,round(a,1),round(b,1),'mid',round((a+b)/2,1)))
    print(d,o)
