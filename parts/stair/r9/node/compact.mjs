// SPDX-License-Identifier: GPL-3.0-or-later
// Finalize the visible GLBs. Meshoptimizer keeps existing vertices, hard edges and UV seams.
// Rebuild buffers independently per primitive because Baku shares attributes across materials.
import fs from 'node:fs'
import {MeshoptSimplifier as S} from '../../../../viewer/node_modules/meshoptimizer/index.js'
await S.ready
const [src,dest,tol='5.3']=process.argv.slice(2)
fs.mkdirSync(dest,{recursive:true})
const manifest=JSON.parse(fs.readFileSync(src+'/stair-manifest.json'))
let sum=0
for(const z of manifest.zones) for(const lod of ['full','light','collision']){
 const file=z[lod], out=dest+'/'+file
 if(lod==='collision'||z.id==='ext-boat'){fs.copyFileSync(src+'/'+file,out);continue}
 const b=fs.readFileSync(src+'/'+file), len=b.readUInt32LE(12), g=JSON.parse(b.toString('utf8',20,20+len))
 const oldA=g.accessors,oldV=g.bufferViews
 const bytes=v=>b.subarray(len+28+(v.byteOffset||0),len+28+(v.byteOffset||0)+v.byteLength)
 const data=i=>{const a=oldA[i],v=oldV[a.bufferView]; if(v.byteStride||a.byteOffset)throw Error('interleaved')
 return new ({5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType])(b.buffer,bytes(v).byteOffset,a.count*(+a.type.slice(-1)||1))}
 const blobs=[];let off=0,old=0,total=0,fixed=0,tiny=0
 g.accessors=[];g.bufferViews=[]
 function view(buf,target){
  const k=g.bufferViews.push({buffer:0,byteOffset:off,byteLength:buf.byteLength,target})-1
  const pad=(-buf.byteLength)&3
  blobs.push(Buffer.from(buf.buffer,buf.byteOffset,buf.byteLength),Buffer.alloc(pad));off+=buf.byteLength+pad;return k
 }
 function accessor(a,buf,ix){
  const d={...a,count:buf.length/(+a.type.slice(-1)||1),bufferView:view(buf,ix?34963:34962)}
  if(ix)d.componentType=buf instanceof Uint16Array?5123:5125
  if(d.min||d.max){
   const n=buf.length/d.count
   d.min=Array(n).fill(Infinity);d.max=Array(n).fill(-Infinity)
   buf.forEach((v,i)=>{d.min[i%n]=Math.min(d.min[i%n],v);d.max[i%n]=Math.max(d.max[i%n],v)})
  }
  return g.accessors.push(d)-1
 }
 for(const i of g.images??[])i.bufferView=view(bytes(oldV[i.bufferView]))
 for(const [k,m] of g.meshes.entries()){
  const ns=g.nodes.filter(n=>n.mesh===k),tag=ns[0].extras.label
  for(const p of m.primitives){
   let ix=new Uint32Array(data(p.indices));const pos=data(p.attributes.POSITION),nor=data(p.attributes.NORMAL)
   old+=ns.length*ix.length/3
   const detail=/clock panel/i.test(tag)
   if(lod==='full'&&ix.length>180&&!/screws/i.test(tag)&&/balustrade|column|finial|light|drops|clock|console|grille|dome|cherub|edging|nosing|lift gate|newel|moulding|bead|carved|fascia|panelling|pilaster|pier|bowl/i.test(tag)){
    const close=z.id==='stair-A'||z.id==='stair-boat'
    const mm=detail?1.35:/cherub/i.test(tag)?.5:/console/i.test(tag)&&close?1.6:/ironwork/.test(tag)?(close?1.06:2.35):/finial/.test(tag)&&close?.7:/bronze husks/.test(tag)&&close?2.3:/column/i.test(tag)&&close?3.5:+tol
    ;[ix]=S.simplify(ix,pos,3,Math.floor(ix.length/12)*3,mm/1000,['ErrorAbsolute'])
   }
   const map=new Map(),orig=[],hard=new Map(),idx=[]
   for(let i=0;i<ix.length;i+=3){
    const a=ix[i]*3,j=ix[i+1]*3,h=ix[i+2]*3
    const x=pos[j]-pos[a],y=pos[j+1]-pos[a+1],w=pos[j+2]-pos[a+2],u=pos[h]-pos[a],v=pos[h+1]-pos[a+1],r=pos[h+2]-pos[a+2]
    const X=y*r-w*v,Y=w*u-x*r,Z=x*v-y*u,L=Math.hypot(X,Y,Z)
    if(!L){tiny++;continue}
    const dot=o=>X*nor[o]+Y*nor[o+1]+Z*nor[o+2],split=dot(a)+dot(j)+dot(h)<=0
    if(split)fixed++
    for(let n=i;n<i+3;n++){
     let t=map.get(ix[n])
     if(split||t===undefined){t=orig.push(ix[n])-1;if(split)hard.set(t,[X/L,Y/L,Z/L]);else map.set(ix[n],t)}
     idx.push(t)
    }
   }
   if(!idx.length)throw Error('empty '+tag)
   total+=ns.length*idx.length/3
   p.indices=accessor(oldA[p.indices],orig.length>65535?Uint32Array.from(idx):Uint16Array.from(idx),true)
   for(const [key,id] of Object.entries(p.attributes)){
    const attr=data(id),n=+oldA[id].type.slice(-1),v=new Float32Array(orig.length*n)
    for(let j=0;j<orig.length;j++)for(let u=0;u<n;u++)v[j*n+u]=attr[orig[j]*n+u]
    if(key==='NORMAL')for(const [j,N] of hard)v.set(N,3*j)
    if(key==='TANGENT')for(const [j,[x,y,z]] of hard){
     const t=Math.abs(z)<.95?[-y,x,0]:[z,0,-x],l=Math.hypot(...t);v.set(t.map(s=>s/l),4*j)
    }
    p.attributes[key]=accessor(oldA[id],v)
   }
  }
 }
 if(lod==='full')sum+=total
 g.buffers[0].byteLength=off
 const j=Buffer.from(JSON.stringify(g)),pad=Buffer.alloc((-j.length)&3,32),h=Buffer.alloc(20),bh=Buffer.alloc(8)
 h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+j.length+pad.length+off,8);h.writeUInt32LE(j.length+pad.length,12);h.write('JSON',16)
 bh.writeUInt32LE(off);bh.write('BIN\0',4)
 fs.writeFileSync(out,Buffer.concat([h,j,pad,bh,...blobs]))
 console.log(file,old,total,'split normals',fixed,'zero area',tiny)
}
console.log('Full',sum)
fs.copyFileSync(src+'/stair-manifest.json',dest+'/stair-manifest.json')
