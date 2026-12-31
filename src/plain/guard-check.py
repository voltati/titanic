# SPDX-License-Identifier: GPL-3.0-or-later
"""Check the three C-8 collision guards in the actual S7 exports."""
from pathlib import Path
import struct,json
def guards(folder):
    data=Path('parts/plain',folder,'plain/plain-S7-C-collision.glb').read_bytes()
    end=20+struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:end])
    p=doc['meshes'][0]['primitives'][0]
    def values(i,fmt):
        a=doc['accessors'][i]
        v=doc['bufferViews'][a['bufferView']]
        start=end+8+v.get('byteOffset',0)+a.get('byteOffset',0)
        return list(struct.iter_unpack(fmt,data[start:start+a['count']*struct.calcsize(fmt)]))
    xyz=[tuple(round(c/.3048,3) for c in (x,-z,y)) for x,y,z in values(p['attributes']['POSITION'],'<fff')]
    idx=p['indices']
    ids=[k for k, in values(idx,{5123:'<H',5125:'<I'}[doc['accessors'][idx]['componentType']])]
    faces=[]
    for i in range(0,len(ids),3):
        pts=[xyz[k] for k in ids[i:i+3]]
        if all(791.99<=x<=801.46 and -8.71<=y<=9.01 for x,y,z in pts) and any((x,y)==(u,v) and abs(abs(z-w)-3.2)<.002 for x,y,z in pts for u,v,w in pts):
            faces.append(sorted(pts))
    return sorted(faces)
base=guards('stern-0300')
print(base)
assert len(base)==6
for d in ['poop-join','joint-0500','reading-0500']:
    assert guards(d)==base,d
    print(d,'all three guard planes match')
base=Path('parts/plain/stern-0300/plain')
for folder,expected in [('poop-join',{'S7-C'}),('joint-0500',{'S7-C','S2-E','S3-E'}),('reading-0500',{'S7-C','S2-E','S3-E','S3-A'})]:
    path=base.parents[1]/folder/'plain'
    changed={f.name for f in base.glob('*.glb') if (path/f.name).read_bytes()!=f.read_bytes()}
    assert changed=={f'plain-{s}-{kind}.glb' for s in expected for kind in ('full','light','collision')},changed
    manifest=(path/'plain-manifest.json').read_text()
    assert ('A-76' in manifest)==(folder!='reading-0500')
    assert all(f'"{id}"' not in manifest for id in ('C-388','C-391','C-392','C-stair0'))
    assert len(json.loads(manifest)['zones'])==68
    print(folder,sorted(expected),'verified')
