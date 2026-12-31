# SPDX-License-Identifier: GPL-3.0-or-later
"""Make a local cut of the joined ship for light and matched photographs."""
import json,os,sys
from pathlib import Path
P=Path('parts/stair/after')
section=sys.argv[1] if len(sys.argv)>1 else 'first'
m=json.load(open(P/'public/ship-manifest.json'))
sec=section=='second'
part='-S6-' if sec else '-S5-'
out={'zones':[],'lights':m['lights']}
for z in m['zones']:
 if not (z['id'].startswith('forward-' if sec else 'after-') or part in z['id'] and z['deck'] in ['A','B','C','boat']):continue
 if sec and z['deck'] not in ['A','B','C','boat'] and z['id']!='forward-lift':continue
 out['zones'].append(z)
for z in out['zones']:z['neighbours']=[t['id'] for t in out['zones'] if t!=z]
json.dump(out,open(P/(section+'-scene.json'),'w'),indent=1)
for z in out['zones']:
 for k in ['full','light','collision']:z[k]='public/'+z[k]
 if 'lit' in sys.argv:
  p=P/'grids'/z['id']
  z['probe']=json.load(open(str(p)+'.json'))
  z['probe']['file']='@/'+str(p)+'.bin'
json.dump(out,open(P/(section+'-photo.json'),'w'),indent=1)
