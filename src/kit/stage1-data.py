# SPDX-License-Identifier: GPL-3.0-or-later
"""Small file audit. Run from ROOT. Writes only the kit's review tables."""
from pathlib import Path
import csv, json, struct, hashlib, collections
K=Path('parts/kit')
O=K/'stage1'
F=Path('parts/release/work/20261231-021511')
def table(p,header,rows):
 with open(p,'w') as f:
  w=csv.writer(f,lineterminator='\n'); w.writerow(header.split()); w.writerows(rows)
def sha(p):
 return hashlib.sha256(p.read_bytes()).hexdigest() if p.is_file() else ''
def glb(p):
 with open(p,'rb') as f:
  magic,v,size,n,kind=struct.unpack('<4sIIII',f.read(20))
  assert magic==b'glTF' and size==p.stat().st_size and v==2
  return json.loads(f.read(n))
def cost(p):
 g=glb(p); calls=tris=0
 for n in g['nodes']:
  for q in g['meshes'][n['mesh']]['primitives']:
   calls+=1; tris+=g['accessors'][q['indices']]['count']//3
 keys={(n['mesh'],n['extras']['conf'],i if n['extras'].get('door') else None) for i,n in enumerate(g['nodes'])}
 return tris,calls,len(g['nodes']),sum(len(g['meshes'][m]['primitives']) for m,_,_ in keys)
files=['records/'+s+'.json' for s in 'datum exterior-hull-offsets openings walls-final partitions rooms-parlour-suites rooms-staterooms below-second-class below-third-class below-crew'.split()]+['records/rooms-spec.md','records/below-spec.md','src/lib/ship.js','src/hull/model.mjs','src/plain/detailed.json','src/plain/seen.mjs','src/plain/rooms.mjs','src/plain/flights.mjs','src/plain/house.mjs']
files+=['parts/plain/'+s+'-'+d+'.json' for d in 'CDEFG' for s in ['trace','inkfix','wallmove','doorfix']]
data=[]
for s in files:
 p=Path(s); a=sha(p); b=sha(F/p)
 data.append([s,a,b,'same' if a==b else 'diff' if a and b else 'absent', 'later' if p.is_file() and p.stat().st_mtime>1798670580 else 'unknown'])
