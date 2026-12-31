// SPDX-License-Identifier: GPL-3.0-or-later
// node build.mjs SRC OUT   builds the stair zones from SRC/build.js and writes raw GLBs to OUT/raw. Materials and pictures come from the release 8 files.
import {register} from 'node:module';register('./loader.mjs',import.meta.url)
import fs from 'node:fs';import {resolve,join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url'
const ROOT=resolve(fileURLToPath(new URL('../../../..',import.meta.url))),[src,out]=process.argv.slice(2).map(p=>resolve(p)),BASE=join(ROOT,'parts/stair/lift-0500')
const {default:bpy,D,bulk}=await import('./bpy.mjs')
fs.mkdirSync(out+'/raw',{recursive:true})
const ship={read:p=>fs.readFileSync(p==='src/stair/dims.json'?src+'/stair/dims.json':/relief\.json$/.test(p)&&fs.existsSync(out+'/../tex/relief.json')&&!process.env.OLDTEX?out+'/../tex/relief.json':join(ROOT,p),'utf8'),write:(p,t)=>fs.writeFileSync(join(out,p.replace(/^parts\//,'')),t)}
globalThis.bulk=bulk;const ba={session:{reset(){},save(){}}}
let code=fs.readFileSync(src+'/build.js','utf8');const names=[]
code=code.replace(/^import (.+?) from '(.+?)';/gm,(m,what,from)=>{names.push([what,from]);return ''})
const env={fs:ship,params:{root:ROOT,liftE:true},ba,bulk}
for(const [what,from] of names){const m=await import(from==='bpy'?'bpy':pathToFileURL(resolve(src,from)).href)
  if(what.startsWith('*'))env[what.replace(/\* as /,'').trim()]=m;else if(what.startsWith('{'))for(const k of what.slice(1,-1).split(',')){const [x,y]=k.trim().split(' as ');env[y||x]=m[x]}else env[what.trim()]=m.default}
const base=f=>{const b=fs.readFileSync(join(BASE,f)),n=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+n));return{g,bin:b.subarray(28+n)}}
// the release 8 figure, for the check of this pipeline against the old build
env.oldCherub=(name,z)=>{const {g,bin}=base('stair-A-full.glb'),n=g.nodes.find(n=>/^Cherub_figure/.test(n.name)),p=g.meshes[n.mesh].primitives[0],rd=(i,T)=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView];const u=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);return new T(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength))};
  const P=rd(p.attributes.POSITION,Float32Array),ix=g.accessors[p.indices].componentType===5123?rd(p.indices,Uint16Array):rd(p.indices,Uint32Array),q=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){q[i]=P[i];q[i+1]=-P[i+2];q[i+2]=P[i+1]}
  return{P:q,fv:Int32Array.from(ix)}}
