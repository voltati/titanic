// SPDX-License-Identifier: GPL-3.0-or-later
// Shared by the A deck rooms, adapted from src/ddeck/common.js. Local frame in feet: X aft of the stem, Y to starboard, h above the A deck floor.
import bpy from 'bpy';import {Matrix} from 'mathutils';
import {G,FT,lerp,rect,arch,packZone,upload,tag} from '../lib/geo.js';
import {makeShip} from '../lib/ship.js';
export {G,FT,lerp,rect,arch};
const D=bpy.data,C=bpy.context;export const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
export const J=p=>JSON.parse(fs.read(p));
export const S=makeShip(J('records/datum.json'),J('records/exterior-hull-offsets.json'));
export const zA=(x,y)=>S.deckZ('A',x,y);
export const map=p=>[p[0],p[1],zA(p[0],p[1])+p[2]];
export const SRC={h:'Photograph H1546 of the lounge on Olympic by Robert Welch for Harland and Wolff, 1911',f79:'The Shipbuilder, 1911, figure 79, photograph of the lounge on Olympic',f80:'The Shipbuilder, 1911, figure 80, furnished plan of the lounge (Olympic)',
 ws:'Olympic fittings in the White Swan Hotel, Alnwick, photograph of 2012 on Wikimedia Commons, CC BY-SA 4.0',ga:'General arrangement plans of Olympic and Titanic, 1911',tx:'The Shipbuilder, 1911, text on the lounge',inf:'Inferred, no source found',col:'Colour is a choice, no source found',
 fp:'Secondary descriptions of the lounge fireplace. No photograph found'};
export const un=v=>{const l=Math.hypot(...v)||1;return v.map(t=>t/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const cr=(P,k=5,closed)=>{const n=P.length,at=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))],R=[];for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let q=0;q<k;q++){const t=q/k;R.push(b.map((_,z)=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t*t+(3*b[z]-a[z]-3*c[z]+d[z])*t*t*t)));}}R.push(at(closed?0:n-1).slice());return R;};
export const ORN=J('parts/adeck/tex/orn.json');
export const mats={};
export function mat(n,rgb,rough,o={}){const m=D.materials.new(n);m.use_nodes=true;const nt=m.node_tree,b=nt.nodes.get('Principled BSDF'),lin=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);},c=[...rgb.map(lin),1];
 b.inputs.get('Base Color').default_value=c;b.inputs.get('Roughness').default_value=rough;b.inputs.get('Metallic').default_value=o.metal||0;
 let t;if(o.tex){t=nt.nodes.new('ShaderNodeTexImage');t.image=D.images.load(params.root+'/parts/adeck/tex/'+o.tex);nt.links.new(t.outputs.get('Color'),b.inputs.get('Base Color'));}
 if(o.norm){const q=nt.nodes.new('ShaderNodeTexImage');q.image=D.images.load(params.root+'/parts/adeck/tex/'+o.norm);q.image.colorspace_settings.name='Non-Color';const k=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(q.outputs.get('Color'),k.inputs.get('Color'));nt.links.new(k.outputs.get('Normal'),b.inputs.get('Normal'));}
 if(o.emit){b.inputs.get('Emission Color').default_value=c;b.inputs.get('Emission Strength').default_value=o.emit;if(t)nt.links.new(t.outputs.get('Color'),b.inputs.get('Emission Color'));}
 if(o.alpha){b.inputs.get('Alpha').default_value=o.alpha;try{m.surface_render_method='BLENDED';}catch(e){}}
 m.diffuse_color=c;m['conf']=o.conf||'D';m['src']=o.src||SRC.inf;mats[n]=m;return m;}
