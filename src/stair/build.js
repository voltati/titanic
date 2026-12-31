// SPDX-License-Identifier: GPL-3.0-or-later
// Forward Grand Staircase zone. Feet in a local frame: u aft of the landing nosing, y to starboard, h above A deck.
// Every vertex is lifted by the A deck law of records/datum.json, so floors and steps follow sheer and camber.
import bpy from 'bpy';
import {G,FT,lerp,deckLaw,rect,arch,packZone,upload,tag} from './lib/geo.js';
import {panel,newel,urn,column,lamp,gate,pilaster,squarePier,flatPil,consoles,leafCap,acan,spiral,oval,cr,leafy,un,crs} from './stair/parts.js';
import * as SEAT from './stair/seats.js';
const D=bpy.data,C=bpy.context,PI_=Math.PI,TAU=PI_*2;
const J=p=>JSON.parse(fs.read(p));
const datum=J('records/datum.json'),K=J('src/stair/dims.json'),OP=J('records/openings.json').openings.filter(o=>o.owner==='stair');
const liftE=!!params.liftE;
const zl=deckLaw(datum),X0=K.X0,zA=(u,y)=>zl('A',X0+u,y);
const lvl={boat:zl('boat',X0,0)-zl('A',X0,0),A:0,B:zl('B',X0,0)-zl('A',X0,0),C:zl('C',X0,0)-zl('A',X0,0)};
const hD=(u,y)=>zl('D',X0+u,y)-zA(u,y),hE=(u,y)=>zl('E',X0+u,y)-zA(u,y);           // D deck has another sheer law
const map=p=>[X0+p[0],p[1],zA(p[0],p[1])+p[2]];
const slope=u=>(zA(u+.5,0)-zA(u-.5,0));
const SRC={ph:'Olympic photographs solved together, src/stair/solve_photos.py, parts/stair-cameras.json',GA:'1911 GA plates for both ships, refs/below/plans',
 sta:'Olympic staircase, earlier photograph, refs/earlier-film/stairA.jpg',rau:'W. H. Rau, Olympic, 1911, refs/rooms/commons',f73:'Shipbuilder 1911 Fig 73, refs/rooms/shipbuilder1911/sb-262.jpg',f74:'Shipbuilder 1911 Fig 74, sb-263.jpg',inf:'Inference, src/stair',dd:'Photograph of the reception room on Olympic with the foot of the staircase, W. H. Rau, refs/rooms/ddeck/rau-reception.jpg'};
await ba.session.reset({width:1600,height:1310,fps:24});
C.scene.view_settings.view_transform='Standard';
// ---------- materials: plain PBR
const mats={};
function mat(n,rgb,rough,o={}){const m=D.materials.new(n);m.use_nodes=true;const b=m.node_tree.nodes.get('Principled BSDF');
  const lin=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);};const c=[...rgb.map(lin),1];
  b.inputs.get('Base Color').default_value=c;b.inputs.get('Roughness').default_value=rough;b.inputs.get('Metallic').default_value=o.metal||0;
  if(o.emit){b.inputs.get('Emission Color').default_value=c;b.inputs.get('Emission Strength').default_value=o.emit;}
  if(o.tex){const t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=D.images.load(params.root+'/parts/stair-tex/'+o.tex);m.node_tree.links.new(t.outputs.get('Color'),b.inputs.get('Base Color'));}
  m.diffuse_color=c;m['conf']=o.conf||'D';m['src']=o.src||'';mats[n]=m;
  if(o.norm){const nt=m.node_tree,t=nt.nodes.new('ShaderNodeTexImage');t.image=D.images.load(params.root+'/parts/stair-tex/'+o.norm);t.image.colorspace_settings.name='Non-Color';const k=nt.nodes.new('ShaderNodeNormalMap');k.inputs.get('Strength').default_value=1;nt.links.new(t.outputs.get('Color'),k.inputs.get('Color'));nt.links.new(k.outputs.get('Normal'),b.inputs.get('Normal'));}
  if(o.emit&&o.tex)m.node_tree.links.new(Array.from(m.node_tree.nodes).find(k=>k.type==='TEX_IMAGE').outputs.get('Color'),b.inputs.get('Emission Color'));}
const RL=J('parts/stair-tex/relief.json');
mat('oak',[140,104,66],.45,{tex:'oak.jpg',conf:'D',src:'English oak, Shipbuilder 1911 text. The exact tone is my choice'});
mat('oak_dark',[112,84,55],.45,{conf:'D',src:'Carved oak shown a little darker so relief reads. My choice'});
mat('white',[232,228,216],.6,{conf:'C',src:'White ceilings and dome cornice in Rau photo; warm tone is my choice'});
mat('tile',[222,214,194],.35,{tex:'tile.jpg',conf:'C',src:'White or cream lino tile, WFC and Bryant in room record'});
mat('black',[28,26,25],.4,{conf:'C',src:'Black pattern on the tiles, room record floor-colour'});
mat('iron',[84,81,76],.42,{metal:.6,conf:'B',src:'Wrought iron, Shipbuilder 1911 text'});
mat('bronze',[138,108,68],.4,{metal:.8,conf:'B',src:'Bronze swags and masks, Shipbuilder 1911 text. Tone D'});
mat('tread',[150,142,127],.65,{conf:'D',src:'Pale covering on the treads with an oak nosing in the Rau photo. No text gives its material or colour'});
mat('carve',[140,104,66],.5,{tex:'carve-oak.jpg',norm:'carve-n.jpg',conf:'D',src:'Modelled height fields, src/stair/relief.mjs. Motifs from the Rau photo, forms are mine'});
mat('band',[140,104,66],.5,{tex:'bands-oak.jpg',norm:'bands-n.jpg',conf:'D',src:'Running mouldings, src/stair/relief.mjs. Motifs from the Rau photo, forms are mine'});
mat('bandw',[232,228,216],.6,{tex:'bands-white.jpg',norm:'bands-n.jpg',conf:'D',src:'Running mouldings painted white, src/stair/relief.mjs'});
mat('gilt',[176,148,102],.4,{metal:.75,tex:'bronze-col.jpg',norm:'bronze-n.jpg',conf:'B',src:'Bronze swags and masks, Shipbuilder 1911 text. Tone D, relief from src/stair/relief.mjs'});
mat('cut',[255,246,226],.25,{emit:.75,tex:'cutglass.png',conf:'B',src:'Cut-glass bowls in the Rau photo. Pattern simplified, light level D'});
mat('glow',[255,244,220],.4,{emit:.5,conf:'D',src:'Lamp glass, colour assumed'});
mat('domeglass',[236,240,238],.35,{emit:.55,conf:'D',src:'White glass, daylight as emission. Colour assumed'});
mat('steel',[236,235,230],.55,{conf:'C',src:'White deckhouse paint, records/exterior-spec.md PNT'});
mat('pine',[186,160,122],.75,{tex:'pine.jpg',conf:'C',src:'Yellow pine deck, exterior-spec PNT. 5 in plank is D'});
mat('teak',[112,70,40],.55,{conf:'B',src:'Teak window frames, vhl.txt'});
mat('glass',[58,70,76],.12,{metal:0,conf:'D',src:'Dark opaque glass for the test'});
mat('face',[240,236,224],.4,{conf:'B',src:'White clock face, Rau photo'});
mat('ormolu',[186,158,112],.38,{metal:.7,conf:'B',src:'Bronze swags and masks, Shipbuilder 1911 text. They stand out much paler than the iron in the Rau photo. Tone D'});
mat('edging',[168,160,143],.5,{conf:'D',src:'Pale edging with screws on the steps in the Rau photo. No text gives its material or colour'});
mat('velvet',[92,38,36],.85,{conf:'D',src:'Dark red upholstery, my choice'});
mat('brass',[176,146,88],.35,{metal:.85,conf:'D',src:'Brass fittings, tone is my choice'});
mat('cane',[150,116,72],.7,{conf:'D',src:'Cane work, tone is my choice'});
mat('cloth',[96,88,74],.9,{conf:'D',src:'Cloth, colour not known'});
mat('rug',[62,34,32],.95,{conf:'D',src:'Dark rug in the Rau photo, colour not known'});
mat('rug2',[128,104,74],.95,{conf:'D',src:'Paler lines in the rug border in the Rau photo, colour not known'});
mat('temp',[150,152,154],.8,{conf:'D',src:'Temporary zone border'});
// ---------- zones and buckets
const Z={};for(const z of['stair-boat','stair-A','stair-BC','stair-D','stair-lifts','ext-boat'])Z[z]={G:new Map(),inst:[],col:new G('COL_'+z,{map})};
function g(z,label,m,conf,src,o={}){const k=[label,m,conf,src,o.lod||''].join('|');const M=Z[z].G;
  if(!M.has(k))M.set(k,new G(((z==='ext-boat'?'EXT_':'')+label+'_'+m+(o.lod?'_'+o.lod:'')+'_'+z).replace(/[^\w-]+/g,'_'),{map,mat:m,conf,src,label,type:o.type,lod:o.lod,smooth:o.smooth??35,tex:o.tex||(/^(carve|band|bandw|gilt)$/.test(m)?1:m==='oak'?2.4:4)}));return M.get(k);}
// a modelled relief on a small displaced grid. f(s,t,out) with s and t from the middle of the tile
function relief(q,id,f,w,h,nx,ny,n,o={}){const S=RL.H[id],u=RL.carve[id]||RL.bronze[id],v0=o.v0||0,v1=o.v1??1,at=(a,b)=>{if(!S)return .1*(1-Math.min(1,2*Math.hypot(a-.5,b-.5)));const x=a*S.nx,y=b*S.ny,i=Math.min(S.nx-1,Math.floor(x)),j=Math.min(S.ny-1,Math.floor(y)),e=x-i,g_=y-j,d=(i,j)=>S.d[j*(S.nx+1)+i];return lerp(lerp(d(i,j),d(i+1,j),e),lerp(d(i,j+1),d(i+1,j+1),e),g_);};
  if(o.disc){const f0=q.fs.length,A=[0,.35,.7,.9,1].slice(0,Math.max(3,Math.min(5,ny+1))),Q=(j,i)=>{const r=A[j]/A[A.length-1]*.5,t=i/nx*TAU;return [.5+r*Math.cos(t),.5+r*Math.sin(t)];};
    q.gridUV(A.map((_,j)=>Array.from({length:nx+1},(_,i)=>{const [a,b]=Q(j,i),e=j===A.length-1;return f((a-.5)*w*(e?1.02:1),(b-.5)*h*(e?1.02:1),e?-.02:at(a,b)*(o.dep??1)+.01);})),(j,i)=>{const [a,b]=Q(j,i);return [lerp(u.u0,u.u1,a),lerp(u.v0,u.v1,b)];});q.face_to(f0,n);return;}
  const f0=q.fs.length,R=[];for(let j=0;j<=ny;j++)R.push(Array.from({length:nx+1},(_,i)=>{const a=i/nx,b=lerp(v0,v1,j/ny);return f((o.mir?-1:1)*(a-.5)*w,(j/ny-.5)*h,at(a,b)*(o.dep??1));}));
  q.gridUV(R,(j,i)=>[lerp(u.u0,u.u1,i/nx),lerp(u.v0,u.v1,lerp(v0,v1,j/ny))]);q.face_to(f0,n);}
// carved group with its own outline. f(s,t,out), s and t from -.5 to .5
function cut(q,id,f,n){const M=RL.CUT[id],u=RL.bronze[id],f0=q.fs.length;for(const c of M.q){const k0=q.fv.length;q.poly(c.map(i=>f(M.v[i][0],M.v[i][1],M.v[i][2])));for(let k=k0;k<q.fv.length;k++){const v=M.v[c[k-k0]];q.uv[2*k]=lerp(u.u0,u.u1,v[3]);q.uv[2*k+1]=lerp(u.v0,u.v1,v[4]);}}q.face_to(f0,n);}
// running moulding: strip between two paths, row 0 laurel, 1 acanthus, 2 egg and dart, 3 lamb's tongue. Faces right of travel
function rib(z,label,m,row,A,B,flip,c='B',s=SRC.rau,o={}){const q=g(z,label,m,c,s,o),U=[0],h=Math.hypot(...[0,1,2].map(k=>B[0][k]-A[0][k]));for(let i=1;i<A.length;i++)U.push(U[i-1]+Math.hypot(...[0,1,2].map(k=>A[i][k]-A[i-1][k])));
  const n=Math.max(1,Math.round(U[U.length-1]/h))/8,L=U[U.length-1];q.gridUV(A.map((p,i)=>[p,B[i]]),(i,j)=>[U[i]/L*n,(7-row+(j?.985:.015))/8],flip);}
const offs=(path,d)=>path.map((p,i)=>{const a=path[Math.max(0,i-1)],c=path[Math.min(path.length-1,i+1)],x=-(c[1]-a[1]),y=c[0]-a[0],L=Math.hypot(x,y)||1;return [p[0]+x/L*d,p[1]+y/L*d,p[2]];});
const partMesh=new Map(),panelIds=new Map();
async function inst(z,key,build,m,conf,src,u,y,h,o={}){Z[z].inst.push({key,build,m,conf,src,u,y,h,...o});}
const col=z=>Z[z].col;
const both=(z,G1,fn)=>{fn(G1);fn(col(z));};
const up=[0,0,1];
// horizontal plate with holes, top and bottom
function plate(z,label,m,conf,src,loops,h,t,o={}){
  both(z,g(z,label,m,conf,src),q=>{const T=typeof h==='function'?h:()=>h;q.region(loops,(a,b)=>[a,b,T(a,b)]);
    if(t)q.region(loops,(a,b)=>[a,b,T(a,b)-t],{flip:true});
    if(t)for(const [i,l] of loops.entries()){const f0=q.fs.length;q.grid([l.map(p=>[p[0],p[1],T(p[0],p[1])]),l.map(p=>[p[0],p[1],T(p[0],p[1])-t])],{closeJ:true});if(!i)q.orient(f0);else{q.orient(f0);let k=0;for(let j=0;j<f0;j++)k+=q.fs[j];q.flipFrom(f0,k);}}});
}
function ceiling(z,label,m,conf,src,loops,h){const T=typeof h==='function'?h:()=>h;both(z,g(z,label,m,conf,src),q=>q.region(loops,(a,b)=>[a,b,T(a,b)],{flip:true}));}
// The moulding profiles share one lightmap chart. Split the oak grain at each mitre.
function frameGrain(q,loop,prof,f){
 const v0=q.fv.length;
 q.ring(loop,prof,f);
 if(loop.length!==4||q.mat!=='oak')return;
 for(let i=v0;i<q.fv.length;i+=4){
   const side=((i-v0)/4)%4,a=loop[side],b=loop[(side+1)%4],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
   const off=Math.min(...q.uv.slice(2*i,2*i+8).filter((_,j)=>!(j%2)));
   for(let j=i;j<i+4;j++){
     q.uv[j*2]=(q.uv[j*2]-off)+.33*side+.21*len;
     q.uv[j*2+1]+=.51*side;
   }
 }
}
const BOL=[[0,-.012],[.015,.07],[.05,.1],[.1,.09],[.15,.035],[.19,-.012]];
// one straight wall p->q, room on the left hand side. openings in wall coordinates
function wall(z,p,q,h0,h1,ops,o={}){
  const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),e=[dx/L,dy/L],n=[-e[1],e[0]];
  const f=(s,h,out=0)=>[p[0]+e[0]*s+n[0]*out,p[1]+e[1]*s+n[1]*out,h];
  const B0=typeof h0==='function'?(s=>h0(...f(s,0).slice(0,2))):()=>h0;
  const {m='oak',conf='B',src=SRC.rau+'; '+SRC.GA,label='Wall panelling',depth=.3}=o;
  const loops=[],H=[];
  for(const w of ops){const loop=w.loop;H.push(w);loops.push(loop);}
  const lo=Math.min(B0(0),B0(L));
  const outer=[[0,B0(0)],[L,B0(L)],[L,h1],[0,h1]];
  // doors reach the floor: merge them in the outer loop
  const doors=H.filter(w=>w.door).sort((a,b)=>a.s0-b.s0),wins=H.filter(w=>!w.door);
  const out=[[0,B0(0)]];for(const w of doors)out.push([w.s0,B0(w.s0)],[w.s0,w.h1],[w.s1,w.h1],[w.s1,B0(w.s1)]);out.push([L,B0(L)],[L,h1],[0,h1]);
  both(z,g(z,label,m,conf,src),G1=>{let f0=G1.fs.length;G1.region([out,...wins.map(w=>w.loop)],(s,h)=>f(s,h),{sa:6,sb:20,swap:true});G1.face_to(f0,[n[0],n[1],0]);
    for(const w of H){f0=G1.fs.length;const l=w.door?[[w.s0,B0(w.s0)],[w.s0,w.h1],[w.s1,w.h1],[w.s1,B0(w.s1)]]:w.loop;
      G1.grid([l.map(t=>f(t[0],t[1],0)),l.map(t=>f(t[0],t[1],-depth))],{closeJ:!w.door});G1.orient(f0);let k=0;for(let j=0;j<f0;j++)k+=G1.fs[j];G1.flipFrom(f0,k);}});
  if(o.plain)return f;
  const BR=o.bare;
  const T=g(z,label+' mouldings',m,conf,src,{lod:'full'}),fr=(loop,prof=BOL)=>{const f0=T.fs.length;frameGrain(T,loop,prof,f);T.orient(f0,map(f(loop[0][0],loop[0][1],0)));};
  for(const w of H)fr(w.door?[[w.s0-.32,lo-.3],[w.s1+.32,lo-.3],[w.s1+.32,w.h1+.32],[w.s0-.32,w.h1+.32]]:arch(w.s0-.25,w.s1+.25,w.h0-.25,w.h1+.25,w.rise+.25),[[0,0],[.02,.09],[.12,.1],[.22,.05],[.24,0]]);
  // skirting, dado rail and cornice, broken at doors
  let a=0;const runs=[];for(const w of doors){runs.push([a,w.s0-.32]);a=w.s1+.32;}runs.push([a,L]);
  const strip=(s0,s1,b,t,d,fl)=>{if(s1-s0<.1)return;const nn=Math.max(1,Math.ceil((s1-s0)/8)),P=[];for(let i=0;i<=nn;i++)P.push(s0+(s1-s0)*i/nn);const f0=T.fs.length;
    const y=fl?(s=>B0(s)):()=>0;T.grid(P.map(s=>[f(s,b+y(s),0),f(s,b+y(s),d),f(s,t+y(s),d),f(s,t+y(s),0)]));T.orient(f0,map(f(s0,b+y(s0),0)));};
  if(!BR)for(const r of runs){strip(r[0],r[1],0,.62,.1,true);if(o.dado!==0)strip(r[0],r[1],o.dado||2.55,(o.dado||2.55)+.14,.12,true);}
  if(BR)return f;
  strip(0,L,h1-.42,h1-.12,.14);strip(0,L,h1-.12,h1,.26);{const k=Math.max(1,Math.ceil(L/8)),P=Array.from({length:k+1},(_,i)=>i/k*L);rib(z,'Cornice leaf band',m==='white'?'bandw':'band',1,P.map(s=>f(s,h1-.41,.145)),P.map(s=>f(s,h1-.13,.145)),true,conf,src,{lod:'full'});}
  // panels between openings
  const free=[];a=0;for(const w of [...H].sort((x,y)=>x.s0-y.s0)){free.push([a,w.s0-.45]);a=w.s1+.45;}free.push([a,L]);
  for(const r of free){const len=r[1]-r[0];if(len<.9)continue;const k=Math.max(1,Math.round(len/(o.pw||3.6))),w=len/k;
    for(let i=0;i<k;i++){const s0=r[0]+i*w+.22,s1=r[0]+(i+1)*w-.22,b=Math.max(B0(s0),B0(s1));if(s1-s0<.5)continue;
      const da=o.dado||2.55;if(i){const c0=r[0]+i*w,bp=(a,d,h2,h3)=>{const f0=T.fs.length,B=B0(c0);T.grid([[h2,0],[h2,1],[h3,1],[h3,0]].map(([t,k])=>[[c0-a,0],[c0-a,d],[c0+a,d],[c0+a,0]].map(p=>f(p[0],B+t,p[1]*k))));T.orient(f0,map(f(c0,(h2+h3)/2+B,0)));};const top=h1-.42-B0(c0);
        bp(.19,.07,.62,top-.32);for(const [a,d,p,q] of[[.23,.11,.62,.8],[.23,.11,da+.14,da+.36],[.21,.09,top-.62,top-.56],[.23,.1,top-.32,top-.2],[.26,.13,top-.2,top]]){bp(a,d,p,q);}}
      if(o.dado!==0)fr(rect(s0,s1,b+.8,b+da-.18));fr(rect(s0,s1,b+(o.dado!==0?da+.32:.85),h1-.62));}}
  return f;
}
// openings lying on a wall segment
function opsOn(deck,p,q,base){const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),R=[];
  for(const o of OP){if(o.deck!==deck||!o.wall_plane)continue;const pl=o.wall_plane,u=o.x_ft.map(x=>x-X0),y=o.y_ft;
    if(pl==='x'?(Math.abs(dx)>1e-6||Math.abs(p[0]-u[0])>.05):(Math.abs(dy)>1e-6||Math.abs(p[1]-y[0])>.05))continue;
    const t=pl==='x'?y:u,p0=pl==='x'?p[1]:p[0],sg=Math.sign(pl==='x'?dy:dx),s=t.map(v=>(v-p0)*sg).sort((a,b)=>a-b);
    if(s[0]<-.01||s[1]>L+.01)continue;
    const w={o,s0:s[0],s1:s[1],h0:base+o.above_deck_ft[0],h1:base+o.above_deck_ft[1],door:o.kind!=='window'};
    if(!w.door){w.rise=o.arch_rise_ft;w.loop=arch(w.s0,w.s1,w.h0,w.h1,w.rise,12);}
    R.push(w);}
  return R;}