const AF=Object.getPrototypeOf(async()=>{}).constructor
const R=await new AF(...Object.keys(env),code)(...Object.values(env))
console.log(JSON.stringify(R.stats))
// ---------- export
const {earcut}=await import(pathToFileURL(join(ROOT,'viewer/node_modules/three/src/extras/lib/earcut.js')).href).then(m=>({earcut:m.default}))
const N=JSON.parse(fs.readFileSync(out+'/stair-names.json')),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
function corners(me){ // triangles and split normals in blender axes
  if(me.T)return me.T;const {P,fv,fs:FS}=me,nf=FS.length,at=i=>[P[3*i],P[3*i+1],P[3*i+2]],st=new Int32Array(nf+1);for(let f=0;f<nf;f++)st[f+1]=st[f]+FS[f]
  const fn=new Float64Array(3*nf);for(let f=0;f<nf;f++){let n=[0,0,0];for(let k=st[f];k<st[f+1];k++){const p=at(fv[k]),q=at(fv[k+1<st[f+1]?k+1:st[f]]);n[0]+=(p[1]-q[1])*(p[2]+q[2]);n[1]+=(p[2]-q[2])*(p[0]+q[0]);n[2]+=(p[0]-q[0])*(p[1]+q[1])}const l=Math.hypot(...n)||1;for(let i=0;i<3;i++)fn[3*f+i]=n[i]/l}
  const nn=new Float32Array(fv.length*3),face=new Int32Array(fv.length);for(let f=0;f<nf;f++)for(let k=st[f];k<st[f+1];k++)face[k]=f
  if(!me.smooth)for(let k=0;k<fv.length;k++)for(let i=0;i<3;i++)nn[3*k+i]=fn[3*face[k]+i]
  else{const par=Int32Array.from({length:fv.length},(_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},E=new Map(),co=me.sharp==null?-2:Math.cos(me.sharp),next=k=>k+1<st[face[k]+1]?k+1:st[face[k]]
    for(let k=0;k<fv.length;k++){const a=fv[k],b=fv[next(k)],key=a<b?a*4194304+b:b*4194304+a,e=E.get(key);if(e)e.push(k);else E.set(key,[k])}
    for(const e of E.values()){if(e.length!==2)continue;const [k,l]=e,f=face[k]*3,g=face[l]*3;if(fn[f]*fn[g]+fn[f+1]*fn[g+1]+fn[f+2]*fn[g+2]<co)continue
      const same=fv[k]===fv[l],k2=next(k),l2=next(l);const u=(a,b)=>{par[find(a)]=find(b)};if(same){u(k,l);u(k2,l2)}else{u(k,l2);u(k2,l)}}
    const S=new Map();for(let k=0;k<fv.length;k++){const f=face[k],p=at(fv[k]),a=at(fv[next(k)]),b=at(fv[k>st[f]?k-1:st[f+1]-1]),x=a.map((v,i)=>v-p[i]),y=b.map((v,i)=>v-p[i]),l=Math.hypot(...x)*Math.hypot(...y),w=l?Math.acos(Math.max(-1,Math.min(1,dot(x,y)/l))):0,r=find(k),s=S.get(r)??S.set(r,[0,0,0]).get(r);for(let i=0;i<3;i++)s[i]+=w*fn[3*f+i]}
    for(let k=0;k<fv.length;k++){const s=S.get(find(k)),l=Math.hypot(...s);for(let i=0;i<3;i++)nn[3*k+i]=l>1e-9?s[i]/l:fn[3*face[k]+i]}}
  const T=[];for(let f=0;f<nf;f++){const a=st[f],n=FS[f];if(n===3)T.push([f,a,a+1,a+2]);else if(n===4){const p=[0,1,2,3].map(i=>at(fv[a+i])),d=(i,j)=>Math.hypot(...p[i].map((v,k)=>v-p[j][k])),N_=[fn[3*f],fn[3*f+1],fn[3*f+2]],c=(i,j,k)=>{const x=p[j].map((v,m)=>v-p[i][m]),y=p[k].map((v,m)=>v-p[i][m]);return N_[0]*(x[1]*y[2]-x[2]*y[1])+N_[1]*(x[2]*y[0]-x[0]*y[2])+N_[2]*(x[0]*y[1]-x[1]*y[0])}
      const ok02=c(0,1,2)>0&&c(0,2,3)>0,ok13=c(0,1,3)>0&&c(1,2,3)>0,use02=ok02!==ok13?ok02:d(0,2)<=d(1,3);use02?T.push([f,a,a+1,a+2],[f,a,a+2,a+3]):T.push([f,a,a+1,a+3],[f,a+1,a+2,a+3])}
    else{const N_=[0,1,2].map(i=>fn[3*f+i]),ax=N_.map(Math.abs),m=ax.indexOf(Math.max(...ax)),[u,v]=[[1,2],[2,0],[0,1]][m],s=N_[m]<0,q=[];for(let k=a;k<a+n;k++){const p=at(fv[k]);q.push(s?-p[u]:p[u],p[v])}const t=earcut(q);for(let i=0;i<t.length;i+=3)T.push([f,a+t[i],a+t[i+1],a+t[i+2]])}}
  return me.T={T,nn}}
const manifest=JSON.parse(fs.readFileSync(join(BASE,'stair-manifest.json')));let miss=new Set()
const srcMat=new Map();for(const f of fs.readdirSync(BASE).filter(f=>/-(full|light|collision)\.glb$/.test(f))){const b=base(f);for(const m of b.g.materials)if(!srcMat.has(m.name))srcMat.set(m.name,{m,b})}
// the lamp figure is darker than the other bronze in the photograph: same material with another tone
{const e=structuredClone(srcMat.get('bronze'));e.m.name='bronze_dark';const k=c=>{c/=255;return Math.pow((c+.055)/1.055,2.4)};e.m.pbrMetallicRoughness.baseColorFactor=[k(70),k(56),k(40),1];e.m.pbrMetallicRoughness.roughnessFactor=.38;srcMat.set('bronze_dark',e);
 const o=srcMat.get('ormolu').m;o.pbrMetallicRoughness.baseColorFactor=[k(130),k(108),k(74),1]}
for(const z of manifest.zones)for(const [lod,s] of[['full','full'],['light','light'],['collision','col']]){
  if(['ext-boat'].includes(z.id)){fs.copyFileSync(join(BASE,z[lod]),out+'/raw/'+z[lod]);continue}
  const g={asset:{generator:'Titanic stair, node export',version:'2.0'},scene:0,scenes:[{name:'Scene',nodes:[]}],nodes:[],meshes:[],materials:[],textures:[],images:[],samplers:[],accessors:[],bufferViews:[]},blobs=[];let off=0
  const view=(u8,target)=>{const pad=-u8.byteLength&3,k=g.bufferViews.push({buffer:0,byteOffset:off,byteLength:u8.byteLength,...(target?{target}:{})})-1;blobs.push(Buffer.from(u8.buffer,u8.byteOffset,u8.byteLength),Buffer.alloc(pad));off+=u8.byteLength+pad;return k}
  const acc=(a,type,ix)=>{const n={SCALAR:1,VEC2:2,VEC3:3}[type],d={bufferView:view(a,ix?34963:34962),componentType:ix?(a instanceof Uint16Array?5123:5125):5126,count:a.length/n,type};if(type==='VEC3'&&!ix)d.pos=1;return g.accessors.push(d)-1}
  const mi=new Map(),im=new Map(),mat=name=>{if(mi.has(name))return mi.get(name);const s=srcMat.get(name);if(!s)throw Error('no material '+name+' in the release 8 files');const m=structuredClone(s.m),fix=t=>{if(!t)return;const o=s.b.g,T=o.textures[t.index],I=o.images[T.source];if(!im.has(I.name)){const v=o.bufferViews[I.bufferView],over=out+'/../tex/'+I.name+(I.mimeType==='image/png'?'.png':'.jpg'),img=!process.env.OLDTEX&&fs.existsSync(over)?fs.readFileSync(over):s.b.bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);const i=g.images.push({bufferView:view(img),mimeType:I.mimeType,name:I.name})-1;if(!g.samplers.length)g.samplers.push(o.samplers?.[0]??{});im.set(I.name,g.textures.push({sampler:0,source:i})-1)}t.index=im.get(I.name)}
    fix(m.normalTexture);fix(m.emissiveTexture);fix(m.pbrMetallicRoughness.baseColorTexture);mi.set(name,g.materials.push(m)-1);return mi.get(name)}
  const mesh=new Map()
  for(const n of N.names[s][z.id]||[]){const o=D.objects.get(n),me=o.data;if(!mesh.has(me)){const {T,nn}=corners(me),prims=[];for(const [k,m] of me.materials.l.entries()){const map=new Map(),P=[],Q=[],U=[],V=[],ix=[],l=me.uv_layers.own?.a;
        for(const [f,...c] of T){if((me.polygons.mi?.[f]??0)!==k)continue;for(const q of c){const v=me.fv[q],key=[v,nn[3*q].toFixed(4),nn[3*q+1].toFixed(4),nn[3*q+2].toFixed(4),me.uv?me.uv[2*q].toFixed(6)+me.uv[2*q+1].toFixed(6):'',l?l[2*q].toFixed(7)+','+l[2*q+1].toFixed(7):''].join();let t=map.get(key);if(t===undefined){t=map.size;map.set(key,t);P.push(me.P[3*v],me.P[3*v+2],-me.P[3*v+1]);Q.push(nn[3*q],nn[3*q+2],-nn[3*q+1]);if(me.uv)U.push(me.uv[2*q],1-me.uv[2*q+1]);if(l)V.push(l[2*q],1-l[2*q+1])}ix.push(t)}}
        if(!ix.length)continue;const at={POSITION:acc(Float32Array.from(P),'VEC3'),NORMAL:acc(Float32Array.from(Q),'VEC3')};delete g.accessors[at.NORMAL].pos;if(U.length)at.TEXCOORD_0=acc(Float32Array.from(U),'VEC2');if(V.length)at.TEXCOORD_1=acc(Float32Array.from(V),'VEC2')
        const pa=g.accessors[at.POSITION],lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9],F=Float32Array.from(P);F.forEach((v,i)=>{lo[i%3]=Math.min(lo[i%3],v);hi[i%3]=Math.max(hi[i%3],v)});pa.min=lo;pa.max=hi;delete pa.pos
        prims.push({attributes:at,indices:acc(map.size>65535?Uint32Array.from(ix):Uint16Array.from(ix),'SCALAR',true),material:mat(m.name)})}
      mesh.set(me,g.meshes.push({name:me.name,primitives:prims})-1)}
    const e={};for(const k of['conf','src','label','type_conf','door','swing','width','lift','gate','stop'])if(o[k]!==undefined&&o[k]!==null)e[k]=o[k];if(!e.conf&&s!=='col')miss.add(n)
    const nd={mesh:mesh.get(me),name:n,extras:e},[x,y,h]=o.location,[a,b,c]=o.rotation_euler;if(x||y||h)nd.translation=[x,h,-y]
    if(a||b||c){const [sa,ca,sb,cb,sc,cc]=[a,b,c].flatMap(v=>[Math.sin(v/2),Math.cos(v/2)]),w=ca*cb*cc+sa*sb*sc,X=sa*cb*cc-ca*sb*sc,Y=ca*sb*cc+sa*cb*sc,Z=ca*cb*sc-sa*sb*cc;nd.rotation=[X,Z,-Y,w]}
    g.scenes[0].nodes.push(g.nodes.push(nd)-1)}
  if(z.id==='stair-lifts'&&!process.env.ALL){fs.copyFileSync(join(BASE,z[lod]),out+'/raw/'+z[lod]);continue}
  for(const k of['textures','images','samplers'])if(!g[k].length)delete g[k];g.buffers=[{byteLength:off}]
  const j=Buffer.from(JSON.stringify(g)),pad=Buffer.alloc(-j.length&3,32),h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+j.length+pad.length+off,8);h.writeUInt32LE(j.length+pad.length,12);h.write('JSON',16);bh.writeUInt32LE(off);bh.write('BIN\0',4)
  fs.writeFileSync(out+'/raw/'+z[lod],Buffer.concat([h,j,pad,bh,...blobs]))
  let t=0;for(const n of g.nodes)for(const p of g.meshes[n.mesh].primitives)t+=g.accessors[p.indices].count/3;console.log(z[lod],g.nodes.length,'nodes',t,'triangles')
}
fs.copyFileSync(join(BASE,'stair-manifest.json'),out+'/raw/stair-manifest.json')
if(miss.size)console.log('nodes without evidence',[...miss])