let LAST=null;
// ---------- one zone
export function zone(name){
 const M=new Map(),I=[],col=new G('COL_'+name,{map}),lights=[],doors=[],SUB=new Map();
 // furniture in groups with files of their own (method of src/ddeck/common.js), so that only the groups near the visitor load in full. Z.split=(x,y)=>id switches it on
 const Z={},sub=id=>{if(!SUB.has(id))SUB.set(id,{col:new G('COL_'+id,{map}),full:[],light:[],tris:{full:0,light:0}});return SUB.get(id);},colAt=(x,y)=>Z.split?sub(Z.split(x,y)).col:col;
 const g=(label,m,conf,src,o={})=>{const k=[label,m,conf,src,o.lod||'',o.tex||''].join('|');if(!M.has(k))M.set(k,new G((label+'_'+m+(o.lod?'_'+o.lod:'')+'_'+conf+'_'+M.size+'_'+name).replace(/[^\w-]+/g,'_'),{map,mat:m,conf,src,label,lod:o.lod,smooth:o.smooth??35,tex:o.tex||4}));return M.get(k);};
 // parts(li) -> [[material, builder(G,li)], ...]. Everything with the same key shares its meshes
 const inst=(key,parts,x,y,h,o={})=>I.push({key,parts,x,y,h,...o});
 const PM=new Map(),names={full:[],light:[],col:[]};
 const frame=(p)=>{const zf=zA,sx=p.flat===0?0:zf(p.x+.5,p.y)-zf(p.x-.5,p.y),sy=p.flat===0?0:zf(p.x,p.y+.5)-zf(p.x,p.y-.5),U=un([1,0,sx]),V0=[0,1,sy],N=un(cross(U,V0)),V=cross(N,U),a=(p.rot||0)*Math.PI/180,A=[0,1,2].map(i=>U[i]*cos(a)+V[i]*sin(a)),B=[0,1,2].map(i=>V[i]*cos(a)-U[i]*sin(a)),
  L=[p.x,p.y,zA(p.x,p.y)+p.h].map(v=>v*FT);return Matrix([[A[0],B[0],N[0],L[0]],[A[1],B[1],N[1],L[1]],[A[2],B[2],N[2],L[2]],[0,0,0,1]]);};
 // Layout gives U along the board and V across. The oak scan has its fibres along image Y.
 // Each chart starts a fresh cut. Keep that offset constant across all faces of the board.
 const timber=q=>{
  if(name!=='lounge'||!['oak','soffit'].includes(q.mat))return;
  let loop=0;
  q.fs.forEach((size,i)=>{
   const a=q.ch[i]+1,u0=a*.618034%1,v0=a*.381967%1;
   for(let j=0;j<size;j++,loop+=2){
    const l=q.uv[loop],w=q.uv[loop+1];
    q.uv[loop]=u0+w/3.6;q.uv[loop+1]=v0+l/11.8;
   }
  });q.tex=1;
 };
 async function finish(blend){
  const coll=D.collections.new(name);C.scene.collection.children.link(coll);packZone([...M.values()].filter(q=>q.fs.length&&q.lod!=='light'));
  for(const q of M.values()){if(!q.fs.length)continue;timber(q);const ob=await upload(q,mats,coll);if(q.lod!=='light')names.full.push(ob.name);if(q.lod!=='full')names.light.push(ob.name);}
  const tris={full:0,light:0},use={};
  for(const [i,p] of I.entries())for(const li of[0,1]){if(li&&p.noLight)continue;if(!li&&p.lightOnly)continue;
   const k=p.key+(li?' light':'');if(!PM.has(k)){const L=[];for(const [m,b,o={}] of p.parts(li)){const q=new G('PART_'+k+'_'+m,{mat:m,smooth:o.smooth??(/gilt|brass|wood|cord|candle|bulb|glass/.test(m)?74:45),tex:o.tex||4,conf:p.conf,src:p.src});b(q,li);if(!q.fs.length)continue;const t=q.tris();packZone([q]);timber(q);const ob=await upload(q,mats,coll);L.push([ob.data,m,t]);D.objects.remove(ob);}PM.set(k,L);}
   const Mx=frame(p);for(const [me,m,t] of PM.get(k)){const ob=D.objects.new(k.replace(/[^\w.-]+/g,'_')+'_'+m+'_'+i,me);coll.objects.link(ob);ob.matrix_world=Mx;tag(ob,{conf:p.conf,src:p.src,label:p.label||p.key});
     if(p.door){ob['door']='hinge';ob['swing']=p.door;if(!li)doors.push(ob.name);}
     const at=Z.split&&!p.door?sub(Z.split(p.x,p.y)):null;(at||names)[li?'light':'full'].push(ob.name);(at?at.tris:tris)[li?'light':'full']+=t;const u=use[k+' '+m]??=[0,t];u[0]++;}}
  for(const q of M.values()){if(q.lod!=='light')tris.full+=q.tris();if(q.lod!=='full')tris.light+=q.tris();}
  col.mat=Object.keys(mats)[0];col.conf='D';col.src='Collision mesh';col.smooth=0;const co=await upload(col,mats,coll);co.hide_render=true;co.hide_viewport=true;names.col.push(co.name);
  for(const [id,u] of SUB){u.col.mat=col.mat;u.col.conf='D';u.col.src='Collision mesh';u.col.smooth=0;if(!u.col.fs.length){const p=map([426,0,-9]);u.col.box(426,426.1,0,.1,-9,-8.9);}const c=await upload(u.col,mats,coll);c.hide_render=true;c.hide_viewport=true;u.cols=[c.name];}
  const SU=[...SUB.values()],F=new Set([...names.full,...SU.flatMap(u=>u.full)]);for(const n of [...names.light,...SU.flatMap(u=>u.light)])if(!F.has(n)){const o=D.objects.get(n);o.hide_render=true;o.hide_viewport=true;}
  const ex={};for(const o of D.objects)if(o.type==='MESH'&&o['conf']){const e={};for(const k of['conf','src','label','door','swing'])if(o[k]!==undefined&&o[k]!==null)e[k]=o[k];ex[o.name]=e;}
  LAST={places:I.map(p=>[p.label||p.key,+p.x.toFixed(2),+p.y.toFixed(2),+(p.h||0).toFixed(2),Math.round(p.rot||0),p.conf,p.src]),names,doors,lights:lights.map(p=>map(p).map(v=>+(v*FT).toFixed(3))),extras:ex,subs:Object.fromEntries([...SUB].map(([id,u])=>[id,{full:u.full,light:u.light,col:u.cols}]))};fs.write(`parts/adeck/${name}-build.json`,JSON.stringify(LAST));
  await ba.session.save({path:params.root+'/'+blend});
  return {groups:Object.fromEntries([...SUB].map(([id,u])=>[id,[u.tris.full,u.tris.light,u.col.tris()]])),tris:{col:col.tris(),...tris},objects:names.full.length,static:[...M.values()].filter(q=>q.fs.length).map(q=>[q.name.slice(0,44),q.tris()]).filter(a=>a[1]>2500),parts:Object.entries(use).map(([k,v])=>[k,v[0],v[1]]).filter(a=>a[1]*a[2]>2500),lights:lights.length};
 }
 return Object.assign(Z,{name,g,inst,col,colAt,lights,finish,M,I});
}
// ---------- walls. p to q, room on the left hand side
export function plane(p,q){const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),e=[dx/L,dy/L],n=[-e[1],e[0]];const f=(s,h,out=0)=>[p[0]+e[0]*s+n[0]*out,p[1]+e[1]*s+n[1]*out,h];return Object.assign(f,{L,n:[n[0],n[1],0],e,s:(x,y)=>(x-p[0])*e[0]+(y-p[1])*e[1]});}
export const mould=(q,f,loop,prof)=>{const k=q.fs.length;q.ring(loop,prof,f);q.face_to(k,f.n);};
export const run=(q,f,s0,s1,prof,o={})=>{if(s1-s0<.03)return;const n=Math.max(1,Math.ceil((s1-s0)/(o.step||9))),k=q.fs.length,R=Array.from({length:n+1},(_,i)=>prof.map(t=>f(lerp(s0,s1,i/n),t[0],t[1])));q.grid(R);q.face_to(k,f.n);
 if(o.ends)for(const s of[s0,s1]){const k2=q.fs.length;q.poly([...prof.map(t=>f(s,t[0],t[1])),...(prof[prof.length-1][1]>.001?[f(s,prof[prof.length-1][0],0)]:[]),...(prof[0][1]>.001?[f(s,prof[0][0],0)]:[])]);q.face_to(k2,[f.e[0]*(s===s0?-1:1),f.e[1]*(s===s0?-1:1),0]);}};
