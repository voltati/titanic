// SPDX-License-Identifier: GPL-3.0-or-later
// A room in ship coordinates: static linings mapped to the sheered deck, kit parts as shared nodes standing square to the floor.
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
import {Part,G,lerp,rect,ROOT,unit,bounds,toMesh,D2R,mirrorMesh} from './core.mjs';
import {glb} from './out.mjs';import {P,make,numbered,colMesh} from './registry.mjs';
import {makeShip,FT} from '../lib/ship.js';
const J=f=>JSON.parse(fs.readFileSync(ROOT+'/'+f,'utf8'));
export const ship=makeShip(J('records/datum.json'),J('records/exterior-hull-offsets.json'));
const mul=(A,B,N)=>{const t=A[0]+B[1]+N[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(B[2]-N[1])/s,(N[0]-A[2])/s,(A[1]-B[0])/s,s/4];}else if(A[0]>B[1]&&A[0]>N[2]){const s=Math.sqrt(1+A[0]-B[1]-N[2])*2;q=[s/4,(B[0]+A[1])/s,(N[0]+A[2])/s,(B[2]-N[1])/s];}else if(B[1]>N[2]){const s=Math.sqrt(1+B[1]-A[0]-N[2])*2;q=[(B[0]+A[1])/s,s/4,(N[1]+B[2])/s,(N[0]-A[2])/s];}else{const s=Math.sqrt(1+N[2]-A[0]-B[1])*2;q=[(N[0]+A[2])/s,(N[1]+B[2])/s,s/4,(A[1]-B[0])/s];}return [q[0],q[2],-q[1],q[3]];};
export class Room{
 constructor(id,deck,o={}){Object.assign(this,{id,deck,H:o.H||7.8,full:[],light:[],col:[],lights:[],stat:new Map(),log:[],open:o.open});this.up={orlop:'G',G:'F',F:'E',E:'D',D:'C',C:'B',B:'A',A:'boat'}[deck];}
 z(x,y){return ship.deckZ(this.deck,x,y);}
 map=q=>[q[0],q[1],this.z(q[0],q[1])+q[2]];
 // f(part, li) adds lining geometry in room feet: X aft, Y starboard, height over the floor
 lining(name,conf,src,f){for(const li of[0,1]){const p=new Part(li);p.T=this.map;f(p,li);const mesh=p.mesh();if(!mesh.tris)continue;(li?this.light:this.full).push({name:`${this.id}_${name}`.replace(/[^\w.-]+/g,'_'),mesh,extras:{conf,src,label:name}});}}
 // box round a sample that stands alone, so that the sun enters by the sidelights only. left out in the ship
 shell([x0,x1,y0,y1,h],holes=[]){const mk0=()=>{const g=new G('enamel',{mat:'white',smooth:0,map:this.map}),sg=y1>0&&Math.abs(y1)>Math.abs(y0)?1:-1,yo=sg>0?y1:y0,yi=sg>0?y0:y1,t=.1;
  g.box(x0-t,x1+t,y0-t,y1+t,h,h+t);g.box(x0-t,x1+t,y0-t,y1+t,-.4,-.3);g.box(x0-t,x0,y0-t,y1+t,-.4,h);g.box(x1,x1+t,y0-t,y1+t,-.4,h);g.box(x0,x1,sg>0?yi-t:yi,sg>0?yi:yi+t,-.4,h);
  for(const [x,z,a,b,yl] of holes)if(yl!=null){const p=Math.min(yl,yo),q=Math.max(yl,yo),A=a+.12,B=b+.12;g.box(x-A,x-a,p,q,z-B,z+B);g.box(x+a,x+A,p,q,z-B,z+B);g.box(x-a,x+a,p,q,z-B,z-b);g.box(x-a,x+a,p,q,z+b,z+B);}
  const k=g.fs.length,L=[rect(x0,x1,-.4,h),...holes.map(([x,z,a,b])=>rect(x-a,x+a,z-b,z+b))];for(const [y,d] of[[yo,-sg],[yo+sg*t,sg]]){const k=g.fs.length;g.region(L,(a,b)=>[a,y,b],{sa:50,sb:50});g.face_to(k,[0,d,0]);}return g;},mk=()=>toMesh([mk0()]);
  const ex={conf:'D',src:'Preview aid, not part of the ship',label:'Box round the sample'};this.full.push({name:this.id+'_preview_box',mesh:mk(),extras:ex});this.light.push({name:this.id+'_preview_box',mesh:mk(),extras:ex});this.col.push({name:this.id+'_preview_box_col',mesh:toMesh([Object.assign(mk0(),{mat:'col'})]),extras:ex});}
 // wall boxes along x with openings [x,z,half w,half h]
 static pierced(x0,x1,y0,y1,z0,z1,H){const o=[];let a=x0;for(const [x,z,w,h] of H.slice().sort((p,q)=>p[0]-q[0])){if(x<x0||x>x1)continue;o.push([a,x-w,y0,y1,z0,z1],[x-w,x+w,y0,y1,z0,z-h],[x-w,x+w,y0,y1,z+h,z1]);a=x+w;}o.push([a,x1,y0,y1,z0,z1]);return o;}
 // ship side as boxes that follow the lining y(x,h) in steps, out to yo, with openings
 static hullside(x0,x1,H,y,yo,LT,sg=1){const z=[-.3,H+.3];for(const l of LT)z.push(l[1]-l[3],l[1]+l[3]);for(let h=.6;h<H;h+=.6)z.push(h);z.sort((a,b)=>a-b);const o=[];for(let i=0;i+1<z.length;i++){const a=z[i],b=z[i+1];if(b-a<.02)continue;const m=(a+b)/2,L=LT.filter(l=>Math.abs(l[1]-m)<l[3]&&l[0]>x0&&l[0]<x1).sort((p,q)=>p[0]-q[0]);let u=x0;const put=(c,d)=>{const n=Math.max(1,Math.round((d-c)/2.5));for(let k=0;k<n;k++){const e=c+(d-c)*k/n,f=c+(d-c)*(k+1)/n,yy=y((e+f)/2,Math.max(.3,m));o.push([e,f,Math.min(yy,yo),Math.max(yy,yo),a,b]);}};for(const l of L){put(u,l[0]-l[2]);u=l[0]+l[2];}put(u,x1);}return o;}
 solid(boxes){const g=new G('col',{mat:'col',smooth:0,map:this.map});for(const b of boxes)g.box(...b);this.col.push({name:this.id+'_col_'+this.col.length,mesh:toMesh([g]),extras:{conf:'D',src:'Collision mesh',label:'collision'}});}
 basis(x,y,rot,h){const e=.5,zf=(a,b)=>this.z(a,b),U=unit([1,0,zf(x+e,y)-zf(x-e,y)]);let V=[0,1,zf(x,y+e)-zf(x,y-e)];const N=unit([U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]]);V=[N[1]*U[2]-N[2]*U[1],N[2]*U[0]-N[0]*U[2],N[0]*U[1]-N[1]*U[0]];const c=Math.cos(rot*D2R),s=Math.sin(rot*D2R);return [[0,1,2].map(i=>U[i]*c+V[i]*s),[0,1,2].map(i=>V[i]*c-U[i]*s),N];}
 // place a kit part. at [x,y,h] ship feet, h over the floor. rot in degrees: 0 out to starboard, 180 to port, -90 aft, 90 forward
 put(id,x,y,rot=0,h=0,o={}){const d=P[id],[A,B,N]=this.basis(x,y,rot),z=this.z(x,y),at=[x+N[0]*h,y+N[1]*h,z+N[2]*h];
  const ex={conf:o.placeConf&&o.placeConf>d.conf?o.placeConf:d.conf,src:d.src,label:d.label,part:id,type_conf:d.conf,place_conf:o.placeConf||'C',place_src:o.placeSrc||''};
  if(o.placeConf&&o.placeSrc)ex.src=`Type: ${d.src}. Place: ${o.placeSrc}`;
  if(d.door){ex.door='hinge';ex.swing=o.swing;}
  let q=mul(A,B,N);const name=`${this.id}_${id}_${this.full.length}`.replace(/[^\w.-]+/g,'_');
  if(o.tilt){const c=Math.cos(o.tilt),t=Math.sin(o.tilt),b=B.map((v,i)=>v*c+N[i]*t),m=N.map((v,i)=>v*c-B[i]*t);q=mul(A,b,m);}
  if(d.door&&o.ajar){[A,B,N].length;const b=this.basis(x,y,rot+o.ajar);q=mul(...b);}
  for(const li of[0,1])(li?this.light:this.full).push({name,mesh:o.number?numbered(o.kind,o.number,li,d.mirror?1:0):make(id,li),at,q,extras:ex});
  if(d.col.length&&!d.door)this.col.push({name:name+'_col',mesh:colMesh(id),at,q,extras:{conf:'D',src:'Collision mesh',label:d.label}});
  if(d.light){const [a,b,c,cd]=d.light;this.lights.push([0,1,2].map(i=>+((at[i]+A[i]*a+B[i]*b+N[i]*c)*FT).toFixed(3)).concat(cd));}
  this.log.push({id,x,y,rot,h});return this;}
 write(dir,base){const r={};
  r.full=glb(`${dir}/${base}-full.glb`,this.full);r.light=glb(`${dir}/${base}-light.glb`,this.light);r.collision=glb(`${dir}/${base}-collision.glb`,this.col);return r;}
}
// straight wall from a to b in plan, room on the left. returns f(s,h,out)
export const face=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-e[1],e[0]];return Object.assign((s,h,o=0)=>[a[0]+e[0]*s+n[0]*o,a[1]+e[1]*s+n[1]*o,h],{L,n:[n[0],n[1],0],e});};
// lets the viewer show a set of rooms from a folder of ours
export function stage(name,rooms,places,o={}){const V=ROOT+'/parts/kit/view/dist';if(!fs.existsSync(V)){fs.mkdirSync(V,{recursive:true});execFileSync('bash',['-c',`cp -rL ${ROOT}/viewer/dist/{assets,fonts,sheet,index.html} ${V}/ && ln -sfn dist ${ROOT}/parts/kit/view/public`]);}
 const zones=[],lights=[];for(const r of rooms){const st=r.write(V,'kit-'+r.id);lights.push(...r.lights);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const n of r.full){if(n.at)continue;const b=bounds(n.mesh);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],b[0][i]);hi[i]=Math.max(hi[i],b[1][i]);}}
  zones.push({id:r.id,deck:r.deck,neighbours:rooms.filter(q=>q!==r).map(q=>q.id),full:`kit-${r.id}-full.glb`,light:`kit-${r.id}-light.glb`,collision:`kit-${r.id}-collision.glb`,bounds:[lo.map(v=>+(v*FT-.18).toFixed(3)),hi.map(v=>+(v*FT+.18).toFixed(3))]});console.log(r.id,'full',st.full.tris,'nodes',st.full.meshes,'draws',st.full.primitives,'MB',(st.full.bytes/1e6).toFixed(1),'| light',st.light.tris,(st.light.bytes/1e6).toFixed(1),'| col',st.collision.tris);}
 fs.writeFileSync(`${V}/${name}.json`,JSON.stringify({mock:false,note:'Kit samples',lights,deckLevels:o.levels||{C:20.019},zones,places,links:[],plans:{}},null,1));}