function room(z,deck,outline,h0,h1,base,o={}){outline.forEach((p,i)=>{const q=outline[(i+1)%outline.length];if(o.skip&&o.skip(p,q))return;
  wall(z,p,q,h0,h1,opsOn(deck,p,q,base),o);});}
const mirror=h=>[...h.map(p=>[p[0],-p[1]]).reverse().filter(p=>true),...h].filter((p,i,a)=>{const q=a[(i+a.length-1)%a.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-6;});
// ---------- plan curves
const Wy=K.well_y,s_=K.apex-K.jog_u,Ra=(K.jog_y**2+s_*s_)/(2*s_),ca=K.apex-Ra,ta=Math.asin(K.jog_y/Ra);
const arcp=(t,r=Ra)=>[ca+r*Math.cos(t),r*Math.sin(t)],arcs=(t0,t1,n,r=Ra)=>Array.from({length:n+1},(_,i)=>arcp(lerp(t0,t1,i/n),r));
const wellU=[[-5.7,-Wy],[K.jog_u,-Wy],...arcs(-ta,ta,24),[K.jog_u,Wy],[-5.7,Wy]];
const wellL=[[-5.7,-Wy],[6.9,-Wy],[8,-8.9],[8,8.9],[6.9,Wy],[-5.7,Wy]];
const lift=rect(-13.75,-5.7,-Wy,Wy);
const YS=[0,9.7,8.28,7.29,6.4,5.8,5.35,5.03,4.79,4.7,4.65,4.52,4.4],SG=[0,2.4,1.31,.8,.45,.27,.1,.05,0,0,0,0,0],SP=K.riser,GO=K.going;
// plan of one main flight. Steps count from the foot, k=1 is the lowest nosing. pu,py: foot pier or newel of the outer rail, nu: newel of the middle rail
const planOf=(nM,YS,SG,pu,py,nu,wu,head)=>{const uN=k=>GO*(nM-k),sag=(k,t)=>{const i=Math.max(1,k);return SG[i]*(i===1?1-Math.sqrt(Math.max(0,1-Math.pow(t,2.6))):t*t*t);};
  const nose=(k,n=k<4?16:4)=>{const Y=YS[k];return Array.from({length:n+1},(_,i)=>{const t=-1+2*i/n,w=Math.sin(t*Math.PI/2),tt=k<2?w:t;return [uN(k)-sag(k,Math.abs(tt)),Y*tt];});};
  const P=[[pu,py],...(head||[])];for(let k=head?4:3;k<nM;k++)P.push([uN(k)-sag(k,1),YS[k]]);P.push([.3,K.land_y-.08]);return {nM,nose,path:cr(P,6),pu,py,nu,wu};};
const PLA=planOf(12,YS,SG,K.foot_u,K.foot_y,10.1,8);
// D deck, read off the reception room photograph with two camera fits: 14 risers in the main flight, pier at X 324.0, newel at X 326.45, lowest nosing at X 327.3
const KD=K.D,PLD=planOf(KD.nM,[...YS.slice(0,11),4.6,4.55,4.5,4.4],[0,2.4,1.31,1.28,.6,.27,.1,.05,0,0,0,0,0,0,0],KD.pier_u,K.foot_y,KD.newel_u,KD.well_u,[[KD.pier_u+.03,7.9],[KD.pier_u,7.29]]);
const wellD=[[-5.7,-Wy],[KD.well_u-1.1,-Wy],[KD.well_u,-8.9],[KD.well_u,8.9],[KD.well_u-1.1,Wy],[-5.7,Wy]];
const strPath=PLA.path;
// lesser of two heights with a rounded turn, r is the half width of the turn in feet of height
const smin=(a,b,r)=>{const h=Math.max(0,r-Math.abs(a-b))/r;return Math.min(a,b)-h*h*r*.25;};
const thin=(P,k)=>P.filter((p,i)=>i%k===0||i===P.length-1);
const sym=l=>[...l,...l.slice().reverse().filter(p=>p[0]>1e-6).map(p=>[-p[0],p[1]])];
// hand rail, laurel frieze and three stepped mouldings in one section, offsets from the rail height less .12
const RAIL=sym([[0,.125],[.09,.118],[.17,.095],[.228,.055],[.262,.002],[.26,-.045],[.235,-.082],[.2,-.1],[.2,-.12],[.165,-.135],[.15,-.16],[.15,-.2],[.132,-.205],[.132,-.455],[.155,-.46],[.155,-.49],[.12,-.495],[.12,-.525],[.085,-.53],[.085,-.56]]),
 RAILo=sym([[0,.12],[.22,.06],[.262,-.02],[.2,-.12],[.14,-.2],[.13,-.56]]);
// moulded string: cap, plain fascia, heavy roll, lower mould. Squeezed where the string is shallow
const STT=[[.10,0],[.165,-.015],[.195,-.05],[.195,-.095],[.165,-.12],[.165,-.185],[.145,-.2],[.145,-.29],[.125,-.31]],STB=[[.125,.44],[.15,.42],[.195,.38],[.218,.32],[.212,.255],[.18,.205],[.15,.19],[.15,.075],[.172,.05],[.172,0]];
const STF=[[.10,0],[.165,-.015],[.195,-.05],[.195,-.085],[.17,-.105],[.165,-.12]],SBF=[[.165,.02],[.165,0]];
function moulded(q,path,lo,hi,w,flat){const k=w/.3,f0=q.fs.length,n=path.length,R=path.map((p,i)=>{const a=path[Math.max(0,i-1)],c=path[Math.min(n-1,i+1)];let x=-(c[1]-a[1]),y=c[0]-a[0];const L=Math.hypot(x,y)||1;x/=L;y/=L;const l=lo(p),h=hi(p),z=Math.min(1,(h-l)/.95),S=sym([...(flat?STF:STT).map(t=>[t[0]*k,h+t[1]*z]),...(flat?SBF:STB).map(t=>[t[0]*k,l+t[1]*z])]);return S.map(t=>[p[0]+x*t[0],p[1]+y*t[0],t[1]]);});
  q.grid(R,{closeJ:true});q.poly(R[0]);q.poly(R[n-1],{flip:true});q.orient(f0);}
// a balustrade stretch: path in plan, rail height R, string bottom and top, all functions of the point
function balus(z,path,R,lo,hi,o={}){
  const c=o.conf||'B',s=o.src||SRC.rau+'; '+SRC.f73;
  const eco=z==='stair-BC'||z==='stair-D',pf=path.length>20?thin(path,eco?3:2):path,pl=path.length>12?thin(path,5):path,at3=(P,d)=>P.map(p=>[p[0],p[1],R(p)+d]);
  g(z,'Balustrade rail','oak',c,s,{lod:'full'}).sweep(at3(pf,-.12),RAIL);g(z,'Balustrade rail','oak',c,s,{lod:'light'}).sweep(at3(pl,-.12),RAILo);
  for(const e of[-1,1]){const q=offs(at3(pf,0),e*.137);rib(z,'Balustrade laurel band','band',0,q.map(p=>[p[0],p[1],p[2]-.57]),q.map(p=>[p[0],p[1],p[2]-.33]),e>0,c,s,{lod:'full'});}
  if(lo){moulded(g(z,'Balustrade string','oak',c,s,{lod:'full'}),pf,lo,hi,o.w||.3,o.flat);for(const q of[g(z,'Balustrade string','oak',c,s,{lod:'light'}),col(z)])q.band(pl,(i,p)=>lo(p),(i,p)=>hi(p),o.w||.3);}
  col(z).band(pl,(i,p)=>hi(p)-.05,(i,p)=>R(p),.3);
  // iron panels between posts at the given fractions
  const D0=[0];for(let i=1;i<path.length;i++)D0.push(D0[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const L=D0[D0.length-1];
  const at=s=>{let i=1;while(i<D0.length-1&&D0[i]<s)i++;const t=(s-D0[i-1])/(D0[i]-D0[i-1]||1);return [lerp(path[i-1][0],path[i][0],t),lerp(path[i-1][1],path[i][1],t)];};
  const cuts=o.cuts||[],pw=.26,E=[o.e0??.05,...cuts.flatMap(t=>[t*L-pw,t*L+pw]),L-(o.e1??.05)];
  for(let i=0;i<E.length;i+=2){const a=E[i],b=E[i+1],H=1.4,f=(s,t)=>{const p=at(a+s),l=hi(p)+.02,h=R(p)-.655;return [p[0],p[1],l+(h-l)*t/H];};
    if(b-a<.25)continue;
    // B and C have identical flights with a vertical translation. Reuse iron panels
    // at equal plan stations. Include the shape, slope and handedness in the key.
    for(const lod of['full','light']){
      const shared=z==='stair-BC'&&lod==='full',origin=map(f(0,0));
      const iron=shared?new G('Iron',{map:p=>map(p).map((v,i)=>v-origin[i])}):g(z,'Balustrade ironwork','iron',c,s,{lod,smooth:50});
      panel(iron,g(z,'Balustrade bronze','gilt',c,s,{lod,smooth:85}),f,b-a,H,{light:lod==='light',straight:o.straight,relief,cut,uv:RL.bronze,eco,end:o.end,free:o.free!==undefined&&(o.free>0?i===E.length-2:i===0)?o.free:undefined,oak:lod==='full'?g(z,'Balustrade panel frames','oak',c,s,{lod,smooth:40}):0,br2:lod==='full'?g(z,'Balustrade bronze husks','ormolu',c,s,{lod,smooth:60}):0});
      if(shared){
        const key='Baluster '+[origin[0],origin[1],b-a,...[0,.25,.5,.75,1].flatMap(t=>[...f((b-a)*t,0),...f((b-a)*t,H)].map((v,j)=>j%3===2?v-f(0,0)[2]:v))].map(x=>x.toFixed(5)).join(' ');
        if(!panelIds.has(key))panelIds.set(key,'Baluster '+panelIds.size);
        inst(z,panelIds.get(key),q=>Object.assign(q,{pos:iron.pos,fv:iron.fv,fs:iron.fs,uv:iron.uv}),'iron',c,s,...f(0,0),{label:'Balustrade ironwork',smooth:50,noLight:true});
      }
    }}
  for(const t of cuts){const p=at(t*L),q=at(t*L+.1),a=Math.atan2(q[1]-p[1],q[0]-p[0]),co=Math.cos(a),si=Math.sin(a),P=g(z,'Balustrade posts','oak',c,s);
    const w=(x,y)=>[p[0]+co*x-si*y,p[1]+si*x+co*y],k=[w(-pw,-.14),w(pw,-.14),w(pw,.14),w(-pw,.14)];
    const f0=P.fs.length;P.grid([k.map(v=>[...v,hi(v)-.05]),k.map(v=>[...v,R(v)-.3])],{closeJ:true});P.orient(f0);
    const Q=g(z,'Fruit drops','carve',c,s,{lod:'full',smooth:85});for(const e of[-1,1]){const a0=hi(p)+.12,a1=R(p)-.8;relief(Q,'drop',(x,y,d)=>{const v=w(x,e*(.142+d*.8));return [v[0],v[1],(a0+a1)/2+y];},.42,a1-a0,6,12,[-si*e,co*e,0],{v0:.18,mir:e<0});}}
}
const post=(z,u,y,w,h0,h1,o={})=>{const key=`newel ${w} ${(h1-h0).toFixed(3)} ${o.plain?1:0} ${o.notch||0}`;inst(z,key,(q,li)=>newel(q,w,0,h1-h0,{...o,light:li}),'oak',o.conf||'B',o.src||SRC.rau,u,y,h0,{label:o.label||'Oak newel',smooth:30});
  if(!o.plain){const Hh=h1-h0,nw=Math.min(.44,w*.56),t0=.55,t1=Hh-.5;if(t1-t0>.5)inst(z,`carving ${w} ${Hh.toFixed(3)}`,q=>{for(const n of[[1,0],[-1,0],[0,1],[0,-1]])relief(q,'drop',(x,y,d)=>[n[0]*(w/2-.028+d)-n[1]*x,n[1]*(w/2-.028+d)+n[0]*x,(t0+t1)/2+y],nw,t1-t0,4,9,[n[0],n[1],0],{mir:n[0]+n[1]<0,v0:Math.max(0,1-(t1-t0)/nw/4)});},'carve',o.conf||'B',(o.src||SRC.rau)+'; relief src/stair/relief.mjs',u,y,h0,{label:'Fruit and foliage drops',smooth:80,tex:1,noLight:true});}
  const b=w/2+.08;col(z).box(u-b,u+b,y-b,y+b,h0,h1);if(o.urn){const ec=z==='stair-BC'||z==='stair-D';inst(z,ec?'urn eco':'urn',(q,li)=>urn(q,li||(ec?2:0)),'oak_dark',ec?'D':'B',ec?'Position copied from the A deck picture. '+SRC.rau:SRC.rau,u,y,h1,{label:'Carved urn finial',smooth:32});}};
const colm=(z,u,y,h0,h1,order,r,o={})=>{const ec=z==='stair-BC'||z==='stair-D',key=`column ${order} ${r} ${(h1-h0).toFixed(3)}${ec?' eco':''}`;inst(z,key,(q,li)=>column(q,r,0,h1-h0,order,li||(ec?2:0)),'oak',o.conf||'B',o.src||SRC.ph,u,y,h0,{label:'Oak column',smooth:40});col(z).lathe([[r*1.4,h0],[r*1.4,h1]],[u,y,0],8);};
// ---------- one storey of stair: upper deck at H, nMain and nSide risers, foot on hB(u,y)
function flight(z,H,nM,nS,hB,o={}){
  let c=o.conf,s=o.src;const PL=o.plan||PLA,nose=PL.nose,strPath=PL.path,pu=PL.pu,U8=PL.wu,dn=PL.nu-10.1,SP=o.sp||K.riser,hL=H-nS*SP,h=k=>hL-SP*(nM-k),S=g(z,'Stair treads','tread',c,s,{tex:4}),Rz=g(z,'Stair risers','oak',c,s);
  const parts=(label,m,full,simple)=>{full(g(z,label,m,c,s,{lod:'full',tex:m==='tread'?4:2.4}));for(const q of[g(z,label,m,c,s,{lod:'light',tex:m==='tread'?4:2.4}),col(z)])simple(q);};
  // oak nosing with a rounded edge and a hollow below, let in at the front of the pale covering and held by screws. F front line, d way back from the edge
  const NP=[[.25,-.004],[.246,.006],[.035,.006],[.012,0],[0,-.022],[0,-.075],[.012,-.1],[.035,-.112],[.06,-.112],[.066,-.136],[.084,-.16],[.102,-.168]];
  const nosing=(F,h_,d,trim=(x,y)=>[x,y])=>{const B=(p,t)=>trim(p[0]+d[0]*t,p[1]+d[1]*t),q=g(z,'Stair nosings','oak',c,s,{lod:'full',smooth:50}),f0=q.fs.length;q.grid(NP.slice(7).map(t=>F.map(p=>[...B(p,t[0]),h_+t[1]])));q.face_to(f0,[-d[0],-d[1],.6]);
    const eg=g(z,'Step edging','edging',c,s,{lod:'full',smooth:50}),f9=eg.fs.length;eg.grid(NP.slice(0,8).map(t=>F.map(p=>[...B(p,t[0]),h_+t[1]])));eg.face_to(f9,[-d[0],-d[1],.6]);
    for(const w of[g(z,'Step edging','edging',c,s,{lod:'light'}),col(z)]){const f1=w.fs.length,G2=F.length>12?thin(F,2):F;w.grid((w===col(z)?[[0,0],[0,-.12]]:[[0,0],[0,-.12],[.1,-.12]]).map(t=>G2.map(p=>[...B(p,t[0]),h_+t[1]])));w.face_to(f1,[-d[0],-d[1],-.1]);}
    const sc=g(z,'Nosing screws','bronze',c,s,{lod:'full',smooth:0});let run=.5,L=0;for(let i=1;i<F.length;i++){const a=F[i-1],b=F[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(run<L+l){const t=(run-L)/l,p=B([lerp(a[0],b[0],t),lerp(a[1],b[1],t)],.075);sc.poly(Array.from({length:6},(_,k)=>[p[0]+.016*Math.cos(k/6*TAU),p[1]+.016*Math.sin(k/6*TAU),h_+.0085]));run+=1;}L+=l;}};
  for(let k=1;k<nM;k++){const j=k,nn=j===1?48:j<4?28:10;
    // At the D turn the string runs nearly across the tread. End the edging
    // and the covering inside it, including the rear of the rounded nosing.
    const inset=(x,y)=>{
      if(PL!==PLD||k<2||Math.abs(y)<4.7)return [x,y];
      const i=strPath.findIndex(p=>p[1]<=Math.abs(y));
      if(i<1)return [x,y];
      const a=strPath[i-1],b=strPath[i],edge=lerp(a[0],b[0],(Math.abs(y)-a[1])/(b[1]-a[1]));
      return [Math.max(edge-.045,x),y];
    };
    const F=nose(j),N=nose(j+1),Fs=nose(j,nn),lp=(A,B,d)=>[...A.map(p=>inset(p[0]-d,p[1])),...B.slice().reverse().map(p=>inset(p[0]-.12,p[1]))];
    parts('Stair treads','tread',q=>q.region([lp(Fs,nose(j+1,j+1<4?28:10),.244)],(a,b)=>[a,b,h(k)]),q=>q.region([lp(F,N,0)],(a,b)=>[a,b,h(k)]));nosing(Fs,h(k),[-1,0],inset);
    const lo=k===1?(p=>hB(p[0],p[1])):()=>h(k-1);
    both(z,Rz,q=>{const f0=q.fs.length,E=q===Rz?Fs:F;q.grid([E.map(p=>[...inset(p[0]-.1,p[1]),h(k)-.1]),E.map(p=>[...inset(p[0]-.1,p[1]),lo(p)])]);q.face_to(f0,[1,0,0]);
      if(k===1)for(const e of[0,1]){const a=F[e?F.length-1:0],b=N[e?N.length-1:0],f1=q.fs.length;q.poly([[a[0]-.1,a[1],h(k)],[b[0]-.12,b[1],h(k)],[b[0]-.12,b[1],lo(b)],[a[0]-.1,a[1],lo(a)]]);q.face_to(f1,[-1,0,0]);}});
  }
  // landing with its front riser, floor strip under the side flights
  const Yl=Array.from({length:9},(_,i)=>[0,-4.5+i*9/8]);parts('Stair treads','tread',q=>q.region([rect(-5.7,-.244,-4.5,4.5)],(a,b)=>[a,b,hL]),q=>q.region([rect(-5.7,0,-4.5,4.5)],(a,b)=>[a,b,hL]));nosing(Yl,hL,[-1,0]);
  both(z,Rz,q=>{const f0=q.fs.length;q.grid([[[-.1,-4.7,hL-.1],[-.1,4.7,hL-.1]],[[-.1,-4.7,hL-SP],[-.1,4.7,hL-SP]]]);q.face_to(f0,[1,0,0]);});
  const gs=(Wy-4.5)/(nS-1),Ns=y=>hL+SP+(Math.abs(y)-4.5)*SP/gs;
  for(const e of[-1,1]){c=o.sc||o.conf;s=o.ss||o.src;const Rs=g(z,'Stair risers','oak',c,s);for(let k=1;k<=nS;k++){const y0=4.5+gs*(k-1),y1=k<nS?y0+gs+.1:0,t=hL+SP*k;
      const P=(u,y,h_)=>[u,e*y,h_];
      if(k<nS)parts('Stair treads','tread',...[.244,0].map(d=>q=>{const f0=q.fs.length;q.region([rect(-5.7,0,Math.min(e*(y0+d),e*y1),Math.max(e*(y0+d),e*y1))],(a,b)=>[a,b,t]);q.face_to(f0,up);}));
      nosing(Array.from({length:4},(_,i)=>[-5.7+i*1.9,e*y0]),t,[0,e]);
      both(z,Rs,q=>{const f0=q.fs.length;q.grid([[P(-5.7,y0+.1,t-.1),P(0,y0+.1,t-.1)],[P(-5.7,y0+.1,t-SP),P(0,y0+.1,t-SP)]]);q.face_to(f0,[0,-e,0]);});}
    c=o.conf;s=o.src;
    // side balustrade
    const pth=Array.from({length:26},(_,i)=>[0,e*lerp(4.95,9.7,i<8?i/14:lerp(8/14,1,(i-8)/17))]),ez=y=>{const t=Math.max(0,(Math.abs(y)-8.6)/1.1);return .66*t*t*(3-2*t);},Rr=p=>smin(Ns(p[1])+2.44+ez(p[1]),H+3.02,.5);
    balus(z,pth,Rr,p=>Ns(p[1])-1.15,p=>smin(Ns(p[1])+.62,H+.92,.3),{conf:c,src:s,e0:.12,e1:.05,straight:false});
    // raking skirting on the wall side
    g(z,'Raking skirting','oak',c,s).band([[-5.62,e*4.5],[-5.62,e*Wy]],(i,p)=>Ns(p[1])-.9,(i,p)=>Ns(p[1])+.45,.12);
    // soffit of the side flight
    both(z,g(z,'Side flight soffits','white','D','No picture of the underside was found. Plain plaster is the simplest closed form'),q=>{const f0=q.fs.length;q.grid([[P2(-5.7,4.5),P2(0,4.5)],[P2(-5.7,Wy),P2(0,Wy)]]);q.face_to(f0,[0,0,-1]);function P2(u,y){return [u,e*y,Ns(y)-1.05];}});
    // outer balustrade of the main flight
    const pt=strPath.map(p=>[p[0],e*p[1]]),Nm=p=>hL-p[0]*SP/GO,sw=p=>{const t=Math.max(0,(1.4-p[0])/1.4);return .55*t*t;};
    balus(z,pt.map(p=>p),p=>Nm(p)+2.42+sw(p)+(o.foot?lerp(0,-.15,Math.max(0,Math.min(1,(p[0]-pu+1.6)/1.6))**2):0),p=>Math.max(Nm(p)-1.15,hB(p[0],p[1])+.02),p=>Nm(p)+.55,{conf:c,src:s,cuts:[.52],e0:.45,e1:.3,end:'key'});
    both(z,g(z,'Foot newel plinth','oak',c,s),q=>{const f0=q.fs.length,b=.45,y=e*K.foot_y;q.box(pu-b,pu+b,y-b,y+b,hB(pu,y),h(2)+.02);q.orient(f0);});
    if(o.foot)o.foot(e,h(2));else post(z,pu,e*K.foot_y,.72,h(2),h(2)+3.27,{urn:true,conf:c,src:s});
    post(z,0,e*K.land_y,.72,hL-1.3,hL+4.0,{urn:true,conf:c,src:s});
  }
  // underside: plain plaster carried into both strings, a small bead in the angle. No picture shows it, so the form is the plainest that closes it
  {const ds='No picture of the underside was found. Plain plaster with a bead along the strings is the simplest closed form',Uh=u=>hL-u*SP/GO-1.0,i8=strPath.reduce((m,p,i)=>p[0]>=U8?i:m,0),sp=strPath.slice(i8+1),a=strPath[i8],b=sp[0],t=(U8-a[0])/(b[0]-a[0]),Us=[[U8,lerp(a[1],b[1],t)],...sp.filter(p=>p[0]>.05),[0,K.land_y]];
   const so=(q,U)=>{let f0=q.fs.length;q.grid(U.map(p=>[-1,-.5,0,.5,1].map(e=>[p[0],e*p[1],Uh(p[0])])));q.face_to(f0,[-.3,0,-1]);
     f0=q.fs.length;q.grid([[-1,0,1].map(e=>[U8,e*U[0][1],Uh(U8)]),[-1,0,1].map(e=>[U8,e*U[0][1],hB(U8,0)-.3])]);q.face_to(f0,[-1,0,0]);
     f0=q.fs.length;q.grid([[-1,0,1].map(e=>[0,e*K.land_y,Uh(0)]),[-1,0,1].map(e=>[0,e*K.land_y,hL-.55])]);q.face_to(f0,[-1,0,0]);
     f0=q.fs.length;q.grid([[[-5.7,-4.5,hL-.55],[-5.7,4.5,hL-.55]],[[0,-4.5,hL-.55],[0,4.5,hL-.55]]]);q.face_to(f0,[0,0,-1]);};
   so(g(z,'Stair soffits','white','D',ds,{lod:'full'}),Us);so(g(z,'Stair soffits','white','D',ds,{lod:'light'}),thin(Us,5));so(col(z),thin(Us,5));
   const BD=[[-.02,.03],[-.02,-.05],[.02,-.075],[.06,-.05],[.09,.0],[.09,.03]],bq=g(z,'Soffit beads','white','D',ds,{lod:'full'});
   for(const e of[-1,1]){const P=offs(Us.map(p=>[p[0],e*p[1],Uh(p[0])]),e*.17);bq.sweep(P,e>0?BD.map(p=>[p[0],p[1]]):BD.map(p=>[-p[0],p[1]]));
     const n2=y=>Ns(y)-1.05;bq.sweep([4.6,6,8,Wy-.1].map(y=>[-.17,e*y,n2(y)]),e>0?BD:BD.map(p=>[-p[0],p[1]]));}
   bq.sweep([[-.02,-K.land_y,Uh(0)+.03],[-.02,K.land_y,Uh(0)+.03]],BD);}
  // middle balustrade from the lamp newel to the post on the landing edge
  const N=p=>hL-p[0]*SP/GO;
  // the rail keeps its slope almost to the newel, then the whole section turns down on to the cap
  const uc=8.95+dn,ue=9.72+dn,capT=h(1)+3.07,RM=p=>N(p)+2.8+(p[0]<1?.2*(1-p[0])**2:0)+(p[0]>7.6+dn?.2*((p[0]-7.6-dn)/1.35)**2:0),r0=RM([uc])-.68-capT;
  balus(z,[-.05,.25,.5,.75,1,1.5,2.5,4.9,7.6+dn,8+dn,8.3+dn,8.65+dn,uc].map(u=>[u,0]),RM,p=>Math.max(N(p)-.95,hB(p[0],0)+.02),p=>N(p)+.5,{conf:c,src:s,cuts:[.5],e0:.35,e1:.0,w:.42,straight:true,end:'key',free:1});
  {const tn=(q,sec,n)=>{const f0=q.fs.length,A=Array.from({length:n+1},(_,i)=>{const a=i/n*PI_/2;return sec.map(t=>[uc+(r0+.56+t[1])*Math.sin(a),t[0],capT+(r0+.56+t[1])*Math.cos(a)]);});q.grid(A,{closeJ:true});q.orient(f0);};tn(g(z,'Balustrade rail','oak',c,s,{lod:'full'}),RAIL,14);tn(g(z,'Balustrade rail','oak',c,s,{lod:'light'}),RAILo,4);
   for(const e of[-1,1]){const at=r=>Array.from({length:13},(_,i)=>{const a=i/12*PI_/2;return [uc+(r0+r)*Math.sin(a),e*.137,capT+(r0+r)*Math.cos(a)];});rib(z,'Balustrade laurel band','band',0,at(.11),at(.35),e>0,c,s,{lod:'full'});}
   // string from the last panel down to the newel
   moulded(g(z,'Balustrade string','oak',c,s,{lod:'full'}),[[uc,0],[ue,0]],p=>Math.max(N(p)-.95,hB(p[0],0)+.02),p=>N(p)+.5,.42);for(const q of[g(z,'Balustrade string','oak',c,s,{lod:'light'}),col(z)])q.band([[uc,0],[ue,0]],(i,p)=>Math.max(N(p)-.95,hB(p[0],0)+.02),(i,p)=>q===col(z)?N(p)+2.6:N(p)+.5,.42);}
  post(z,-.1,0,.5,hL,hL+3.05,{plain:true,nodrop:true,conf:c,src:s});
  post(z,PL.nu,0,.82,h(1),h(1)+3.07,{conf:c,src:s,notch:.1,label:'Foot newel of the middle balustrade'});
  return {hL,Ns,h};
}
// level balustrade with piers round a well
function level(z,path,H,o={}){balus(z,path,()=>H+3.02,()=>H-.05,()=>H+.92,{w:.36,flat:true,...o});}
// edge of the well after the Rau photo: two small rolls, a large half round, a bead, a leaf band drawn in, a lower fillet
const FS=[[.2,0],[.27,.0],[.29,.03],[.27,.07],[.24,.08],[.24,.11],[.22,.13],[.32,.47],[.36,.48],[.36,.53],[.39,.55],[.4,.58],[.39,.61],[.33,.63],[.26,.65],[.26,.67],...Array.from({length:9},(_,i)=>{const a=-PI_/2+i/8*PI_;return [.24+.235*Math.cos(a),.915+.235*Math.sin(a)];}),[.22,1.17],[.25,1.18],[.275,1.215],[.25,1.25],[.22,1.265],[.22,1.29],[.24,1.3],[.26,1.33],[.24,1.36],[.2,1.375]];
function fascia(z,path,H,c,s){const P=[...FS,...FS.slice().reverse().map(p=>[-p[0],p[1]])],q=path.map(p=>[p[0],p[1],H-1.13]),lt=[0,2,6,7,11,15,17,20,23,26,FS.length-1].map(i=>FS[i]);
  g(z,'Well fascia','oak',c,s,{lod:'full',smooth:42}).sweep(q,P);for(const k of[g(z,'Well fascia','oak',c,s,{lod:'light'}),col(z)])k.sweep(q,k===col(z)?[[-.4,0],[.4,0],[.4,1.375],[-.4,1.375]]:[...lt,...lt.slice().reverse().map(p=>[-p[0],p[1]])]);
  for(const e of[-1,1]){const at=(d,h)=>offs(q,e*d).map(p=>[p[0],p[1],p[2]+h]);rib(z,'Well fascia leaf band','band',1,at(.23,.135),at(.322,.465),e>0,c,s,{lod:'full'});}}
const PAIR=[6.86,7.94]; // two shafts side by side, plinths clear of each other
const wellRail=(z,H,c,s)=>{for(const e of[-1,1]){level(z,[[.4,e*Wy],[2.3,e*Wy],[4.4,e*Wy],[6.45,e*Wy]],H,{conf:c,src:s,straight:false});
    level(z,[[7.75,e*(Wy-.42)],[7.95,e*(K.foot_y+.45)]],H,{conf:c,src:s,e0:.0,e1:.0});
    for(const u of[0,...PAIR])post(z,u,e*Wy,.72,H,H+3.25,{conf:c,src:s,label:'Column pedestal'});}};
const BM=[[-.3,.02],[-.3,-.05],[-.285,-.09],[-.25,-.12],[-.22,-.13],[-.22,-.29],[-.2,-.32],[-.17,-.34],[.17,-.34],[.2,-.32],[.22,-.29],[.22,-.13],[.25,-.12],[.285,-.09],[.3,-.05],[.3,.02]];
// ceiling beams both ways with a beaded frame in each coffer, after the Olympic staircase photograph. ys: lines along the ship, first and last included
const beams=(z,h,us,y0,y1,ys=[],skip)=>{const s='Photographs of the Olympic staircase by W. H. Rau, 1911, and from the Boat Deck, for the form of beams and frames. Their places are inferred',q=g(z,'Ceiling beams','white','D',s,{type:'B'}),cf=g(z,'Coffer frames','white','D',s,{lod:'full',type:'B'}),Y=[y0,...ys,y1];
  for(const e of[-1,1]){for(const u of us)q.sweep([[u,Math.min(e*y0,e*y1),h],[u,Math.max(e*y0,e*y1),h]],BM);
    for(const y of[y0,...ys])q.sweep([[us[0]-.3,e*y,h+.012],[us[us.length-1]+.3,e*y,h+.012]],BM);
    for(let i=0;i+1<us.length;i++)for(let j=0;j+1<Y.length;j++){const a=us[i]+.75,b=us[i+1]-.75,c=Y[j]+.75,d=Y[j+1]-.75;if(d-c<.8||skip&&skip((a+b)/2,(c+d)/2))continue;const f0=cf.fs.length;cf.ring(rect(a,b,Math.min(e*c,e*d),Math.max(e*c,e*d)),[[0,0],[.02,.05],[.06,.065],[.1,.045],[.13,.02],[.2,.018],[.22,0]],(x,w,t)=>[x,w,h-t]);cf.orient(f0,map([a,e*c,h+.2]));}}};
const lamps=(z,h,us,ys,one)=>{const ec=z==='stair-BC'||z==='stair-D',kx=ec?' eco':'';const ls=SRC.rau+' for the lamp itself. Its place in the ceiling is inferred';for(const u of us)for(const y of ys)for(const e of one?[1]:[-1,1]){inst(z,'lamp rim'+kx,(q,li)=>lamp(q,new G('x',{}),li,ec),'bronze','D',ls,u,e*y,h,{label:'Bowl light rim',type:'B'});inst(z,'lamp glass'+kx,(q,li)=>lamp(new G('x',{}),q,li,ec),'cut','D',ls,u,e*y,h,{label:'Cut-glass bowl light',tex:.7,type:'B'});LIGHTS.push(map([u,e*y,h-.6]));}};
const LIGHTS=[],CH=[];
const T=.0984; // floor covering, 0.03 m on the hull thread's deck plates
// one tile pattern, 18 in square, half side .76 ft: corner triangles, thin rays and a dark middle, as in the Rau photo
const STAR=(()=>{const R=[[[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]]];for(let i=0;i<4;i++){const c=Math.round(Math.cos(i*PI_/2)),s=Math.round(Math.sin(i*PI_/2)),r=l=>l.map(([x,y])=>[c*x-s*y,s*x+c*y]);R.push(r([[.76,.25],[.76,.76],[.25,.76]]),r([[.26,0],[.76,.25],[.18,.18]]),r([[.18,.18],[.25,.76],[0,.26]]));}return R;})();
const star=q=>{for(const l of STAR)q.poly(l.map(p=>[...p,0]));};
const inside=(l,p)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const a=l[i],b=l[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
// stars stand on a chequered lattice, 3 ft each way, square to the ship. The border cuts through those it meets
function stars(z,H,out,band,keep=[]){const srcS=SRC.rau+' and '+SRC.ph;
  for(let i=-12;i<6;i++)for(let j=-10;j<11;j++){if((i+j)&1)continue;const u=10.91+3*i,y=3*j;let dm=9,L=null;
    for(let k=0;k+1<band.length;k++){const a=band[k],b=band[k+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),t=Math.max(0,Math.min(1,((u-a[0])*dx+(y-a[1])*dy)/(l*l))),d=Math.hypot(u-a[0]-t*dx,y-a[1]-t*dy);if(d<dm){dm=d;L=[a,[dy/l,-dx/l]];}}
    const inn=inside(band,[u,y]),ds=inn?-dm:dm;if(ds<-.6)continue;const c=[[-.76,-.76],[.76,-.76],[.76,.76],[-.76,.76]].map(p=>[u+p[0],y+p[1]]);
    if(!c.every(p=>inside(out,p))||c.some(p=>keep.some(k=>p[0]>k[0]&&p[0]<k[1]&&p[1]>k[2]&&p[1]<k[3])))continue;
    const seen=z==='stair-A'&&u>10&&u<17.5&&Math.abs(y)<9.5,cf=seen?'B':'D',sr=srcS+(seen?'':'. The motif continues here by inference');
    if(ds>1.2){inst(z,'star',star,'black',cf,sr,u,y,H+.006,{label:'Floor star',flat:true,type:'B'});continue;}
    const q=g(z,'Floor star cut by the border','black',cf,sr,{type:'B'}),sg=(u-L[0][0])*L[1][0]+(y-L[0][1])*L[1][1]>0===!inn?1:-1,sd=p=>sg*((p[0]-L[0][0])*L[1][0]+(p[1]-L[0][1])*L[1][1])-.17;
    for(const l of STAR){const P=l.map(p=>[p[0]+u,p[1]+y]),R=[];P.forEach((p,k)=>{const n=P[(k+1)%P.length],a=sd(p),b=sd(n);if(a>=0)R.push(p);if(a*b<0){const t=a/(a-b);R.push([lerp(p[0],n[0],t),lerp(p[1],n[1],t)]);}});const Q=R.filter((p,k)=>{const n=R[(k+1)%R.length];return Math.hypot(p[0]-n[0],p[1]-n[1])>1e-3;});if(Q.length>2)q.poly(Q.map(p=>[...p,H+.006]));}}}
function ribbon(z,H,path,c='B',w=.2){const q=g(z,'Floor border','black',c,SRC.ph+(c==='D'?'. Here by inference':''),{type:'B'}),n=path.length,R=path.map((p,i)=>{const a=path[Math.max(0,i-1)],c=path[Math.min(n-1,i+1)],N=(a,b)=>{const x=-(b[1]-a[1]),y=b[0]-a[0],l=Math.hypot(x,y)||1;return [x/l,y/l];};let m=i?N(a,p):N(p,c),v=i<n-1?N(p,c):m,x=m[0]+v[0],y=m[1]+v[1],l=Math.hypot(x,y)||1;x/=l;y/=l;const k=w/2/Math.max(.45,x*m[0]+y*m[1]);return [[p[0]-x*k,p[1]-y*k,H+.006],[p[0]+x*k,p[1]+y*k,H+.006]];});
  for(let i=0;i+1<n;i++){const f0=q.fs.length;q.poly([R[i][0],R[i+1][0],R[i+1][1],R[i][1]]);q.face_to(f0,up);}}
// furniture: pieces of one or more materials, front towards +u before turning by deg
function seat(z,kind,o,u,y,h,deg,conf,src,label,noCol){const a=deg*PI_/180,p=SEAT[kind](o),c=Math.cos(a),s=Math.sin(a);for(const [m,fn] of p.parts)inst(z,kind+' '+JSON.stringify(o)+' '+m,fn,m,conf,src,u,y,h,{label,smooth:45,rot:a,type:'B'});
  const [d0,d1,w,t]=p.box,L=[[d0,-w],[d1,-w],[d1,w],[d0,w]].map(([x,v])=>[u+c*x-s*v,y+s*x+c*v]);if(!noCol){const q=col(z),f0=q.fs.length;q.grid([L.map(k=>[...k,h]),L.map(k=>[...k,h+t])],{closeJ:true});q.poly(L.map(k=>[...k,h+t]));q.orient(f0);}}
// ================= Boat Deck hall
{const z='stair-boat',H=lvl.boat,h1=18.6,A=K.aft,Y=K.hall_y,out=[[-5.7,-Y],[A,-Y],[A,Y],[-5.7,Y]];
 plate(z,'Floor covering','tile','B',SRC.rau+'; '+SRC.GA,[[[-5.7,-Y],[A,-Y],[A,Y],[-5.7,Y],[-5.7,Wy],...wellU.slice(1,-1).reverse(),[-5.7,-Wy]]],H,T);
 const bo={dado:0,depth:K.wall_t-.3};
 wall(z,[A,-Y],[A,Y],H,h1,opsOn('boat',[A,-Y],[A,Y],H),bo);wall(z,[A,Y],[-5.7,Y],H,h1,opsOn('boat',[A,Y],[-5.7,Y],H),bo);wall(z,[-5.7,-Y],[A,-Y],H,h1,opsOn('boat',[-5.7,-Y],[A,-Y],H),bo);
 wall(z,[-5.7,Y],[-5.7,Wy],H,h1,opsOn('boat',[-5.7,Y],[-5.7,Wy],H),bo);wall(z,[-5.7,-Wy],[-5.7,-Y],H,h1,opsOn('boat',[-5.7,-Wy],[-5.7,-Y],H),bo);
 wall(z,[-5.7,Wy],[-5.7,-Wy],H,h1,[],{label:'Stair back wall',bare:true});
 const [dc,ra,rb,jz,gz,rise]=K.dome,ell=(k,n=48,o=0)=>Array.from({length:n},(_,i)=>[dc+(ra*k+o)*Math.cos(i/n*TAU),(rb*k+o)*Math.sin(i/n*TAU)]);
 ceiling(z,'Ceiling','white','B',SRC.rau,[out,ell(1,48,.35)],h1);
 // vestibules
 for(const e of[-1,1]){vest(z,'boat',e,H,h1);}
 // balustrade round the well
 const sB='refs/earlier-film/stairA.jpg (Olympic); '+SRC.rau,tp=14*Math.PI/180;
 for(const e of[-1,1]){const y=e*Wy;
  level(z,[.4,2.4,4.5,6.95].map(u=>[u,y]),H,{src:sB,straight:false});level(z,[7.75,10,12,K.jog_u-.4].map(u=>[u,y]),H,{src:sB});
  level(z,[[K.jog_u,e*(Wy-.4)],[K.jog_u,e*(K.jog_y+.4)]],H,{src:sB});
  level(z,arcs(e*(ta-.045),e*(tp+.035),14),H,{src:sB});
  for(const [u,yy,ur] of[[0,y],[7.35,y],[K.jog_u,y],[K.jog_u,e*K.jog_y,1],[...arcp(e*tp)]]){post(z,u,yy,.72,u>14||u===7.35?H:H-1.2,H+(ur?3.3:3.4),{urn:ur,src:sB,label:'Balustrade pier'});if(!ur)colm(z,u,yy,H+3.4,17.98,'leaf',.25,{src:sB+'; '+SRC.ph});}
  // scroll consoles under the piers
for(const [u,yy] of[[7.35,y]])for(const k of[-1,1])inst(z,'console '+k,(q,li)=>{consoles(q,li);if(k<0)for(const p of q.pos){p[0]*=-1;p[1]*=-1;}},'oak','B',SRC.rau+'. Two ribbed scrolls side by side, sizes read off the photo',u,yy+k*.06,H-.0,{label:'Scroll console',smooth:45});
 }
 // carved soffit under the edge, with a leaf band towards the hall
 {const run=[[0,-Wy],[7.35,-Wy],[K.jog_u,-Wy],...arcs(-ta,ta,24),[K.jog_u,Wy],[7.35,Wy],[0,Wy]];fascia(z,run,H,'B',sB);
  // stepped soffit frame, one mitred run round the opening as in the photo
  g(z,'Well edge soffit','oak','B',sB).sweep([[-5.6,-Wy],...run.slice(1,-1),[-5.6,Wy]].map(p=>[...p,8.62]),[[.2,.2],[.2,.0],[.06,-.05],[-.1,-.05],[-.18,.02],[-.3,.02],[-.36,.07],[-1.35,.07],[-1.41,.02],[-1.6,.02],[-1.66,.2]]);}
 level(z,arcs(-tp+.035,tp-.035,8),H,{src:sB});
 col(z).band(arcs(-ta,ta,24),()=>H-1.1,()=>H+3,.3);
 // girders on the columns, oak
 const GP=[[-.32,0],[.32,0],[.4,.1],[.4,.63],[-.4,.63],[-.4,.1]],gu=arcp(tp)[0],gz0=17.97;
 for(const e of[-1,1]){g(z,'Girders','oak','B',sB).sweep([[-5.7,e*Wy,gz0],[25.4,e*Wy,gz0]],GP);for(const k of[-1,1])rib(z,'Girder leaf band','band',1,[[-5.6,e*Wy+k*.405,gz0+.2],[25.3,e*Wy+k*.405,gz0+.2]],[[-5.6,e*Wy+k*.405,gz0+.55],[25.3,e*Wy+k*.405,gz0+.55]],k>0,'B',sB);}
 g(z,'Girders','oak','B',sB).sweep([[gu,-Wy+.4,gz0],[gu,Wy-.4,gz0]],GP);
 beams(z,h1,[-3.8,2.2,8.2,14.2,20.2],Wy+.4,Y-.15,[14.05,19.3]);lamps(z,h1,[-.8,5.2,11.2,17.2],[12.25,16.675,23.575]);lamps(z,h1,[-3.2],[7.8]);
 // dome ring, cornice, glass and leading
 const E3=(k,h,n=64)=>ell(1,n,k).map(p=>[p[0],p[1],h]);
 {const s=SRC.rau+'; '+SRC.sta;const NE=96,sheet=(q,P,first)=>{const f0=q.fs.length;q.grid(P.map(p=>E3(p[0],p[1],NE)),{closeJ:true});q.orient(f0);if(!first){let k=0;for(let i=0;i<f0;i++)k+=q.fs[i];q.flipFrom(f0,k);}};
  // oak ring: outer side with a leaf band, stepped underside, leaf band again inside
  sheet(g(z,'Dome oak ring','oak','B',s),[[.44,h1],[.44,18.52],[.40,18.5],[.40,18.12],[.45,18.08],[.45,18.0],[.42,17.96],[.3,17.95],[.2,17.95],[.18,18.0],[.08,18.0],[.06,18.05],[.0,18.055],[0,18.1],[.03,18.11],[.03,18.35],[-.02,18.36],[-.05,18.4],[-.05,jz]],1);
  // white cornice: carved band, plain steps, corona on blocks, dentils, roll
  sheet(g(z,'Dome cornice','white','B',s),[[-.05,jz],[-.09,jz+.02],[-.1,jz+.06],[-.07,jz+.09],[-.04,jz+.095],[-.04,jz+.28],[-.08,jz+.29],[-.08,jz+.33],[-.02,jz+.35],[-.02,jz+.42],[.03,jz+.44],[.03,jz+.74],[-.27,jz+.745],[-.27,jz+.78],[-.29,jz+.79],[-.29,jz+.87],[-.33,jz+.9],[-.33,jz+.93],[-.17,jz+.95],[-.17,jz+1.1],[-.2,jz+1.11],[-.245,jz+1.135],[-.26,jz+1.17],[-.245,jz+1.205],[-.2,jz+1.23],[-.1,jz+1.24],[-.1,gz+.02]]);
  {const cl=(k,h)=>{const r=ell(1,NE,k).map(p=>[p[0],p[1],h]);return [...r,r[0]];};
   rib(z,'Dome ring leaf band','band',1,cl(.408,18.13),cl(.408,18.49),false,'B',s);rib(z,'Dome ring leaf band','band',1,cl(.022,18.12),cl(.022,18.345),true,'B',s);rib(z,'Dome cornice bands','bandw',4,cl(-.05,jz+.1),cl(-.05,jz+.275),true,'B',s);}
  // blocks set round the ring: section along the radius, swept across the width
  const blocks=(q,N,w,S)=>{for(let i=0;i<N;i++){const t=(i+.5)/N*TAU,c=Math.cos(t),v=Math.sin(t),l=Math.hypot(rb*c,ra*v),nx=rb*c/l,ny=ra*v/l,P=(p,x)=>[dc+ra*c+nx*p[0]-ny*x,rb*v+ny*p[0]+nx*x,p[1]],f2=q.fs.length;q.grid([S.map(p=>P(p,-w/2)),S.map(p=>P(p,w/2))],{closeJ:true});q.poly(S.map(p=>P(p,-w/2)));q.poly(S.map(p=>P(p,w/2)),{flip:true});q.orient(f2);}};
  blocks(g(z,'Dome cornice blocks','white','B',s,{lod:'full',smooth:40}),76,.3,[[.04,jz+.75],[.04,jz+.5],[-.0,jz+.49],[-.05,jz+.53],[-.1,jz+.6],[-.16,jz+.63],[-.21,jz+.62],[-.245,jz+.65],[-.25,jz+.7],[-.24,jz+.75]]);
  blocks(g(z,'Dome dentils','white','B',s,{lod:'full',smooth:0}),230,.17,[[-.16,jz+.97],[-.235,jz+.97],[-.235,jz+1.085],[-.16,jz+1.085]]);
  const dome=(t,v,o=0)=>{const a=v*Math.PI/2;return [dc+(ra-.1+o)*Math.cos(a)*Math.cos(t),(rb-.1+o)*Math.cos(a)*Math.sin(t),gz+rise*Math.sin(a)+o*.6];};
  let q=g(z,'Dome glass','domeglass','D',SRC.sta+'. The rim and the white glass are visible. The rise of 5.3 ft follows from an ellipsoid fitted to it, 4.4 to 6 ft is possible',{type:'B'}),k=0;let f0=q.fs.length;const VG=[0,.08,.16,.24,.32,.4,.48,.57,.67,.77,.88,.97];q.grid(VG.map(v=>Array.from({length:72},(_,i)=>dome(i/72*TAU,v))),{closeJ:true});q.poly(Array.from({length:72},(_,i)=>dome(i/72*TAU,.97)));q.orient(f0);for(let i=0;i<f0;i++)k+=q.fs[i];q.flipFrom(f0,k);
  // 24 bays of equal length round the ellipse, counted on the photograph from the Boat Deck. Bay 0 is aft, bay 6 to starboard
  const M=24,NT=1440,AL=[0];for(let i=1;i<=NT;i++){const a=(i-.5)/NT*TAU;AL.push(AL[i-1]+Math.hypot(ra*Math.sin(a),rb*Math.cos(a)));}
  const tk=k=>{const n=Math.floor(k/M),x=(k/M-n)*AL[NT];let i=1;while(i<NT&&AL[i]<x)i++;return (n+(i-1+(x-AL[i-1])/(AL[i]-AL[i-1]))/NT)*TAU;};
  const LB=g(z,'Dome leading','iron','B',SRC.sta+' for the number of bays and the pattern up to half height',{smooth:50}),LD=g(z,'Dome leading, crown','iron','D','The photographs do not show the top of this dome. Continued after the dome of the after staircase',{smooth:50});
  for(let i=0;i<M;i++){const at=(x,v)=>[tk(i-.5+x),v],tb=(q,l,r=.026,n,sd=3)=>q.tube((n?cr(l,n):l).map(p=>dome(...at(...p),-.03)),r,sd,{normal:[.05,.02,1]}),P=(l,r,n,s)=>tb(LB,l,r,n,s),PP=(l,r,n)=>{P(l,r,n);P(l.map(p=>[1-p[0],p[1]]),r,n);},O=(x,v,a,b,n,r)=>P(oval(x,v,a,b,n),r);
    const leaf=(q,l,w)=>{const L=cr(l,3).map(p=>dome(...at(...p),-.03));leafy(q,L,un(crs([L[L.length-1][0]-L[0][0],L[L.length-1][1]-L[0][1],L[L.length-1][2]-L[0][2]],[.05,.02,1])),t=>w*Math.pow(Math.sin(PI_*(.2+.76*t)),.7),.02);};
    P([0,.1,.2,.3,.4,.48].map(v=>[0,v]),.05,0,4);tb(LD,[.48,.6,.72,.84,.95].map(v=>[0,v]),.045);
    P([[-.1,0],[-.1,.03],[.1,.03],[.1,0]],.028);
    if(i%2){PP([[.1,.03],[.09,.044],[.16,.055],[.32,.058],[.36,.05]],.026);O(.5,.05,.14,.047,16,.03);P([[.5,.1],[.5,.18],[.5,.27]],.026);
      for(const e of[-1,1]){leaf(LB,[[.5,.27],[.5+e*.07,.3],[.5+e*.09,.345]],.07);P([[.5,.35],[.5+e*.06,.38],[.5+e*.17,.41],[.5+e*.26,.46]],.034,3);leaf(LB,[[.5+e*.12,.392],[.5+e*.13,.42],[.5+e*.1,.45]],.06);
        tb(LD,[[.5+e*.26,.46],[.5+e*.46,.55],[.5+e*.75,.62],[.5+e*1.0,.64]],.034,3);}
      leaf(LB,[[.5,.27],[.5,.32],[.5,.375]],.1);tb(LD,[[.5,.37],[.5,.55],[.5,.7]],.026,2);for(const e of[-1,1])leaf(LD,[[.5,.66],[.5+e*.12,.72],[.5+e*.2,.77]],.1);}
    else{PP([[.1,.03],[.13,.045],[.17,.06],[.3,.063],[.42,.062],[.47,.078]],.026);leaf(LB,[[.5,.07],[.5,.085],[.5,.105]],.16);P([[.5,.1],[.5,i%4?.18:.16]],.026);
      if(i%4){const c=.09,a=.34,b=.105,R=[];for(const [x,y] of[[1,1],[-1,1],[-1,-1],[1,-1]]){const l=[[a,b-.036],[a-c*.8,b-.03],[a-c,b-.018],[a-c-.03,b]].map(p=>[.5+x*p[0],.285+y*p[1]]);R.push(...(x*y>0?l:l.reverse()));}P([...R,R[0]],.03);}else O(.5,.285,.33,.125,26,.03);
      for(const x of[0])O(x+.0,.285,.075,.02,10,.024);P([[.5,.4],[.5,.47]],.026);for(const e of[-1,1])P([[.5,.43],[.5+e*.09,.44],[.5+e*.13,.462],[.5+e*.08,.472],[.5+e*.06,.458]],.024,3);tb(LD,[[.5,.47],[.5,.64]],.026);leaf(LD,[[.5,.62],[.5,.68],[.5,.75]],.16);}
    if(i%2)O(1,.285,.075,.02,10,.024);}
  for(const [q,v] of[[LB,.012],[LD,.95]])q.tube(Array.from({length:97},(_,i)=>dome(i/96*TAU,v,-.03)),.045,3,{normal:[.05,.02,1]});}
 {const b0=[[-5,-Wy-1.3],[K.jog_u+1.2,-Wy-1.3],...arcs(-ta*.93,ta*.93,24,Ra+1.6),[K.jog_u+1.2,Wy+1.3],[-5,Wy+1.3]];ribbon(z,H,b0,'D');stars(z,H,out,b0,[[18.9,25.5,21.6,28.1],[18.9,25.5,-28.1,-21.6]]);}
 // seats and heater cases on the starboard side, as far as the photograph from the Boat Deck shows them
 {const s_=SRC.sta,sd=s_+'. Only the upper half shows above the balustrade, the rest is inferred';
  seat(z,'sofa',{L:9.6,cushions:[-.6,2.2]},-4.35,18.9,H,0,'B',sd,'Long upholstered seat');seat(z,'tub',{},4.9,25.3,H,-80,'B',sd,'Round-backed chair');
  for(const u of[.4,12.4])seat(z,'heater',{L:3.4},u,27.45,H,-90,'B',sd,'Case with a grille below the windows');}
 clock(z);
}
// vestibule in an after corner of the hall
function vest(z,deck,e,H,h1){const u0=K.vest_u,y0=K.vest_y,A=K.aft,Y=K.hall_y,t=.25,c='B',s=SRC.GA;
 const od=opsOn(deck,e<0?[A,e*y0]:[u0-t,e*y0],e<0?[u0-t,e*y0]:[A,e*y0],H);
 // outer faces, seen from the hall
 const o={label:'Vestibule partition',conf:c,src:s,depth:t};
 const P=(u,y)=>[u,e*y];
 if(e<0){wall(z,P(A,y0),P(u0,y0),H,h1,opsOn(deck,P(A,y0),P(u0,y0),H),o);wall(z,P(u0,y0),P(u0,Y),H,h1,[],o);}
 else{wall(z,P(u0,Y),P(u0,y0),H,h1,[],o);wall(z,P(u0,y0),P(A,y0),H,h1,opsOn(deck,P(u0,y0),P(A,y0),H),o);}
 // inner faces
 const oi={...o,depth:0,plain:true,label:'Vestibule lining',conf:'D',src:s+'. Lining and height inferred'},yi=y0+t,ui=u0+t,shift=w=>w;
 const door=OP.find(q=>q.id===deck+'-vest-'+(e<0?'port':'stbd')+'-inner'),a=door.x_ft[0]-X0,b=door.x_ft[1]-X0;
 if(e<0){wall(z,P(ui,yi),P(A,yi),H,h1,[{door:1,s0:a-ui,s1:b-ui,h1:H+door.above_deck_ft[1]}],oi);wall(z,P(ui,Y),P(ui,yi),H,h1,[],oi);}
 else{wall(z,P(A,yi),P(ui,yi),H,h1,[{door:1,s0:A-b,s1:A-a,h1:H+door.above_deck_ft[1]}],oi);wall(z,P(ui,yi),P(ui,Y),H,h1,[],oi);}
}
// carved panel Honour and Glory crowning Time
function clock(z){const s=SRC.rau+'; refs/rooms/commons/RMS_Olympic_Honour_and_Glory_Crowning_Time.JPG',w=K.wall,o=(m,lod,sm)=>g(z,'Clock panel',m,'B',s,{lod,smooth:sm});
 // Width and arch follow the wall grid of the Rau photo: outer half width 2.6 ft, arch radius 2.55, arch centre 15.25
 const kw=.86,my=y=>Math.sign(y)*(Math.abs(y)<3.1?Math.abs(y)*kw:Math.abs(y)<3.8?2.69+(Math.abs(y)-3.1)*1.6:Math.abs(y)),mh=h=>h<10.42?h:h<15.45?10.42+(h-10.42)*.96:h<=18.6?15.25+(h-15.45)*kw:h;
 const q=o('oak'),F=(y,h,out)=>[w+out,y,h],f=(y,h,out)=>F(my(y),mh(h),out),bx=(y0,y1,h0,h1,d)=>{const f0=q.fs.length;q.box(w,w+d,my(y0),my(y1),mh(h0),h1>17.5?h1:mh(h1));q.orient(f0);};
 const R=(l,p=BOL,G1=q,k=0)=>{const f0=G1.fs.length;G1.ring(l,p,(a,b,c)=>f(a,b,c+k));G1.orient(f0,map(f(l[0][0],l[0][1],k)));};
 const cv=o('carve','full',80),rel=(id,y,h,w_,h_,nx,ny,out,p={})=>relief(cv,id,(a,b,d)=>f(y+a,h+h_/2+b,out+d),w_,h_,nx,ny,[1,0,0],p),bd=(row,y0,y1,h0,h1,d)=>rib(z,'Clock panel bands','band',row,[f(y0,h0,d),f(y1,h0,d)],[f(y0,h1,d),f(y1,h1,d)],true,'B',s,{lod:'full'});
 const cy=12.93,DS=.86;
 // sill, winged beasts and shield, shelf
 bx(-3.75,3.75,8.4,8.62,.28);bx(-3.4,3.4,8.62,8.85,.36);R(rect(-2.4,2.4,6.6,8.2));
 rel('shi',0,8.85,4.3,1.13,66,22,.03);bx(-2.1,2.1,9.97,10.2,.42);bd(3,-2.1,2.1,9.99,10.18,.425);bx(-2.2,2.2,10.2,10.42,.52);bd(0,-2.2,2.2,10.21,10.41,.525);
 // picture: frame, figures
 R(rect(-1.78,1.78,10.42,14.55),[[0,0],[0,.3],[.06,.34],[.2,.34],[.26,.26],[.3,.22],[.3,-.0]]);rel('fig',0,10.62,3.06,3.95,88,112,.0);
 // entablature, lunette, arch, keystone
 bx(-1.86,1.86,14.55,14.92,.38);bd(1,-1.86,1.86,14.57,14.9,.385);bx(-1.92,1.92,14.92,15.02,.44);bx(-1.98,1.98,15.02,15.3,.5);bd(2,-1.98,1.98,15.03,15.29,.505);bx(-2.06,2.06,15.3,15.42,.62);
 rel('lun',0,15.42,4.2,2.15,60,30,.0);
 const ar=(r0,r1,d,p)=>{const f0=q.fs.length,A=Array.from({length:25},(_,i)=>i/24*Math.PI);q.grid(A.map(a=>[[r0,0],[r0,d],[r0+.1,d+.07],[r0+.18,d],[r1-.18,d],[r1-.1,d+.1],[r1,d+.06],[r1,0]].map(p=>f(p[0]*Math.cos(a),15.45+p[0]*Math.sin(a),p[1]))));q.orient(f0,map(f(0,15.45,0)));};
 ar(2.12,2.98,.32);{const A=Array.from({length:25},(_,i)=>Math.PI-i/24*Math.PI),P=(r,d)=>A.map(a=>f(r*Math.cos(a),15.45+r*Math.sin(a),d));rib(z,'Clock panel bands','band',3,P(2.76,.34),P(2.92,.43),true,'B',s,{lod:'full'});rib(z,'Clock panel bands','band',0,P(2.15,.36),P(2.27,.35),true,'B',s,{lod:'full'});}
 {const V=[[17.38,.3],[17.4,.46],[17.47,.53],[17.56,.53],[17.63,.47],[17.72,.43],[17.9,.45],[18.1,.52],[18.28,.6],[18.42,.67],[18.52,.68],[18.6,.62]],wk=h=>.22+(h-17.38)*.13,f0=q.fs.length;q.grid(cr(V,2).map(([h,d])=>[-1,-1,-.72,-.66,0,.66,.72,1,1].map((x,i)=>f(x*wk(h),h,i===0||i===8?0:d-(i===3||i===4||i===5?.035:0)))));q.orient(f0,map(f(0,18,0)));
  const lf=o('oak','full',60);for(const x of[-.14,.14])acan(lf,cr([[18.55,.67],[18.3,.62],[18.0,.52],[17.75,.46],[17.68,.52]],4).map(([h,d])=>f(x*wk(h)/.3,h,d-.01)),[0,1,0],t=>.115*Math.pow(Math.sin(PI_*(.18+.76*t)),.6),{lob:6,th:.045});for(const e of[-1,1])lf.tube(spiral(0,0,.1,.02,0,1.4,14).map(k=>F(e*(.33),mh(18.46)+k[1],.55+k[0])),t=>.022-.008*t,4,{normal:[0,1,0]});}
 for(const e of[-1,1]){const S=(a,b)=>e<0?[-b,-a]:[a,b];
  bx(...S(2.32,3.0),9.3,14.6,.2);bx(...S(2.24,3.08),8.85,9.2,.32);bx(...S(2.28,3.04),9.2,9.32,.26);R(rect(...S(2.42,2.9),9.55,14.3),BOL,q,.2);rel('cap',e*2.66,14.52,.95,.68,10,8,.2);bx(...S(2.18,3.1),15.2,15.42,.42);
  for(const k of[0,1])rel('drop',e*2.1,10.44+k*2.25,.6,2.35,9,26,.02,{v0:.02,mir:e<0});rel('spa',e*2.12,15.9,2.0,2.7,18,24,.0,{mir:e>0});
  {const G9=(a,h,o)=>[w+o,a,h];flatPil(q,(a,h,o)=>G9(e*3.22+a,h,o),.42,6.05,18.12,.2,{base:.7,cap:.85,k:1.15});for(const [y,b] of[[2.74,.1],[3.72,.09]])flatPil(q,(a,h,o)=>G9(e*y+a,h,o),b,6.05,18.0,.1,{base:.6,cap:.7,k:.6});}}
 const DS_=SRC.rau+' for the form. Whether this clock was fitted on Titanic by the day of sailing is not known',o2=(m,sm)=>g(z,'Clock dial',m,'D',DS_,{smooth:sm,type:'B'}),cl=o2('face',40),bz=o2('bronze',40);const disc=(G1,r0,r1,x,n=24)=>{const f0=G1.fs.length,A=Array.from({length:n},(_,i)=>i/n*TAU);if(!r0)G1.poly(A.map(a=>F(r1*Math.cos(a),cy+r1*Math.sin(a),x)));else G1.grid([A.map(a=>F(r1*Math.cos(a),cy+r1*Math.sin(a),.0)),A.map(a=>F(r1*Math.cos(a),cy+r1*Math.sin(a),x)),A.map(a=>F(r0*Math.cos(a),cy+r0*Math.sin(a),x))],{closeJ:true});G1.face_to(f0,[1,0,0]);};
 
 // white dial, moulded rim with a row of beads, Roman numerals
 disc(cl,0,.5*DS,.33,40);{const f0=bz.fs.length,A=Array.from({length:41},(_,i)=>i/40*TAU);bz.grid([[.61,.0],[.61,.3],[.6,.33],[.575,.35],[.56,.345],[.55,.36],[.525,.365],[.505,.35],[.495,.332]].map(p=>A.map(a=>F(DS*p[0]*Math.cos(a),cy+DS*p[0]*Math.sin(a),p[1]))));bz.face_to(f0,[1,0,0]);for(let i=0;i<48;i++){const a=i/48*TAU;bz.ball(F(DS*.585*Math.cos(a),cy+DS*.585*Math.sin(a),.348),[.016,.016,.016],5,3);}}
 const bk=o2('black',0),stroke=(a,p,q,t)=>{const c=Math.sin(a),v=Math.cos(a),W=(x,r)=>F(DS*(r*c+x*v),cy+DS*(r*v-x*c),.334),d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),n=[-d[1]/l*t,d[0]/l*t],f0=bk.fs.length;bk.poly([[p[0]-n[0],p[1]-n[1]],[q[0]-n[0],q[1]-n[1]],[q[0]+n[0],q[1]+n[1]],[p[0]+n[0],p[1]+n[1]]].map(z=>W(...z)));bk.face_to(f0,[1,0,0]);};
 const r0=.345,r1=.455,GL={I:[.026,[[0,r0,0,r1,1]]],V:[.06,[[-.026,r1,0,r0,1],[.026,r1,0,r0,.45]]],X:[.06,[[-.026,r1,.026,r0,1],[.026,r1,-.026,r0,.45]]]};
 ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const w=[...t].map(k=>GL[k][0]),W=w.reduce((a,b)=>a+b,0);let x=-W/2;[...t].forEach((k,j)=>{const m=x+w[j]/2;for(const [a,b,c,d,h] of GL[k][1])stroke(i/12*TAU,[m+a,b],[m+c,d],.0078*h);x+=w[j];});stroke(i/12*TAU,[-W/2,r0],[W/2,r0],.003);stroke(i/12*TAU,[-W/2,r1],[W/2,r1],.003);});
 for(let i=0;i<60;i++)stroke(i/60*TAU,[0,.468],[0,.485],i%5?.002:.005);
 stroke(TAU*(10+10/60)/12,[0,-.05],[0,.24],.012);stroke(TAU*10/60,[0,-.08],[0,.4],.008);disc(bk,0,.028,.337,14);
}
// ================= A deck
const halfA=[[A_(),0]];function A_(){return K.aft;}
const outA=mirror([[K.aft,28],[-7.2,28],[-7.2,18.9],[-18.5,18.9],[-18.5,14.9],[-23.6,14.9]]);
const outC=mirror([[26.7,32],[2.7,32],[2.7,23.2],[-23.6,23.2]]);
function storey(z,deck,out,H,hc,c,s,o={}){
 const holes=o.open?[]:[[[-13.75,-Wy],...wellL.slice(1,-1),[-13.75,Wy]]];
 const fl=o.hD||(()=>H);
 plate(z,'Floor covering',o.floor||'tile',c,s,o.open?[o.open]:[out,...holes],fl,T);
 // The short A wall clears the aft jambs of the two plain doors at |Y|19.
 // The floor and ceiling still meet plain at 296.10. B has no such doorway.
 const outline=deck==='A'?out.map(([u,y])=>[u===-18.5?297.05-X0:u,y]):out;
 room(z,deck,outline,o.hD||H,hc,H,{conf:c,src:s,m:o.m||'oak',...(o.wall||{})});
 const e0=o.top||wellL;ceiling(z,'Ceiling','white',c,s,o.open?[o.open]:[out,e0,rect(-13.75,-5.7-.0001,-Wy,Wy)],hc);
 // block of the three lifts and the wall behind the stair
 const lo=o.hD||H;
 for(const e of[-1,1]){const p=[-13.75,e*Wy],q=[-5.7,e*Wy];wall(z,e>0?p:q,e>0?q:p,lo,hc,[],{conf:c,src:s,m:o.m||'oak',label:'Lift shaft panelling'});}
 wall(z,[-5.7,Wy],[-5.7,-Wy],lo,o.up,[],{conf:c,src:s,m:'oak',label:'Stair back wall',bare:true});if(o.hL!==undefined)stairWall(z,o.hL,o.up,o.nS,c,s,deck==='A',o.sp);
 lifts(z,H,hc,lo,c,s);
}
// panels on the wall behind the stair, following the rise of the side flights. Places read off the Rau photo for the A deck wall
const DBL=[[0,-.012],[0,.05],[.03,.075],[.07,.07],[.09,.045],[.17,.045],[.19,.075],[.23,.095],[.28,.07],[.31,.02],[.32,-.012]],RKD=[[0,0],[.07,0],[.09,.03],[.09,.07],[.12,.1],[.13,.14],[.1,.17],[0,.18]];
function stairWall(z,hL,H,nS,c,s,toDome,SP=K.riser){const q=g(z,'Stair wall panels','oak',c,s,{lod:'full',smooth:40}),ql=g(z,'Stair wall panels','oak',c,s,{lod:'light'}),w=K.wall,gs=(Wy-4.5)/(nS-1),N=y=>hL+SP+(y-4.5)*SP/gs,top=toDome?17.75:H-.35;
 const R=(l,e,P=BOL)=>{for(const [k,p] of[[q,P],[ql,[P[0],P[P.length>>1],P[P.length-1]]]]){const f0=k.fs.length;frameGrain(k,l.map(p=>[e*p[0],p[1]]),p,(a,b,o)=>[w+o,a,b]);k.orient(f0,map([w,e*l[0][0],l[0][1]]));}};
 // dado rail that follows the flight, and in the hall sweeps up to the pedestal of the last pilaster
 const rail=(P,e)=>{for(const [k,S,l] of[[q,RKD,P],[ql,[RKD[0],RKD[3],RKD[5],RKD[7]],thin(P,3)],[col(z),[RKD[0],RKD[1],RKD[5],RKD[7]],thin(P,6)]]){const f0=k.fs.length;k.grid(l.map(p=>S.map(t=>[w+t[0],e*p[0],p[1]+t[1]])),{closeJ:true});for(const i of[0,l.length-1])k.poly(S.map(t=>[w+t[0],e*l[i][0],l[i][1]+t[1]]));k.orient(f0);}};
 const PF=(e,yc)=>(a,h,o)=>[w+o,e*yc+a,h];
 for(const e of[-1,1]){const a=4.35,b=7.25,f=Wy-.15;
  R([[a+.25,N(a+.25)+.7],[b,N(b)+.7],[b,N(b)+2.25],[a+.25,N(a+.25)+2.25]],e);if(top-N(b)>3.6)R([[a,N(a)+2.95],[b,N(b)+2.95],[b,top],[a,top]],e,DBL);
  if(!toDome){rail([[4.5,N(4.5)+2.48],[Wy,N(Wy)+2.48]],e);R([[8.75,N(8.75)+.7],[f,N(f)+.7],[f,N(f)+2.25],[8.75,N(8.75)+2.25]],e);if(top-N(f)>3.2)R([[8.75,N(8.75)+2.95],[f,N(f)+2.95],[f,top],[8.75,top]],e);if(top-N(8.4)>3)for(const k of[q,ql])flatPil(k,PF(e,8.05),.36,N(8.4)+2.7,top+.1,.12,{base:.45,cap:.5});continue;}
  const y1=8.72,y2=9.62,hT=12.17,Y0=N(y1)+2.48,sl=SP/gs,RP=[[4.5,N(4.5)+2.48],[6.6,N(6.6)+2.48],...Array.from({length:13},(_,i)=>{const t=i/12;return [lerp(y1,y2,t),Y0+(y2-y1)*sl*t+(hT-Y0-(y2-y1)*sl)*t*t*t];})];rail(RP,e);
  for(const k of[q,ql]){const u=k===ql?{base:.4,cap:.4}:{};
   flatPil(k,PF(e,8.05),.4,N(8.45)+2.66,18.1,.16,{base:.0,cap:.72,...(k===ql?{}:{})});flatPil(k,PF(e,9.0),.25,N(9.2)+2.9,17.95,.08,{base:0,cap:.5,k:.6});
   // last pilaster on its pedestal, a half pilaster at its side
   flatPil(k,PF(e,10.2),.42,H+.02,12.4,.24,{base:.6,cap:.42});flatPil(k,PF(e,10.2),.3,12.4,17.32,.16,{base:.45,cap:0});flatPil(k,PF(e,9.74),.15,12.4,17.97,.09,{base:.45,cap:.62,k:.6});}
  leafCap(q,PF(e,10.2),.3,17.3,17.97,.16);
  R([[8.7,N(8.7)+.7],[9.65,N(9.65)+.7],[9.65,N(9.65)+2.2],[8.7,N(8.7)+2.2]],e);
  // carved band under the ceiling
  const L0=[w+.05,e*3.8],L1=[w+.05,e*(Wy-.42)];for(const k of[q,ql]){const f0=k.fs.length;k.box(w,w+.05,Math.min(L0[1],L1[1]),Math.max(L0[1],L1[1]),18.13,18.6);k.box(w,w+.12,Math.min(L0[1],L1[1]),Math.max(L0[1],L1[1]),18.1,18.17);k.orient(f0);}
  rib(z,'Stair wall leaf band','band',1,[[w+.055,L0[1],18.18],[w+.055,L1[1],18.18]],[[w+.15,L0[1],18.58],[w+.15,L1[1],18.58]],e>0,c,s,{lod:'full'});}
 if(!toDome){R(rect(-3.4,3.4,hL+.6,H-.4),1,DBL);}
}
// front of the three lifts after Shipbuilder Fig 74: arches with keystones, four pairs of fluted pilasters, two straight pediments and a curved one with a crest
const BAY=6.57,GATES=[],LW=1.55,LSP=5.0;
function lifts(z,H,hc,lo,c,s){const u=-13.75,s2=(lo===hE?'E deck front copied from D. ':'')+SRC.f74+'. An illustration, so depths are D',loF=typeof lo==='function'?lo(u,0):lo,sp=LSP,w=LW,rise=w,f=(y,h,out=0)=>[u-out,y,h],bays=[-1,0,1];
 const arc=(i,r,n=14)=>[[i*BAY-r,loF],...Array.from({length:n+1},(_,k)=>{const a=PI_*(1-k/n);return [i*BAY+r*Math.cos(a),loF+sp+r*Math.sin(a)];}),[i*BAY+r,loF]];
 const loop=[[-Wy,loF],...bays.flatMap(i=>arc(i,w)),[Wy,loF],[Wy,hc],[-Wy,hc]];
 both(z,g(z,'Lift front','oak',c,s2),q=>{let f0=q.fs.length;q.region([loop],(a,b)=>f(a,b),{sa:6,sb:20,swap:true});q.face_to(f0,[-1,0,0]);
  for(const i of bays){const l=arc(i,w);f0=q.fs.length;q.grid([l.map(p=>f(...p)),l.map(p=>f(...p,-.5))]);q.orient(f0);let k=0;for(let j=0;j<f0;j++)k+=q.fs[j];q.flipFrom(f0,k);}});
 const F=g(z,'Lift front mouldings','oak',c,s2,{lod:'full',smooth:40}),Lt=g(z,'Lift front mouldings','oak',c,s2,{lod:'light'}),en=loF+sp+rise+.24,cap=Math.min(en+1.36,hc-.52);
 const run=(q,P,y0,y1)=>{const f0=q.fs.length;q.grid([y0,y1].map(y=>P.map(p=>f(y,p[1],p[0]))),{closeJ:true});for(const y of[y0,y1])q.poly(P.map(p=>f(y,p[1],p[0])));q.orient(f0);};
 // entablature over the pilasters, main cornice under the ceiling
 const E1=[[0,en],[.27,en],[.27,en+.12],[.3,en+.13],[.3,en+.21],[.33,en+.23],[.36,en+.27],[.44,en+.31],[.46,en+.34],[.46,en+.4],[0,en+.43]],E2=[[0,hc-.5],[.12,hc-.5],[.14,hc-.46],[.14,hc-.26],[.2,hc-.22],[.24,hc-.17],[.34,hc-.13],[.38,hc-.08],[.38,hc-.01],[0,hc-.01]];
 for(const P of[E1,E2])run(F,P,-Wy,Wy);for(const P of[E1,E2]){const a=P[0][1],b=P[P.length-1][1],d=Math.max(...P.map(p=>p[0]));run(Lt,[[0,a],[d*.7,a],[d,b],[0,b]],-Wy,Wy);}
 rib(z,'Lift front leaf band','band',1,[f(-Wy,hc-.45,.145),f(Wy,hc-.45,.145)],[f(-Wy,hc-.27,.145),f(Wy,hc-.27,.145)],false,'D',s2,{lod:'full'});
 // raking and curved cornices
 const RP=[[0,0],[.2,0],[.22,.05],[.3,.08],[.34,.13],[.34,.2],[0,.22]];
 for(const i of bays){const y=i*BAY,hw=3.0,b0=en+.41,top=cap-.22,P=i?[[-hw,b0],[0,top],[hw,b0]]:Array.from({length:15},(_,k)=>{const a=-1+k/7;return [a*hw,b0+(top-b0)*(1-a*a)];});
  for(const [q,S] of[[F,RP],[Lt,[RP[0],RP[1],RP[5],RP[6]]]]){const f0=q.fs.length;q.grid(P.map(p=>S.map(t=>f(y+p[0],p[1]+t[1],t[0]))),{closeJ:true});for(const p of[P[0],P[P.length-1]])q.poly(S.map(t=>f(y+p[0],p[1]+t[1],t[0])));q.orient(f0);}
  // architrave round the arch and keystone
  const AP=[[.02,0],[.02,.05],[.07,.09],[.2,.09],[.22,.06],[.33,.06],[.35,.11],[.4,.11],[.4,0]],n=22,fr=(q,A,m)=>{const f0=q.fs.length,at=r=>arc(i,w+r,m).map((p,k,l)=>k&&k<l.length-1?p:[p[0],loF]);const C_=A.map(t=>at(t[0]));q.grid(C_[0].map((_,k)=>A.map((t,j)=>f(...C_[j][k],t[1]))));q.face_to(f0,[-1,0,0]);};fr(F,AP,n);fr(Lt,[AP[0],AP[3],AP[7],AP[8]],10);
  for(const q of[F,Lt]){const f0=q.fs.length,a=loF+sp+rise-.12;q.grid([[.15,a,.17],[.2,en-.06,.24],[.25,en-.05,.27],[.25,en,.27]].map(([x,h,d])=>[f(y-x,h,0),f(y-x,h,d),f(y+x,h,d),f(y+x,h,0)]));q.poly([f(y-.15,a,0),f(y-.15,a,.17),f(y+.15,a,.17),f(y+.15,a,0)]);q.orient(f0,map(f(y,en-.2,0)));}
  // sill between the hall floor and the car
  both(z,g(z,'Lift sill','brass','D','Plain metal sill, inferred'),q=>{const f0=q.fs.length;q.box(u,-12.68,y-w-.35,y+w+.35,loF-.12,loF);q.orient(f0);});
  GATES.push({z,i,y,h:loF,deck:lo===hE?'E':H===0?'A':H===lvl.B?'B':H===lvl.C?'C':'D'});}
 // crest in the curved pediment
 inst(z,'lift crest',q=>{const S=[0,1,0];for(const e of[-1,1])for(const [a,l] of[[.15,.36],[.7,.42],[1.25,.4],[1.9,.34],[2.5,.24]]){const x=Math.sin(a)*e,v=Math.cos(a);acan(q,cr([[-.02,x*.06,v*.06],[-.12,x*l*.5,v*l*.5],[-.13,x*l*.85,v*l*.85],[-.05,x*l,v*l]],3),[0,v,-x],t=>.085*Math.pow(Math.sin(PI_*(.2+.78*t)),.6),{lob:3,th:.03});}for(let k=0;k<7;k++){const a=k/6*TAU,r=k===6?0:.075;q.ball([-.13,r*Math.cos(a),r*Math.sin(a)],[.05,.05,.05],7,5);}},'oak','D',SRC.f74+'. The motif is drawn only roughly there',u-.02,0,(en+.41+cap)/2-.02,{label:'Carved crest',smooth:60,noLight:true});
 // pilasters in pairs, two-tier panels between them, narrow side panels
 const PH=en-loF;for(const y of[-BAY-3.1,-BAY-2.4,-BAY+2.4,-2.4,2.4,BAY-2.4,BAY+2.4,BAY+3.1])inst(z,'lift pilaster '+PH.toFixed(2),q=>pilaster(q,.58,PH),'oak',c,s2,u,y,loF,{label:'Fluted pilaster on the lift front',smooth:35});
 for(const e of[-1,1]){const y=e*BAY/2;for(const [a,b] of[[.55,2.35],[2.65,PH-.45]]){const f0=F.fs.length;F.ring(rect(y-.5,y+.5,loF+a,loF+b),BOL,(q,t,o)=>f(q,t,o));F.orient(f0,map(f(y,loF+a,0)));}}
}
// ceiling of the lift lobby: three framed panels with a bowl light in each, the middle one with stepped-in corners
function lobbyCeiling(z,h,conf){const s=SRC.f74+'. Sizes D',q=g(z,'Lobby ceiling frames','white',conf,s,{lod:'full'}),P=[[0,0],[.02,.07],[.09,.1],[.2,.085],[.23,.05],[.36,.045],[.4,.0]],u0=-22.6,u1=-14.9;
 for(const i of[-1,0,1]){const y=i*BAY,a=2.75,c=1.0,L=i?rect(u0,u1,y-a,y+a):[[u0+c,-a],[u1-c,-a],...cr([[u1-c,-a+.25],[u1-c+.25,-a+.75],[u1-c+.75,-a+1]],3),[u1,-a+1],[u1,a-1],...cr([[u1-c+.75,a-1],[u1-c+.25,a-.75],[u1-c,a-.25]],3),[u1-c,a],[u0+c,a],...cr([[u0+c,a-.25],[u0+c-.25,a-.75],[u0+c-.75,a-1]],3),[u0,a-1],[u0,-a+1],...cr([[u0+c-.75,-a+1],[u0+c-.25,-a+.75],[u0+c,-a+.25]],3)];
  const f0=q.fs.length;q.ring(L,P,(x,w,t)=>[x,w,h-t]);q.orient(f0,map([L[0][0],L[0][1],h+.3]));lamps(z,h,[-18.75],[y],1,1);}}
const spare=(z,H,top,order,c,s,free=top)=>{for(const e of[-1,1]){for(const u of[0,...PAIR])colm(z,u,e*Wy,H+3.25,top,'ionic',.27,{conf:c,src:s});
  for(const [u,y] of[[K.jog_u-.54,e*Wy],[K.jog_u+.54,e*Wy],arcp(e*14*Math.PI/180)]){post(z,u,y,.72,H,H+3.25,{conf:c,src:s,label:'Column pedestal'});colm(z,u,y,H+3.25,free,'ionic',.27,{conf:c,src:s});}}};
{const z='stair-A',H=0,c='B',s=SRC.rau+'; '+SRC.f73+'; '+SRC.GA;
 storey(z,'A',outA,H,8.75,c,s,{top:wellU,up:lvl.boat,hL:6,nS:7});
 for(const e of[-1,1])vest(z,'A',e,H,8.75);
 {const s_=SRC.GA+'. Threshold and jamb inferred';plate(z,'Door sills','teak','D',s_,[rect(K.aft,K.aft+.5,10.4,15.7)],H+.003,T);
  both(z,g(z,'Doorway lining','oak','D',s_),q=>{for(const [a,b,c0,d] of[[10.3,10.8,H,H+6.6],[15.7,15.85,H,H+6.6],[10.3,15.85,H+6.6,H+6.75]]){const f0=q.fs.length;q.box(K.aft+.29,K.aft+.5,a,b,c0,d);q.orient(f0);}});}
 flight(z,lvl.boat,12,7,()=>0,{conf:c,src:s,sc:'C',ss:SRC.rau+'. The slope of the hand rail and string on two photographs gives seven steps of 6 in. They are partly hidden and cannot be counted one by one'});
 wellRail(z,H,c,s);for(const e of[-1,1])fascia(z,[[0,e*Wy],[6.9,e*Wy],[8.0,e*8.95]],H,c,s);
 spare(z,H,8.35,'ionic',c,s);
 lobbyCeiling(z,8.75,'D');
 beams(z,8.75,[-2.7,3.3,9.2,15.2,21.2],Wy+1.68,27.85,[18]);lamps(z,8.75,[.3,6.25,12.2,18.2],[14.87,22.93]);
 {const h=[[11.63,0],[11.6,1.83],[11.47,3.6],[11.35,4.84],[11.11,6.0],[10.85,7.1],[10.43,8.18],[9.93,9.05],[9.42,9.6],[9.15,9.87]],m=cr([...h.slice(1).reverse().map(p=>[p[0],-p[1]]),...h],3),ex=e=>[[9.0,e*10.6],[9.0,e*13.9],[-5,e*13.9]],bd=[...ex(-1).reverse(),...m,...ex(1)];
  ribbon(z,H,m);for(const e of[-1,1])ribbon(z,H,[[9.15,e*9.87],...ex(e)],'D');
  const RG=[0,12,-17.4,-11.6];stars(z,H,outA,bd,[[18.9,25.5,21.6,28.1],[18.9,25.5,-28.1,-21.6],[12.9,17.1,-11.4,-8.7],[12.9,17.1,8.7,11.4],[18.2,21.2,-3.6,-1.2],[18.2,21.2,1.2,3.6],[-14.9,-4,-10.3,10.3],RG]);
  // rug beside the stair, only its inner edge is in the picture
  const sr=SRC.rau+'. Only the inner edge of the rug is visible, so its length, width and field are assumed',rg=(m,a,b,c,d,h)=>{const q=g(z,'Rug',m,'D',sr,{type:'B'}),f0=q.fs.length;q.poly([[a,c,h],[b,c,h],[b,d,h],[a,d,h]]);q.face_to(f0,up);};
  rg('rug',RG[0],RG[1],RG[2],RG[3],.03);for(const [i,w,m] of[[.18,.1,'rug2'],[.42,.26,'rug2'],[.82,.08,'rug2']]){const [a,b,c,d]=[RG[0]+i,RG[1]-i,RG[2]+i,RG[3]-i];rg(m,a,b,c,c+w,.034);rg(m,a,b,d-w,d,.034);rg(m,a,a+w,c+w,d-w,.034);rg(m,b-w,b,c+w,d-w,.034);}}
 // seats: two cane chairs in the Rau photo, a long bench under the windows in Shipbuilder figure 73
 {const s_=SRC.rau+'. Place on the floor judged by eye';seat(z,'cane',{},17.4,-6.6,H,150,'D',s_,'Cane armchair');seat(z,'cane',{},20.9,-7.9,H,170,'D',s_,'Cane armchair');seat(z,'sofa',{L:6.4,scroll:1},.2,-26.5,H,90,'D',SRC.f73+'. Size and exact place assumed','Bench with scrolled ends');}
 cherub(z,10.1,0,SP+3.07);
}
// cherub with a flame lamp. Places read off the Rau photo at 200 px to the foot, depths are judged by eye
function cherub(z,u,y,h){CH.push({z,u,y,h});const V=p=>[u+p[0],y+p[1],h+p[2]],s=SRC.rau,G1=g(z,'Cherub lamp','bronze','B',s,{smooth:50}),G2=g(z,'Cherub lamp detail','bronze','B',s+'. Locks, feathers and fingers simplified',{smooth:70,lod:'full'});
 G1.lathe([[.0,h],[.56,h],[.57,h+.03],[.55,h+.06],[.5,h+.075],[.5,h+.1],[.53,h+.12],[.52,h+.16],[.44,h+.2],[.0,h+.24]],[u,y,0],28);
 // leaves and stones on the plinth
 for(let i=0;i<22;i++){const a=i*2.4,r0=.12+.012*i,l=.2+.05*(i%3),c=Math.cos(a),v=Math.sin(a);acan(G2,cr([[c*r0,v*r0,.24],[c*(r0+l*.45),v*(r0+l*.45),.36+.03*(i%4)],[c*(r0+l*.85),v*(r0+l*.85),.3],[c*(r0+l),v*(r0+l),.2+.04*(i%2)]],2).map(V),[-v,c,0],t=>.085*Math.pow(Math.sin(PI_*(.2+.75*t)),.6),{lob:3,th:.03});}
 // torch: leafed horn from the port hand over the chest, ribbed shaft between two bands, plain upper part
 const H1=cr([[.3,-.57,2.3],[.33,-.6,2.22],[.38,-.52,2.17],[.42,-.38,2.3],[.42,-.14,2.42],[.36,.04,2.62],[.27,.09,2.92]],4),H2=cr([[.27,.09,2.92],[.2,.09,3.2],[.14,.07,3.5]],3),H3=cr([[.14,.07,3.5],[.08,.03,3.75],[.05,.0,4.0]],3);
 G1.tube(H1.map(V),t=>t<.06?.045:.05+.035*t,8,{normal:[1,0,0]});G1.tube(H2.map(V),t=>.082,8,{normal:[1,0,0]});G1.tube(H3.map(V),t=>.085+.05*t*t,10,{normal:[1,0,0]});
 for(const c of[H2[0],H2[H2.length-1],H1[9]])G2.tube([V(c),V([c[0]-.012,c[1],c[2]+.05])],.103,12,{normal:[1,0,0]});
 for(let i=0;i<9;i++){const a=i/9*TAU;G2.tube(cr(H2,3).map((c,k,l)=>{const w=a+k/l.length*2.4;return V([c[0]+.08*Math.cos(w),c[1]+.08*Math.sin(w),c[2]]);}),.018,3,{normal:[1,0,0]});}
 for(let i=0;i<12;i++){const k=5+i*1.4,q=Math.min(H1.length-3,Math.floor(k)),c=H1[q],n=H1[q+2],a=i*2.2;acan(G2,[c,n.map((v,m)=>lerp(c[m],v,.6)),n].map((c,m)=>V([c[0]+(.075+.02*m)*Math.cos(a),c[1]-.02*m,c[2]+(.075+.025*m)*Math.sin(a)])),un([-Math.sin(a),.2,Math.cos(a)]),t=>.075*Math.sin(PI_*(.25+.7*t)),{lob:2,th:.025});}
 // cup with a rim of leaves, tiered ring, flame of stacked tongues
 G1.lathe([[.13,h+3.93],[.2,h+3.98],[.25,h+4.02],[.27,h+4.07],[.22,h+4.1],[.22,h+4.12],[.235,h+4.13],[.235,h+4.18],[.2,h+4.19]],[u+.03,y,0],24);
 for(let i=0;i<16;i++){const a=i/16*TAU,c=Math.cos(a),v=Math.sin(a);acan(G2,cr([[.2,4.1],[.27,4.1],[.305,4.03],[.29,3.95],[.25,3.93]],2).map(p=>V([.03+p[0]*c,p[0]*v,p[1]])),[-v,c,0],t=>.068*Math.sin(PI_*(.25+.65*t)),{lob:2,th:.025});}
 {const fl=g(z,'Cherub lamp shade','glow','B',s,{smooth:70});fl.lathe([[.2,h+4.16],[.265,h+4.25],[.29,h+4.38],[.27,h+4.52],[.21,h+4.66],[.13,h+4.8],[.06,h+4.92],[.0,h+5.02]],[u+.03,y,0],24);
  const fd=g(z,'Cherub lamp shade','glow','B',s,{smooth:70,lod:'full'});for(const [n,h0,h1,r0,r1,r2,w,ph] of[[8,4.2,4.56,.25,.305,.285,.12,0],[8,4.3,4.7,.27,.285,.225,.115,.4],[7,4.45,4.82,.25,.235,.165,.105,.1],[5,4.6,4.93,.2,.165,.1,.09,.6],[3,4.75,5.0,.12,.09,.045,.06,0]])for(let i=0;i<n;i++){const a=(i+ph)/n*TAU+.12*Math.sin(i*5),dh=.05*Math.sin(i*3.7),tw=.35;fd.fs.length;
    const P=cr([[r0,h0,0],[r1,lerp(h0,h1,.4),.2],[lerp(r1,r2,.6),lerp(h0,h1,.75),.7],[r2,h1+dh,1]],3).map(([q,k,t])=>V([.03+q*Math.cos(a+tw*t),q*Math.sin(a+tw*t),k]));leafy(fd,P,[-Math.sin(a+tw*.4),Math.cos(a+tw*.4),0],t=>w*Math.pow(Math.sin(PI_*(.3+.69*t)),.8),.035);}}
 // The wide, diagonal folds on the two Olympic views fall under the
 // bent knee. Turn the hem and the upper lip back into the casting.
 const drape=g(z,'Cherub drapery','bronze','D',s+'. Folds fitted to two views. The hidden return is inferred.',{smooth:65});
 const silk=(t,a)=>{
   const c=Math.cos(a),r=Math.sin(a),bias=(1+r)/2;
   const low=1.04+.18*bias-.062*c,high=1.42+.78*bias**1.55-.08*c;
   const h=lerp(low,high,t),k=TAU*(2.45*t+.18*c+.09*Math.sin(2*a+t));
   const b=.338+.042*Math.sin(t*Math.PI)+.022*Math.sin(k)-.010*Math.cos(2*k);
   return V([-.04+.058*t+b*c,.012+(b+.026)*r,h]);
 };
 const f0=drape.fs.length;
 drape.grid(Array.from({length:21},(_,i)=>Array.from({length:36},(_,j)=>{
   const a=TAU*j/36,p=silk(Math.min(1,Math.max(0,(i-1)/18)),a);
   if(i===0||i===20){p[0]-=.19*Math.cos(a);p[1]-=.19*Math.sin(a);p[2]+=i===0?.08:-.08;}
   return p;
 })),{closeJ:true});drape.orient(f0,map(V([0,0,1.4])));
 for(const t of [0,1])drape.tube(Array.from({length:37},(_,j)=>silk(t,j*TAU/36)),.018,5,{normal:[0,0,1]});
 // hair in large separate curls round the head
 const hc=[.05,-.25,3.08],fw=un([.6,-.62,-.5]);
 for(let i=0;i<58;i++){const a=i*2.39996,b=1-(i+.5)*2/64,rr=Math.sqrt(1-b*b),n=[rr*Math.cos(a),rr*Math.sin(a),b],d=n[0]*fw[0]+n[1]*fw[1]+n[2]*fw[2];if(d>.42||b<-.62)continue;
  const t1=un(crs(n,[.3,.2,.9])),t2=crs(n,t1),sg=i%2?1:-1,rd=.068+.016*(i%3);G2.tube(Array.from({length:15},(_,j)=>{const t=j/14,q=sg*t*TAU*(1.1+.08*(i%4))+i,e=rd*(1-.8*t*t),o=.205+.112*Math.sin(2.1*t)+.035*Math.sin(q+i)+.021*Math.cos(a);return V([0,1,2].map(m=>hc[m]+n[m]*o+e*(t1[m]*Math.cos(q)+t2[m]*Math.sin(q))));}),t=>.045*(1-.68*t*t),6,{normal:n});}
 // fingers of the hand on the torch and of the hand on the horn
 for(let i=0;i<4;i++){const k=3.66+.045*i,c=[lerp(.12,.09,i/3),lerp(.05,.03,i/3)];G2.tube(Array.from({length:7},(_,j)=>{const a=1.25-j/6*2.5;return V([c[0]+.125*Math.cos(a),c[1]+.125*Math.sin(a),k+.02*Math.sin(j)]);}),t=>.028*(1-.3*t),5,{normal:[0,0,1]});}
 G2.tube(cr([[.02,.16,3.68],[-.02,.1,3.78],[.0,.0,3.86]],3).map(V),t=>.032*(1-.3*t),5,{normal:[1,0,0]});
 for(let i=0;i<4;i++){const c=[.4,-.44+.05*i,2.24+.035*i];G2.tube(Array.from({length:6},(_,j)=>{const a=-1.9+j/5*2.7;return V([c[0]+.095*Math.cos(a),c[1]-.02*j,c[2]+.095*Math.sin(a)]);}),t=>.027*(1-.3*t),5,{normal:[0,1,0]});}
 for(let i=0;i<5;i++)G2.ball(V([.36-.012*i*i*.6,-.09+.042*i,.305]),[.04-.003*i,.024-.002*i,.024],6,4);
 // small wings: three rows of feathers
 for(const e of[-1,1])for(const [n,l,h0,o] of[[7,.66,2.72,0],[6,.44,2.8,.03],[5,.26,2.88,.055]])for(let i=0;i<n;i++){const t=i/(n-1),L=l*(1-.35*(1-t)),a=-.5+.75*t;leafy(G2,cr([[-.24+o,e*.13,h0+.16*t-.05],[-.3+o,e*(.13+L*.5),h0+.16*t+L*.5*Math.sin(a)+.04],[-.4+o,e*(.13+L),h0+.16*t+L*Math.sin(a)*.7-.03]],2).map(V),un([0,-Math.sin(a)*e,Math.cos(a)]),t=>.06*Math.pow(Math.sin(PI_*(.2+.7*t)),.5),.02);}
 col(z).lathe([[.4,h],[.4,h+4.6]],[u,y,0],8);}
// ================= B and C decks, plain repeat
{const z='stair-BC',s='No Titanic plan of this flight was found. Outline from the 1911 GA plate (Olympic arrangement), details repeated from A deck';
 storey(z,'B',outA,lvl.B,lvl.A-.5,'D',s,{up:lvl.A,hL:lvl.A-3,nS:6});storey(z,'C',outC,lvl.C,lvl.B-.5,'D',s,{up:lvl.B,hL:lvl.B-3,nS:6});
 for(const [lo,hi] of[['B','A'],['C','B']]){const H=lvl[lo];flight(z,lvl[hi],12,6,()=>H,{conf:'D',src:s});wellRail(z,H,'D',s);for(const e of[-1,1])fascia(z,[[0,e*Wy],[6.9,e*Wy],[8.0,e*8.95]],H,'D',s);
  spare(z,H,lvl[hi]-1.15,'ionic','D',s,lvl[hi]-.5);beams(z,lvl[hi]-.5,[-2.7,3.3,9.2,15.2,21.2],Wy+.5,lo==='C'?23:27.85,[17.6]);lamps(z,lvl[hi]-.5,[.3,12.2],[14.08,lo==='C'?20.3:22.7]);lobbyCeiling(z,lvl[hi]-.5,'D');}
 {const s_='The Shipbuilder, 1911, figure 105, plan of B deck on Olympic. The plan shows place and number, the form is assumed',f=(k,o,y)=>seat(z,k,o,-22.35,y,lvl.B,0,'D',s_,k==='sofa'?'Sofa in the lift lobby':'Chair in the lift lobby');f('sofa',{L:4.9},0);for(const e of[-1,1])for(const y of[3.6,5.75,7.9])f('high',{},e*y);}
}
// ================= the three lift shafts, one zone from D to A deck so that a car can pass from hall to hall
{const z='stair-lifts',s='General arrangement plans of 1911 for the outline. Lining and guides inferred',y1=9.95,u0=-13.22,u1=-5.98,lo=liftE?hE(-10,0)-.5:hD(-10,0)-3,hi=8.7,q0=g(z,'Lift shaft lining','temp','D',s),ST=[hD(-13.2,0),lvl.C,lvl.B,0];
 if(liftE){
   const H=hE(-13.75,0),hc=H+8.201575;
   ST.unshift(H)
   lifts(z,H,hc,hE,'D',s)
   for(const e of [-1,1]){
     const a=[-13.75,e*Wy],b=[-5.7,e*Wy]
     wall(z,e>0?a:b,e>0?b:a,hE,hD(-10,0),[],{conf:'D',src:s,plain:true,label:'E shaft side'})
   }
   wall(z,[-5.7,Wy],[-5.7,-Wy],hE,hD(-5.7,0),[],{conf:'D',src:s,plain:true,label:'E shaft back'})
 }
 both(z,q0,q=>{for(const [a,b,n] of[[[u1,-y1],[u1,y1],[-1,0,0]],[[u0,-y1],[u1,-y1],[0,1,0]],[[u0,y1],[u1,y1],[0,-1,0]]]){const f0=q.fs.length;q.grid([lo,-20,-10,0,hi].map(h=>[a,b].map(p=>[...p,h])));q.face_to(f0,n);}
  let f0=q.fs.length;q.region([rect(-y1,y1,lo,hi),...ST.flatMap(h=>[-1,0,1].map(i=>arch(i*BAY-LW-.12,i*BAY+LW+.12,h-.13,h+LSP+LW+.12,LW+.12,10)))],(a,b)=>[u0,a,b],{sa:6,sb:20});q.face_to(f0,[1,0,0]);
  f0=q.fs.length;q.region([rect(u0,u1,-y1,y1)],(a,b)=>[a,b,lo]);q.face_to(f0,up);});
 const q=g(z,'Lift guide rails','iron','D',s);for(const i of[-1,0,1])for(const e of[-1,1]){const y=i*BAY+e*3.08;q.box(-9.86,-9.58,y-.05,y+.05,lo,hi);}
}
// ================= D deck: foot of the stair. The reception room round it belongs to the D deck thread
{const z='stair-D',SE=-.5,out=[[SE,-18.2],[SE,20.3],[-25,20.3],[-25,-18.2]],open=[[SE,-18.2],[SE,-Wy],[-13.75,-Wy],[-13.75,Wy],[SE,Wy],[SE,20.3],[-25,20.3],[-25,-18.2]],H=hD(0,0);
 const sD=SRC.GA+'; '+SRC.dd,sp=(lvl.C-hD(KD.ref_u,0))/(KD.nM+KD.nS);
 storey(z,'D',out,H,lvl.C-.75,'D',sD,{hD,open,up:lvl.C,m:'white',hL:lvl.C-KD.nS*sp,nS:KD.nS,sp,wall:{skip:(p,q)=>p[0]===SE&&q[0]===SE}});lobbyCeiling(z,lvl.C-.75,'D');
 const topP=lvl.C-1.15;
 // square fluted piers on panelled pedestals carry the beam at the foot, the outer rails run into them
 const pier=(e,h0)=>{const u=KD.pier_u,y=e*K.foot_y,p=h0+2.35;post(z,u,y,.86,h0,p,{conf:'B',src:SRC.dd,label:'Pedestal of a square pier'});inst(z,'square pier '+(topP-p).toFixed(2),(q,li)=>squarePier(q,.62,topP-p,li),'oak','B',SRC.dd,u,y,p,{label:'Square fluted pier',smooth:35});const b=.36;col(z).box(u-b,u+b,y-b,y+b,p,topP);};
 flight(z,lvl.C,KD.nM,KD.nS,hD,{conf:'B',src:sD+'. The place of the lowest four steps, the newel and the piers is measured on the photograph. 14 and 7 equal risers fit it, but nobody can count them all',sp,foot:pier,plan:PLD});
 {const wu=KD.well_u,ps=wu-1.35;for(const e of[-1,1]){level(z,[.4,2.6,4.8,ps-.35].map(u=>[u,e*Wy]),H,{conf:'D',src:sD});level(z,[[ps+.3,e*Wy],[ps+.68,e*(Wy-.12)],[wu-.3,e*(Wy-.42)],[wu,e*(K.foot_y+.45)]],H,{conf:'B',src:sD,e0:0,e1:0});for(const u of[0,ps])post(z,u,e*Wy,.72,H,H+3.25,{conf:'D',src:sD,label:'Column pedestal'});inst(z,'square pier '+(topP-H-3.25).toFixed(2),(q,li)=>squarePier(q,.62,topP-H-3.25,li),'oak','D',SRC.dd+'. Place D',0,e*Wy,H+3.25,{label:'Square fluted pier',smooth:35});
  fascia(z,[[0,e*Wy],[wu-1.1,e*Wy],[wu,e*8.95]],H,'D',sD);}}
 // The joined plain E and F zones own both flights below D, including the landing.
 // Keep the well rails above. An extra landing here would cover the lower stair.
}
// fascia of the wells on A, B, C seen from below uses the same boards
// ================= open Boat Deck, temporary zone until the hull thread delivers
{const z='ext-boat',H=lvl.boat,s='records/exterior-spec.md; '+SRC.GA,t=K.wall_t,A=K.aft+t,F=-5.7-t,Y=K.hall_y+t,[u0,u1]=K.ext_u,E=K.deck_edge,yF=K.fwd_house_y,ph='refs/exterior/photos/titanic-outdoor-gym.jpg (Titanic)';
 const stb=[[u0,yF],[F,yF],[F,Y],[u1,Y],[u1,E],[u0,E]],prt=[[u0,-E],[u1,-E],[u1,-9.9],[A,-9.9],[A,-Y],[F,-Y],[F,-yF],[u0,-yF]];
 // reveal strips so that the deck reaches the door sills
 for(const l of[stb,prt])plate(z,'Deck planking','pine','C',s,[l],H,T,{});
 const dr=OP.filter(o=>o.kind==='door'&&/outer|^A-side-/.test(o.id));
 for(const o of dr){const a=o.x_ft.map(x=>x-X0),b=o.y_ft,L=o.wall_plane==='x'?rect(K.aft,A,b[0],b[1]):rect(a[0],a[1],...([Math.sign(b[0])*K.hall_y,Math.sign(b[0])*Y].sort((a,b)=>a-b)));plate(o.deck==='boat'?'stair-boat':'stair-A','Door sills','teak','D','Floor covering across the 0.6 ft reveal. Timber assumed',[L],lvl[o.deck],T);}
 const top=K.roof,hc=19.3,W=(p,q,pp,qq,dz=0,h2=top)=>{const ops=pp?opsOn('boat',pp,qq,H):[];
   if(pp){const sh=Math.abs(p[0]-q[0])>1e-6?(p[0]-pp[0])*Math.sign(q[0]-p[0]):(p[1]-pp[1])*Math.sign(q[1]-p[1]);for(const w of ops){w.s0-=sh;w.s1-=sh;if(w.loop)w.loop=w.loop.map(k=>[k[0]-sh,k[1]]);}}
   const f=wall(z,p,q,H,h2,ops,{m:'steel',conf:'B',src:ph+'; '+s,label:'Deckhouse side',depth:.3,plain:true});
   const L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   for(const w of ops)if(!w.door)glaze(z,w,f);
   // plinth
   let a=0;for(const w of ops.filter(w=>w.door).sort((x,y)=>x.s0-y.s0).concat([{s0:L,s1:L}])){if(w.s0-a>.05){const G1=g(z,'Deckhouse plinth and cornice','steel','A',ph),f0=G1.fs.length;G1.grid([[f(a,H,.06),f(w.s0,H,.06)],[f(a,H+.85,.06),f(w.s0,H+.85,.06)],[f(a,H+.9,0),f(w.s0,H+.9,0)]]);G1.face_to(f0,[f(0,0,1)[0]-f(0,0,0)[0],f(0,0,1)[1]-f(0,0,0)[1],0]);}a=w.s1;}
   return f;};
 const hy=K.hall_y;
 // walk each wall with the open deck on the left hand
 W([u1,Y],[A,Y]);  // gymnasium side, windows added below
 W([A,Y],[F,Y],[K.aft,hy],[-5.7,hy]);
 W([F,Y],[F,yF],[-5.7,hy],[-5.7,yF]);W([F,yF],[u0,yF]);
 W([u0,-yF],[F,-yF]);W([F,-yF],[F,-Y],[-5.7,-yF],[-5.7,-hy]);W([F,-Y],[A,-Y],[-5.7,-hy],[K.aft,-hy]);
 W([A,-Y],[A,-9.9],[K.aft,-hy],[K.aft,-9.9]);W([A,-9.9],[u1,-9.9]);
 // cornice and roof
 const roofL=[[u0,-yF-.45],[F-.45,-yF-.45],[F-.45,-Y-.45],[A+.45,-Y-.45],[A+.45,-10.35],[u1,-10.35],[u1,Y+.45],[F-.45,Y+.45],[F-.45,yF+.45],[u0,yF+.45]];
 const [dc,ra,rb]=K.dome,hole=rect(dc-ra-.5,dc+ra+.5,-rb-.5,rb+.5);
 plate(z,'House roof','steel','C',s+'; height D',[roofL,hole],top+.35,.35);
 // roof rail
 const rr=(l,h,n,conf,src,cl)=>{const q=g(z,'Deck rails','steel',conf,src,{smooth:60});for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(L/5));
    for(let j=0;j<=k;j++){const p=[lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k)];q.tube([[p[0],p[1],h],[p[0],p[1],h+n]],.045,6,{normal:[1,0,0]});}
    for(const t of[.33,.66,1]){const P=Array.from({length:Math.ceil(L/12)+1},(_,j,)=>{const m=j/Math.ceil(L/12);return [lerp(a[0],b[0],m),lerp(a[1],b[1],m),h+n*t];});q.tube(P,.035,5,{normal:[0,0,1]});}
    if(cl)col(z).band([a,b],()=>h,()=>h+n,.12);}};
 rr([[u0,-yF],[F,-yF],[F,-Y],[A,-Y],[A,-10]],top+.35,3.3,'A',ph);rr([[u1,Y],[F,Y],[F,yF],[u0,yF]],top+.35,3.3,'A',ph);
 for(const e of[-1,1]){rr([[u0,e*(E-.35)],[u1,e*(E-.35)]],H,4,'D','Height about 4 ft, records/exterior-spec.md. Boats and davits left out',1);
   g(z,'Rail cap','teak','C',s).sweep([[u0,e*(E-.35),H+4],[17,e*(E-.35),H+4],[u1,e*(E-.35),H+4]],[[-.15,0],[.15,0],[.15,.1],[-.15,.1]]);
   const w=g(z,'Waterway','steel','C',s),f0=w.fs.length;w.region([rect(u0,u1,Math.min(e*(E-.583),e*E),Math.max(e*(E-.583),e*E))],(a,b)=>[a,b,H+.012]);w.face_to(f0,up);
   for(const [a,b] of[[[u0,e*yF],[u0,e*E]],[[u1,e*(e<0?9.9:Y)],[u1,e*E]]])col(z).band([a,b],()=>H,()=>H+7,.2);}
 // gymnasium windows and shelter
 {const f=(s_,h,out=0)=>[u1-s_,Y+out,h],gl=[33.6,39.7,45.0].map(u=>({s0:u1-u-1.167,s1:u1-u+1.167,h0:H+2.4,h1:H+7.57,rise:1.25}));
  for(const w of gl)glaze(z,{...w,loop:arch(w.s0,w.s1,w.h0,w.h1,w.rise),proud:.03},f,'A',ph+'. Spacing D');
  const q=g(z,'Gymnasium door (closed)','teak','A',ph),bx=(G1,...a)=>{const f0=G1.fs.length;G1.box(...a);G1.orient(f0);};bx(q,28.2,30.7,Y,Y+.08,H,H+6.6);
  const c=[[20.2,Y]];const cp=[[20.2,Y],[33.7,Y],[33.7,Y+1.6],[33.3,Y+2.6],[32.4,Y+3.3],[31.2,Y+3.5],[20.2,Y+3.5]];
  plate(z,'Door shelter','steel','A',ph+'; outline '+SRC.GA,[cp],H+7.75,.28);const w=g(z,'Door shelter','steel','A',ph+'; outline '+SRC.GA);both(z,w,q=>bx(q,27.4,27.6,Y,Y+3.4,H,H+7.5));}
 // raised housing over the dome
 {const q=g(z,'Dome housing','steel','D','No picture of the housing found. Size follows the dome',{}),a=dc-ra-.6,b=dc+ra+.6,y=rb+.6,h0=top+.2,h1=K.dome[4]+K.dome[5]+.4,f0=q.fs.length;
  const L=rect(a,b,-y,y);q.grid([L.map(p=>[...p,h0]),L.map(p=>[...p,h1])],{closeJ:true});q.orient(f0);
  q.sweep([[a,-y,h1],[b,-y,h1],[b,y,h1],[a,y,h1]],[[-.15,-.1],[.25,-.1],[.25,.15],[-.15,.15]],{closed:true});
  const G2=g(z,'Dome housing glass','glass','D','No picture of the housing found',{}),f1=G2.fs.length;G2.grid([L.map(p=>[...p,h1+.1]),rect(a+6,b-6,-.01,.01).map(p=>[...p,h1+2.4])],{closeJ:true});G2.orient(f1);
  for(let i=1;i<9;i++){const u=lerp(a,b,i/9),ed=Math.min(1,Math.min(u-a,b-u)/6);for(const e of[-1,1])q.tube([[u,e*y,h1+.12],[u,e*y*(1-ed),h1+.1+2.3*ed]],.07,4,{normal:[1,0,0]});}
  for(const e of[-1,1])for(let i=0;i<6;i++){const u=lerp(a+1.2,b-1.2,(i+.5)/6),k=G2.fs.length;G2.poly([[u-1.3,e*(y+.02),h0+1.3],[u+1.3,e*(y+.02),h0+1.3],[u+1.3,e*(y+.02),h1-.5],[u-1.3,e*(y+.02),h1-.5]]);G2.face_to(k,[0,e,0]);}}
}
// teak window with bars
function glaze(z,w,f,c='B',s='refs/exterior/trma/vhl.txt; refs/exterior/photos/titanic-outdoor-gym.jpg'){const r=-.24,out=w.proud!==undefined?w.proud:r,q=g(z,'Window frames','teak',c,s),gl=g(z,'Window glass','glass','D','Opaque for the test');
 let f0=q.fs.length;q.ring(w.loop,[[0,out-.06],[0,out+.07],[.13,out+.07],[.13,out-.06]],(a,b,o)=>f(a,b,o));q.orient(f0);
 f0=gl.fs.length;gl.region([w.loop],(a,b)=>f(a,b,out),{sa:9,sb:9});const n=[f(0,0,1)[0]-f(0,0,0)[0],f(0,0,1)[1]-f(0,0,0)[1],0];gl.face_to(f0,n);f0=gl.fs.length;gl.region([w.loop],(a,b)=>f(a,b,out-.02),{sa:9,sb:9});gl.face_to(f0,n.map(t=>-t));
 const m=(w.s0+w.s1)/2,W=w.s1-w.s0,sp=w.h1-w.rise,bar=(a,b)=>q.tube([f(...a,out),f(...b,out)],.045,4,{normal:n});
 for(const t of[1/3,2/3])bar([w.s0+W*t,w.h0+.1],[w.s0+W*t,sp]);for(const t of[.0,.33,.67,1])if(t)bar([w.s0+.08,lerp(w.h0,sp,t)],[w.s1-.08,lerp(w.h0,sp,t)]);for(const a of[.33,.5,.67])bar([m,sp],[m+W*.47*Math.cos(a*Math.PI),sp+w.rise*.95*Math.sin(a*Math.PI)]);
}
// Preserve a closure only when its registration requires one.
for(const o of OP){if(o.kind==='window'&&o.deck==='A'){const e=Math.sign(o.y_ft[0]),L=o.x_ft.map(x=>x-X0),f=(s,h,out=0)=>[s,e*(K.hall_y-out),h],w={s0:L[0],s1:L[1],h0:o.above_deck_ft[0],h1:o.above_deck_ft[1],rise:o.arch_rise_ft};w.loop=arch(w.s0,w.s1,w.h0,w.h1,w.rise,12);glaze('stair-A',w,f,'D',o.src);}
 if(o.status&&/^closed: /.test(o.status)){const z={A:'stair-A',boat:'stair-boat',B:'stair-BC',C:'stair-BC'}[o.deck],H=lvl[o.deck],h=o.above_deck_ft[1],a=o.x_ft.map(x=>x-X0),b=o.y_ft;
  const B=o.wall_plane==='x'?[...(a[0]<0?[a[0]-.26,a[0]-.12]:[a[0]+.12,a[0]+.26]),b[0],b[1]]:[a[0],a[1],...(b[0]>0?[b[0]+.12,b[0]+.26]:[b[0]-.26,b[0]-.12])];
  both(z,g(z,'Closed door (zone border)','oak',o.kind==='doorway'?'D':o.conf,o.src+' '+o.status),q=>{const f0=q.fs.length;q.box(...B,H-.05,H+h+.02);q.orient(f0);});}}
