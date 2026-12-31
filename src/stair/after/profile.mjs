// SPDX-License-Identifier: GPL-3.0-or-later
// Follow viewer/release-3/profile.mjs on an isolated build. Each position gets a full sweep.
import {open} from '../../../viewer/browser.mjs'
import {build} from '../../../viewer/node_modules/vite/dist/node/index.js'
import {readFileSync as read, writeFileSync as save, symlinkSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
process.chdir('viewer')
const D='../parts/stair/after/', mode=process.argv[2]||'base', out=D+'view-'+mode
if(!['base','near','actual'].includes(mode))throw Error(mode)
const rule="  if (/^(after-[ABC]|forward-[A-F]|aft-[C-G])$/.test(id)) return distance < (wasFine ? 2 : 1) || openDoor"
let applied=false
await build({logLevel:'error',plugins:[{name:'stairTrial',enforce:'pre',transform(s,id){
 if(!id.endsWith('/detail.ts')||mode==='actual')return
 applied=true
 s=s.split('\n').filter(l=>!l.includes('after-[ABC]')).join('\n')
 if(mode==='near')s=s.replace("  if (id === 'stair-lifts')",rule+"\n  if (id === 'stair-lifts')")
 if(mode==='near'&&!s.includes(rule))throw Error('missing fine detail trial')
 return s
}}],build:{outDir:out,emptyOutDir:true,copyPublicDir:false}})
if(!applied&&mode!=='actual')throw Error('missing detail.ts')
for(const k of ['sheet','fonts','ship','ship-manifest.json','sources.json']){
 const src=(['ship','ship-manifest.json'].includes(k)?D:'')+'public/'+k
 if(existsSync(src))symlinkSync(resolve(src),out+'/'+k)
}
const pts=Object.values(JSON.parse(read(D+'state.json')).routes).flat()
const b=await open({width:640,height:360,extra:{build:out}})
try{
 await b.go('?data=ship-manifest')
 await b.page.click('#aboard')
 const rows=await b.page.evaluate(async pts=>{
 const {world,zones,cam,T,state,scene}=app
 state.manual=true
 const out=[]
 for(const [i,[x,y,z]] of pts.entries()){
   world.feet.set(x,z,-y)
   await zones.settle(world.feet)
   cam.position.set(x,z+1.65,-y)
   scene.updateMatrixWorld()
   zones.show(cam.position)
   for(let az=0;az<360;az+=15)for(const pitch of [-30,0,30]){
     cam.rotation.set(pitch*Math.PI/180,az*Math.PI/180,0,'YXZ')
     cam.updateMatrixWorld()
     const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),T.WebGLCoordinateSystem,cam.reversedDepth)
     const counts=[]
     for(const [id,e] of zones.active){
       if(!e.root.visible)continue
       let n=0,c=0
       e.root.traverseVisible(o=>{
        if(!o.isMesh||o.frustumCulled&&!frustum.intersectsObject(o))return
        n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);c++
       })
       if(n)counts.push([id,e.mode,n,c])
     }
     const groups=new Set(counts.map(a=>a[0].match(/^(after-[ABC]|forward-[A-F]|aft-[C-G])$/)?.[1]?.split('-')[0]).filter(Boolean))
     out.push({i,position:[x,y,z],az,pitch,groups:groups.size,triangles:counts.reduce((s,q)=>s+q[2],0),calls:counts.reduce((s,q)=>s+q[3],0),counts:counts.sort((a,b)=>b[2]-a[2])})
   }
 }
 return {out,failed:[...zones.failed]}
 },pts)
 save(out+'-counts.json',JSON.stringify(rows))
 console.log(mode,rows.failed,b.problems,pts.length,rows.out.length)
 if(rows.failed.length||b.problems.length)process.exitCode=1
 for(const n of [1,2,3]){
  const sub=rows.out.filter(x=>x.groups>=n)
  if(!sub.length)continue
  const peak=sub.sort((a,b)=>b.triangles-a.triangles)[0]
  console.log(n,sub.length,peak.i,peak.position,peak.az,peak.pitch,peak.triangles,peak.calls,Math.max(...sub.map(r=>r.calls)),JSON.stringify(peak.counts.slice(0,8)))
 }
}finally{await b.close()}
