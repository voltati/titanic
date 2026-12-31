// SPDX-License-Identifier: GPL-3.0-or-later
// Fixed fittings of the A deck lounge: panelled walls, windows, doors, beams, ceiling fields. feet, h above the A deck floor
import {G,lerp,rect,arch,TAU,sin,cos,un,cr,plane,mould,run,quad,bx,REV,orn,SRC,ORN} from './common.js';
export const H=11.25,DADO=3.17,SOF=10.8;
const at=(f,d)=>Object.assign((s,h,o=0)=>f(s,h,o+d),{n:f.n,e:f.e});export {at};
export const ell=(cx,cy,a,b,n=32)=>Array.from({length:n},(_,i)=>[cx+a*cos(i/n*TAU),cy+b*sin(i/n*TAU)]);
export const flat=(q,f,loops,d=0)=>{const k=q.fs.length;q.region(loops,(a,b)=>f(a,b,d),{sa:6,sb:20,swap:true});q.face_to(k,f.n);};
export const reg=(q,f,loop,d)=>flat(q,f,[loop],d);
// open moulding along a path in the wall, offset to the left of travel
export const along=(q,f,P,prof)=>{const n=P.length,k=q.fs.length,N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(n-1,i+1)];const l=v=>{const m=Math.hypot(...v)||1;return v.map(t=>t/m);},d=l([p[0]-a[0]+(i?0:c[0]-p[0]),p[1]-a[1]+(i?0:c[1]-p[1])]),e=i<n-1?l([c[0]-p[0],c[1]-p[1]]):d;const m=l([-(d[1]+e[1]),d[0]+e[0]]),s=1/Math.max(.4,m[0]*-d[1]+m[1]*d[0]);return m.map(v=>v*s);});q.grid(prof.map(r=>P.map((p,i)=>f(p[0]+N[i][0]*r[0],p[1]+N[i][1]*r[0],r[1]))));q.face_to(k,f.n);};
// leaf border with its own picture strip along a closed or open path
export const border=(q,f,P,w,d,o={})=>{const L=o.open?P:[...P,P[0]],n=L.length;const nr=(i)=>{const a=o.open?L[Math.max(0,i-1)]:P[(i-1+P.length)%P.length],b=L[i],c=o.open?L[Math.min(n-1,i+1)]:P[(i+1)%P.length];const u=v=>{const m=Math.hypot(...v)||1;return v.map(t=>t/m);},x=u([b[0]-a[0],b[1]-a[1]]),y=u([c[0]-b[0],c[1]-b[1]]);const X=Math.hypot(...x)<.5?y:x,Y=Math.hypot(...y)<.5?X:y,m=u([-(X[1]+Y[1]),X[0]+Y[0]]),s=1/Math.max(.4,m[0]*-X[1]+m[1]*X[0]);return m.map(v=>v*s);};
 const U=[0];for(let i=1;i<n;i++)U.push(U[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const k=q.fs.length;const R=[0,.5,1].map(t=>L.map((p,i)=>{const v=nr(i);return f(p[0]+v[0]*(t-.5)*w,p[1]+v[1]*(t-.5)*w,d+(t===.5?.09:.005));}));q.gridUV(R,(i,j)=>[U[j]/(w*8),i/2]);q.face_to(k,f.n);};
export const M1=[[0,0],[.02,.075],[.06,.06],[.075,.03],[.12,.045],[.165,0]],M1L=[[0,0],[.03,.07],[.165,0]],M2=[[0,0],[0,.09],[.05,.13],[.11,.08],[.17,.06],[.21,.085],[.25,0]];
// straight sides, scrolled shoulders, swept head and a deep U at the foot
export function shaped(w,h0,h1,n=10,rise=.95){const a=w/2,b=a-.17,P=[];const q=(A,B,C,D,m)=>{for(let i=1;i<=m;i++){const t=i/m,s=1-t;P.push([0,1].map(k=>s*s*s*A[k]+3*s*s*t*B[k]+3*s*t*t*C[k]+t*t*t*D[k]));}};
 P.push([0,h0]);q([0,h0],[b*.6,h0],[b,h0+a*rise*.37],[b,h0+a*rise],n);P.push([b,h0+a*rise+.12],[a,h0+a*rise+.12]);const s=h1-.62;P.push([a,s]);q([a,s],[a*.82,s+.02],[a*.5,s+.05],[a*.34,s+.42],n-3);q([a*.34,s+.42],[a*.22,s+.6],[a*.1,h1],[0,h1],4);const R=P.slice(1,-1).reverse().map(p=>[-p[0],p[1]]);return [...P,...R];}
export function kit(Z,o={}){
 const src=o.src||SRC.h,g=(label,m,c='B',s=src,x={})=>Z.g(label,m,c,s,m==='oak'?{tex:2.6,...x}:x),full={lod:'full'},K={};
 // ornament in both levels of detail
 const both=(label,f,id,s,h,p={},m='ornoak',c='B',sr=src)=>{
  if(m==='ornoak'&&/^(top|bot|ptop|pbot|foot|crest|ear)$/.test(id))p={...p,up:.27,d:Math.min(p.d||.013,.018)};
  orn(g(label,m,c,sr,{lod:'full',tex:1,smooth:50}),f,id,s,h,/ptop|pbot|ccor/.test(id)?{...p,li:1}:p);if(p.light!==0)orn(g(label+' far',m,c,sr,{lod:'light',tex:1,smooth:50}),f,id,s,h,{...p,li:1});};K.both=both;
 const md=(label,f,loop,pr=M1,m='oak',c='B',sr=src)=>{mould(g(label,m,c,sr,full),f,loop,pr);mould(g(label+' far',m,c,sr,{lod:'light'}),f,loop,pr.length>4?[pr[0],pr[2],pr[pr.length-1]]:pr);};K.md=md;
 const rn=(label,f,a,b,pr,x={},m='oak',c='B',sr=src)=>{run(g(label,m,c,sr,full),f,a,b,pr,x);run(g(label+' far',m,c,sr,{lod:'light'}),f,a,b,[pr[0],...pr.slice(1,-1).filter((_,i)=>i%3===1),pr[pr.length-1]],x);};K.rn=rn;
 K.skirt=[[0,.12],[.42,.12],[.47,.1],[.53,.05],[.58,.04],[.6,0]];K.rail=[[DADO-.3,0],[DADO-.27,.04],[DADO-.2,.05],[DADO-.16,.09],[DADO-.1,.16],[DADO-.03,.17],[DADO,.14],[DADO+.02,0]];
 K.corn=[[10.3,0],[10.33,.05],[10.42,.07],[10.48,.05],[10.72,.07],[10.78,.14],[10.86,.17],[10.92,.27],[10.99,.34],[11.03,.34]];K.cove=[[11.03,.34],[11.06,.42],[11.12,.44],[11.18,.55],[11.21,.68],[11.25,.7]];
 // plain ground of a wall with openings, skirting, dado rail, cornice. dado: list of [s0,s1] that carry panels
 K.wall=(f,x={})=>{const L=f.L,ho=x.holes||[];flat(g('Oak wall ground','oak'),f,[rect(0,L,0,x.top||H),...ho]);
  if(x.corn!==0){rn('Oak cornice',f,-.0,L,K.corn);rn('White cove over the cornice',f,0,L,K.cove,{},'white');}
  const seg=x.seg||[[0,L]];for(const [a,b] of seg){rn('Oak skirting',f,a,b,K.skirt,{ends:1});rn('Oak dado rail',f,a,b,K.rail,{ends:1});if(x.dado===0)continue;const n=Math.max(1,Math.round((b-a-.2)/2.3)),w=(b-a-.2)/n;if(w<.5)continue;for(let i=0;i<n;i++){const s=a+.1+w*(i+.5);md('Oak dado panels',f,rect(s-w/2+.14,s+w/2-.14,.86,2.66));K.board(f,rect(s-w/2+.16,s+w/2-.16,.88,2.64));}}};
 // narrow panel with carved head and foot
 // field of one panel: its own piece of wood, so the grain never runs on from the wall or the next panel

 K.board=(f,loop,c='B',sr=src,d=.012)=>{flat(g('Oak panel fields','oak',c,sr),f,[loop],d);};
 // narrow panel: carved head and foot as in photograph H1546, flat side mouldings with a bead on each edge
 K.narrow=(f,s,w=1.4,x={})=>{const lo=x.lo||3.62,hi=x.hi||10.0,k=w/1.33,t=hi+.13-1.85*k,b0=lo-.14,c=x.c||'B',sr=x.src||src;K.board(f,rect(s-w/2,s+w/2,lo-.1,hi+.02),c,sr);const m=.14*Math.min(1,k),PF=[[-m/2,.003],[-m*.42,.044],[-m*.3,.058],[-m*.16,.033],[m*.16,.033],[m*.3,.058],[m*.42,.044],[m/2,.003]];
  for(const e of[-1,1])for(const [lod,pr] of[['full',PF],['light',[PF[0],PF[2],PF[5],PF[7]]]])along(g('Oak panel mouldings'+(lod==='light'?' far':''),'oak',c,sr,{lod}),f,[[s+e*(w/2-.024),b0+.96*k],[s+e*(w/2-.024),t+.83*k]],pr);
  // A shadow recess down the inner arris of each long bead, visible next to the mirror in H1546.
  for(const e of[-1,1]){
    const a=s+e*(w/2-.024-m*.6),b=a+e*.028;
    flat(g('Oak panel quirks','soffit',c,sr,{lod:'full'}),f,[rect(Math.min(a,b),Math.max(a,b),b0+.96*k,t+.83*k)],.016);
  }
  both('Carved panel heads',f,'top',s+.02*k,t,{w:1.8*k,d:.02},'ornoak',c,sr);both('Carved panel feet',f,'bot',s+.02*k,b0,{w:1.8*k,d:.02},'ornoak',c,sr);};
 K.pil=(f,s,w=.72,x={})=>{const lo=x.lo||3.5,hi=x.hi||10.15;K.board(f,rect(s-w/2,s+w/2,lo,hi));md('Oak pilaster mouldings',f,rect(s-w/2,s+w/2,lo,hi),[[0,0],[.02,.045],[.05,.045],[.07,0],[.08,-.0]]);if(w>.42){both('Carved pilaster heads',f,'ptop',s,hi-1.65,{w:w-.12,h:1.5*(w-.12)/.6});both('Carved pilaster feet',f,'pbot',s,lo+.12,{w:w-.12,h:1.15*(w-.12)/.6});}};
 // shaped frame: plain panel, mirror or clear glass
 K.shape=(f,s,w,lo,hi,kind='panel',x={})=>{const P=shaped(w,lo,hi,kind==='mirror'?18:10,x.rise).map(p=>[p[0]+s,p[1]]),c=x.c||'B',sr=x.src||src;if(kind==='panel')K.board(f,P,c,sr);md(kind==='panel'?'Shaped oak panels':'Mirror frames',f,P,M2,'oak',c,sr);
  if(kind==='mirror'){const q=g('Mirrors','mirror',c,sr);const k=q.fs.length;q.region([P],(a,b)=>f(a,b,.022),{sa:2,sb:3});q.face_to(k,f.n);}
  both('Carved panel crests',f,'crest',s,hi-1.03,{w:Math.min(2.7,w*.88),d:.06},'ornoak',c,sr);both('Carved panel feet, wide',f,'foot',s,lo-.32,{w:Math.min(2.6,w*.82),d:.05},'ornoak',c,sr);for(const e of[-1,1])both('Carved panel shoulders',f,'ear',s+e*(w/2+.02),hi-1.45,{w:.36,h:1.0,mir:e>0,d:.05},'ornoak',c,sr);return P;};
 
 // ---------- windows. returns the hole for K.wall. kind 'front' or 'arch'
 K.hole=(s,kind)=>kind==='front'?rect(s-1.62,s+1.62,3.42,10.02):arch(s-1.18,s+1.18,3.42,10.0,1.18,14);
 K.window=(f,s,kind)=>{const h=K.hole(s,kind),c='A',sr='Olympic lounge windows at the White Swan Hotel, Alnwick, photograph of 2012 (CC BY-SA 4.0). The Shipbuilder, 1911, figure 79',D=.34;REV(g('Window reveals','oak','B',sr),f,h,D);
  const b=at(f,-D),S=g('Oak window frames','oak','B',sr),gl=[];let L=[];
  if(kind==='front'){L=[ell(s,9.12,.86,.56,28),...[-1,1].map(e=>e<0?rect(s-1.5,s-.94,8.55,9.7):rect(s+.94,s+1.5,8.55,9.7)),arch(s-.84,s+.84,3.6,8.15,.84,16),...[-1,1].flatMap(e=>[[3.6,6.9],[7.05,8.15]].map(v=>e<0?rect(s-1.5,s-1.0,...v):rect(s+1.0,s+1.5,...v)))];}
  else {const A=arch(s-1.06,s+1.06,8.62,9.88,1.06,14).slice(0);L=[A.map(p=>[p[0],Math.max(8.62,p[1])]),...[-1,1].flatMap(e=>[[3.6,6.9],[7.05,8.4]].map(v=>e<0?rect(s-1.06,s-.07,...v):rect(s+.07,s+1.06,...v)))];}
  flat(S,b,[h,...L],.09);for(const l of L)REV(S,at(b,.09),l,.1);
  if(kind==='front')rn('Window transoms',b,s-1.6,s+1.6,[[8.22,.09],[8.24,.17],[8.32,.2],[8.38,.14],[8.44,.09]],{},'oak','B',sr);else rn('Window transoms',b,s-1.15,s+1.15,[[8.42,.09],[8.45,.17],[8.52,.2],[8.57,.14],[8.6,.09]],{},'oak','B',sr);
  // glass set back behind the sash, daylight behind it
  const Q=(m,l,uv)=>{const q=g(m==='hexglass'?'Leaded glass':'Painted glass',m,'B',sr,{tex:1,smooth:0}),k=q.fs.length;q.region([l],(a,h_)=>b(a,h_,0),{sa:9,sb:9});let i=0;for(let z=0;z<k;z++)i+=q.fs[z];q.face_to(k,f.n);const FT=1;for(;i<q.fv.length;i++){const p=q.pos[q.fv[i]];q.uv[2*i]=0;}
    // plane coordinates back from the ship position
    i=0;for(let z=0;z<k;z++)i+=q.fs[z];for(;i<q.fv.length;i++){const p=q.pos[q.fv[i]],o0=b(0,0,0),a=(p[0]-o0[0])*f.e[0]+(p[1]-o0[1])*f.e[1],hh=p[2]-q.map([p[0],p[1],0])[2];const t=uv(a,hh);q.uv[2*i]=t[0];q.uv[2*i+1]=t[1];}};
  for(const l of L){const xs=l.map(p=>p[0]),ys=l.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const pic=y0>8.0?(kind==='front'?(l.length>10?[2,2,510,298]:[522,2,818,298]):[2,312,510,510]):null;
   if(pic)Q('painted',l,(a,h_)=>[lerp(pic[0],pic[2],(a-x0)/(x1-x0))/1024,1-lerp(pic[3],pic[1],(h_-y0)/(y1-y0))/512]);else Q('hexglass',l,(a,h_)=>[(a-s)/.336,h_/1.16]);}
  // sill and architrave with carved crest
  rn('Window sills',f,s-(kind==='front'?1.85:1.42),s+(kind==='front'?1.85:1.42),[[3.2,0],[3.22,.08],[3.3,.14],[3.36,.24],[3.42,.24],[3.44,.0]],{ends:1},'oak','B',sr);
  const a=kind==='front'?[[s+1.62,3.44],[s+1.62,10.02],[s-1.62,10.02],[s-1.62,3.44]]:[[s+1.18,3.44],...arch(s-1.18,s+1.18,3.42,10.0,1.18,14).slice(2),[s-1.18,3.44]];
  for(const [lod,pr] of[['full',[[0,0],[0,.06],[-.05,.1],[-.12,.09],[-.17,.05],[-.24,.06],[-.27,0]]],['light',[[0,0],[-.05,.1],[-.27,0]]]])along(g('Window architraves'+(lod==='light'?' far':''),'oak','B',sr,{lod}),f,a,pr);
  both('Carved window crests',f,'crest',s,kind==='front'?9.62:9.72,{w:kind==='front'?2.2:1.7,d:.08},'ornoak','B',sr);return h;};
 // ---------- arched door case with trellis and cartouche. s centre, w half width of the opening, sp springing, r rise
 K.dhole=(s,w,sp,r)=>{const p=arch(s-w,s+w,0,sp+r,r,18);return p;};
 K.dcase=(f,s,w,sp,r,x={})=>{const hp=K.dhole(s,w,sp,r);REV(g('Door reveals','oak'),f,hp,.42);const jamb=[[s+w,0],...hp.slice(2),[s-w,0]];
  for(const [lod,pr] of[['full',[[0,0],[-.0,.1],[-.05,.16],[-.12,.17],[-.16,.12],[-.3,.1],[-.36,.13],[-.42,.2],[-.5,.2],[-.55,.12],[-.6,0]]],['light',[[0,0],[-.05,.16],[-.3,.1],[-.46,.2],[-.6,0]]]])along(g('Arched door mouldings'+(lod==='light'?' far':''),'oak','B',src,{lod}),f,jamb,pr);
  const W=w+1.0,t=10.12,T=arch(s-W,s+W,0,1,1,2);const y0=sp+.1,loop=[[s-W,y0]];const A=arch(s-w-.62,s+w+.62,0,sp+r+.62,r+.62,16).slice(2).reverse().filter(p=>p[1]>y0+.02);loop.push(...A,[s+W,y0],[s+W,t],[s-W,t]);
  const q=g('Trellis over the doors','trelliso','B',src,{tex:.55});const k=q.fs.length;q.region([loop],(a,b)=>f(a,b,.03),{sa:9,sb:9});q.face_to(k,f.n);md('Oak panel mouldings',f,loop,[[-.06,0],[-.04,.07],[.02,.1],[.07,.07],[.09,.03]]);
  if(x.h){// photograph H1546, Olympic: round cartouche, mask on the arch, leaf band in the arch, drops, corner scrolls, feet
   both('Carved door cartouches',f,'drnd',s,9.02,{w:2.1,h:1.72,d:.06,mir:1},'orn9o');both('Carved door masks',f,'dmsk',s,8.08,{w:1.34,d:.17,mir:1},'orn9o');
   const A=arch(s-w-.3,s+w+.3,0,sp+r+.3,r+.3,18).slice(2).filter(p=>p[1]>sp-.05);for(const pt of[A.filter(p=>p[0]>s+.35),A.filter(p=>p[0]<s-.35)])border(g('Leaf bands in the door arches','vino','B',src,{tex:1,smooth:50}),f,pt,.32,.135,{open:1});
   for(const e of[-1,1]){both('Carved door corners',f,'dcor',s+e*(W-.42),9.05,{w:.95,mir:e>0,d:.05});both('Carved door corners',f,'dcor',s+e*(W-.2),9.0,{w:.95,mir:e>0,flip:1,d:.08});both('Carved door drops',f,'pbot',s+e*(w+.33),7.05,{w:.34,h:1.1,flip:1,d:.12,light:0});for(const k of[.33,.84])both('Carved door drops',f,'pbot',s+e*(w+k),.66,{w:.3,h:.8,d:k<.5?.12:.02,light:0});}
  }else{
  both('Carved door cartouches',f,'heart',s,sp+r+.02,{w:Math.min(3.0,w*1.75),h:Math.min(3.0,10.45-sp-r),d:.1});for(const e of[-1,1]){both('Carved door corners',f,'dcor',s+e*(W-.42),9.05,{w:.95,mir:e>0,d:.05});both('Carved door corners',f,'dcor',s+e*(W-.42),y0+1.35,{w:.95,mir:e>0,flip:1,d:.05});both('Carved door drops',f,'pbot',s+e*(w+.27),sp-1.5,{w:.34,h:1.7,flip:1,d:.1,light:0});}}
  for(const e of[-1,1]){md('Oak pilaster mouldings',f,rect(...(e<0?[s-W+.0,s-w-.68]:[s+w+.68,s+W]),.75,sp),[[0,0],[.02,.045],[.05,.045],[.07,0]]);}};
 // ---------- main beam from p to q, soffit at SOF, carved boss in the middle
 const BP=[[1.36,H],[1.36,11.12],[1.3,11.05],[1.23,11.025],[1.19,11.025],[1.17,11.06],[1.13,11.06],[1.10,11.015],[1.03,10.985],[.98,10.98],[.92,11.005],[.84,10.995],[.79,10.96],[.76,10.9],[.7,10.87],[.66,10.88],[.632,10.912],[.59,10.91],[.568,10.855],[.53,10.81],[.48,SOF],[.44,SOF+.014],[.422,SOF+.084],[.391,SOF+.093],[.37,SOF+.069],[.34,SOF+.065]],BL=[[1.36,H],[1.36,11.12],[1.12,11.02],[.68,10.92],[.55,SOF],[.44,SOF+.04]];
 // R23, H1546: oval medallion with two rings, a pointed foliage piece as wide as the rail on each side
 K.beam=(p,q_,x={})=>{const f0=plane(p,q_),dz=x.dz||0,f=Object.assign((a,b,o)=>f0(a,b>=H-.01?b:b+dz,o),{n:f0.n,e:f0.e,L:f0.L}),L=f.L,n=Math.max(1,Math.round(L/8));for(const [lod,P] of[['full',BP],['light',BL]]){const sec=[...P,...P.slice().reverse().map(v=>[-v[0],v[1]])],q=g('Oak ceiling beams'+(lod==='light'?' far':''),'soffit','B',src,{lod,smooth:28}),k=q.fs.length;q.grid(Array.from({length:n+1},(_,i)=>sec.map(v=>f(L*i/n,v[1],v[0]))));q.face_to(k,[0,0,-1]);
   for(const e of[-1,1]){const w=g('White mouldings beside the beams'+(lod==='light'?' far':''),'white','B',src,{lod}),k2=w.fs.length,pr=lod==='full'?[[1.36,11.12],[1.42,11.09],[1.5,11.1],[1.54,11.17],[1.64,11.19],[1.68,H]]:[[1.36,11.12],[1.5,11.1],[1.68,H]];w.grid(Array.from({length:n+1},(_,i)=>pr.map(v=>f(L*i/n,v[1],e*v[0]))));w.face_to(k2,[0,0,-1]);}}
  // Welch H1546 shows the plain middle of the rail between each end spray and the boss.
  const c=Object.assign((a,b,o=0)=>f(a,SOF+.049-o,b),{n:[0,0,-1]});
  for(const e of[-1,1])both('Carved beam ends',c,'boss',e<0?1.38:L-1.38,0,{w:.66,h:.87,c:1,up:.46,rot:e<0?-Math.PI/2:Math.PI/2,li:1,light:0},'ornoak','C','Welch H1546, leaf sprays over the ends of the port beam. Repeated at the other bearings');
  if(x.boss){const s=x.boss===true?L/2:x.boss,a=.4;both('Carved beam bosses',c,'bmo',s,0,{w:.82,c:1,d:.02},'orn9o');md('Oval mouldings on the beams',c,ell(s,0,.62,.42,32),[[0,0],[-.03,.06],[-.08,.05],[-.11,0]],'soffit');md('Oval mouldings on the beams',c,ell(s,0,.47,.36,32),[[0,0],[-.02,.05],[-.06,.04],[-.08,0]],'soffit');for(const e of[-1,1])both('Carved beam bosses',c,'bmf',s+e*1.3,0,{w:1.42,h:.66,c:1,mir:e>0},'orn9o');}};
 // ---------- ceiling field: frame, leaf border, carved corners. bounds in x and y
 const C=Object.assign((a,b,o=0)=>[a,b,H-o],{n:[0,0,-1]});K.C=C;const CF=[[0,0],[.03,.13],[.13,.18],[.24,.15],[.31,.06],[.46,.05],[.52,.1],[.6,.08],[.64,0]];K.CF=CF;
 K.field=(x0,x1,y0,y1,x={})=>{md('White ceiling frames',C,rect(x0,x1,y0,y1),CF,'white');const i=x.in||.94;if(x1-x0<2*i+.6||y1-y0<2*i+.6)return;const R=rect(x0+i,x1-i,y0+i,y1-i),fr=(d,pr)=>md('White ceiling frames',C,rect(x0+d,x1-d,y0+d,y1-d),pr,'white');
  // H1546 laid flat: bold frame, inner frame at .64 to .8, vine round .94, thin line inside it
  border(g('Leaf borders on the ceiling','vine','B',src,{tex:1,smooth:50}),C,R,.26,.0);fr(.64,[[0,0],[.02,.06],[.07,.09],[.13,.05],[.16,0]]);fr(i+.17,[[0,0],[.015,.025],[.035,0]]);
  const w=Math.min(.82,(y1-y0)*.26,(x1-x0)*.26);if(x.corner!==0)for(const [a,b,X,Y] of[[x0+i,y1-i,1,-1],[x1-i,y1-i,-1,-1],[x1-i,y0+i,-1,1],[x0+i,y0+i,1,1]])both('Carved ceiling corners',C,'fcor',a+X*(w/2-.03),b+Y*(w*.45-.03),{w,c:1,mir:X<0,flip:Y>0,d:.01},'orn9w');
  if(x.mid)for(const e of[-1,1])both('Carved ceiling brackets',C,'fmid',(x0+x1)/2,e<0?y0+i+.42:y1-i-.42,{w:1.6,c:1,flip:e>0,d:.01},'orn9w');};
 return K;}
// ---------- arched glazed door leaf, hinge at the origin, leaf along x. top(x) gives the height of the leaf
export const leaf=(w,top,cols,o={})=>li=>{const t=.075,F=e=>Object.assign((a,b,d=0)=>[a,e*(t+d),b],{n:[0,e,0]}),n=li?5:12,g0=.02,edge=[[g0,.04],[w-.02,.04]];for(let i=0;i<=n;i++){const x=lerp(w-.02,g0,i/n);edge.push([x,top(x)-.03]);}
 const s0=o.single?.17:.36,s1=w-s0,cw=(s1-s0)/cols,P=[],b0=o.single?3.03:2.72,hb=(x)=>top(Math.min(w-.02,Math.max(.02,x)))-(o.single?.34:.42);for(let c=0;c<cols;c++){const a=s0+c*cw+.045,b=s0+(c+1)*cw-.045,tp=o.single?6.85:6.0;for(let r=0;r<4;r++){const u=lerp(b0,tp,r/4)+.045,v=lerp(b0,tp,(r+1)/4)-.045;P.push(rect(a,b,u,v));}const top_=[];for(let i=0;i<=4;i++){const x=lerp(b,a,i/4);top_.push([x,Math.max(tp+.1,hb(x))]);}P.push([[a,tp+.045],[b,tp+.045],...top_]);}
 const wood=q=>{for(const e of[-1,1]){const f=F(e);const k=q.fs.length;q.region([edge,...P],(a,b)=>f(a,b),{sa:9,sb:9});q.face_to(k,f.n);if(!li)for(const p of P)REV(q,f,p,t);if(!li)mould(q,f,o.single?rect(.24,w-.24,.4,2.36):rect(.32,w-.32,.45,2.0),[[0,0],[.02,.03],[.07,.03],[.1,0],[.11,-.0]]);if(!li&&o.single){const a=.47,b=w-.47;mould(q,f,[[a+.24,.6],[b-.24,.6],[b-.2,.7],[b-.1,.78],[b,.82],[b,2.1],[a,2.1],[a,.82],[a+.1,.78],[a+.2,.7]],[[0,0],[.02,.025],[.05,.02],[.07,0]]);}}
  const k=q.fs.length;q.grid([edge.map(p=>[p[0],-t,p[1]]),edge.map(p=>[p[0],t,p[1]])],{closeJ:true});q.orient(k);};
 return [['oak',wood,{smooth:35}],['clear',q=>{for(const e of[-1,1]){const k=q.fs.length;q.poly([[s0,e*.012,b0],[s1,e*.012,b0],[s1,e*.012,hb(s1)],[(s0+s1)/2,e*.012,hb((s0+s1)/2)],[s0,e*.012,hb(s0)]]);q.face_to(k,[0,e,0]);}}],
  ...(li?[]:[[o.single?'orn9o':'ornoak',q=>{for(const e of[-1,1])if(o.single)orn(q,F(e),'dapr',w/2,1.88,{w:2.72});else orn(q,F(e),'rail',w/2,1.92,{w:Math.min(2.0,w-.45),mir:e<0});},{tex:1}],['brass',q=>{for(const e of[-1,1]){const x=w-.19;q.tube([[x,e*t,3.35],[x,e*(t+.14),3.35]],.024,7);q.tube(cr([[x,e*(t+.14),3.35],[x-.14,e*(t+.16),3.37],[x-.32,e*(t+.14),3.33]],3),.026,6);const k=q.fs.length;q.box(x-.07,x+.07,Math.min(e*t,e*(t+.012)),Math.max(e*t,e*(t+.012)),3.0,3.65);q.orient(k);}for(const h of[.8,3.6,top(0)-.7])q.tube([[0,-t-.01,h-.17],[0,-t-.01,h+.17]],.03,7,{normal:[1,0,0]});}]])];};
// carved console under a beam. x away from the pier, h = 0 at the soffit. two scrolls side by side
export const consoles=li=>{const P=(li?[[0,0],[1.05,0],[.95,-.3],[.5,-.62],[.24,-1.25],[0,-1.35]]:[[0,0],[1.1,0],[1.14,-.1],[1.08,-.24],[.92,-.3],[.78,-.36],[.6,-.52],[.46,-.74],[.38,-.98],[.36,-1.14],[.26,-1.26],[.1,-1.3],[0,-1.42]]);return [['oak',q=>{for(const y of[-.22,.22]){const w=.15,k=q.fs.length;q.grid([P.map(p=>[p[0],y-w,p[1]]),P.map(p=>[p[0],y+w,p[1]])],{closeJ:true});q.poly(P.map(p=>[p[0],y-w,p[1]]));q.poly(P.map(p=>[p[0],y+w,p[1]]),{flip:true});q.orient(k);if(!li)for(const [x,z,r] of[[.96,-.17,.15],[.24,-1.13,.13]])q.tube([[x,y-w-.03,z],[x,y+w+.03,z]],r,12,{normal:[1,0,0]});}}],
 ...(li?[]:[['ornoak',q=>{for(const y of[-.22,.22]){const R=[[1.0,-.3],[.78,-.36],[.6,-.52],[.46,-.74],[.38,-.98],[.36,-1.14]];const f=Object.assign((u,v,d)=>{const t=Math.max(0,Math.min(4.999,v*5)),i=Math.floor(t),a=R[i],b=R[i+1],z=un([-(b[1]-a[1]),b[0]-a[0]]);return [lerp(a[0],b[0],t-i)+Math.abs(z[0])*d,y+u,lerp(a[1],b[1],t-i)-Math.abs(z[1])*d];},{n:[.7,0,-.7]});orn(q,f,'knee',0,1,{w:.27,h:1,flip:1,up:1.6});}},{tex:1}]])];};