// ---------- source notes in words a visitor can read
const WORDS=[[/Olympic photographs solved together, src\/stair\/solve_photos\.py, parts\/stair-cameras\.json/g,'Measured from three photographs of the same staircase on Olympic'],[/1911 GA plates for both ships, refs\/below\/plans/g,'General arrangement plans of Olympic and Titanic, 1911'],
 [/W\. H\. Rau, Olympic, 1911, refs\/rooms\/commons/g,'Photograph of the staircase on Olympic by William H. Rau, 1911'],[/Shipbuilder 1911 Fig 73, refs[^;,]*sb-262\.jpg/g,'The Shipbuilder, 1911, figure 73 (Olympic)'],[/Shipbuilder 1911 Fig 74, sb-263\.jpg/g,'The Shipbuilder, 1911, figure 74 (Olympic)'],
 [/Olympic staircase, earlier photograph, refs\/earlier-film\/stairA\.jpg|refs\/earlier-film\/stairA\.jpg \(Olympic\)/g,'Photograph of the staircase on Olympic from the Boat Deck'],[/refs\/rooms\/commons\/RMS_Olympic_Honour_and_Glory_Crowning_Time\.JPG/g,'Photograph of the surviving Olympic clock panel'],
 [/refs\/exterior\/photos\/titanic-outdoor-gym\.jpg( \(Titanic\))?/g,'Photograph of the gymnasium side on Titanic, 1912'],[/refs\/exterior\/trma\/vhl\.txt/g,'Titanic Research and Modeling Association, notes on windows'],[/records\/exterior-spec\.md( PNT)?/g,'Exterior measurements collected for this model'],[/exterior-spec PNT/g,'exterior measurements'],
 [/Inference, src\/stair/g,'Inferred, no source found'],[/[;,.]? relief src\/stair\/relief\.mjs/g,'. Carving modelled freely after it'],[/[;,]? src\/stair\/relief\.mjs/g,''],[/see rooms-reception-room\.json/g,'the reception room is built separately'],[/openings\.json/g,'list of openings'],
 [/\b(refs|records|parts|src)\/([\w.-]+\/)*([\w-]+)\.\w+/g,(m,a,b,c)=>c.replace(/[_-]+/g,' ')]];