table(O/'inputs.csv','file current_sha256 frozen_sha256 comparison mtime_after_2343',data)
print([r[0] for r in data if r[3]!='same'],[r[0] for r in data if r[4]=='later'])
parts=json.loads((K/'catalogue.json').read_text())['parts']
rows=[]; ev=[]; counts=collections.Counter()
for p in parts:
 id=p['id']; base=p.get('mirror_of',id); c=p['conf']; src=p['src']; action='check photograph before reuse'
 if base.startswith(('door-','sidelight-')): action='plain owns openings and doors, fit only a confirmed inner lining'
 if c=='D' and not base.startswith(('door-','sidelight-')): action='omit unless required, then plain D'
 if base in ['pullman-open','towel-rail','lamp-bracket']: c='D'; action='omit inferred mechanism or rail'
 if base in ['heater','fan','cot-basket','cup-hook','socket-box','bell-push','hook-double','hook-triple']:action='omit outside a documented view'
 if 'short' in base or 'narrow' in base and 'berth' in base: action='reject fitted size until measured'
 if 'H1728' in src: src='Harland and Wolff H1728, Titanic, March 1912. Room disputed. Do not assign to B54.';action='reference only, omit B54 transfer'
 if base=='heater':src='The Shipbuilder, Fig 128 for form. British inquiry, Electrical Equipment, 562 total on Titanic.'
 if base.startswith('berth-third'):src='The Shipbuilder pp. 101 and 102, Orex spring and chain mattresses. Permanent frame unknown.'
 second='no second source'
 if base in ['wall-basin','mirror-plain','hook-rail'] or base.startswith('berth-third'):
  second='Danish White Star brochure, Library of Congress 11257, image 22. Four places, mirror and basin with tank, individual hooks. Illustration only.'
  if base=='wall-basin':src='Family and women\'s rooms only per secondary account. Image 22 shows one outlet. No support for twin taps.'; action='omit two-tap model'
  if base=='mirror-plain':action='plain D frame only in supported room, omit shelf'
  if base=='hook-rail':action='omit rail, individual hooks only in supported room'
 if base=='wash-cabinet-r':src='Olympic E90, National Maritime Museum G10780. Folding mechanism inferred from secondary account.'
 if base=='bracket-twin':action='pair visible, shade construction unresolved. Omit transfer.'
 if base=='sidelight-oblong':src='The Shipbuilder p. 91, C special cabins 22 by 17 in. Aperture and inside casing are different measurements.'
 if base.startswith('door-') and c=='D':src='Inferred leaf or casing for a model opening. No direct source for its dimensions or hardware.'
 if base=='bed-spindle':second='The Shipbuilder p. 91, cot bed type only'
 if base=='switch-plate':src='The Shipbuilder, Electrical Equipment, Electric Bells. Common plate at each berth.'
 if base=='sofa-second':src='Olympic, National Maritime Museum G10779. The Shipbuilder, Second-class Staterooms. Colour D.'
 if base in ['bed-lattice','pullman-folded','sofa','wardrobe','dressing-table','wash-cabinet-l']:second='The Shipbuilder p. 91 and Figs 105, 106 support type only, same publication'
 if base in ['berth-second','sofa-second','wash-cabinet-r','half-partition','berth-curtain']:second='Compare Olympic G10779 with G10780. The Shipbuilder supports tandem layout and finishes only.'
 if base.startswith('berth-crew'):second='British inquiry Q4841 to 4844, shared quarters and berth only'
 if base=='heater':second='British inquiry, Electrical Equipment. No cabin allocation.'
 if base=='table-lamp':second='Titanic H1728, pleated shade in a different room'
 if base=='bed-suite':second='The Shipbuilder p. 91, some beds 4 ft wide. No attribution to this bed.'
 ev.append([id,'/'.join(p['class']),p['conf'],c,'D','D','D',src,second,action])
 for mode,f in p['files'].items():
  g=glb(Path(f)); counts[mode]+=1
  if mode=='collision':continue
  ex=g['nodes'][0]['extras']
  assert (ex['part'],ex['conf'],ex['src'])==(id,p['conf'],p['src'])
  assert cost(Path(f))[0]==p['triangles'][mode]
  if mode!='full':continue
  # Read actual exported coordinates, including all material groups.
  lo=[float('inf')]*3; hi=[-float('inf')]*3
  with open(f,'rb') as inp:
   inp.seek(12); offset=28+struct.unpack('<I',inp.read(4))[0]
   for m in g['meshes']:
    for prim in m['primitives']:
     a=g['accessors'][prim['attributes']['POSITION']]; b=g['bufferViews'][a['bufferView']]
     assert a['componentType']==5126 and not b.get('byteStride')
     inp.seek(offset+b.get('byteOffset',0)+a.get('byteOffset',0))
     pos=memoryview(inp.read(12*a['count'])).cast('f')
     for j in range(3):
      v=pos[j::3];lo[j]=min(lo[j],min(v));hi[j]=max(hi[j],max(v))
   for i,j in enumerate([0,2,1]):
    size=(hi[j]-lo[j])/.3048
    assert abs(size-p['size_ft'][i])<.00052,(id,size)
    rows.append([id,'XYZ'[i], 'unknown',src,'unknown',round(size,5),'unknown','D','no second source','No calibrated overall dimension. Source identifies type at most.',f])
table(K/'measurements.csv','object axis source_ft src source_error_ft glb_ft difference_ft conf independent_dimension status file',rows)
table(O/'evidence.csv','object classes old_type_conf type_conf size_conf exact_colour_conf rule_place_conf src second_check disposition',ev)
print(counts,len(rows))
bud=[]
for path in sorted((K/'view/dist').glob('kit-*-full.glb')):
 name=path.name[4:-9]
 bud.append([name,*cost(path),*cost(path.with_name('kit-'+name+'-light.glb'))])
