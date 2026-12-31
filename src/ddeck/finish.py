#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""finish.py ZONE...  puts conf, src, label, door and swing back into the GLB nodes of these zones, then writes export/ddeck-manifest.json last."""
import json,os,struct,sys
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));os.chdir(R)
NB={'ddeck-reception':['stair-D','ddeck-entrance','stair-BC','hull-S3-D','hull-S2-D','hull-S3-C','hull-S2-C','hull-S3-E'],'ddeck-entrance':['stair-D','ddeck-reception','stair-BC','hull-S2-D','hull-S3-D','hull-S2-C','hull-S3-C','hull-S2-E'],'ddeck-saloon':['hull-S3-D','hull-S4-D','hull-S3-C','hull-S4-C','hull-S4-E']}
NAME={'ddeck-reception':'First class reception room','ddeck-entrance':'First class shell entrances, D deck','ddeck-saloon':'First class dining saloon'}
NB['ddeck-second']=['ddeck-landing','hull-S5-D','hull-S6-D','hull-S5-C','hull-S6-C','plain-S5-D','plain-S6-D']
NB['ddeck-landing']=['ddeck-second','plain-S6-D','plain-S6-E','plain-S6-C','hull-S6-D']
NAME.update({'ddeck-second':'Second class dining saloon','ddeck-landing':'After second class landing, D deck'})
NB['ddeck-galley']=['ddeck-saloon','ddeck-second','plain-S4-D','plain-S5-D','plain-S6-D']
NAME['ddeck-galley']='Galley and first and second class pantries'
SEATS=json.load(open('parts/ddeck/ddeck-saloon-build.json'))['subs']
assert len(SEATS)==len(set(SEATS)) and all(z.startswith('ddeck-saloon-seats-') for z in SEATS)
for q in SEATS:NB[q]=[];NAME[q]='First class dining saloon, tables and chairs'
path='parts/ddeck/ddeck-second-build.json'
SECOND=json.load(open(path)).get('subs',[]) if os.path.exists(path) else []
for q in SECOND:
    assert q.startswith('ddeck-second-seats-')
    NB[q]=[];NAME[q]='Second class dining saloon, chairs and place settings'
hull={z['id'] for z in json.load(open('export/hull/hull-manifest.json'))['zones']}
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[20+n:]
miss=[]
def joindoors(g):
    # every leaf is one node. Loose brass or ironwork would stay shut, since the viewer opens only parts that reach the floor
    N=g['nodes'];S=g['scenes'][0]['nodes'];assert len(g['scenes'])==1 and not any('children' in o for o in N);by={}
    for i,o in enumerate(N):
        if o.get('extras',{}).get('door'):by.setdefault((o['name'].rsplit('_',1)[1],o['extras']['label'],json.dumps(o.get('translation')),json.dumps(o.get('rotation'))),[]).append(i)
    gone=set()
    for L in by.values():
        if len(L)<2:continue
        g['meshes'].append({'name':N[L[0]]['name'],'primitives':[p for i in L for p in g['meshes'][N[i]['mesh']]['primitives']]});N[L[0]]['mesh']=len(g['meshes'])-1;gone|=set(L[1:])
    to={};K=[]
    for i,o in enumerate(N):
        if i not in gone:to[i]=len(K);K.append(o)
    g['nodes']=K;g['scenes'][0]['nodes']=[to[i] for i in S if i in to];return len(gone)
for z in [a for b in sys.argv[1:] for a in([b]+SEATS if b=='ddeck-saloon' else [b]+SECOND if b=='ddeck-second' else [b])]:
    X=json.load(open(f'parts/ddeck/{z}-build.json'))['extras']
    for k in('full','light','collision'):
        f=f'export/ddeck/{z}-{k}.glb';g,rest=glb(f)
        for o in g['nodes']:
            if 'mesh' not in o:continue
            e=X.get(o['name'])
            if e:o['extras']=e
            else:miss.append(o['name'])
        joindoors(g)
        j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
        open(f+'.tmp','wb').write(struct.pack('<4sII',b'glTF',2,20+len(j)+len(rest))+struct.pack('<I4s',len(j),b'JSON')+j+rest);os.replace(f+'.tmp',f)
F=.3048;D=16.846;zones=[];lights=[]
if os.path.exists('parts/ddeck/ddeck-galley-zone.json'):
    for area in ('ddeck-second','ddeck-saloon'):NB[area].append('ddeck-galley')
for z in NB:
    if not os.path.exists(f'parts/ddeck/{z}-zone.json'):continue
    e=json.load(open(f'parts/ddeck/{z}-zone.json'));e['deck']='D';e['name']=NAME[z];e['neighbours']=[n for n in NB[z] if not n.startswith('hull') or n in hull]
    e['neighbours']=[n for n in e['neighbours'] if not n.startswith('ddeck') or os.path.exists(f'parts/ddeck/{n}-zone.json')]
    zones.append(e);lights+=json.load(open(f'parts/ddeck/{z}-build.json'))['lights']
sys.path.insert(0,'src/ddeck');P=json.load(open('src/ddeck/places.json'))
import math
d=json.load(open('records/datum.json'));k=d['sheer']['k'];a=d['decks_amidships']['D']
def zD(x,y):
    t=(x-426)/425;return a['z_side_ft']+(k['DEFG']['fwd'] if x<426 else k['DEFG']['aft'])*t*t+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
pt=lambda x,y,h=0:[round(x*F,3),round(y*F,3),round((zD(x,y)+h)*F,3)]
have={z['id'] for z in zones}
M={'mock':False,'note':'D deck rooms. Load together with stair-manifest.json and hull/hull-manifest.json.','lights':lights,'deckLevels':{'D':D},'zones':zones,'places':[['D',n,*pt(x,y),h] for z,n,x,y,h in P['places'] if z in have],'links':[],'plans':{'PLAN-D':[round(281*F,3),round(-46*F,3),round((720.2 if 'ddeck-landing' in have else 483)*F,3),round(46*F,3),round(pt(380,0,4)[2],3)]}}
open('export/ddeck-manifest.json.tmp','w').write(json.dumps(M,indent=1));os.replace('export/ddeck-manifest.json.tmp','export/ddeck-manifest.json')
for z,r in P['routes'].items():
    if z in have:json.dump([pt(*q) for q in r],open(f'parts/ddeck/route-{z}.json','w'))
print('nodes without evidence',len(miss),miss[:5],'zones',[z['id'] for z in zones],'lights',len(lights))