// one quad with its own picture area [u0,v0,u1,v1]
export const quad=(q,f,s0,s1,h0,h1,out,A,o={})=>{const k=q.fs.length,nx=o.nx||1,u0=o.mir?A[2]:A[0],u1=o.mir?A[0]:A[2],v0=lerp(A[1],A[3],o.v0||0),v1=lerp(A[1],A[3],o.v1??1);q.gridUV([[0,h0,v0],[1,h1,v1]].map(r=>Array.from({length:nx+1},(_,i)=>f(lerp(s0,s1,i/nx),r[1],out))),(i,j)=>[lerp(u0,u1,j/nx),i?v1:v0]);q.face_to(k,f.n);};
export const bx=(q,f,s0,s1,h0,h1,d0,d1)=>{const k=q.fs.length,P=[[s0,d0],[s1,d0],[s1,d1],[s0,d1]];q.grid([P.map(t=>f(t[0],h0,t[1])),P.map(t=>f(t[0],h1,t[1]))],{closeJ:true});q.poly(P.map(t=>f(t[0],h0,t[1])));q.poly(P.map(t=>f(t[0],h1,t[1])),{flip:true});q.orient(k);};
export const REV=(q,f,loop,d,open)=>{const k=q.fs.length;q.grid([loop.map(t=>f(t[0],t[1],0)),loop.map(t=>f(t[0],t[1],-d))],{closeJ:!open});q.orient(k);let z=0;for(let j=0;j<k;j++)z+=q.fs[j];q.flipFrom(k,z);};
export const P1=[[0,0],[.012,.055],[.05,.075],[.09,.06],[.11,.025],[.14,.02],[.155,0]],P2=[[0,0],[0,.08],[.05,.11],[.12,.11],[.16,.07],[.2,.05],[.22,0]];
// upright belt mouldings, [h, out]
export const SK=[[0,.1],[.5,.1],[.56,.07],[.62,.03],[.64,0]],DR=[[2.3,0],[2.36,.05],[2.4,.05],[2.44,.12],[2.52,.14],[2.57,.12],[2.6,0]];
export const ENT=(t)=>[[8.70,0],[8.74,.05],[8.80,.07],[8.86,.05]].concat([[9.38,.05],[9.42,.09],[9.47,.12],[t-.08,.2],[t,.22]]);
export const pilaster=(Z,f,s,w,h0,h1,imp,o={})=>{const c=o.conf||'B',src=o.src||SRC.h,q=Z.g(o.label||'Wall pilasters',o.m||'white',c,src);const d=o.d||.1;
 bx(q,f,s-w/2,s+w/2,h0,h1,0,d);const T=Z.g((o.label||'Wall pilasters')+' mouldings',o.m||'white',c,src,{lod:'full'});
 run(T,f,s-w/2-.05,s+w/2+.05,[[imp-.02,d],[imp+.02,d+.05],[imp+.08,d+.07],[imp+.13,d+.04],[imp+.15,0]],{ends:1});run(T,f,s-w/2-.04,s+w/2+.04,[[h0,d+.05],[h0+.14,d+.05],[h0+.2,d+.02],[h0+.22,0]],{ends:1});
 mould(T,f2(f,d),rect(s-w/2+.07,s+w/2-.07,h0+.32,imp-.12),[[0,0],[.02,.02],[.04,0],[.05,-.02]]);};
