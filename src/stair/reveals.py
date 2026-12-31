# SPDX-License-Identifier: GPL-3.0-or-later
"""Measure the joint of the two Boat Deck window reveals at mid-wall from the joined models."""
import json,struct,math
from pathlib import Path
src=Path('parts/stair/join/public/ship')
def points(zone,label):
 b=(src/(zone+'-full.glb')).read_bytes();end=20+int.from_bytes(b[12:16],'little');g=json.loads(b[20:end])
 for n in g['nodes']:
  if n['name']!=label:continue
  assert not any(k in n for k in ('rotation','translation','matrix','scale'))
  for p in g['meshes'][n['mesh']]['primitives']:
   a=g['accessors'][p['attributes']['POSITION']];v=g['bufferViews'][a['bufferView']];off=end+8+v.get('byteOffset',0)+a.get('byteOffset',0)
   for i in range(a['count']):
    x,h,y=struct.unpack_from('<fff',b,off+v.get('byteStride',12)*i)
    yield tuple(round(t/.3048,5) for t in (x,-y,h))
inner=set(points('stair-boat','Wall_panelling_oak_stair-boat'))
outer=set(points('hull-S3-boat','hull-S3-boat-houses-B'))
for o in json.load(open('records/openings.json'))['openings']:
 if o.get('owner')!='stair' or o['kind']!='window' or o['deck']!='boat':continue
 k=int(o['wall_plane']=='y');s=o['xy'[k]+'_ft'][0];s+=math.copysign(.3,s if k else -1)
 a,b=o['xy'[1-k]+'_ft'];h0,h1=o['z_m']
 def cut(ps,d):return [v for v in ps if abs(v[k]-s)<d and a-.03<v[1-k]<b+.03 and h0-.02<v[2]*.3048<h1+.02]
 I=cut(inner,.003);O=cut(outer,.36)
 err=[min((math.dist(v,w) for w in O),default=1000)*304.8 for v in I]
 print(o['id'],len(I),'rim points',len(O),'hull candidates, worst mm',round(max(err,default=0),3))
 if not O or max(err,default=0)>2:print(' depth',sorted(set(v[k] for v in O))[:12])
