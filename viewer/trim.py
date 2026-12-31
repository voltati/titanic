#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Cuts what parts/ddeck/handover.md says a zone gives up, on a copy. The rules and the code come from src/ddeck/viewprep.py.
  trim.py stair SRC DST [collision]   surfaces of stair-D that the D deck rooms replace
  trim.py drop SRC DST WORD           every part with WORD in its name"""
import json,struct,array,sys
F=.3048
SHARED=('Floor_covering_tile','Ceiling_white','Cornice_leaf_band','Wall_panelling')
def read(src):
    b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),bytearray(b[28+n:])
def write(dst,g,B):
    while len(B)%4:B.append(0)
    g['buffers'][0]['byteLength']=len(B);j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B))
def out(x,y,coll):
    if y<-18.0 or y>20.1:return True
    if x<=314.1:return False
    return (abs(y)>10.4 or x>326.6) if coll else True
def stair(src,dst,coll):
    g,B=read(src);keep=set();cut=0
    for i,o in enumerate(g['nodes']):
        if 'mesh' not in o:keep.add(i);continue
        t=o.get('translation',[0,0,0]);ps=g['meshes'][o['mesh']]['primitives']
        if not coll and not o['name'].startswith(SHARED):
            a=[g['accessors'][p['attributes']['POSITION']] for p in ps]
            mid=lambda k:(min(q['min'][k] for q in a)+max(q['max'][k] for q in a))/2+t[k]
            cx,cy=mid(0)/F,-mid(2)/F
            if cx>326 or (abs(cy)>13 and cx>313) or cy<-18 or cy>20:cut+=1
            else:keep.add(i)
            continue
        for p in ps:
            a=g['accessors'][p['attributes']['POSITION']];v=g['bufferViews'][a['bufferView']];off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',12)
            X=[struct.unpack_from('<3f',B,off+k*st) for k in range(a['count'])]
            ia=g['accessors'][p['indices']];iv=g['bufferViews'][ia['bufferView']];io=iv.get('byteOffset',0)+ia.get('byteOffset',0)
            I=array.array({5123:'H',5125:'I'}[ia['componentType']]);I.frombytes(bytes(B[io:io+ia['count']*I.itemsize]));J=array.array('I')
            for k in range(0,len(I),3):
                T=[X[q] for q in I[k:k+3]]
                if not out((sum(q[0] for q in T)/3+t[0])/F,-(sum(q[2] for q in T)/3+t[2])/F,coll):J.extend(I[k:k+3].tolist())
            cut+=(len(I)-len(J))//3
            if not J:J.extend([0,0,0])
            while len(B)%4:B.append(0)
            g['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(J)*4,'target':34963});B+=J.tobytes()
            g['accessors'].append({'bufferView':len(g['bufferViews'])-1,'componentType':5125,'count':len(J),'type':'SCALAR'});p['indices']=len(g['accessors'])-1
        keep.add(i)
    s=g['scenes'][0];s['nodes']=[i for i in s['nodes'] if i in keep];write(dst,g,B);return cut
def drop(src,dst,word):
    g,B=read(src);bad={i for i,o in enumerate(g['nodes']) if word in o.get('name','')}
    s=g['scenes'][0];s['nodes']=[i for i in s['nodes'] if i not in bad]
    for o in g['nodes']:
        if 'children' in o:
            o['children']=[i for i in o['children'] if i not in bad]
            if not o['children']:del o['children']
    write(dst,g,B);return len(bad)
if __name__=='__main__':
    kind,src,dst,*rest=sys.argv[1:]
    print(stair(src,dst,rest==['collision']) if kind=='stair' else drop(src,dst,rest[0]))
