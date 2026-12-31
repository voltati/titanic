// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the project root. Only the shot uses a posed copy of the connecting door.
import fs from 'node:fs'
import {load} from '../../viewer/world.ts'
import {World,collider,ship,eye,coords,doorPose,radius,height} from '../../viewer/physics.ts'
import {Door} from '../../viewer/zones.ts'
import {hullY,S} from '../hull/model.mjs'
import {triangles} from '../../viewer/glb.mjs'
process.chdir('parts/kit/pilot')
const ft=.3048, W=new World(),doors=[],report={eye,radius,height,doors:[],route:[],sweeps:[],clashes:[]}
const place=(x,y)=>ship([x*ft,y*ft,S.deckZ('C',x,y)*ft])
const loc=o=>coords(o).map(t=>+(t/ft).toFixed(3))
const exportFile=(i,form)=>'../../../../export/plain/plain-S'+i+'-C-'+form+'.glb'
for(const file of [exportFile(1,'collision'),exportFile(2,'collision'),'kit-c71-collision.glb','preview-hull-S2-C-collision.glb'])W.solids.add(collider(await load(file)))
const start=place(192.1,27.75)
start.y=W.floor(start,.5,.5)
if(!isFinite(start.y))throw Error('floor missing')
W.teleport(start)
const kit=await load('kit-c71-full.glb'),solid=collider(kit)
const pieces=kit.children.map(p=>[p.name,collider(p)]),identity=kit.matrixWorld.clone().identity()
for(let i=0;i<pieces.length;i++){
 const [name,tree]=pieces[i]
 for(const [other,b] of pieces.slice(0,i))if(tree.intersectsGeometry(b.geometry,identity))report.clashes.push([other,name])
}
let gap=Infinity
triangles('public/kit-c71-full.glb',/./,pts=>{for(const pt of pts){const [x,y,z]=pt.map(v=>v/ft);gap=Math.min(gap,hullY(x,z)-y)}})
report.minShellFt=gap
for(const i of [1,2]){
 const s=await load(exportFile(i,'full'))
 s.updateMatrixWorld(true)
 if(i===2)for(const obj of s.children){
  if(obj.userData.door)continue
  obj.traverse(m=>{if(!m.isMesh)return
   const tree=collider(m)
   for(const [k,b] of pieces)if(tree.intersectsGeometry(b.geometry,identity))console.log('context',obj.name,m.name,k)
  })
 }
 s.traverse(n=>{
  if(!n.userData.door)return
  const [x,y]=loc(n.position)
  if(x<184||x>218||y<21||y>45)return
  const d=new Door(n,W)
  d.settle();doors.push(d)
  report.doors.push([n.name,x,y,d.leads])
  if(Math.abs(x-206.8)<.03&&y>40||Math.abs(x-213.339)<.03&&y>31){
   const hits=[],which={}
   for(let deg=0;deg<=90;deg++){
    doorPose(n,deg/90);n.updateWorldMatrix(true,true)
    n.traverse(m=>{if(m.isMesh&&solid.intersectsGeometry(m.geometry,m.matrixWorld)){hits.push(deg);for(const [k,b] of pieces)if(b.intersectsGeometry(m.geometry,m.matrixWorld))(which[k]??=[]).push(deg)}})
   }
   doorPose(n,0);n.updateWorldMatrix(true,true)
   report.sweeps.push({hinge:[x,y],hits,which})
  }
 })
}
console.log('fixed',report.clashes,gap,'sweeps',report.sweeps,'doors',report.doors)
const nearest=(x,y)=>doors.find(d=>{const [a,b]=loc(d.object.position);return Math.hypot(a-x,b-y)<.05})
function toggle(x,y){
 const d=nearest(x,y)
 if(!d||!d.leads)throw Error('missing door or floor at '+[x,y])
 const was=d.open
 d.toggle();d.animate(1,true);d.settle()
 if(was===d.open||!d.solid)throw Error('door blocked '+[x,y])
 report.route.push({hinge:[x,y],open:d.open})
}
function move(x,y){
 const target=place(x,y)
 for(let i=0;i<320;i++){
  const delta=target.clone().sub(W.feet).setY(0),l=delta.length()
  if(l<.025){report.route.push(loc(W.feet));return}
  W.step(delta.multiplyScalar(Math.min(.024,l)/l),1/60)
  if(!W.grounded||Math.abs(W.feet.y-target.y)>.23)throw Error('floor loss '+loc(W.feet))
 }
 throw Error('stuck '+loc(W.feet)+' toward '+[x,y])
}
const way=[[192.1,27.75],[197,27.85],[201,27.85],[205.5,29],[205.5,36],[205.5,40.05],[210.5,39.7],[211,36.5],[214.54,35.2],[214.54,30]]
const actions={1:[193.527,26.625],6:[206.8,41.325],9:[213.339,31.9]}
try{
 for(let i=0;i<way.length;i++){if(actions[i])toggle(...actions[i]);move(...way[i])}
 for(let i=way.length-2;i>=0;i--){move(...way[i]);if(actions[i+1])toggle(...actions[i+1])}
 report.roundTrip=true
}finally{
 fs.writeFileSync('walk.json',JSON.stringify(report,null,2))
 console.log(report.route)
}
if(report.sweeps.length!==2||report.sweeps.some(d=>d.hits.length)||gap<0)throw Error('door or hull interference')
