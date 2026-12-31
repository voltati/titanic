# SPDX-License-Identifier: GPL-3.0-or-later
"""Pull vertices of the regenerated S5/S6 D zones that the skin test finds outside the plating back inside.
usage: python3 src/ddeck/saloon-clamp.py <skin output dir> ; edits parts/plain/lift-saloon2/plain in place."""
import csv,json,struct,sys,math,hashlib,os
out=sys.argv[1];D='parts/plain/lift-saloon2';F=.3048
todo={}
for lod in ('full','light','collision'):
    for r in csv.DictReader(open(f'{out}/{lod}-wrong.csv')):
        todo.setdefault(r['file'].split('/')[-1],[]).append(r)
for name,rows in todo.items():
    assert name.startswith(('plain-S5-D','plain-S6-D')),name
    path=f'{D}/plain/{name}';b=bytearray(open(path,'rb').read());n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);base=20+n+8
    def view(k):
        a=j['accessors'][k];v=j['bufferViews'][a['bufferView']]
        return base+v.get('byteOffset',0)+a.get('byteOffset',0),a,v
    moved=0
    for node in j['nodes']:
        part=node.get('name','').replace(',','_')
        mine=[r for r in rows if r['part']==part]
        if 'mesh' not in node or not mine: continue
        assert not any(k in node for k in ('rotation','scale','translation')),part
        for p in j['meshes'][node['mesh']]['primitives']:
            off,a,v=view(p['attributes']['POSITION']);stride=v.get('byteStride',12)
            P=[list(struct.unpack_from('<3f',b,off+i*stride)) for i in range(a['count'])]
            io,ia,_=view(p['indices']);fmt={5123:'H',5125:'I'}[ia['componentType']]
            I=struct.unpack_from(f"<{ia['count']}{fmt}",b,io)
            need={}
            for r in mine:
                f=int(r['face']);ex=float(r['ft']);y=float(r['y'])
                for i in I[3*f:3*f+3]:
                    key=tuple(round(c,4) for c in P[i])
                    need[key]=max(need.get(key,0),ex+.012)
            for i,q in enumerate(P):
                key=tuple(round(c,4) for c in q)
                if key in need:
                    q[2]-=math.copysign(need[key]*F,q[2]);struct.pack_into('<3f',b,off+i*stride,*q);moved+=1
            P=[struct.unpack_from('<3f',b,off+i*stride) for i in range(a['count'])]
            a['min']=[min(q[k] for q in P) for k in range(3)];a['max']=[max(q[k] for q in P) for k in range(3)]
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
    rest=bytes(b[20+n:])
    new=struct.pack('<III',0x46546c67,2,20+len(js)+len(rest))+struct.pack('<II',len(js),0x4e4f534a)+js+rest
    open(path,'wb').write(new);print(name,'vertices moved',moved,'faces',len(rows))
files=['detailed.json','shared-boundaries.json']+sorted('plain/'+f for f in os.listdir(D+'/plain'))
open(D+'/SHA256SUMS','w').write(''.join(hashlib.sha256(open(f'{D}/{f}','rb').read()).hexdigest()+'  '+f+'\n' for f in files))