const say=t=>{let v=String(t||'');for(const [a,b] of WORDS)v=v.replace(a,b);const seen=new Set();return v.split(/;\s*/).filter(p=>{const k=p.trim();if(!k||seen.has(k))return false;seen.add(k);return true;}).join('; ');};
for(const z in Z){for(const q of Z[z].G.values())q.src=say(q.src);for(const p of Z[z].inst)p.src=say(p.src);}for(const o of OP)o.src=say(o.src);for(const k in mats)mats[k]['src']=say(mats[k]['src']);
// ---------- upload
const stats={};const names={full:{},light:{},col:{}};
const doors=[];
for(const z in Z){const coll=D.collections.new(z);C.scene.collection.children.link(coll);const zz=Z[z];names.full[z]=[];names.light[z]=[];
 const stat=[...zz.G.values()].filter(q=>q.fs.length&&q.lod!=='light');
 stats[z]={uv1:packZone(stat)};
 for(const q of zz.G.values()){if(!q.fs.length)continue;const ob=await upload(q,mats,coll);if(q.type)ob['type_conf']=q.type;if(q.lod!=='light')names.full[z].push(ob.name);if(q.lod!=='full')names.light[z].push(ob.name);}
 for(const [i,p] of zz.inst.entries())for(const li of[0,1]){
   if(li&&(p.flat||p.noLight))continue;const k=p.key+(li?' light':'');
   if(!partMesh.has(k)){const q=new G('PART_'+k,{mat:p.m,smooth:p.smooth??40,tex:p.tex||(p.m==='oak'?2.4:4),conf:p.conf,src:p.src});p.build(q,li);if(!q.fs.length)continue;const ob=await upload(q,mats,coll);partMesh.set(k,ob.data);D.objects.remove(ob);}
   const me=partMesh.get(k),ob=D.objects.new((z==='ext-boat'?'EXT_':'')+k.replace(/[^\w.-]+/g,'_')+'_'+z+'_'+i,me);coll.objects.link(ob);
   const m=map([p.u,p.y,p.h]);ob.location=m.map(v=>v*FT);if(p.rot)ob.rotation_euler=[0,0,p.rot];if(p.flat)ob.rotation_euler=[Math.atan(zA(p.u,p.y+.5)-zA(p.u,p.y-.5)),-Math.atan(slope(p.u)),0];
   tag(ob,{conf:p.conf,src:p.src,label:p.label||p.key});if(p.type)ob['type_conf']=p.type;(li?names.light:names.full)[z].push(ob.name);if(!li&&(p.flat||p.noLight));
 }
 if(zz.col.fs.length){zz.col.mat='temp';zz.col.conf='D';zz.col.src='Collision mesh';zz.col.smooth=0;const ob=await upload(zz.col,mats,coll);ob.hide_render=true;ob.display_type='WIRE';names.col[z]=[ob.name];}
}
// door leaves, origin on the hinge line
for(const o of OP){if(o.swing_deg===undefined)continue;const z=o.deck==='A'?'stair-A':'stair-boat',H=lvl[o.deck],pl=o.wall_plane,u=o.x_ft.map(x=>x-X0),y=o.y_ft;
 const e=Math.sign(y[0]),hu=pl==='x'?u[0]+(/outer|boat-gym/.test(o.id)?.3:.12):o.hinge_x_ft-X0,hy=pl==='x'?o.hinge_y_ft:y[0]+e*(/outer|boat-gym/.test(o.id)?.3:.12);
 const L=(pl==='x'?y[1]-y[0]:u[1]-u[0])-.04,h=o.above_deck_ft[1]-.05,dir=pl==='x'?[0,Math.sign((y[0]+y[1])/2-hy)]:[Math.sign((u[0]+u[1])/2-hu),0],n=[-dir[1],dir[0]];
 const q=new G('Door_'+o.id,{mat:'oak',conf:o.swing_conf||o.conf,src:o.src+(o.swing_conf?' Hinge and swing inferred.':''),label:'Door '+o.id,smooth:30}),f=(s,t,k)=>[dir[0]*s+n[0]*k,dir[1]*s+n[1]*k,t];
 let f0=q.fs.length;q.grid([rect(.02,L,-.07,.07).map(p=>f(p[0],.03,p[1])),rect(.02,L,-.07,.07).map(p=>f(p[0],h,p[1]))],{closeJ:true});q.poly(rect(.02,L,-.07,.07).map(p=>f(p[0],.03,p[1])),{flip:true});q.poly(rect(.02,L,-.07,.07).map(p=>f(p[0],h,p[1])));q.orient(f0);
 for(const k of[-1,1])for(const r of[[.35,L-.35,.4,2.6],[.35,L-.35,3.0,h-.4]]){f0=q.fs.length;q.ring(rect(...r),[[0,0],[.02,.04],[.07,.05],[.14,0]],(a,b,t)=>f(a,b,k*(.07+t)));q.orient(f0,f(r[0],r[2],k*.07));}
 // three brass hinges, lock plate and lever-free knob on both faces: ordinary joinery of the period, no picture shows them
 const nb=q.fs.length;for(const k of[.75,h/2,h-.75]){q.tube([f(0,k-.14,.085),f(0,k+.14,.085)],.028,8,{normal:[1,0,0]});for(const w of[-.155,.155])q.ball(f(0,k+w,.085),[.022,.022,.022],6,4);}
 for(const k of[-1,1]){f0=q.fs.length;q.grid([[[-.075,0],[.075,0],[.075,.004],[.06,.02],[-.06,.02],[-.075,.004]]].flatMap(S=>[3.0,3.62].map(t=>S.map(p=>f(L-.19+p[0],t,k*(.068+p[1]))))),{closeJ:true});for(const t of[3.0,3.62])q.poly([[-.075,0],[.075,0],[.075,.004],[.06,.02],[-.06,.02],[-.075,.004]].map(p=>f(L-.19+p[0],t,k*(.068+p[1]))));q.orient(f0);
  q.tube([f(L-.19,3.4,k*.08),f(L-.19,3.4,k*.2)],.026,8,{normal:[0,0,1]});q.ball(f(L-.19,3.4,k*.235),[.07,.07,.07],8,5);q.tube([f(L-.19,3.12,k*.085),f(L-.19,3.12,k*.095)],.02,8,{normal:[0,0,1]});}
 const ob=await upload(q,mats,D.collections.get(z));{ob.data.materials.append(mats.bronze);const ix=new Int32Array(q.fs.length);ix.fill(1,nb);ob.data.polygons.foreach_set('material_index',ix);}
 const m=map([hu,hy,H]);ob.location=m.map(v=>v*FT);ob['door']='hinge';ob['swing']=o.swing_deg;names.full[z].push(ob.name);names.light[z].push(ob.name);doors.push(ob.name);}
