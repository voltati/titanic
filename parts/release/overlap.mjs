// SPDX-License-Identifier: GPL-3.0-or-later
// Test the joined plain triangles in feet against the detailed rooms on each deck.
// See parts/plain/overlaps.md. The deck above and below share the plate.
import {readFileSync} from 'node:fs'
import {triangles} from '../../viewer/glb.mjs'
import {Box3,Vector3,Triangle,ShapeUtils,Vector2} from '../../viewer/node_modules/three/build/three.module.js'
import {S,KEY,UP,DROP} from '../../src/plain/rooms.mjs'
const root=process.argv[2], read=f=>JSON.parse(readFileSync(f))
const {zones}=read(root+'/ship-manifest.json'), records=read(process.argv[3]||'src/plain/detailed.json')
const detail=zones.filter(z=>!['plain','hull'].includes(z.source)),plain=zones.filter(z=>z.source==='plain')
if(!plain.length||!detail.length) throw Error('missing plain or detailed zones')
const {boundaries}=read(process.argv[4]||'parts/plain/shared-boundaries.json')
const rooms=[]
for(const [d,entries] of Object.entries(records))for(const e of entries){
 if(!e.clear&&!e.box)continue
 if(e.box&&entries.some(q=>q.by===e.by&&q.clear))continue
 if(!detail.some(z=>z.id===e.by)) continue
 const [x,X,y,Y]=e.clear||e.box
 // The after face is at 482.7. The end stop behind the doors is in the pantry.
 const xmax=e.by==='ddeck-saloon'?482.7:X
 const h=UP[d]?S.deckZ(KEY[UP[d]],x,y)-S.deckZ(KEY[d],x,y)-DROP:9
 rooms.push({d:KEY[d],id:e.by,box:new Box3(new Vector3(x+.001,y+.001,.001),new Vector3(xmax-.001,Y-.001,h-.001))})
}
// Clip the intersecting part of each face. A rail can continue below the deck.
function clip(poly,distance){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],u=distance(a),v=distance(b)
  if(u>=0)out.push(a)
  if((u>=0)!==(v>=0))out.push(a.clone().lerp(b,u/(u-v)))
 }
 return out
}
function pieces(points){
 const p=points.map(([x,y])=>new Vector2(x,y))
 return ShapeUtils.triangulateShape(p,[]).map(indices=>indices.map(i=>p[i]))
}
function inside(poly,tri){
 for(let i=0;i<3;i++){
  const a=tri[i],b=tri[(i+1)%3]
  poly=clip(poly,p=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x))
 }
 return poly
}
for(const {zone:id,deck,polygon,plain,name} of boundaries){
 // The poop rooms are footprinted by their traced polygons. Their stair record is not room floor.
 if(plain||!['stair-D','stair-lifts','poop-S7-C'].includes(id)||/stair|well/.test(name))continue
 const d=KEY[deck], [x,y]=polygon[0],h=S.deckZ(KEY[UP[deck]],x,y)-S.deckZ(d,x,y)-DROP
 const box=new Box3().setFromPoints(polygon.flatMap(([u,v])=>[.001,h-.001].map(z=>new Vector3(u,v,z))))
 rooms.push({d,id,box,shape:pieces(polygon)})
}
for(const z of detail){
 const owner=z.id.split('-seats-')[0]
 if(!rooms.some(r=>r.id===owner))throw Error('Missing detailed footprint '+owner)
}
const exceptions=boundaries.filter(e=>e.plain)
for(const e of exceptions){
 const xs=e.polygon.map(p=>p[0]),ys=e.polygon.map(p=>p[1])
 if(new Set(xs).size!==2||new Set(ys).size!==2||e.polygon.length!==4||!e.part||e.height_ft?.length!==2)throw Error('Review exception '+e.name)
 e.bounds=new Box3(new Vector3(Math.min(...xs),Math.min(...ys),e.height_ft[0]),new Vector3(Math.max(...xs),Math.max(...ys),e.height_ft[1]))
}
const verified=new Set()
function listed(zone,id,d,node,k,v){
 for(const e of exceptions){
  if(e.plain!==zone||e.zone!==id||KEY[e.deck]!==d||!v.every(p=>e.bounds.containsPoint(p)))continue
  // Collision is one merged node. Require a matching named visible part first.
  if(k==='collision'){if(node===e.collision&&verified.has(e))return true;continue}
  if(node!==e.part)continue
  verified.add(e)
  return true
 }
 return false
}
let files=0, failures=0, allowed=0, contacts=0
for(const z of plain)for(const k of ['full','light','collision']){
 const tests=rooms.filter(({box:b,d})=>z.bounds[0][0]/.3048<b.max.x&&z.bounds[1][0]/.3048>b.min.x&&z.bounds[0][2]/.3048<S.deckZ(d,b.min.x,0)+b.max.z+1&&z.bounds[1][2]/.3048>S.deckZ(d,b.min.x,45)-1)
 const hits=new Map()
 files++
 let node
 triangles(root+'/'+z[k],{test(name){node=name;return true}},t=>{
 for(const {box,d,id,shape} of tests){
 if(t.every(p=>p[0]<box.min.x*.3048)||t.every(p=>p[0]>box.max.x*.3048)||t.every(p=>p[1]<box.min.y*.3048)||t.every(p=>p[1]>box.max.y*.3048))continue
 const v=t.map(([x,y,h])=>new Vector3(x/.3048,y/.3048,h/.3048-S.deckZ(d,x/.3048,y/.3048)))
 if(!box.intersectsTriangle(new Triangle(...v)))continue
 let cut=v
 for(const a of ['x','y','z']){
  cut=clip(cut,p=>p[a]-box.min[a])
  cut=clip(cut,p=>box.max[a]-p[a])
 }
 if(shape)cut=shape.flatMap(tri=>inside(cut,tri))
 if(!cut.length)continue
 // GLB positions are float32 metres. A face ending exactly on the
 // E lobby boundary rounds 0.000004662 ft into the reserved rectangle.
 if(id==='stair-lifts' && d==='E' && z.id==='plain-S2-E' && box.min.x===300.85 &&
    cut.every(p=>p.x<=Math.fround(box.min.x*.3048)/.3048)){
   contacts++
   continue
 }
 if(listed(z.id,id,d,node,k,cut)){allowed++;continue}
 const key=d+' '+id+' '+node,hit=hits.get(key)||{n:0,b:new Box3()}
 hit.n++;hit.b.union(new Box3().setFromPoints(cut));hits.set(key,hit)
 }
 })
 for(const [key,{n,b}] of hits){
 console.log(z.id,k,key,n,...[...b.min,...b.max].map(x=>x.toFixed(3)));failures++
 }
}
if(contacts)console.log('E lift faces ending on the stored X300.85 boundary',contacts)
console.log('files',files,'detailed zones',detail.length,'listed faces',allowed,'flagged groups',failures)
if(failures)process.exitCode=1
