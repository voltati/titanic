#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""finish.py ZONE...  puts conf, src, label, door and swing back into the GLB nodes of these zones, then writes export/adeck-manifest.json last."""
import json,os,struct,sys
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));os.chdir(R)
NB={'adeck-lounge':['adeck-corridor','adeck-aft','hull-S3-A','hull-S4-A','hull-S3-boat','hull-S4-boat','hull-S3-B','hull-S4-B'],'adeck-corridor':['stair-A','adeck-reading','adeck-lounge','hull-S3-A','hull-S3-boat','hull-S3-B'],'adeck-reading':['adeck-corridor','adeck-lounge','hull-S3-A','hull-S3-boat','hull-S3-B'],'adeck-aft':['adeck-lounge','adeck-smoking','hull-S4-A','hull-S5-A','hull-S4-boat','hull-S5-boat','hull-S4-B','hull-S5-B'],'adeck-smoking':['adeck-aft','adeck-verandah','hull-S4-A','hull-S5-A','hull-S4-boat','hull-S5-boat','hull-S4-B','hull-S5-B'],'adeck-verandah':['adeck-smoking','hull-S5-A','hull-S5-boat','hull-S5-B']}
NAME={'adeck-lounge':'First class lounge','adeck-corridor':'Corridor to the lounge, A deck','adeck-reading':'First class reading and writing room','adeck-aft':'After first class entrance and passages, A deck','adeck-smoking':'First class smoking room','adeck-verandah':'Verandah cafes'}
hull={z['id'] for z in json.load(open('export/hull/hull-manifest.json'))['zones']}
output=os.environ.get('ADECK_OUTPUT','export')
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[20+n:]
build=lambda z:json.load(open(f'parts/adeck/{z[6:]}-build.json'))
for r in list(NB):
    if os.path.exists(f'parts/adeck/{r[6:]}-build.json'):
        for q in build(r).get('subs',{}):NB[q]=[];NAME[q]=NAME[r]+', furniture and lamps'
miss=[]
for z,X in [(q,b['extras']) for a in sys.argv[1:] for b in[build(a)] for q in[a,*b.get('subs',{})]]:
    for k in('full','light','collision'):
        f=f'{output}/adeck/{z}-{k}.glb';g,rest=glb(f)
        if z.startswith('adeck-reading'):
            for m in g.get('materials',[]):
                name=m.get('name','').split('.')[0]
                if name in ('carpet','curtain','cloth','shade','ornwhite','wood','ornwood','marble','green','bloom','leaf','gilt','bronze','paper'):
                    why='Figure 81 shows the pattern in monochrome. The exact colours and repeat are uncertain.'
                    if name in ('curtain','marble','cloth'):why='The reading room record cites First class facilities of the Titanic, Wikipedia, for the colour family. The exact shade is unknown.'
                    if name=='carpet':why='The reading room record cites N. Bryant for a dark pink carpet. The exact shade is unknown.'
                    m['extras']={'conf':'D','src':why,'label':name+' colour'}
        if z.startswith('adeck-lounge'):
            for m in g.get('materials',[]):
                name=m.get('name','').split('.')[0]
                if name in ('oak','soffit','ornoak','trelliso','cloth','net','cord','curtain','pleat','baize','carpet'):
                    why='The White Swan panelling has aged. The tone of the oak in April 1912 is uncertain.' if name in ('oak','soffit','ornoak','trelliso') else 'Welch H1546 shows the pattern in monochrome. The green and the other textile colours are choices.'
                    m['extras']={'conf':'D','src':why,'label':name+' colour'}
        for o in g['nodes']:
            if 'mesh' not in o:continue
            e=X.get(o['name'])
            if e:o['extras']=e
            else:miss.append(o['name'])
        j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
        open(f+'.tmp','wb').write(struct.pack('<4sII',b'glTF',2,20+len(j)+len(rest))+struct.pack('<I4s',len(j),b'JSON')+j+rest);os.replace(f+'.tmp',f)
F=.3048;A=83.0*F;zones=[];lights=[]
for z in NB:
    if not os.path.exists(f'parts/adeck/{z}-zone.json') or not os.path.exists(f'{output}/adeck/{z}-full.glb'):continue
    e=json.load(open(f'parts/adeck/{z}-zone.json'));e['deck']='A';e['name']=NAME[z];e['neighbours']=[n for n in NB[z] if not n.startswith('hull') or n in hull]
    e['neighbours']=[n for n in e['neighbours'] if not n.startswith('adeck') or os.path.exists(f'{output}/adeck/{n}-full.glb')]
    zones.append(e);lights+=build(z)['lights'] if os.path.exists(f'parts/adeck/{z[6:]}-build.json') else []
sys.path.insert(0,'src/adeck');P=json.load(open('src/adeck/places.json'))
import math
d=json.load(open('records/datum.json'));k=d['sheer']['k'];a=d['decks_amidships']['A']
def zA(x,y):
    t=(x-426)/425;return a['z_side_ft']+(k['CBA']['fwd'] if x<426 else k['CBA']['aft'])*t*t+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
pt=lambda x,y,h=0:[round(x*F,3),round(y*F,3),round((zA(x,y)+h)*F,3)]
have={z['id'] for z in zones}
M={'mock':False,'note':'A deck rooms. Load together with stair-manifest.json and hull/hull-manifest.json.','lights':lights,'deckLevels':{'A':round(A,3)},'zones':zones,'places':[['A',n,*pt(x,y),h] for z,n,x,y,h in P['places'] if z in have],'links':[],'plans':{'PLAN-A':[round(339*F,3),round(-33*F,3),round(669*F,3),round(33*F,3),round(pt(440,0,4)[2],3)]}}
open(f'{output}/adeck-manifest.json.tmp','w').write(json.dumps(M,indent=1));os.replace(f'{output}/adeck-manifest.json.tmp',f'{output}/adeck-manifest.json')
for z,r in P['routes'].items():
    if z in have or z in ('port','reading-threshold') or (z in ('reading-bow','reading-fire') and 'adeck-reading' in have):
        points=[pt(x,y,.8 if z=='adeck-reading' and x<385.3 else 0) for x,y in r]
        json.dump(points,open(f'parts/adeck/route-{z}.json','w'))
print('nodes without evidence',len(miss),miss[:5],'zones',[z['id'] for z in zones],'lights',len(lights))
