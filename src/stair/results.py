# SPDX-License-Identifier: GPL-3.0-or-later
"""Refuse incomplete runs. Bind the report to the five active zones in the tested snapshots."""
import json,re,hashlib
from pathlib import Path
out=Path('parts/stair')
summary={}
for folder,src,label,count in [('join',Path('export'),'03',12),('joinE',out/'lift-0500','05',24)]:
 d=out/folder;log=lambda k:(out/(folder+'-'+k+'.log')).read_text()
 stage=(d/'join.log').stat().st_mtime
 for f in [d/'down.log',d/'back.log',*[out/(folder+'-'+k+'.log') for k in ['own','near','rides']]]:
  assert f.stat().st_mtime >=stage,f
 assert '0 faults.' in log('summary')
 for i in [62,63]:assert re.search(r"'id': "+str(i)+r",[^}]*'up': 'ok', 'down': 'ok'",log('summary'))
 for way in ['down','back']:
  a=[json.loads(line) for line in (d/(way+'.log')).read_text().splitlines()]
  assert len(a)==53 and not any(x['issue'] for x in a)
 rides=log('rides');assert len(re.findall(r'lift-\w+ [A-E] [A-E] \d+ 0 ',rides))==count
 for k,n in [('own',11),('near',2)]:assert log(k).count('leads true shut true open 1 passes true true')==n
 audit=json.load(open(out/('03-audit.json' if label=='03' else 'audit.json')))
 assert audit['full']['tris']<=650000 and not any(v['bad']+v['tiny'] for v in audit.values())
 m=json.load(open(src/'stair-manifest.json'));files={}
 for zone in m['zones']:
  if zone['id']=='ext-boat':continue
  for k in ['full','light','collision']:
   f=zone[k];h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
   assert h(src/f)==h(d/'public/ship'/f),f
   files[f]=h(src/f)
 summary[label]={'join':log('summary').splitlines()[0],'rides':count,'walk_points_each_way':53,'stair_doors':11,'plain_A_doors':2,'min_sill_clearance':min(map(float,re.findall(r'sill clearance ([\d.]+)',rides))),'audit':audit,'files':files}
 print(label,summary[label]['join'],len(files),'matching GLBs')
doors=(out/'doors.log').read_text().splitlines()
assert len(doors)==21 and all(line.endswith(' ok') for line in doors)
(out/'tested.json').write_text(json.dumps(summary,indent=2)+'\n')
