# SPDX-License-Identifier: GPL-3.0-or-later
"""Generate just the D, E and F plain lift approaches in an isolated test folder."""
from pathlib import Path
import subprocess,os,json,re
root=Path.cwd()
p=root/'parts/stair/after/landing-test'
q=root/'parts/plain/dog-test'
plain=p/'plain'
plain.mkdir(parents=True,exist_ok=True)
for f in (q/'plain').glob('*'):
 if (plain/f.name).is_symlink() and f.name.startswith("plain-S6-D-"):(plain/f.name).unlink()
 if f.name.startswith(('plain-S6-D-','plain-S6-E-','plain-S6-F-')):continue
 out=plain/f.name
 if not out.exists():out.symlink_to(f)
src=root/'src/plain/gen.mjs'
text=src.read_text()
text=text.replace("import {metadata,output} from './variant.mjs'",f"const metadata='{p}/',output=metadata+'plain/'")
text=re.sub(r"'(\.{1,2}/[^']+\.m?js)'",lambda m:repr(str((src.parent/m[1]).resolve())),text)
text=text.replace('const dir = output + id,','if(i!==6)continue; const dir = output + id,')
assert 'if(i!==6)continue;' in text and 'import {metadata' not in text
change="""  if(dog && ['D','E','F'].includes(D)){
    const approach=[655.4,657,-3.85,3.85]
    holesF.push(approach)
    for(const P of cells([[655.4,-3.85],[657,-3.85],[657,3.85],[655.4,3.85]]))
      put(656,'floor',P.map(([x,y])=>[x,y,zf(x,y)]),C.lino1)
  }
"""
tag='  const tri = rs =>'
assert text.count(tag)==1
(plain/'gen.mjs').write_text(text.replace(tag,change+tag))
subprocess.run(['node',plain/'gen.mjs','D','E','F'],env={**os.environ,'PLAIN_STAIRS':'dog'},check=True)
for d in 'DEF':
 data=lambda path:[z for z in json.load(open(path/('zones-'+d+'.json'))) if z['i']==6]
 a,b=data(q),data(p)
 assert a and b and a==b, [k for k in a[0] if a[0][k]!=b[0][k]]