print(bud)
table(O/'budget.csv','sample full_tris full_primitives full_nodes full_instanced_estimate light_tris light_primitives light_nodes light_instanced_estimate',bud)
paths=[K/'catalogue.json',*K.glob('placements/?.json'),*K.glob('glb/*.glb'),*K.glob('view/dist/kit-*.glb'),*Path('src/kit').glob('*.mjs'),Path('src/kit/stage1-data.py')]
table(O/'kit-hashes.csv','file sha256',[[p,sha(p)] for p in sorted(paths)])

allrows=[]
for d in [*'CDEFG','samples']:
 with (O/(d+'.csv')).open() as f:
  reader=csv.DictReader(f); a=list(reader)
 assert len(a)>0
 if d!='samples':
  rooms=json.loads((K/'placements'/(d+'.json')).read_text())['rooms']
  assert len(a)==2*sum(len(r['items'])+2*len(r['doors']) for r in rooms)
 assert len(set((x['room'],x['index'],x['lod']) for x in a))==len(a)
 allrows.extend(a)
bad=[r for r in allrows if int(r['outside']) or r['export_at_peak_ft'] not in ['', 'no face'] and float(r['export_at_peak_ft'])>.0002]
table(O/'failures.csv',' '.join(reader.fieldnames),[q.values() for q in bad])
print(len(allrows),collections.Counter(x['room'] for x in bad if x['lod']=='full'))
print('near misses under .05 ft',[(r['room'],r['part'],r['max_ft']) for r in allrows if -.05<float(r['max_ft'])<=0 and r['lod']=='full'])
print('sources',collections.Counter(x[3] for x in ev))
# Join results to the proposed positions. Block rather than silently refit.
import re
def complete(r):
 return not (r.get('hold') or r['check'] or any(re.search('does not fit:|room for|blocked|no door',x) for x in r['report']))
with (O/'outline.csv').open() as f: outlines={q['room']:q for q in csv.DictReader(f)}
assert len(outlines)==987
block={x['room'] for x in bad}
byid={q[0]:q for q in ev}
notes=[]; status=[]
for d in 'CDEFG':
 for r in json.loads((K/'placements'/(d+'.json')).read_text())['rooms']:
  k=r['id']; q=outlines[k]; why=[]
  if k in block:why.append('shell')
  if q['outline']!='finite':why.append(q['outline'])
  if q['issue']:why.append(q['issue'])
  if not complete(r):why.append('old report incomplete or held')
  if any(re.search('short|narrow',t['part']) for t in r['items']):why.append('reduced size')
  if any(t.get('moved_ft') or t.get('opens') for t in r['doors']):why.append('door changed')
  if r['class']=='first' and (r['berths'] or 0)>3:why.append('over three')
  status.append([k,r['class'],int(complete(r)), 'recheck' if why else 'candidate only',' | '.join(why)])
  def note(i,part,source):
   e=byid[part]
   notes.append([k,i,part,e[3],'D','D',e[7],source,e[9]])
  for i,t in enumerate(r['items']):note(i,t['part'],t['place_src'] if k!='E-153' else 'Invalid room geometry. Discard proposed positions.')
  for i,t in enumerate(r['doors']):
   for role in ['frame','leaf']:note(role+str(i),t[role],'Proposal only. Use plain room owner\'s door record.')
for f in sorted((K/'view/dist').glob('kit-*-full.glb')):
 for i,n in enumerate(glb(f)['nodes']):
  e=n['extras']; part=e.get('part')
  if 'preview_box' in n['name']:continue
  if part:
   p=byid[part];notes.append([f.name[4:-9],i,part,p[3],'D','D',p[7],'Standalone sample only. '+('Olympic Fig 111 view, Titanic location inferred.' if f.name.startswith('kit-c15') else 'Layout by rule.'),p[9]])
  else:notes.append([f.name[4:-9],i,n['name'],'D','D','D',e['src'].replace('stateroom B 58','disputed bedroom number'),'Sample lining or structure. Exact geometry unverified.','omit unauthorised structure and detail'])
table(O/'objects.csv','room index part type_conf place_conf overall_conf type_src place_src disposition',notes)
table(O/'triage.csv','room class old_complete review reason',status)
print(collections.Counter(q[1] for q in status if q[3]=='candidate only'))