// ---------- lift gates: one leaf per arch on every deck, slides behind the pier. Cars: a floor that carries, and the cabin round it
const LINKS=[];
{const T0='D',sg='Plain bars and sliding action inferred. The Titanic grilles differed from figure 74 of The Shipbuilder, 1911. No Titanic pattern found.',M={};
 for(const li of[0,1]){const q=new G('Lift_gate'+(li?'_light':''),{mat:'iron',conf:'D',src:sg,label:'Lift gate',smooth:50});gate(q,2*LW+.1,LSP,li);const ob=await upload(q,mats,C.scene.collection);M[li]=ob.data;D.objects.remove(ob);}
 const z='stair-lifts',NMS=['port','centre','starboard'];
 for(const k of GATES)for(const li of[0,1]){const ob=D.objects.new(`Lift_gate_${k.deck}_${NMS[k.i+1]}${li?'_light':''}`,M[li]);D.collections.get(z).objects.link(ob);ob.location=map([-13.02+(k.i>0?.14:0),k.y,k.h]).map(v=>v*FT);tag(ob,{conf:'D',src:(k.deck==='E'?'Copied from D. ':'')+sg,label:'Lift gate'});ob['door']='slide';ob['width']=+((k.i>0?1:-1)*3.22*FT).toFixed(3);ob['gate']='lift-'+NMS[k.i+1];ob['stop']=k.deck;(li?names.light:names.full)[z].push(ob.name);if(!li)doors.push(ob.name);}
 // cars, at rest on three different decks so that every hall finds one after a call
 const cu=-9.72,sc='The Shipbuilder, 1911, figure 74, shows panelled cars with a seat and a light. Size, finish and fittings inferred',stop={A:0,B:lvl.B,C:lvl.C,D:hD(-13.2,0)},P=[['port',-1,'A'],['centre',0,'C'],['starboard',1,'D']];
 for(const [n,i,home] of P){const y=i*BAY,at=map([cu,y,0]),zf=h=>(zA(-13.2,y)+h)*FT;
  const cb=new G('Lift_car_'+n,{mat:'oak',conf:'D',src:sc,label:'Lift car',smooth:35,tex:2.4}),w=2.85,h=7.3;{const f0=cb.fs.length;cb.box(-2.92,2.8,-2.85,2.85,-.35,0);cb.orient(f0);}
  const pl=(a,b,nrm)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/L,(b[1]-a[1])/L],F=(s,t,o=0)=>[a[0]+e[0]*s+nrm[0]*o,a[1]+e[1]*s+nrm[1]*o,t];let f0=cb.fs.length;cb.grid([[F(0,.0),F(L,.0)],[F(0,h),F(L,h)]]);cb.face_to(f0,[...nrm,0]);f0=cb.fs.length;cb.grid([[F(0,.0,-.08),F(L,.0,-.08)],[F(0,h,-.08),F(L,h,-.08)]]);cb.face_to(f0,[-nrm[0],-nrm[1],0]);
   const k=3,W=L/k;for(let j=0;j<k;j++)for(const [t0,t1] of[[.45,2.5],[2.85,6.5]]){f0=cb.fs.length;cb.ring(rect(j*W+.18,(j+1)*W-.18,t0,t1),BOL,(s,t,o)=>F(s,t,o*.7));cb.orient(f0,F(j*W+W/2,t0,-.3));}
   for(const [t0,t1,d] of[[0,.3,.06],[2.6,2.74,.08],[6.75,7.0,.08],[7.0,7.3,.16]]){f0=cb.fs.length;cb.grid([[0,t0],[d,t0],[d,t1],[0,t1]].map(q=>[F(0,q[1],q[0]),F(L,q[1],q[0])]));cb.orient(f0,F(L/2,(t0+t1)/2,-.2));}};
  pl([2.75,-w],[2.75,w],[-1,0]);pl([-2.85,-w],[2.75,-w],[0,1]);pl([-2.85,w],[2.75,w],[0,-1]);
  {let f0=cb.fs.length;cb.box(-2.9,2.8,-w-.05,w+.05,h,h+.15);cb.orient(f0);f0=cb.fs.length;for(const e of[-1,1]){cb.box(-2.9,-2.7,e>0?1.62:-w,e>0?w:-1.62,0,h);}cb.box(-2.9,-2.7,-1.62,1.62,6.62,h);}
  const nw=cb.fs.length;// seat along the back
  {const f0=cb.fs.length;cb.grid([[1.35,.95],[1.35,1.32],[1.42,1.42],[1.6,1.47],[2.3,1.42],[2.36,1.6],[2.42,2.5],[2.5,2.6],[2.7,2.6],[2.7,.95]].map(q=>[[q[0],-w+.12,q[1]],[q[0],w-.12,q[1]]]));for(const y_ of[-w+.12,w-.12])cb.poly([[1.35,y_,.95],[2.7,y_,.95],[2.7,y_,1.45],[1.35,y_,1.4]]);cb.orient(f0);}
  const nl=cb.fs.length;cb.lathe([[0,h-.55],[.22,h-.5],[.36,h-.34],[.38,h-.18],[.4,h-.05],[.4,h]],[0,0,0],20);
  {const ob=await upload(cb,mats,D.collections.get(z));for(const m of['velvet','cut'])ob.data.materials.append(mats[m]);const ix=new Int32Array(cb.fs.length);ix.fill(1,nw,nl);ix.fill(2,nl);ob.data.polygons.foreach_set('material_index',ix);ob.location=[at[0]*FT,at[1]*FT,zf(stop[home])];ob['lift']=true;names.full[z].push(ob.name);names.light[z].push(ob.name);
   const r3=v=>+v.toFixed(3),X=X0-15.2;LINKS.push({type:'lift',id:'lift-'+n,car:ob.name,at:[r3(at[0]*FT),r3(at[1]*FT)],stops:(liftE?['E','D','C','B','A']:['D','C','B','A']).map(d=>({deck:d,foot:[r3(X*FT),r3(y*FT),r3(zl(d,X,y)*FT)]}))});}}
}
// ---------- cherub as a meta surface
for(const c of CH){const mb=D.metaballs.new('cherubmeta'),ob=D.objects.new('cherubmeta',mb);C.scene.collection.objects.link(ob);mb.resolution=.014;mb.render_resolution=.014;mb.threshold=.5;
 const S=(a,b,r0,r1,n=6)=>{for(let i=0;i<=n;i++){const t=n?i/n:0,e=mb.elements.new({type:'BALL'});e.co=[0,1,2].map(k=>lerp(a[k],b[k],t)*FT);e.radius=lerp(r0,r1,t)*FT*1.42;}};
 // Pose after the Rau photo: weight on the starboard leg, head bowed to port, starboard arm raised with a bent elbow, port arm forward to the end of the horn
 // starboard leg and foot, port leg bent back
 S([.0,.1,.4],[-.02,.12,.62],.075,.1,4);S([-.02,.12,.62],[-.04,.12,.85],.1,.145,4);S([-.04,.12,.85],[.0,.09,1.06],.145,.135,4);S([.0,.09,1.06],[-.03,.1,1.45],.15,.225,6);S([.0,.08,.36],[.3,-.0,.3],.075,.06,5);S([-.06,.12,.36],[-.06,.12,.36],.06,.05,0);
 S([.06,-.2,1.02],[-.02,-.14,1.45],.135,.22,6);S([.06,-.2,1.02],[-.24,-.17,.92],.12,.12,5);S([-.24,-.17,.92],[-.52,-.13,.98],.12,.075,5);S([-.52,-.13,.98],[-.6,-.12,.8],.06,.045,3);
 // hips, round belly, chest, shoulders
 S([-.06,-.13,1.5],[-.06,.14,1.5],.23,.23,3);S([-.18,-.1,1.42],[-.18,.12,1.42],.15,.15,2);S([.06,.0,1.78],[.08,-.0,2.05],.27,.27,4);S([.0,.03,2.2],[-.0,.03,2.45],.26,.25,4);S([-.04,-.24,2.55],[-.04,.24,2.6],.14,.15,5);S([.13,-.1,2.42],[.13,.14,2.44],.12,.12,1);
 S([-.0,-.06,2.65],[.02,-.14,2.82],.12,.12,2);
 // head bowed to port: skull, cheeks, brow, nose, lips, chin
 {const c=[.05,-.25,3.05],d=un([.6,-.62,-.42]),r_=un(crs(d,[0,0,1])),u_=crs(r_,d),P=(a,b,e)=>[0,1,2].map(k=>c[k]+d[k]*a+r_[k]*b+u_[k]*e),B=(a,b,e,q)=>S(P(a,b,e),P(a,b,e),q,q,0);S([.03,-.23,3.08],[.06,-.27,3.06],.235,.235,2);S(P(.1,0,-.05),P(.12,0,-.1),.17,.14,1);for(const e of[-1,1]){B(.17,e*.095,-.08,.075);B(.21,e*.075,.065,.035);B(.03,e*.25,-.02,.045);}B(.255,0,-.02,.032);B(.27,0,-.045,.034);B(.235,0,-.115,.032);B(.225,0,-.145,.032);B(.2,0,-.195,.052);}
 S([-.03,.3,2.6],[.04,.47,2.88],.135,.12,5);S([.04,.47,2.88],[.03,.48,3.12],.115,.1,3);S([.03,.48,3.12],[.04,.18,3.62],.1,.07,8);S([.05,.17,3.66],[.05,.14,3.76],.075,.06,2);
 S([-.0,-.32,2.55],[.1,-.5,2.18],.13,.105,5);S([.1,-.5,2.18],[.34,-.42,2.2],.1,.07,5);S([.36,-.4,2.22],[.4,-.36,2.26],.065,.05,1);
 // The hip drape is a continuous mesh, separate from the cast torso.
 S([-.12,.33,1.72],[-.1,.36,2.35],.06,.045,7);
 // stones
 for(let i=0;i<11;i++){const a=i*2.4,q=.1+.03*i;S([q*Math.cos(a),q*Math.sin(a),.2],[q*1.08*Math.cos(a),q*1.08*Math.sin(a),.25],.08,.07,1);}
 C.view_layer.update();const me=D.meshes.new_from_object(ob.evaluated_get(C.evaluated_depsgraph_get()));me.name='Cherub';const o2=D.objects.new('Cherub_figure_'+c.z,me);D.collections.get(c.z).objects.link(o2);o2.location=map([c.u,c.y,c.h]).map(v=>v*FT);me.materials.clear();me.materials.append(mats.bronze);
 const mod=o2.modifiers.new('dec','DECIMATE');mod.ratio=Math.min(1,14000/me.polygons.length/2);C.view_layer.update();const m2=D.meshes.new_from_object(o2.evaluated_get(C.evaluated_depsgraph_get()));o2.modifiers.clear();o2.data=m2;m2.shade_smooth();
 tag(o2,{conf:'B',src:say(SRC.rau)+'. Figure simplified, built from smooth blobs',label:'Bronze cherub'});names.full[c.z].push(o2.name);names.light[c.z].push(o2.name);D.objects.remove(ob);}
for(const o of D.objects){if(o.type==='MESH')o.update_tag();}
const tri=ns=>ns.reduce((s,n)=>{let t=0;for(const x of [D.objects.get(n).data])t+=x.loop_triangles?0:0;return s;},0);
// hide the light set in renders
const L=new Set(Object.values(names.full).flat());for(const n of Object.values(names.light).flat())if(!L.has(n)){const o=D.objects.get(n);o.hide_render=true;o.hide_viewport=true;}
fs.write('parts/stair-names.json',JSON.stringify({links:LINKS,names,doors,lights:LIGHTS.map(p=>p.map(v=>+(v*FT).toFixed(3))),stats,X0,lvl},null,1));
await ba.session.save({path:params.root+'/parts/stair.blend'});
return {objects:D.objects.length,stats,doors:doors.length,lvl,hDfoot:hD(11.7,0)};
