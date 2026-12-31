// SPDX-License-Identifier: GPL-3.0-or-later
// Core of the cabin kit. Runs in plain node: no Blender session is needed.
// Units: feet in, metres in the GLB. Local frame of every part: Z up, origin on the floor (or fixing point), +Y out from the wall
// into the room, X along the wall. Seen from the room, +X is on the LEFT hand of somebody who faces the wall.
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
export const ROOT=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..');
const src=fs.readFileSync(ROOT+'/src/lib/geo.js','utf8').replace(/^import bpy.*$/m,'const bpy={data:{}},bulk={};');
const geo=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
export const {G,lerp,rect,arch}=geo;
export {glb} from '../lib/glb.js';
const req=createRequire(ROOT+'/viewer/package.json');
const {ShapeUtils,Vector2}=await import(req.resolve('three').replace(/three\.cjs$/,'three.module.js'));
export const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,D2R=Math.PI/180;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const unit=a=>{const l=Math.hypot(...a)||1;return a.map(t=>t/l);};
// Catmull-Rom through points of any dimension
export const cr=(P,k=5,closed)=>{const n=P.length,at=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))],R=[];for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let q=0;q<k;q++){const t=q/k;R.push(b.map((_,z)=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t*t+(3*b[z]-a[z]-3*c[z]+d[z])*t*t*t)));}}if(!closed)R.push(P[n-1].slice());return R;};
export const arc=(x,y,r,a0,a1,n=8,ry=r)=>Array.from({length:n+1},(_,i)=>{const a=lerp(a0,a1,i/n)*D2R;return [x+r*cos(a),y+ry*sin(a)];});
// rectangle whose corners are round (r>0) or hollowed (r<0)
export function rrect(a0,a1,b0,b1,r,n=5,which=[1,1,1,1]){const o=[],q=Math.abs(r);const C=[[a0,b0,180],[a1,b0,270],[a1,b1,0],[a0,b1,90]];
 C.forEach(([x,y,s],i)=>{if(!which[i]){o.push([x,y]);return;}const sx=x===a0?1:-1,sy=y===b0?1:-1;if(r>0)o.push(...arc(x+sx*q,y+sy*q,q,s,s+90,n));else o.push(...arc(x,y,q,s+270,s+180,n).map(p=>p));});return o;}

