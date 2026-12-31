// SPDX-License-Identifier: GPL-3.0-or-later
// Feet in ship axes. Inspect the exported faces, including transformed leaves.
// Cabin kit placements are proposals and are counted separately.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {Vector3,MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
import {J,S,KEY} from './rooms.mjs'
import {Room} from '../kit/room.mjs'
import {hullY} from '../hull/model.mjs'
const folder=process.argv[2]||'export/plain',out=process.argv[3]||'parts/plain/check/aft-shell.csv'
const loader=new GLTFLoader().register(()=>({name:'noTexture',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const cache=new Map()
async function load(path){
 if(!cache.has(path))cache.set(path,(await loader.parseAsync(Uint8Array.from(readFileSync(path)).buffer,'')).scene)
 return cache.get(path)
}
const rows=['deck,mode,part,samples,outside,max_ft,x_ft,y_ft,z_ft'],ft=.3048
function inspect(d,mode,name,m,transform){
 const p=m.geometry.attributes.position,idx=m.geometry.index
 let n=0,bad=0,max=-Infinity,at=[]
 const test=([x,y,z])=>{
  if(x<800)return
  n++
  const diff=Math.max(Math.abs(y)-hullY(x,z),x-S.sternX(z))
  if(diff>.0002)bad++
  if(diff>max){max=diff;at=[x,y,z]}
 }
 const pts=[]
 for(let i=0;i<p.count;i++){
  const q=new Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
  let a=[q.x/ft,-q.z/ft,q.y/ft]
  if(transform)a=transform(a)
  pts.push(a);test(a)
 }
 if(!n)return
 if(!transform&&!m.userData.door)for(let i=0;i<(idx?.count??p.count);i+=3){
  const tri=[0,1,2].map(j=>pts[idx?idx.getX(i+j):i+j])
  if(tri.every(p=>p[0]<800))continue
  test(tri[0].map((v,k)=>(v+tri[1][k]+tri[2][k])/3))
  for(let j=0;j<3;j++){
   const a=tri[j],b=tri[(j+1)%3]
   const count=Math.ceil(Math.hypot(...a.map((v,k)=>v-b[k]))/.5)
   for(let l=1;l<count;l++)test(a.map((v,k)=>v+(b[k]-v)*l/count))
  }
 }
 rows.push([d,mode,name,n,bad,...[max,...at].map(v=>v.toFixed(5))].join(','))
}
for(const d of Object.values(KEY)){
 for(const mode of ['full','light','collision']){
  const file=folder+'/plain-S7-'+d+'-'+mode+'.glb'
  if(!existsSync(file))continue
  const scene=await load(file);scene.updateMatrixWorld()
  scene.traverse(m=>{
   if(!m.isMesh)return
   if(m.userData.door){
    const base=m.quaternion.clone()
    for(let i=0;i<=9;i++){
     m.quaternion.copy(base);m.rotateY(m.userData.swing*Math.PI/180*i/9);m.updateMatrixWorld()
     inspect(d,mode,m.name+'@'+i,m)
    }
   }else inspect(d,mode,m.name,m)
  })
 }
 if(!['C','D','E','F','G'].includes(d))continue
 for(const r of J('parts/kit/placements/'+d+'.json').rooms){
  // The kit builder can recheck held placements before lifting a hold.
  if(r.hold && !process.argv.slice(4).includes('--inspect-held')){
   console.log('Skipped held kit room',r.id)
   continue
  }
  const room=new Room(r.id,d)
  for(const [i,t] of r.items.entries()){
   if(t.x<790||!/^berth|^bed-/.test(t.part))continue
   const scene=await load('parts/kit/glb/'+t.part+'-full.glb');scene.updateMatrixWorld()
   const [u,v,w]=room.basis(t.x,t.y,t.rot),origin=[t.x,t.y,room.z(t.x,t.y)]
   scene.traverse(m=>{if(m.isMesh)inspect(d,'kit',r.id+'_'+i+'_'+t.part,m,([a,b,c])=>origin.map((q,k)=>q+a*u[k]+b*v[k]+(c+t.h)*w[k]))})
  }
 }
}
writeFileSync(out,rows.join('\n')+'\n')
for(const line of rows.slice(1))if(+line.split(',')[4])console.log(line)
