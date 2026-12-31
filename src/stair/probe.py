#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""probe.py X Y Z [export/file.glb ...]  every collision face on the vertical line through a ship point, from 1 m below to 4 m above"""
import json,struct,sys,glob
X,Y,Z=map(float,sys.argv[1:4]);F=sys.argv[4:] or glob.glob('export/**/*-collision.glb',recursive=True)
for f in F:
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c={5126:'f',5125:'I',5123:'H',5121:'B'}[a['componentType']];k={'SCALAR':1,'VEC3':3}[a['type']];s=struct.calcsize(c);st=v.get('byteStride') or k*s
        return [struct.unpack_from('<%d%s'%(k,c),B,o+j*st) for j in range(a['count'])]
    for nd in g['nodes']:
        if 'mesh' not in nd:continue
        t=nd.get('translation',[0,0,0])
        if nd.get('rotation') or nd.get('scale'):print('transform ignored',f,nd.get('name'))
        for p in g['meshes'][nd['mesh']]['primitives']:
            V=[(x+t[0],-(z+t[2]),y+t[1]) for x,y,z in acc(p['attributes']['POSITION'])];I=[i[0] for i in acc(p['indices'])]
            for k in range(0,len(I),3):
                a,b_,c=V[I[k]],V[I[k+1]],V[I[k+2]];d=(b_[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b_[1]-a[1])
                if abs(d)<1e-9:continue
                u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w=((b_[0]-a[0])*(Y-a[1])-(X-a[0])*(b_[1]-a[1]))/d
                if u<0 or w<0 or u+w>1:continue
                z=a[2]+u*(b_[2]-a[2])+w*(c[2]-a[2])
                if Z-1<z<Z+4:print(f,nd.get('name'),'z %.3f'%z,'up' if d>0 else 'down')
