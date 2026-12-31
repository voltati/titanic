// SPDX-License-Identifier: GPL-3.0-or-later
// Contains only kit furniture and applied relief. Private backdrop files are copies.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {Room,ship} from './room.mjs'
import {P,S} from './registry.mjs'
import {relief} from './pilot-parts.mjs'
import {geometry} from './place.mjs'
import {rooms} from '../plain/rooms.mjs'
import {parse,survey} from '../../viewer/glb.mjs'
const dir='parts/kit/pilot/',V=dir+'public/',ft=.3048,save=(name,t)=>fs.writeFileSync(name,JSON.stringify(t,null,2))
fs.mkdirSync(V,{recursive:true})
const C=rooms('C'),r=geometry('C',C,'C-71',{hull:[.28,.3]})
const [[X,Y],[A]]=r.poly,D=r.doors.find(d=>d.to==='C-64'),B=r.doors.find(d=>d.to==='C-74')
if(!D||!B||r.doors.length!==2||A!==215.604||X!==206.925||Y!==32.025)throw Error('reconcile C-71 again')
const R=new Room('pilot71','C')
// The partitions are plumb. Keep the end posts parallel to them and set
// the rails parallel to the deck. This changes neither plan dimension.
const put=(id,x,y,rot,h=0,src='The Shipbuilder, Fig 106, C 15. Location on Titanic inferred.')=>{
 const fit=/^(cot-|pilot-(pullman|wash|wardrobe))/.test(id)
 const original=R.basis
 if(fit)R.basis=()=>{const a=rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [[c,s,0],[-s,c,0],[0,0,1]]}
 R.put(id,x,y,rot,h,{placeConf:'D',placeSrc:src})
 R.basis=original
 if(fit){
  const a=rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  for(const list of [R.full,R.light,R.col]){
   const n=list.at(-1),m=structuredClone(n.mesh)
   for(const g of Object.values(m.parts)){
    for(let i=0;i<g.pos.length;i+=3){
     const u=g.pos[i],v=g.pos[i+1],xx=x+c*u-s*v,yy=y+s*u+c*v
     g.pos[i+2]+=R.z(xx,yy)-R.z(x,y)
     const dx=R.z(xx+.5,yy)-R.z(xx-.5,yy),dy=R.z(xx,yy+.5)-R.z(xx,yy-.5)
     const l=g.nor[i+2]
     g.nor[i]-=l*(c*dx+s*dy);g.nor[i+1]-=l*(c*dy-s*dx)
     const norm=Math.hypot(g.nor[i],g.nor[i+1],l)||1
     for(let j=0;j<3;j++)g.nor[i+j]/=norm
    }
   }
   n.mesh=m
  }
 }
}
const seen='Olympic, Fig 111. Position projected onto the C 15 plan. Titanic fit unconfirmed.'
put('cot-inner',X+.063,Y+.065,0)
put('pilot-pullman',X+.065,Y+.006,0)
put('pilot-dresser',X+.065,36.54,-90)
put('pilot-lamp',X+1.07,36.17,-90,2.317,seen)
put('pilot-chair',X+2.69,37.96,-134,0,seen)
put('pilot-wardrobe',X+1.066,43.98,180)
put('cot-outer-m',X+2.118,44.08,180)
put('pilot-wash',A-.069,39.58,90)
R.lining('Forward panel mouldings','D',seen,p=>relief(p,X,D.p0[1]))
for(const list of [R.full,R.light])for(const a of list){
 a.extras.size_conf='D'
 if(!a.extras.part)Object.assign(a.extras,{type_conf:'B',place_conf:'D',part:'forward-trim'})
}
const base='kit-c71',result=R.write(V,base)
const zones=[],lights=R.lights,hashes={}
const M=a=>a.map(x=>+(x*ft).toFixed(5))
const zone=(id,bounds,extra={})=>zones.push({id,deck:'C',bounds:bounds.map(M),full:id+'-full.glb',light:id+'-light.glb',collision:id+'-collision.glb',...extra})
zone(base,[[206,31,67],[216,45,76]],{detail:'plain'})
for(const form of ['full','light']){
 const g=parse(result[form].file),s=survey(g)
 console.log(form,s)
 for(const n of g.json.nodes){
  const tri=g.json.meshes[n.mesh].primitives.reduce((t,p)=>t+g.json.accessors[p.indices].count/3,0)
  console.log(n.name,tri,g.json.meshes[n.mesh].primitives.length)
 }
 if(s.triangles>(form==='full'?25000:3000)||s.calls>15||s.ungraded)throw Error('budget or metadata')
}
// Snapshot plain for the sight line. The visitor walk uses the original exported leaves.
function pose(src,dst){
 const {json,bin}=parse(src)
 const door=json.nodes.find(n=>n.name==='door C-71'&&Math.abs(n.translation[0]/ft-206.8)<.01)
 if(!door||door.extras.swing!==90)throw Error('check C-64 opening')
 const a=Math.atan2(door.rotation[1],door.rotation[3])+Math.PI/4
 door.rotation=[0,Math.sin(a),0,Math.cos(a)]
 door.extras.previewPose='Open for Fig 111 only'
 delete door.extras.door
 const js=Buffer.from(JSON.stringify(json)),len=Math.ceil(js.length/4)*4
 const b=Buffer.alloc(28+len+bin.length,32);b.write('glTF');b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(len,12);b.write('JSON',16);js.copy(b,20);b.writeUInt32LE(bin.length,20+len);b.write('BIN\0',24+len);bin.copy(b,28+len)
 fs.writeFileSync(dst,b)
}
for(const id of ['plain-S2-C','hull-S2-C']){
 const tag='preview-'+id
 for(const form of ['full','light','collision']){
  const src='export/'+id.split('-')[0]+'/'+id+'-'+form+'.glb',dst=V+tag+'-'+form+'.glb'
  hashes[src]=createHash('sha256').update(fs.readFileSync(src)).digest('hex')
  if(form==='full'&&id.startsWith('plain'))pose(src,dst)
  else fs.copyFileSync(src,dst)
 }
 zone(tag,[[202,29,66],[218,46,77]],id.startsWith('plain')?{detail:'plain'}:{outside:true})
}
for(const z of zones)z.neighbours=zones.filter(q=>q!==z).map(q=>q.id)
for(const zone of JSON.parse(fs.readFileSync('parts/plain/zones-C.json')))for(const [x,y,z,cd] of zone.lamps)if(x>192&&x<219&&y>20)lights.push([...M([x,y,z]),cd])
const spot=(x,y,h=0)=>M([x,y,ship.deckZ('C',x,y)+h])
save(V+'pilot.json',{mock:false,hull:true,note:'Private C 15 photo check. Preview backdrop only.',deckLevels:{C:20.019},zones,lights,links:[],places:[['C','Cabin C 15',...spot(211.5,37),0]],plans:{}})
save(dir+'layout.json',{id:'C-71',poly:r.poly,doors:r.doors,lights:r.ports,items:R.log,hashes})
const shot=(name,camera)=>({camera,mode:'normal',size:'1160x864',out:dir+name+'.png'})
save(dir+'jobs.json',[shot('render',JSON.parse(fs.readFileSync(dir+'camera.json')).camera),shot('aft',{position:spot(208.93,38.52,1.65/ft),target:spot(215.3,37,3.8),fovY:72}),shot('side',{position:spot(212.25,34.9,1.65/ft),target:spot(211.55,43,3.8),fovY:68}),shot('entrance',{position:spot(207.45,39.85,1.65/ft),target:spot(211.85,35.35,3.3),fovY:70})])