// segments a circle of radius r needs so that the chord stays within 0.0016 ft (0.5 mm) of the curve: under half a pixel at 1 m
export const need=(r,k)=>Math.min(k,Math.max(6,Math.ceil(Math.PI/Math.acos(Math.max(-1,1-.0016/Math.max(.004,r))))));
// drops points of a path that lie within d of the straight line between their neighbours
export const slim=(P,d)=>{if(P.length<4)return P;const keep=new Uint8Array(P.length);keep[0]=keep[P.length-1]=1;const go=(a,b)=>{let m=d,at=-1;const A=P[a],B=P[b],v=B.map((t,i)=>t-A[i]),L=v.reduce((s,t)=>s+t*t,0)||1e-9;for(let i=a+1;i<b;i++){const w=P[i].map((t,j)=>t-A[j]),t=Math.max(0,Math.min(1,w.reduce((s,q,j)=>s+q*v[j],0)/L)),e=Math.hypot(...w.map((q,j)=>q-v[j]*t));if(e>m){m=e;at=i;}}if(at>0){keep[at]=1;go(a,at);go(at,b);}};go(0,P.length-1);return P.filter((_,i)=>keep[i]);};
// ---------- a part collects geometry per material. li=1 is the light version
export class Part{
 constructor(li){this.li=li;this.M=new Map();this.T=null;}
 m(n,smooth=40,tex=4){const k=n+'|'+smooth+'|'+tex;if(!this.M.has(k)){const g=new G(n,{mat:n,smooth,tex,map:p=>this.T?this.T(p):p});this.M.set(k,g);}return this.M.get(k);}
 seg(k){return this.li?Math.max(5,Math.round(k*.36)):k;}
 at(T,f){const o=this.T;this.T=o?p=>o(T(p)):T;f();this.T=o;return this;}
 // chamfered box
 box(m,x0,x1,y0,y1,z0,z1,r=.012){const g=typeof m==='string'?this.m(m):m;const s=Math.min(x1-x0,y1-y0,z1-z0);r=Math.min(r,s*.3);if(this.li||r<=.0065){g.box(x0,x1,y0,y1,z0,z1);return this;}
  const L=(q,z)=>[[x0+r+q,y0+q,z],[x1-r-q,y0+q,z],[x1-q,y0+r+q,z],[x1-q,y1-r-q,z],[x1-r-q,y1-q,z],[x0+r+q,y1-q,z],[x0+q,y1-r-q,z],[x0+q,y0+r+q,z]];
  const f=g.fs.length,R=[L(r,z0),L(0,z0+r),L(0,z1-r),L(r,z1)];g.grid(R,{closeJ:true});g.poly(R[0]);g.poly(R[3],{flip:true});g.orient(f);return this;}
 // turned work. prof [[r,h]...] ; o.s smooths the profile
 turn(m,prof,x,y,z,k=16,o={}){const g=typeof m==='string'?this.m(m):m,p=o.s?cr(prof,this.li?1:o.s):(this.li&&prof.length>9?prof.filter((_,i)=>i%2===0||i===prof.length-1):prof),K=this.seg(need(Math.max(...prof.map(a=>a[0])),k)),f=g.fs.length;
  const q=slim(p,.0022).map(a=>a.slice());if(q[0][0]>1e-4)q.unshift([0,q[0][1]]);if(q[q.length-1][0]>1e-4&&!o.open)q.push([0,q[q.length-1][1]]);
  g.lathe(q.map(a=>[Math.max(0,a[0]),a[1]]),[x,y,z],K,o);return this;}
 // sawn board: outline loops in (a,b), extruded c0..c1 through f(a,b,c), with an eased edge
 plate(m,loops,c0,c1,f,e=.012){const g=typeof m==='string'?this.m(m):m;if(this.li)e=0;const f0=g.fs.length;
  if(!Array.isArray(loops[0][0]))loops=[loops];
  const A=l=>l.reduce((s,p,i)=>{const q=l[(i+1)%l.length];return s+p[0]*q[1]-p[1]*q[0];},0)/2;
  loops=loops.map((l,i)=>(A(l)>0)===(i===0)?l:l.slice().reverse());
  if(this.li)loops=loops.map(l=>thin(l,.03));else loops=loops.map(l=>{if(l.length<9)return l;let j=0,b=0;l.forEach((q,i)=>{const d=Math.hypot(q[0]-l[0][0],q[1]-l[0][1]);if(d>b){b=d;j=i;}});return [...slim(l.slice(0,j+1),.0022),...slim([...l.slice(j),l[0]],.0022).slice(1,-1)];});
  const inset=(l,d)=>d?l.map((p,i)=>{const n=l.length,a=l[(i+n-1)%n],c=l[(i+1)%n],u=unit([p[0]-a[0],p[1]-a[1],0]),v=unit([c[0]-p[0],c[1]-p[1],0]);let x=-(u[1]+v[1]),y=u[0]+v[0];const L=Math.hypot(x,y)||1;x/=L;y/=L;const s=d/Math.max(.45,x*-u[1]+y*u[0]);return [p[0]+x*s,p[1]+y*s];}):l;
  const caps=(d,c,flip)=>{const Q=loops.map(l=>inset(l,d)),V=Q.map(l=>l.map(p=>new Vector2(p[0],p[1]))),T=ShapeUtils.triangulateShape(V[0],V.slice(1)),all=Q.flat(),id=all.map(p=>g.v(f(p[0],p[1],c))),ch=g.chart(1,1);
   for(const t of T){const q=flip?t.slice().reverse():t,uv=q.map(i=>[all[i][1],all[i][0]]);g.face(q.map(i=>id[i]),uv,uv,ch);}};
  caps(e,c1,false);caps(e,c0,true);
  for(const l of loops){const R=e?[[e,c0],[0,c0+e],[0,c1-e],[e,c1]]:[[0,c0],[0,c1]];g.grid(R.map(([d,c])=>inset(l,d).map(p=>f(p[0],p[1],c))),{closeJ:true,flip:true});}
  g.orient(f0);return this;}
 // moulding round a loop on a face. prof [[inset,out]...]
 frame(m,loop,prof,f,n){if(this.li)return this;const g=typeof m==='string'?this.m(m):m,k=g.fs.length;g.ring(loop,prof,f);g.face_to(k,this.dir(n));return this;}
 dir(n){const T=this.T;if(!T)return n;const o=T([0,0,0]);return unit(T(n).map((v,i)=>v-o[i]));}
 // straight moulding: prof [[out,up]...] from p to q. room side is +90 degrees from the run
 mould(m,p,q,prof,o={}){const g=typeof m==='string'?this.m(m):m,e=unit(sub(q,p)),n=o.n||[-e[1],e[0],0],up=o.up||[0,0,1],k=g.fs.length;const R=[p,q].map(a=>prof.map(t=>[0,1,2].map(i=>a[i]+n[i]*t[0]+up[i]*t[1])));g.grid(R,{closeJ:!o.open});if(!o.open){g.poly(R[0]);g.poly(R[1],{flip:true});g.orient(k);}else g.face_to(k,o.face||n);return this;}
 tube(m,path,r,k=8,o={}){const g=typeof m==='string'?this.m(m):m;if(typeof r==='number'){k=need(r,k);path=slim(path,.0018);}g.tube(this.li&&path.length>6?path.filter((_,i)=>i%2===0||i===path.length-1):path,r,this.li?Math.max(4,k>>1):k,o);return this;}
 ball(m,c,r,k=12,h=8){k=need(Math.max(...[r].flat()),k);h=Math.min(h,Math.max(4,Math.ceil(k*.62)));const g=typeof m==='string'?this.m(m):m;g.ball(c,Array.isArray(r)?r:[r,r,r],this.seg(k),this.li?4:h);return this;}
 // closed skins from rows of points
 skin(m,rows,o={}){const g=typeof m==='string'?this.m(m):m,k=g.fs.length;g.grid(rows,o);if(o.caps){g.poly(rows[0]);g.poly(rows[rows.length-1],{flip:true});}if(o.to)g.face_to(k,o.to);else if(o.orient!==false)g.orient(k);return this;}
 get tris(){let t=0;for(const g of this.M.values())t+=g.tris();return t;}
 mesh(){return toMesh([...this.M.values()]);}
}
export const thin=(l,d)=>{const o=[l[0]];for(let i=1;i<l.length;i++){const a=o[o.length-1],p=l[i],q=l[(i+1)%l.length];const v=[q[0]-a[0],q[1]-a[1]],L=Math.hypot(...v)||1,h=Math.abs((p[0]-a[0])*v[1]-(p[1]-a[1])*v[0])/L;if(h>d*.3||Math.hypot(p[0]-a[0],p[1]-a[1])>d*8)o.push(p);}return o.length>2?o:l;};
export const swap={xz:(y0,s=1)=>(a,b,c)=>[a,y0+s*c,b],yz:(x0,s=1)=>(a,b,c)=>[x0+s*c,a,b],xy:(z0,s=1)=>(a,b,c)=>[a,b,z0+s*c]};
export const move=(x,y,z,rot=0)=>{const c=cos(rot*D2R),s=sin(rot*D2R);return p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c,z+p[2]];};
export const chain=(...F)=>p=>F.reduceRight((q,f)=>f(q),p);
export const mirrorX=p=>[-p[0],p[1],p[2]];
// normals split by angle, triangles, for glb.js
export function toMesh(list){const parts={};let tris=0;
 for(const g of list){if(!g.fs.length)continue;const o=parts[g.mat]??={pos:[],nor:[],uv:[],idx:[]},F=[],key=p=>p.map(v=>Math.round(v*4000)).join(),at=new Map(),kid=g.pos.map(p=>{const k=key(p);if(!at.has(k))at.set(k,at.size);return at.get(k);}),adj=Array.from({length:at.size},()=>[]);
  let k=0;for(const n of g.fs){let N=[0,0,0];for(let i=0;i<n;i++){const a=g.pos[g.fv[k+i]],b=g.pos[g.fv[k+(i+1)%n]];N=[N[0]+(a[1]-b[1])*(a[2]+b[2]),N[1]+(a[2]-b[2])*(a[0]+b[0]),N[2]+(a[0]-b[0])*(a[1]+b[1])];}
   const L=Math.hypot(...N),f={k,n,N:L?N.map(v=>v/L):[0,0,1],A:L};F.push(f);for(let i=0;i<n;i++)adj[kid[g.fv[k+i]]].push(f);k+=n;}
  const lim=cos(g.smooth*D2R),s=1/(g.tex||4),seen=new Map();
  for(const f of F){if(f.A<1e-12)continue;const id=[];for(let i=0;i<f.n;i++){const c=f.k+i,p=g.pos[g.fv[c]];let N=[0,0,0];for(const h of adj[kid[g.fv[c]]])if(dot(h.N,f.N)>=lim)for(let j=0;j<3;j++)N[j]+=h.N[j]*h.A;N=unit(N);
    const u=g.uv[2*c]*s,v=g.uv[2*c+1]*s,h=[...p.map(t=>t.toFixed(5)),...N.map(t=>t.toFixed(2)),u.toFixed(4),v.toFixed(4)].join();let q=seen.get(h);if(q===undefined){q=o.pos.length/3;o.pos.push(...p);o.nor.push(...N);o.uv.push(u,v);seen.set(h,q);}id.push(q);}
   let T;if(f.n===3)T=[[0,1,2]];else if(f.n===4){const P=id.map((_,i)=>g.pos[g.fv[f.k+i]]),c1=dot(cross(sub(P[1],P[0]),sub(P[2],P[0])),f.N),c2=dot(cross(sub(P[2],P[0]),sub(P[3],P[0])),f.N);T=c1>0&&c2>0?[[0,1,2],[0,2,3]]:[[1,2,3],[1,3,0]];}
   else{const a=Math.abs(f.N[0]),b=Math.abs(f.N[1]),c=Math.abs(f.N[2]),ax=c>=a&&c>=b?[0,1]:a>=b?[1,2]:[2,0],sg=c>=a&&c>=b?f.N[2]:a>=b?f.N[0]:f.N[1];const V=id.map((_,i)=>{const p=g.pos[g.fv[f.k+i]];return new Vector2(p[ax[0]],p[ax[1]]);});T=ShapeUtils.triangulateShape(V,[]);const A=ShapeUtils.area(V);if((A>0)!==(sg>0))T=T.map(t=>t.slice().reverse());if(A<0)T=T.map(t=>t.slice().reverse());}
   for(const t of T){o.idx.push(id[t[0]],id[t[1]],id[t[2]]);tris++;}}}
 for(const p of Object.values(parts))for(const v of p.pos)if(!Number.isFinite(v))throw Error('non finite position');
 return {parts,tris};}
export function bounds(M){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of Object.values(M.parts))for(let i=0;i<p.pos.length;i++){lo[i%3]=Math.min(lo[i%3],p.pos[i]);hi[i%3]=Math.max(hi[i%3],p.pos[i]);}return [lo,hi];}
// boxes [[x0,x1,y0,y1,z0,z1],...] to a collision mesh
export function boxMesh(B){const g=new G('col',{mat:'col',smooth:0,tex:4});for(const b of B)g.box(...b);return toMesh([g]);}
// a handed twin of a mesh, mirrored in X
export function mirrorMesh(M){const parts={};for(const [k,p] of Object.entries(M.parts)){const pos=p.pos.slice(),nor=p.nor.slice(),idx=p.idx.slice();for(let i=0;i<pos.length;i+=3){pos[i]*=-1;nor[i]*=-1;}for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];parts[k]={pos,nor,uv:p.uv,idx};}return {parts,tris:M.tris};}
