# SPDX-License-Identifier: GPL-3.0-or-later
import json,struct,os
from pathlib import Path
D=Path('parts/stair/after');M=json.load(open(D/'raw/stair-manifest.json'));S=json.load(open(D/'state.json'))
for z in M['zones']:
 for k in ['full','light','collision']:
  p=D/'raw'/z[k];b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n])
  for o in g['nodes']:
   if 'mesh' in o:o['extras']=S['extra'][o['name']]
  v=json.dumps(g,separators=(',',':')).encode();v+=b' '*(-len(v)%4);p.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(b)+len(v)-n,len(v),b'JSON')+v+b[20+n:])
for k,v in S['routes'].items(): json.dump(v,open(D/(k+'.json'),'w'))
# Light sources at the B fixtures. The side pair assumes symmetry.
from fit import z
u=json.load(open(D/'solution.json'))['params']
def light(x,y,h):return [round(x*.3048,5),round(y*.3048,5),round((z('B',x,y)+h)*.3048,5)]
M['lights']=S['lights']+[light(548.2+u['end']+.115,0,u['ch']+4.42)]+[light(548.2+u['fnew'],s*u['fw'],u['newH']+1.12) for s in [-1,1]]
json.dump(M,open(D/'raw/stair-manifest.json','w'),indent=1)