const f2=(f,d)=>Object.assign((s,h,o=0)=>f(s,h,o+d),{n:f.n,e:f.e});export {f2};
// archivolt with keystone over an arched opening, centre s, half width w, spring b, rise r
export const archivolt=(q,f,s,w,h0,spring,rise,o={})=>{const n=o.n||14,pr=o.prof||[[0,.02],[.03,.1],[.1,.12],[.16,.08],[.22,.1],[.26,.05],[.28,0]],k=q.fs.length,R=[];for(let i=0;i<=n;i++){const t=i/n*Math.PI;R.push(pr.map(p=>f(s+(w+p[0])*cos(t),spring+(rise+p[0])*sin(t),p[1])));}q.grid(R);q.face_to(k,f.n);
 if(o.key!==0){const y=spring+rise,k2=q.fs.length;const a=[[-.13,y-.03],[.13,y-.03],[.2,y+.42],[-.2,y+.42]];q.grid([a.map(p=>f(s+p[0],p[1],0)),a.map(p=>f(s+p[0],p[1],p[1]>y?.24:.15))],{closeJ:true});q.poly(a.map(p=>f(s+p[0],p[1],p[1]>y?.24:.15)));q.orient(k2);}};
export function clearOf(M){return M;}

// carved ornament from orn.json: centre s, foot h, out of the wall by d. o: w (width in feet), mir, flip (upside down), rot (radians), up (depth factor), li (light mesh)
export function orn(q,f,id,s,h,o={}){const O=ORN[id],m=O[o.li?'light':'full'],k=(o.w||O.w)/O.w,kh=o.h?o.h/O.h:k,b=q.pos.length,k0=q.fs.length,c=q.chart(O.w*k,O.h*kh),U=O.uv,ca=cos(o.rot||0),sa=sin(o.rot||0),n=m.V.length/3,d0=o.d||0,up=(o.up||1)*Math.min(k,kh);
 for(let i=0;i<n;i++){const x=m.V[3*i],y=m.V[3*i+1],u=(x-O.w/2)*k*(o.mir?-1:1),v=(o.c?y-O.h/2:y)*kh*(o.flip?-1:1);const p=f(s+u*ca-v*sa,h+u*sa+v*ca,d0+m.V[3*i+2]*up);q.v(p);}
 for(const P of m.I)q.face(P.map(i=>b+i),P.map(i=>[lerp(U.u0,U.u1,m.V[3*i]/O.w),lerp(U.v0,U.v1,m.V[3*i+1]/O.h)]),P.map(i=>[m.V[3*i]*k,m.V[3*i+1]*kh]),c);
 q.face_to(k0,f.nAt?f.nAt(s):f.n);}
