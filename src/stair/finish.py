#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""After export.js: node extras (conf, src, label, door, swing) into the GLBs, then export/stair-manifest.json last."""
import json,os,struct
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));os.chdir(R)
X=json.load(open('parts/stair-extras.json'));M=json.load(open('parts/stair-manifest.json'));miss=[]
for z in M['zones']:
    for k in('full','light','collision'):
        f='parts/stair/raw/'+z[k];b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n])
        for o in g['nodes']:
            if 'mesh' not in o:continue
            e=X.get(o['name'])
            if e:o['extras']=e
            elif k!='collision':miss.append(o['name'])
        j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);rest=b[20+n:]
        open(f+'.tmp','wb').write(struct.pack('<4sII',b'glTF',2,20+len(j)+len(rest))+struct.pack('<I4s',len(j),b'JSON')+j+rest);os.replace(f+'.tmp',f)
open('parts/stair/raw/stair-manifest.json.tmp','w').write(json.dumps(M,indent=1));os.replace('parts/stair/raw/stair-manifest.json.tmp','parts/stair/raw/stair-manifest.json')
print('nodes without evidence',len(miss),miss[:10])
