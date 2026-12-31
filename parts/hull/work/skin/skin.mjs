// SPDX-License-Identifier: GPL-3.0-or-later
// For each interior triangle, find the maximum transverse excess over each
// overlapping plating triangle in XZ. The difference is affine on the
// clipped polygon, so the extremum occurs at a clipped vertex.
import {readFileSync as file,readdirSync as ls,writeFileSync as save} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Vector3} from '../../../../viewer/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {meshes} from '../../../exterior-rigging/glb.mjs'
const {build,hullY,S}=await import(pathToFileURL(resolve(process.env.SKIN_ROOT||'.','src/hull/model.mjs')))
const [plain,dir,hull='parts/hull/export',select='']=process.argv.slice(2)
const loader=new GLTFLoader().register(()=>({name:'noTexture',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const ft=.3048,tol=.0002,bin=x=>Math.floor(x/2),tag=(x,z)=>x*128+z
function clip(P,s){
 let A=s.c
 for(const B of [s.a,s.b,s.c]){
  const u=(B[0]-A[0])*s.sgn,v=(B[2]-A[2])*s.sgn
  let L=P.at(-1),d=u*(L[2]-A[2])-v*(L[0]-A[0])
  const R=[]
  for(const Q of P){
   const f=u*(Q[2]-A[2])-v*(Q[0]-A[0])
   if((d>=0)!==(f>=0)){const t=d/(d-f);R.push([L[0]+t*(Q[0]-L[0]),L[1]+t*(Q[1]-L[1]),L[2]+t*(Q[2]-L[2])])}
   if(f>=0)R.push(Q)
   L=Q;d=f
  }
  if(!R.length)return R
  P=R;A=B
 }
 return P
}
function grid(lod){
 const bins=new Map(),coll=lod==='collision'?build('coll'):null
 let ns=0,flat=0
 for(const {P,I,name} of meshes(s=>s.endsWith(coll?'-collision':'-shell'),lod,pathToFileURL(resolve(hull)+'/'))){
  const id=name.replace(/-(shell|collision)$/,'')
  let limit=I.length
  if(coll){
   const first=coll.get(id)[0]
   if(!first.name.endsWith('-shell'))continue
   limit=0
   for(const p of Object.values(first.mesh.parts))for(const i of p.idx){
    const q=P[I[limit++]]
    for(let k=0;k<3;k++)assert(Math.abs(q[k]-p.pos[i*3+k])<.00006,id)
   }
  }
  for(let n=0;n<limit;n+=3){
   ns++
   const a=P[I[n]],b=P[I[n+1]],c=P[I[n+2]],u=b[0]-a[0],v=b[2]-a[2],r=c[0]-a[0],t=c[2]-a[2],det=u*t-r*v
   if(Math.abs(det)<1e-12){flat++;continue}
   const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),z0=Math.min(a[2],b[2],c[2]),z1=Math.max(a[2],b[2],c[2])
   const dy=b[1]-a[1],cy=c[1]-a[1],side=Math.sign(a[1]+b[1]+c[1])||1
   const s={a,b,c,x0,x1,z0,z1,id,side,sgn:Math.sign(det),dx:(dy*t-cy*v)/det,dz:(u*cy-r*dy)/det,low:Math.min(side*a[1],side*b[1],side*c[1]),seen:0}
   for(let x=bin(x0);x<=bin(x1);x++)for(let z=bin(z0);z<=bin(z1);z++){
    const k=tag(x,z)
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push(s)
   }
  }
 }
 console.log(lod,ns,'plate triangles',flat,'edge-on')
 return bins
}
for(const lod of ['full','light','collision']){
 const bins=grid(lod)
 const dry=['file,part,face,ft,x,y,z,plate']
 let faces=0,vertices=0,over=0,missing=0,uncovered=0
 const rows=['file,part,vertices,faces,uncovered,uncovered_out,bad_faces,worst_ft,x,y,z,plate'],wrong=['file,part,face,ft,x,y,z,plate'],skips=['file,part,vertex,ft,x,y,z']
 const zones=process.env.SKIN_JOINED?JSON.parse(file(plain+'/ship-manifest.json')).zones.filter(z=>z.source!=='hull'):null
 const files=zones?zones.map(z=>z[lod]):ls(plain).filter(f=>f.endsWith('-'+lod+'.glb')&&f.includes(select))
 if(!select)assert.equal(zones?zones.filter(z=>z.source==='plain').length:files.length,68)
 for(const f of files){
  const scene=(await loader.parseAsync(Uint8Array.from(file(plain+'/'+f)).buffer,'')).scene
  scene.updateMatrixWorld(true)
  scene.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry,att=g.attributes.position,I=g.index?.array,n=I?.length??att.count
   let bad=0,hole=0,out=0,max=-Infinity,where=[],name=m.name.replaceAll(',','_')
   const P=Array.from({length:att.count},(_,i)=>{
    const v=new Vector3().fromBufferAttribute(att,i).applyMatrix4(m.matrixWorld)
    const x=v.x/ft,y=-v.z/ft,z=v.y/ft,side=Math.sign(y)||1
    vertices++
    let hit=false
    for(const s of bins.get(tag(bin(x),bin(z)))??[]){
     if(s.side!==side||s.x0>x||s.x1<x||s.z0>z||s.z1<z)continue
     const {a,b,c,sgn}=s
     if(((b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]))*sgn < -1e-10)continue
     if(((c[0]-b[0])*(z-b[2])-(c[2]-b[2])*(x-b[0]))*sgn < -1e-10)continue
     if(((a[0]-c[0])*(z-c[2])-(a[2]-c[2])*(x-c[0]))*sgn < -1e-10)continue
     hit=true;break
    }
    if(!hit){
     hole++;uncovered++
     const gap=Math.max(Math.abs(y)-hullY(x,z),x-S.sternX(z),S.stemX(z)-x)
     if(gap>tol){out++;missing++;skips.push([f,name,i,gap,x,y,z].join(','))}
    }
    return [x,y,z]
   })
   for(let i=0;i<n;i+=3){
    faces++
    const a=P[I?I[i]:i],b=P[I?I[i+1]:i+1],c=P[I?I[i+2]:i+2]
    const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),z0=Math.min(a[2],b[2],c[2]),z1=Math.max(a[2],b[2],c[2]),right=Math.max(a[1],b[1],c[1]),left=-Math.min(a[1],b[1],c[1])
    let worst=-Infinity,at,above=-Infinity,high
    for(let x=bin(x0);x<=bin(x1);x++)for(let z=bin(z0);z<=bin(z1);z++){
     const bucket=bins.get(tag(x,z))
     if(!bucket)continue
     for(const s of bucket){
      if(s.seen===faces||s.x0>x1||s.x1<x0||s.z0>z1||s.z1<z0)continue
      s.seen=faces
      if((s.side===1?right:left)<=s.low+Math.min(tol,max))continue
      const polygon=clip([a,b,c],s)
      // A face can be worst below the paint break yet over the limit
      // above it too. Split the clipped polygon at Z35 for the light test.
      if(lod==='light' && z0<35 && z1>35){
       const n=polygon.length
       for(let j=0;j<n;j++){
        const p=polygon[j],q=polygon[(j+1)%n]
        if((p[2]-35)*(q[2]-35)<0){
         const t=(35-p[2])/(q[2]-p[2])
         polygon.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,35])
        }
       }
      }
      for(const q of polygon){
       const gap=(q[1]-s.a[1]-s.dx*(q[0]-s.a[0])-s.dz*(q[2]-s.a[2]))*s.side
       if(lod==='light'&&z1>35&&q[2]>=35&&gap>above){above=gap;high=[...q,s.id]}
       if(gap>worst){worst=gap;at=[...q,s.id]}
      }
     }
    }
    if(above>tol)dry.push([f,name,i/3,above,...high].join(','))
    if(worst>tol){bad++;over++;wrong.push([f,name,i/3,worst,...at].join(','))}
    if(worst>max){max=worst;where=at}
   }
   rows.push([f,name,P.length,n/3,hole,out,bad,max,...where].join(','))
  })
 }
 if(lod==='light')save(dir+'/light-above.csv',dry.join('\n')+'\n')
 console.log(lod,{files:files.length,vertices,faces,over,uncovered,missing})
 for(const [suffix,lines] of Object.entries({rows,wrong,skips}))save(dir+'/'+lod+'-'+suffix+'.csv',lines.join('\n')+'\n')
}
