#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""rooms_check.py : checks the rooms records. python3 -I tools/rooms_check.py"""
import json,glob,os,csv,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad=[]; n=dict(A=0,B=0,C=0,D=0); un=open(R+'/records/unconfirmed.md').read(); plain=0
def walk(o,f):
    global plain
    if isinstance(o,dict):
        if 'conf' in o:
            n[o['conf']]+=1
            if not o.get('src'): bad.append((f,o['id'],'no src'))
            if o['conf']=='D' and f'| {f} | {o["id"]} |' not in un: bad.append((f,o['id'],'D not in unconfirmed.md'))
        if 'x_ft' in o and isinstance(o['x_ft'],list) and not(0<=o['x_ft'][0]<o['x_ft'][1]<=883): bad.append((f,'x',o['x_ft']))
        if 'y_ft' in o and isinstance(o['y_ft'],list) and not(-47<=o['y_ft'][0]<o['y_ft'][1]<=47): bad.append((f,'y',o['y_ft']))
        for k in('file','photo','image','cal'):
            if isinstance(o.get(k),str) and not os.path.exists(R+'/'+o[k]): bad.append((f,'missing file',o[k]))
        for v in o.values(): walk(v,f)
    elif isinstance(o,list): [walk(v,f) for v in o]
LIM={'saloon':(367,484),'reception':(313,369),'lounge':(413,475),'reading':(372,415),'smoking':(571,639),'verandah':(636,669)}
for p in sorted(glob.glob(R+'/records/rooms-*.json')):
    j=json.load(open(p)); f=os.path.basename(p); walk(j,f)
    for d in [x for v in (j['furniture'].values() if isinstance(j['furniture'],dict) else [j['furniture']]) for x in v]:
        if 'x_ft' not in d: continue
        a,b=LIM[d['id'].split('-')[0].split('_')[0]]
        if not(a<=d['x_ft']<=b and abs(d['y_ft'])<=47): bad.append((f,d['id'],'furniture outside room',d['x_ft'],d['y_ft']))
    if '\u2014' in json.dumps(j,ensure_ascii=False) or '\u2013' in json.dumps(j,ensure_ascii=False): bad.append((f,'dash'))
for row in csv.DictReader(open(R+'/refs/index-rooms.csv')):
    if not os.path.exists(R+'/'+row['file']): bad.append(('index',row['file']))
print('tags',n,'problems',len(bad)); [print(b) for b in bad]; sys.exit(bool(bad))
