# SPDX-License-Identifier: GPL-3.0-or-later
"""Refresh a linked leather image in the Baku exports without reopening Blender."""
import json,struct,os
from pathlib import Path
D=Path('parts/ddeck')
tex=(D/'tex/leather.jpg').read_bytes()
assert tex.startswith(b'\xff\xd8')
def pack(b,kind,fill):
 b+=fill*(-len(b)%4)
 return struct.pack('<I',len(b))+kind+b
jobs=[]
for z in json.load(open('export/ddeck-manifest.json'))['zones']:
 if '-seats-' not in z['id']:continue
 for level in ('full','light'):
  p=Path('export')/z[level];raw=p.read_bytes()
  size=struct.unpack_from('<I',raw,12)[0]
  g=json.loads(raw[20:20+size]);b=raw[28+size:]
  view=next(i['bufferView']for i in g['images']if i['name']=='leather'and i['mimeType']=='image/jpeg')
  v=g['bufferViews'][view];a=v['byteOffset'];l=v['byteLength']
  if b[a:a+l]==tex:continue
  assert b[a:a+l]==(D/'leather-previous.jpg').read_bytes()
  align=lambda k:k+(-k%4)
  size=align(l);delta=align(len(tex))-size
  b=b[:a]+tex+b'\0'*(-len(tex)%4)+b[a+size:]
  for j,q in enumerate(g['bufferViews']):
   if j==view:q['byteLength']=len(tex)
   elif q.get('byteOffset',0)>a:q['byteOffset']+=delta
   assert q.get('byteOffset',0)+q['byteLength']<=len(b)
  g['buffers'][0]['byteLength']+=delta
  data=pack(json.dumps(g,separators=(',',':')).encode(),'JSON'.encode(),b' ')+pack(b,b'BIN\0',b'\0')
  jobs.append((p,raw[:8]+struct.pack('<I',len(data)+12)+data))
print('leather texture updates',len(jobs))
for p,b in jobs:
 temp=p.with_suffix('.tmp')
 temp.write_bytes(b);os.replace(temp,p)
