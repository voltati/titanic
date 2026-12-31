#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Makes parts/ddeck/view, a private folder for the viewer: links to the released app and to export/, a trimmed COPY of stair-D
without the surfaces that the D deck rooms replace, and ddeck.json with every zone in view. Then: SHIP_BUILD=../parts/ddeck/view"""
import json,os,struct,array,glob
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));V=R+'/parts/ddeck/view';F=.3048;os.makedirs(V,exist_ok=True)
for n in os.listdir(R+'/viewer/dist/'):
    if n in('stair','ddeck.json'):continue
    if os.path.islink(V+'/'+n):os.remove(V+'/'+n)
    if not os.path.lexists(V+'/'+n):os.symlink(os.path.realpath(R+'/viewer/dist/')+'/'+n,V+'/'+n)
if not os.path.lexists(V+'/export'):os.symlink(R+'/export',V+'/export')
SHARED=('Floor_covering_tile','Ceiling_white','Cornice_leaf_band','Wall_panelling')
def out(x,y,coll):
    if y<-18.0 or y>20.1:return True
    if x<=314.1:return False
    return (abs(y)>10.4 or x>326.6) if coll else True
def trim(src,dst,coll):
    b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=bytearray(b[28+n:]);keep=[];cut=0
    for i,o in enumerate(g['nodes']):
        if 'mesh' not in o:keep.append(i);continue
        t=o.get('translation',[0,0,0]);nm=o['name'];ps=g['meshes'][o['mesh']]['primitives']
        if not coll and not nm.startswith(SHARED):
            a=[g['accessors'][p['attributes']['POSITION']] for p in ps];cx=(min(q['min'][0] for q in a)+max(q['max'][0] for q in a))/2+t[0];cy=-((min(q['min'][2] for q in a)+max(q['max'][2] for q in a))/2+t[2])
            cx/=F;cy/=F
            if cx>326 or (abs(cy)>13 and cx>313) or cy<-18 or cy>20:cut+=1;continue
            keep.append(i);continue
        for p in ps:
            def acc(k):
                a=g['accessors'][k];v=g['bufferViews'][a['bufferView']];return a,v,v.get('byteOffset',0)+a.get('byteOffset',0)
            a,v,off=acc(p['attributes']['POSITION']);st=v.get('byteStride',12);X=[struct.unpack_from('<3f',B,off+k*st) for k in range(a['count'])]
            ia,iv,io=acc(p['indices']);I=array.array({5123:'H',5125:'I'}[ia['componentType']]);I.frombytes(bytes(B[io:io+ia['count']*I.itemsize]));J=array.array('I')
            for k in range(0,len(I),3):
                T=[X[q] for q in I[k:k+3]];x=(sum(q[0] for q in T)/3+t[0])/F;y=-(sum(q[2] for q in T)/3+t[2])/F
                if not out(x,y,coll):J.extend(I[k:k+3].tolist())
            cut+=(len(I)-len(J))//3
            while len(B)%4:B.append(0)
            g['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(J)*4,'target':34963});B+=J.tobytes()
            g['accessors'].append({'bufferView':len(g['bufferViews'])-1,'componentType':5125,'count':len(J),'type':'SCALAR'});p['indices']=len(g['accessors'])-1
        keep.append(i)
    g['scenes'][0]['nodes']=[i for i in g['scenes'][0]['nodes'] if i in set(keep)]
    while len(B)%4:B.append(0)
    g['buffers'][0]['byteLength']=len(B);j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B));return cut
os.makedirs(V+'/trim',exist_ok=True)
def drop(src,dst,word):
    b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);bad={i for i,o in enumerate(g['nodes']) if word in o.get('name','')}
    g['scenes'][0]['nodes']=[i for i in g['scenes'][0]['nodes'] if i not in bad]
    for o in g['nodes']:
        if 'children' in o:o['children']=[i for i in o['children'] if i not in bad] or o.pop('children')
    j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(j)+len(b)-20-n)+struct.pack('<I4s',len(j),b'JSON')+j+b[20+n:]);return len(bad)
M=json.load(open(R+'/export/ddeck-manifest.json'));S=json.load(open(R+'/export/stair-manifest.json'));H=json.load(open(R+'/export/hull/hull-manifest.json'));Z=[]
P=lambda z,pre:{**z,**{k:pre+z[k] for k in('full','light','collision')}}
Z+=[P(z,'export/') for z in M['zones']]
for z in S['zones']:
    if z['id'] not in('stair-D','stair-BC'):continue
    q=P(z,'export/');q.pop('probe',None)
    if z['id']=='stair-D':
        # the staircase export of 30 December 2026, 23:43, needs no trimming. trim/ keeps plain copies because routes.py reads them there
        for k in('full','light','collision'):open(f'{V}/trim/{z[k]}','wb').write(open(R+'/export/'+z[k],'rb').read());q[k]='trim/'+z[k]
        q['bounds']=[[286*F,-20*F,q['bounds'][0][2]],[326.5*F,20.3*F,q['bounds'][1][2]]];q['neighbours']=['stair-BC','ddeck-reception','ddeck-entrance']
    Z.append(q)
Z+=[P(z,'export/') for z in H['zones'] if z['id'] in('hull-S2-D','hull-S3-D','hull-S4-D')]
ids={z['id'] for z in Z}
for z in Z:z['neighbours']=[n for n in z['neighbours'] if n in ids]
near=lambda p,q:sum((a-b)**2 for a,b in zip(p,q))<1
L=M['lights']+[l for l in S['lights'] if l[2]<24 and not(l[0]/F>313 and abs(l[1])/F>13)]
json.dump({**M,'lights':L,'deckLevels':S['deckLevels'],'zones':Z},open(V+'/ddeck.json','w'),indent=1);print(len(Z),'zones',len(L),'lights')
