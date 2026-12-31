# SPDX-License-Identifier: GPL-3.0-or-later
"""Count every placed GLB primitive and record the precise files used for the tests."""
from pathlib import Path
import math,csv,json,hashlib,collections
P=Path('parts/stair/after')
G=P/'export'
J=lambda f:json.load(open(f))
M=J(G/'stair-manifest.json')
summary=collections.defaultdict(lambda:[0]*6)
for z in M['zones']:
 a=summary[z['id'].split('-')[0]]
 for i,k in enumerate(['full','light','collision']):
  b=(G/z[k]).read_bytes()
  j=json.loads(b[20:20+int.from_bytes(b[12:16],'little')])
  a[2*i]+=sum(j['accessors'][p['indices']]['count']//3 for n in j['nodes'] if 'mesh'in n for p in j['meshes'][n['mesh']]['primitives'])
  a[2*i+1]+=len(b)
print(dict(summary))
print([sum(q)for q in zip(*summary.values())])
for k,r in J(P/'state.json')['docs'].items():
 print(k,r['n'],r['first'],round(r['height']/r['n'],5),round(r['going'],5))
with open(P/'test-SHA256SUMS','w') as f:
 for base in [P/'input',P/'input/plain',P/'input/hull']:
  for q in sorted(base.glob('*')):
   if q.name.endswith('-manifest.json') or (q.suffix=='.glb' and (base==P/'input' or q.name.startswith(('plain-S6-D-','plain-S6-E-','plain-S6-F-')))):
    print(hashlib.sha256(q.read_bytes()).hexdigest(),q,file=f,sep='  ')
rows=list(csv.DictReader(open(P/'photo-vertices.csv')))
for v in 'lh':
 pts=[r for r in rows if r['view']==v]
 print(v,len(pts),math.sqrt(sum(float(r['du_px'])**2+float(r['dv_px'])**2 for r in pts)/len(pts)))
