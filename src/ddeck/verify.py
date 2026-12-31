# SPDX-License-Identifier: GPL-3.0-or-later
"""Audit the current release against the walk, geometry, camera and measurement records."""
import csv, json, struct, hashlib
from pathlib import Path
from PIL import Image
D=Path('parts/ddeck')
O=Path('reviews/ddeck-crops/overlay')
read=lambda p: json.loads(p.read_bytes())
Z=read(Path('export/ddeck-manifest.json'))['zones']
assert len(Z)==21 and sum('-seats-' in z['id']for z in Z)==18
assert (D/'pretexture.sha').read_bytes()==(D/'posttexture.sha').read_bytes()
for line in (D/'cameras/fit.sha256').read_text().splitlines():
 expected,f=line.split();assert expected==hashlib.sha256(Path(f).read_bytes()).hexdigest()
for n in list(read(D/'cameras.json'))+['crest']:
 for kind in ['pair','colour','edges','half']+(['grid']if n!='crest'else []):
  p=O/(n+'-'+kind+('.jpg' if kind=='grid'else '.png'))
  im=Image.open(p);im.verify()
for p in O.parent.glob('?-*.jpg'):
 im=Image.open(p);im.verify()
assert len(list(O.parent.glob('r-*.jpg')))>=8 and len(list(O.parent.glob('w-*.jpg')))>=8
leather=(D/'tex/leather.jpg').read_bytes();changes=0
for z in Z:
 for k in ['full','light','collision']:
  p=Path('export')/z[k];raw=p.read_bytes()
  magic,ver,size,l=struct.unpack_from('<4sIII',raw)
  assert magic==b'glTF' and ver==2 and size==len(raw)
  g=json.loads(raw[20:20+l]);b=raw[28+l:]
  assert 0<=len(b)-g['buffers'][0]['byteLength']<=3
  for v in g['bufferViews']:assert v.get('byteOffset',0)+v['byteLength']<=len(b)
  for o in g['nodes']:
   if 'mesh'in o and k!='collision':assert all(o['extras'].get(x)for x in ['src','conf','label']),(p,o['name'])
  for i in g.get('images',[]):
   if i['name']!='leather':continue
   v=g['bufferViews'][i['bufferView']];a=v['byteOffset']
   assert b[a:a+v['byteLength']]==leather
   changes+=1
assert changes==36
checks=read(D/'coverage.json')['out']
assert not any(t['failed']for t in checks.values())
walk=(D/'verification-final.log').read_text().splitlines()
assert len(walk)==36 and all('PASS' in l for l in walk[2:])
rows=list(csv.DictReader(open(D/'measurements.csv')))
assert all(t['second_source'] and t['glb_ft'] for t in rows)
flags=[t for t in rows if t['difference_ft'] and t['error_ft'] and abs(float(t['difference_ft']))>float(t['error_ft'])+.0002]
assert all(t['note'] and 'image plane' in t['axis'] for t in flags)
print(len(Z),'zones,',3*len(Z),'files,',changes,'leather images,',sum(t['count']for t in checks.values()),'probes,',len(walk)-2,'walks,',len(rows),'rows,',len(flags),'image axes to review')
print('Frame test:',read(D/'bench-3.json')['failures'])
