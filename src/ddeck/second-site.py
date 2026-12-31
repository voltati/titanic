# SPDX-License-Identifier: GPL-3.0-or-later
"""Private viewer site: the release trial's data with this room's current files swapped in. Writes nothing outside parts/ddeck/second/site."""
import json,os,shutil
from pathlib import Path
R=Path.cwd();T=R/'parts/release/work/final-trial/joined-hE3PmN/public';S=R/'parts/ddeck/second/site';B=R/'viewer/looks-6/build';N=R/'parts/ddeck/next/export'
(S/'ship').mkdir(parents=True,exist_ok=True)
def link(a,b):
    if b.is_symlink(): b.unlink()
    b.symlink_to(a)
for f in B.iterdir():
    if f.name not in('ship','ship-manifest.json','index.html'): link(f.resolve(),S/f.name)
shutil.copy(B/'index.html',S/'index.html')
for f in (T/'ship').iterdir(): link(f,S/'ship'/f.name)
mine=sorted(list((N/'ddeck').glob('ddeck-second*.glb'))+list((N/'ddeck').glob('ddeck-landing*.glb')))
for f in mine: link(f,S/'ship'/f.name)
m=json.load(open(T/'ship-manifest.json'))
for l in json.load(open(N.parent/'parts/ddeck/ddeck-landing-build.json'))['lights']:
    if l not in m['lights']: m['lights'].append(l)
json.dump(m,open(S/'ship-manifest.json','w'))
print(len(mine),'files of this room,',len(m['zones']),'zones')
