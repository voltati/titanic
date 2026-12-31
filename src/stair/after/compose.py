# SPDX-License-Identifier: GPL-3.0-or-later
"""Combine the shared Baku routines with the private scene, without editing the forward builder."""
from pathlib import Path
import sys
a=Path('src/stair/after')
s=Path('src/stair/build.js').read_text()
def block(start,end):
 i=s.index(start);return s[i:s.index(end,i)]
print(block("import bpy","const datum="))
print((a/'start.js').read_text())
print(block('await ba.session.reset','// ---------- zones and buckets').replace("conf:'C'","conf:'D'").replace("White clock face, Rau photo","Dial tone estimated from Olympic H1579"))
print(block('function g(z,label','function plate('))
print(block('const thin=(P,k)','// ---------- one storey').replace("z==='stair-BC'||z==='stair-D'","z==='after-C'").replace("const shared=z==='stair-BC'","const shared=z.startsWith('after-')").replace('uv:iron.uv}', 'uv:iron.uv,luv:iron.luv,ch:iron.ch,charts:iron.charts}'))
print(block('const FS=[[','const PAIR='))
print(block('function cherub(z,','// ================= B and C').replace("s=SRC.rau","s=cast").replace("h+5.02","h+5.125").replace("'B',s","'D',s"))
print((a/'first.js').read_text())
if 'all' in sys.argv:print((a/'second.js').read_text())
if 'edge' in sys.argv:print((a/'edge.js').read_text())
print(block('const stats={};const names=', '// door leaves,').replace('p.build(q,li);','p.build(q,li);if(q.charts.length&&!li)packZone([q]);'))
print(block('for(const c of CH)',"const tri=ns").replace("conf:'B',src:say(SRC.rau)","conf:'D',src:cast").replace('lerp(a[k],b[k],t)*FT','lerp(a[k],b[k],t)*FT*(k===1?-1:1)').replace('m2.shade_smooth();','m2.shade_smooth();'+(a/'cast-uv.js').read_text()))
if 'all' in sys.argv:print((a/'car.js').read_text())
print((a/'save.js').read_text())
