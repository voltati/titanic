// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {World,collider,ship,coords,doorPose,height} from '../../viewer/physics.ts'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
import {readFileSync} from 'node:fs'
import {S,J} from './rooms.mjs'
const j=await joinedModel(),world=new World(),ft=.3048
world.solids.add(j.solid)
const loader=new GLTFLoader().register(()=>({name:'noTexture',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const z=j.zones.find(z=>z.id==='plain-S5-A')
const g=(await loader.parseAsync(Uint8Array.from(readFileSync(j.root+'/'+z.full)).buffer,'')).scene
let leaves=0,passed=0
g.traverse(m=>{
 if(!m.userData.door)return
 const [x,y]=coords(m.position).map(q=>q/ft)
 if(Math.abs(x-571.65)<.01&&Math.abs(y)>13){
  doorPose(m,1);world.solids.add(collider(m));leaves++
 }
})
for(const x of [571.65])for(const side of [-1,1])for(const dir of [-1,1]){
 const y=side>0?13.3:-13.2
 const p=v=>ship([v*ft,y*ft,S.deckZ('A',v,y)*ft])
 world.teleport(p(x-dir*2.35))
 const end=p(x+dir*2.35)
 let h=Infinity,reason='stuck'
 for(let i=0;i<140;i++){
   const d=end.clone().sub(world.feet).setY(0)
   if(d.length()<.025){reason='ok';passed++;break}
   h=Math.min(h,world.clearance(world.feet))
   if(h<height){reason='headroom';break}
   world.step(d.clampLength(0,1.45/60),1/60)
   if(!world.grounded){reason='floor';break}
 }
 console.log(x,y,dir,reason,h,coords(world.feet).map(v=>+(v/ft).toFixed(3)))
}
console.log(j.files.length,'collision files',leaves,'leaves',passed,'of 4')
if(leaves!==2||passed!==4)process.exitCode=1
import {Ray,Vector3,DoubleSide} from '../../viewer/node_modules/three/build/three.module.js'
for(const h of J('parts/hull/next-0700/records/openings.json').openings.filter(h=>['stair-aft-1st-A','stair-aft-1st-boat'].includes(h.id))){
 const below=h.deck==='A'?'B':'A'
 for(const [d,part] of [[h.deck,'floor'],[below,'ceil']]){
  const z=j.zones.find(z=>z.id==='plain-S5-'+d)
  const scene=(await loader.parseAsync(Uint8Array.from(readFileSync(j.root+'/'+z.full)).buffer,'')).scene
  const mesh=scene.getObjectByName(z.id+'-'+part)
  if(!mesh){console.log(d,part,'absent');continue}
  const tree=collider(mesh)
  let hits=0,probes=0,outer=0
  h.poly_ft.forEach(([a,b],i)=>{
    const [c,e]=h.poly_ft[(i+1)%h.poly_ft.length],l=Math.hypot(c-a,e-b)
    for(let k=0;k<Math.ceil(l*4);k++){
      const t=(k+.5)/Math.ceil(l*4)
      for(const sign of [-1,1]){
        const x=a+(c-a)*t-sign*.04*(e-b)/l,y=b+(e-b)*t+sign*.04*(c-a)/l
        const ray=new Ray(ship([x*ft,y*ft,(S.deckZ(h.deck,x,y)+.5)*ft]),new Vector3(0,-1,0))
        const hit=tree.raycastFirst(ray,DoubleSide,0,3*ft)
        if(sign===1){probes++;if(hit)hits++}else if(hit)outer++
      }
    }
  })
  console.log(d,part,{probes,hits,outer});if(hits)process.exitCode=1
 }
}
