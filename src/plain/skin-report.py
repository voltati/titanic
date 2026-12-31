# SPDX-License-Identifier: GPL-3.0-or-later
"""Verify the fitted meshes, door moves, and frozen starting points before handoff."""
import csv, hashlib, json, struct
from pathlib import Path
d = Path('parts/plain/skin-0500')
base = Path('parts/release/work/20261231-021511/joined-wOHLeZ/input/plain')
def glb(path):
    with path.open('rb') as f:
        f.seek(12)
        size=struct.unpack('<I',f.read(4))[0]
        f.seek(20)
        return json.loads(f.read(size))
def manifest(path):
    return json.loads((path/'plain-manifest.json').read_text())
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
a,b=manifest(base),manifest(d/'plain')
for z,w in zip(a['zones'],b['zones'],strict=True):
    assert z['id']==w['id'] and z['spaces']==w['spaces']
    z['bounds']=w['bounds']
assert a==b
print(len(b['zones']),'zones',sum(len(z['spaces']) for z in b['zones']),'labels',len(b['places']),'starts')
def doors(path):
    return [n for n in glb(path)['nodes'] if n['extras'].get('door')]
moved=[]
for f in sorted((d/'plain').glob('*-full.glb')):
    for old,new in zip(doors(Path('parts/plain/pre-skin-0500/plain' if Path('parts/plain/pre-skin-0500').exists() else 'parts/plain/lift-0500/plain')/f.name),doors(f),strict=True):
        assert old['name']==new['name'] and old['extras']['width']==new['extras']['width']
        if old['translation']==new['translation']:continue
        assert new['extras']['conf']=='D'
        assert abs(old['translation'][2]-new['translation'][2]-.6096)<1e-6
        moved.append(new['name'])
assert sorted(moved)==['door F-5','door T-109','door T-73'],moved
print('Inferred doors shifted two feet inboard',moved)
for mode in ('full','collision','light'):
    with (d/'audit'/(mode+'-rows.csv')).open() as f:
        rows=list(csv.DictReader(f))
    assert len({r['file'] for r in rows})==68
    limit=max(float(r['worst_ft']) for r in rows)
    print(mode,sum(int(r['faces']) for r in rows),'faces. Minimum transverse clearance ft',-limit)
    assert limit<=-.02
    assert not any(int(r['uncovered_out']) and r['file'].split('-')[2] not in ('A','boat') for r in rows)
files=[d/'detailed.json',d/'shared-boundaries.json',*sorted((d/'plain').glob('*.glb')),d/'plain/plain-manifest.json']
assert len(files)==207
(d/'SHA256SUMS').write_text(''.join(f'{digest(f)}  {f.relative_to(d)}\n' for f in files))
print('SHA256SUMS',digest(d/'SHA256SUMS'))