// exports the open zone as full, light and collision GLB. finish.py adds the evidence and writes the manifest
export async function exportZone(name){
const D=bpy.data,all={};
for(const [z,N] of [["adeck-"+name,LAST.names],...Object.entries(LAST.subs||{})]){const rep={},e={id:z};
for(const [k,s] of[['full','full'],['light','light'],['collision','col']]){const was=[];
 for(const n of N[s]){const o=D.objects.get(n);was.push([o,o.hide_render,o.hide_viewport]);o.hide_render=false;o.hide_viewport=false;}
 const r=await ba.export.glb({path:`${params.root}/parts/adeck/raw/${z}-${k}.glb`,objects:N[s]});
 for(const [o,a,b] of was){o.hide_render=a;o.hide_viewport=b;}
 rep[k]=[r.triangles,Math.round(r.bytes/1024),r.degenerate_tris];e[k]=`adeck/${z}-${k}.glb`;
 if(k==='full'){const b=r.bounds_yup,a=b.min||b[0],c=b.max||b[1];e.bounds=[[a[0],-c[2],a[1]],[c[0],-a[2],c[1]]].map(v=>v.map(t=>+t.toFixed(3)));}}
fs.write(`parts/adeck/${z}-zone.json`,JSON.stringify(e));all[z.replace('adeck-'+name,'')||'room']=[rep.full[0],rep.light[0],rep.collision[0],rep.full[1],rep.light[1],rep.full[2]];}
return all;}
