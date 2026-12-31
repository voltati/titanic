// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {World,collider,ship,coords,doorPose,height} from '../../viewer/physics.ts'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
import {readFileSync} from 'node:fs'
import {S} from './rooms.mjs'
const j=await joinedModel(),world=new World(),ft=.3048
world.solids.add(j.solid)
const loader=new GLTFLoader().register(()=>({name:'noTexture',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const z=j.zones.find(z=>z.id==='plain-S6-C')
const g=(await loader.parseAsync(Uint8Array.from(readFileSync(j.root+'/'+z.full)).buffer,'')).scene
let leaves=0,passed=0
g.traverse(m=>{
 if(!m.userData.door)return
 const [x,y]=coords(m.position).map(q=>q/ft)
 if([654.8,662.7,715.1].some(c=>Math.abs(Math.abs(x-c)-1.325)<.01)&&Math.abs(y)>24){
  doorPose(m,1);world.solids.add(collider(m));leaves++
 }
})
for(const x of [654.8,662.7,715.1])for(const side of [-1,1])for(const dir of [-1,1]){
 const y=side*(x>700?24.5:side>0?30:30.2)
 const p=v=>ship([x*ft,v*ft,S.deckZ('C',x,v)*ft])
 world.teleport(p(y-dir*2.35))
 const end=p(y+dir*2.35)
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
console.log(j.files.length,'collision files',leaves,'leaves',passed,'of 12')
if(leaves!==6||passed!==12)process.exitCode=1
