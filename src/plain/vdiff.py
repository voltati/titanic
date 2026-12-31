# SPDX-License-Identifier: GPL-3.0-or-later
"""vdiff.py <dirA> <dirB>: per node, same vertex count? largest vertex shift in ft."""
import sys,glob,json,struct,os
def rd(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=memoryview(b)[28+n:];o={}
    for i,nd in enumerate(g['nodes']):
        if 'mesh' not in nd: continue
        t=nd.get('translation',[0,0,0]);P=[]
        for p in g['meshes'][nd['mesh']]['primitives']:
            a=g['accessors'][p['attributes']['POSITION']];v=g['bufferViews'][a['bufferView']];s=v.get('byteOffset',0)+a.get('byteOffset',0)
            q=struct.unpack_from('<%df'%(3*a['count']),B,s);P+=[q[k]+t[k%3] for k in range(len(q))]
        o.setdefault(nd['name'],[]).append(P)
    return o
cnt=[];sh=[]
for f in sorted(glob.glob(sys.argv[2]+'/*.glb')):
    a,b=rd(sys.argv[1]+'/'+os.path.basename(f)),rd(f);n=os.path.basename(f)[:-4]
    for k in sorted(set(a)|set(b)):
        A,B=a.get(k,[]),b.get(k,[])
        if [len(x) for x in A]!=[len(x) for x in B]: cnt.append((n,k,sum(map(len,A))//3,sum(map(len,B))//3));continue
        m=max((abs(x-y) for p,q in zip(A,B) for x,y in zip(p,q)),default=0)/.3048
        if m>.02: sh.append((round(m,2),n,k))
print('vertex count differs',len(cnt));[print('  ',*c) for c in cnt[:40]]
print('shift over .02 ft',len(sh));[print('  ',*s) for s in sorted(sh,reverse=True)[:25]]
