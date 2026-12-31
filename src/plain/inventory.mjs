// SPDX-License-Identifier: GPL-3.0-or-later
// Plan coordinates in ship feet. Preserve unidentified spaces and their evidence.
import {build} from './gen.mjs'
import {plan as stairPlan} from './stairs.mjs'
import {J,ROOT} from './rooms.mjs'
import {CLOSED,MERGE,lowerMerge} from './seen.mjs'
import {writeFileSync} from 'node:fs'
const plans=J('records/partitions.json').decks,coverage=J('records/coverage-plain.json').decks
const release='parts/release/work/20261231-021511/', lower=process.env.PLAIN_LOWER==='1'
const frozen=J(release+'joined-wOHLeZ/public/ship-manifest.json')
const manifest=lower?J('parts/plain/lower-test/snapshot/public/ship-manifest.json'):frozen
const corrected={'G-59':'paint store','G-56':'engine oil tanks and working space','G-u55':'brine tank room',
 'O-u505':'refrigerated cargo insulation divider','O-u536':'No. 5 hatch lining','O-126':'part of the CO2 evaporator room'}
const detailed=new Map(manifest.zones.filter(z=>!['plain','hull'].includes(z.source)).map(z=>[z.id,z]))
const stairs=stairPlan()
const groups={
 'C-344':'C-343','E-306':'E-stair26','E-308':'E-stair26',
 'A-X0':'A-76','A-X1':'A-u48','C-X2':'C-u252','C-X3':'C-u252',
 'D-X0':'D-u64','D-X1':'D-165','F-X0':'F-224','F-X1':'F-220',
 'F-68':'G-27','G-26':'G-stair9','G-101':'G-u95'
}
if(lower)groups['O-126']='O-122'
const rows=[],counts={},ids=new Set()
const fields=['deck','id','name','kind','state','zone','plan_source','confidence','x_min_ft','x_max_ft','y_min_ft','y_max_ft','length_ft','breadth_ft','area_ft2','size_basis','access','notes','floor_ft2','related_plan_labels']
const quote=s=>'"'+String(s??'').replaceAll('"','""')+'"'
const fmt=n=>Number.isFinite(n)?n.toFixed(2):''
for(const [d,c] of Object.entries(coverage)){
 const R=build(d,stairs).R,plan=plans[d],trace=J('parts/plain/trace-'+d+'.json'),plate='Shipbuilder 1911, '+plan.image
 const revised=lower&&['G','O'].includes(d)
 const check=J((revised?'parts/plain/lower-test/':release+'parts/plain/check/')+'joined-'+d+'.json')
 const joined=revised?manifest:frozen
 if(JSON.stringify(check.joinedFiles)!==JSON.stringify(joined.zones.map(z=>z.collision)))throw Error('Collision mismatch '+d)
 c.joined={rooms:check.spaces,walked:check.walked,failures:check.fails}
 const zones=J('parts/plain/'+(revised?'lower-test':'stern-0300')+'/zones-'+d+'.json')
 c.spaces=zones.flatMap(z=>z.spaces)
 const spaces=new Map(zones.flatMap(z=>z.spaces.map(s=>[s.id,{...s,zone:z.id}])))
 for(const z of zones){
   const live=joined.zones.find(q=>q.id===z.id)
   if(!live||JSON.stringify(live.spaces.map(s=>s.id).sort())!==JSON.stringify(z.spaces.map(s=>s.id).sort()))throw Error('Label mismatch '+z.id)
 }
 const merged=new Map([...trace.merged,...(MERGE[d]||[]),...lowerMerge(d,trace.names)].filter(t=>t[1]).map(([a,b])=>[b,a]))
 const labels=new Map(plan.rooms.map(p=>[p.id,p]))
 const add=(id,name,kind,state,zone,src,conf,bb,area,basis,access,note='',floor)=>{
   if(ids.has(id)||!name||!src||!bb||!(bb[1]>bb[0]&&bb[3]>bb[2]))throw Error('check '+id+' '+name+' '+bb)
   ids.add(id)
   const tally=counts[d]??={plain:0,detailed:0,missing:0};tally[state]++
   rows.push([d,id,name,kind,state,zone,src,conf,...bb.map(fmt),fmt(bb[1]-bb[0]),fmt(bb[3]-bb[2]),fmt(area),basis,access,note,fmt(floor),Object.keys(groups).filter(p=>groups[p]===id).join(' ')])
 }
 const addPlate=(p,zone='',note='')=>{
   const live=detailed.has(zone)
   add(p.id,p.name||p.kind,p.kind,live?'detailed':'missing',live?zone:'',plate,p.read==='hand'?'B':'D',[p.x0,p.x1,p.y0,p.y1],p.area_ft2,'plan outline','unverified',note)
 }
 for(const r of R.sp){
   if(!r.rings)continue
   const s=spaces.get(r.id),p=labels.get(r.id)
   const owner=r.by||'',live=detailed.has(owner)
   if(d==='C'&&r.kind==='machinery'&&owner.startsWith('hull-')){
     add(r.id,r.name,r.kind,'detailed',owner,'PLAN-C and Shipbuilder 1911 figs. 129 and 130','B',r.bb,r.A,'plan machinery footprint','not a room','Hull supplies the fitting. No walkable interior.')
     continue
   }
   if(!s&&!live)continue
   if(!s&&['casing','vent','fan trunk','scrap','lift','liftwell','hatch'].includes(r.kind))continue
   const name=corrected[r.id]||({'D-u64':"baker's shop",'G-stair9':'stair to mail room'})[r.id]||s?.name||r.name||p?.name||r.kind
   const test=c.joined||c
   const access=!s||r.cat==='stair'?'unverified':(test.failures.some(f=>f.id===r.id)?'blocked':'walked')+(c.joined?' joined':' standalone')
   const source=d==='B'?s?.src||'Titanic B plan, Chirnside p.3':d==='BOAT'?s?.src||plate:plate
   const notes=[]
   if(corrected[r.id]&&!revised)notes.push('Plan correction. Frozen label: '+s?.name)
   if(['O-u505','O-u536'].includes(r.id))notes.push('Not a room. Frozen navigation target only')
   if(r.id==='O-126')notes.push('Plate fold divides the trace of O-122')
   if(['E-1','E-2','G-2'].includes(r.id))notes.push('Closed store. No confirmed entrance')
   if(access.startsWith('blocked')&&['G-54','G-55','G-56','G-59','G-u55'].includes(r.id))notes.push('No verified route to the machinery platform')
   if(r.id==='F-s457')notes.push('PLAN-F pixels 5850 to 5875, 434 to 463. Middle of three compartments beside F-141 at the corrected 303 ft bulkhead. Door inferred. No legible WC label.')
   if(/no stair built/.test(name))notes.push('The floor is present. This mark has no separate flight in the plain layer')
   if(/not named|not read|unknown|unread|unidentified/i.test(name))notes.push('Use or label unresolved')
   if(r.id==='A-u48'||r.id==='A-76')notes.push('Combined trace includes neighbouring circulation')
   if(r.id==='BOAT-survey1'||r.id==='A-u1')notes.push('Open deck')
   if(r.id==='B-survey24')notes.push('Connected passages, not one rectangular room')
   if(r.id==='D-261'||r.id==='D-288')notes.push('Plan exceeds the fitted shell. Closed.')
   add(r.id,name,r.kind,s?'plain':'detailed',s?.zone||owner,source,s?.conf||'B',r.bb,r.A,'trace polygon before shell clipping',access,notes.join('. '),s?r.floorArea:null)
 }
 for(const p of plan.rooms){
   if(ids.has(p.id)||merged.has(p.id)||['vent','casing','boiler','hatch'].includes(p.kind))continue
   if(d==='BOAT'){
     if(['BOAT-53','BOAT-60','BOAT-61'].includes(p.id))addPlate(p,'stair-boat')
     else if(['BOAT-73','BOAT-98','BOAT-99','BOAT-100','BOAT-101'].includes(p.id))addPlate(p,'','Olympic plate only. Verify against Titanic roof and casing records.')
     continue
   }
   if(d==='B'){
     if(['B-1','B-2','B-13','B-252','B-253'].includes(p.id))addPlate(p,'','Outside the Titanic cabin survey. Verify against exterior and Titanic plans.')
     continue
   }
   if(groups[p.id]||CLOSED[d]?.[p.id])continue
   if(p.name==='space not named'&&Math.min(p.x1-p.x0,p.y1-p.y0)<2)continue
   const r=R.sp.find(s=>s.id===p.id)
   if(r?.cat==='void'&&/bunker|casing|recess|engine|boiler|trunk/i.test(p.name))continue
   if(/shaft|tank|insulation|ventilator|uptake|fan trunk|hatch|casing|chain pipe|double bottom/i.test(p.name))continue
   if(p.kind==='room'&&p.name==='space not named'&&p.area_ft2<8)continue
   addPlate(p,r?.by||'',r?.cat==='void'?'No platform confirmed over machinery':r?.cat==='solid'?'Closed in the plain layer':'No separate room in this export')
 }
 for(const [id,title,zone,bb] of ({
  A:[['A-corridor','First class corridor','adeck-corridor',[340,412,10.8,16.54]]],
  B:[['B-forward-stair','Forward Grand Staircase','stair-BC',[291,340,-28,28]]],
  D:[['D-entrance','First class entrance','ddeck-entrance',[280.2,314.1,-45.7,45.7]]]
 }[d]||[])){
   add(id,title,'circulation',detailed.has(zone)?'detailed':'missing',zone,plate+' and src/plain/detailed.json','D',bb,null,'zone envelope only','unverified','Use the detailed floor plan for fitting')
 }
}
for(const [d,c] of Object.entries(coverage)){
 const plain=rows.filter(r=>r[0]===d&&r[4]==='plain')
 if(plain.length!==c.spaces.length)throw Error('Space count differs on '+d)
 const tested=plain.filter(r=>r[16]!=='unverified'),test=c.joined||c
 if(tested.length!==test.rooms||tested.filter(r=>r[16].startsWith('walked')).length!==test.walked)throw Error('Walk count differs on '+d)
 for(const r of tested)if(!(Number(r[18])>0))throw Error('Empty floor '+r[1])
}
for(const id of Object.values(groups))if(!ids.has(id))throw Error('Missing group representative '+id)
writeFileSync(ROOT+(lower?'parts/plain/lower-test/rooms.csv':'parts/plain/rooms.csv'),[fields,...rows].map(row=>row.map(quote).join(',')).join('\n')+'\n')
console.log(rows.length,counts)
