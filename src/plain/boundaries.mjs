// SPDX-License-Identifier: GPL-3.0-or-later
import {J,ROOT} from './rooms.mjs'
import {writeFileSync} from 'node:fs'
const K=J('src/stair/dims.json'),x=K.X0,w=K.well_y,u=K.D.well_u
const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]]
const local=P=>P.map(([a,b])=>[+(x+a).toFixed(3),b])
const list=[]
const add=(zone,deck,name,polygon,source)=>list.push({zone,deck,name,polygon,source})
const src='src/stair/build.js and src/stair/dims.json'
for(const d of ['D','C','B','A'])add('stair-lifts',d,'Lift shaft walls',local(rect(-13.22,-5.98,-9.95,9.95)),src)
for(const d of ['B','C'])add('stair-BC',d,'Landing perimeter',J('src/plain/detailed.json')[d].find(r=>r.by==='stair-BC'&&r.outline).outline,src)
add('stair-D','D','Entrance hall floor around lower opening',local([[-.5,-18.2],[-.5,-w],[-13.75,-w],[-13.75,w],[-.5,w],[-.5,20.3],[-25,20.3],[-25,-18.2]]),src)
for(const d of ['D','C'])add('stair-D',d,'Grand Staircase flight and upper opening',local([[-5.7,-w],[u-1.1,-w],[u,-8.9],[u,8.9],[u-1.1,w],[-5.7,w]]),src)
add('ddeck-saloon','D','Port pantry return',[[482.7,-45.2],[482.7,-10.6]],'src/ddeck/saloon.js after wall')
add('ddeck-saloon','D','Starboard pantry return',[[482.7,10.4],[482.7,45.2]],'src/ddeck/saloon.js after wall')
for(const d of ['BOAT','A','D'])for(const r of J('src/plain/detailed.json')[d]){
 if(r.outline||r.clear)add(r.by,d,'Plain layer reservation',r.outline||rect(...r.clear),'src/plain/detailed.json')
}
for(const [zone,plain,name,box,h] of [
 ['ddeck-entrance','plain-S2-D','Stair 19 port well guard',[297.95,306.35,-22.40,-18.90],3.21],
 ['ddeck-entrance','plain-S3-D','Stair 19 after guard',[306.20,306.40,-22.35,-18.95],3.21],
 ['ddeck-entrance','plain-S2-E','Stair 19 upper handrail',[297.99,306.12,-22.32,-18.98],2.52],
 ['ddeck-entrance','plain-S3-E','Stair 63 upper handrail',[308.93,314.62,-10.06,10.06],2.55],
 ['ddeck-reception','plain-S3-E','Stair 63 opening at reception',[313.1,314.62,-10.06,10.06],2.55],
 ['stair-D','plain-S3-E','Stair 63 upper handrails and guards',[308.93,314.62,-9.55,9.55],2.55],
 ['ddeck-saloon','plain-S4-D','Pantry return port',[482.58,482.7,-10.36,-10.1],10.37],
 ['ddeck-saloon','plain-S4-D','Pantry return starboard',[482.58,482.7,9.95,10.22],10.37]
])list.push({zone,plain,deck:'D',name,polygon:rect(...box),height_ft:[0,h],source:name.includes('Pantry')?'PLAN-D, src/ddeck/saloon.js after wall':'PLAN-D, records/openings.json, src/plain/flights.mjs',part:plain+(name.includes('Pantry')?'-wall':'-stair'),collision:plain+'-collision'})
writeFileSync(ROOT+'parts/plain/shared-boundaries.json',JSON.stringify({units:'ship feet',axes:'X aft, Y starboard',purpose:'Named interfaces for inspection. No automatic exclusion of face or ray hits.',boundaries:list},null,2)+'\n')
