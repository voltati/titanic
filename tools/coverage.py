#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Lists every space on the plans with its builder and state: records/coverage.json and records/coverage.md.
State and builder come from records/coverage-status.json (edited by the captain) so a rerun keeps them."""
import json, collections, os, re
R=os.path.join(os.path.dirname(__file__),'..','records')
d=json.load(open(f'{R}/partitions.json'))['decks']
sp=f'{R}/coverage-status.json'
status=json.load(open(sp)) if os.path.exists(sp) else {}
rows=[]
for deck,v in d.items():
    for r in v['rooms']:
        s=status.get(r['id'],{})
        rows.append(dict(id=r['id'],deck=deck,kind=r['kind'],name=r.get('name',''),x0=r.get('x0'),x1=r.get('x1'),y0=r.get('y0'),y1=r.get('y1'),builder=s.get('builder',''),state=s.get('state','not started'),note=s.get('note','')))
seen=[]
for f in sorted(os.listdir(R)):
    if re.match(r'rooms-(?!spec).*json$',f):
        j=json.load(open(f'{R}/{f}')); seen.append((j.get('room',f),j.get('title',''),'record'))
    if re.match(r'below-(crew|holds|machinery|second-class|third-class)\.json$',f):
        j=json.load(open(f'{R}/{f}')); sp2=j['spaces']
        for k in (sp2 if isinstance(sp2,dict) else [x.get('id') for x in sp2]): seen.append((f[6:-5]+'/'+str(k),'', 'record'))
named=[dict(id=a,title=b,builder=status.get(a,{}).get('builder',''),state=status.get(a,{}).get('state','not started')) for a,b,_ in seen]
json.dump(dict(spaces=rows,named=named),open(f'{R}/coverage.json','w'),indent=1)
o=['# Coverage: every space in the ship','','All spaces are in scope. Counts come from the 1911 plates, an Olympic layout, so Titanic differences (mainly B deck) must be added by the builders.','']
o+=['| Deck | Spaces | Kinds | Built |','|---|---|---|---|']
for k in d:
    q=[r for r in rows if r['deck']==k]; c=collections.Counter(r['kind'] for r in q)
    o.append(f"| {k} | {len(q)} | {', '.join(f'{a} {b}' for a,b in c.most_common())} | {sum(r['state']=='accepted' for r in q)} |")
o+=['','## Named places','']+[f"- {n['id']}: {n['builder'] or 'no builder yet'}, {n['state']}" for n in named]
open(f'{R}/coverage.md','w').write('\n'.join(o)+'\n')
print(len(rows),'spaces on the plans,',len(named),'named places')
