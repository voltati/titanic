// SPDX-License-Identifier: GPL-3.0-or-later
// First class dining saloon, D deck, X 368.5 to 482.7 ft.
import {edgeFinish,sidelightX,G,FT,lerp,rect,arch,TAU,sin,cos,J,S,zD,hC,map,SRC,ATL,mat,zone,plane,mould,run,quad,bx,REV,P2,pilaster,archivolt,f2,cr,un} from './ddeck/common.js';
import * as P from './ddeck/parts.js';import * as T2 from './ddeck/parts2.js';import * as R3 from './ddeck/parts3.js';import {face} from './ddeck/walls.js';
await ba.session.reset({width:1600,height:1100,fps:24});
const c1=[235,231,219],PL2='The Shipbuilder, 1911, plate 2, dining saloon (Olympic)';
mat('white',c1,.5,{conf:'B',src:'White painted joinery and plaster in the Walker photograph. Warm tone is a choice'});
mat('relief',c1,.55,{tex:'relief-white.jpg',conf:'B',src:'Carving taken from the Rau photograph, 1911'});
mat('diaper',c1,.55,{tex:'diaper.jpg',conf:'B',src:'Diaper carving on the pilasters in the Walker photograph, redrawn'});
mat('bead',c1,.55,{tex:'bead.jpg',conf:'B',src:'Beaded plaster rib in the Rau and Walker photographs'});
mat('ceilw',[226,222,210],.8,{conf:'B',src:'White plaster ceiling, The Shipbuilder, 1911'});
mat('lino',[128,58,46],.5,{tex:'lino.jpg',conf:'C',src:'Pattern redrawn from the Walker photograph. Red and blue from the White Star Line booklet in colour'});
mat('oak',[150,108,66],.42,{tex:'oak.jpg',conf:'B',src:'Oak chairs and tables, The Shipbuilder, 1911, and the Walker photograph. Tone is a choice'});
mat('reliefo',[136,92,54],.5,{tex:'relief-oak.jpg',conf:'B',src:'Carving taken from the Walker photograph, 1911. Wood tone is a choice'});
mat('darkoak',[112,76,46],.45,{tex:'oak.jpg',conf:'B',src:'Dark oak sideboard in the Walker photograph. Tone is a choice'});
mat('leather',[44,70,50],.42,{tex:'leather.jpg',conf:'C',src:'Studded leather in the Walker photograph. Green from secondary accounts'});
mat('darktop',[46,30,24],.32,{conf:'B',src:'Dark table top with a light edge in the Walker photograph. Colour is a choice'});
mat('linen',[240,238,231],.85,{conf:'B',src:PL2});mat('china',[242,240,234],.18,{conf:'B',src:PL2+'. Pattern of the china not shown, left plain'});
mat('silver',[200,200,196],.25,{metal:.9,conf:'B',src:PL2});mat('glass',[225,236,236],.04,{alpha:.25,conf:'B',src:PL2});
mat('shade',[132,28,32],.8,{conf:'C',src:'Pleated lamp shades in The Shipbuilder, 1911, plate 2. Crimson from secondary accounts'});
mat('brass',[176,140,78],.3,{metal:.85,conf:'D',src:'Bright metal in the photographs, colour is a choice'});
mat('gilt',[190,152,86],.38,{metal:.75,conf:'C',src:'Gilt lamp frames, secondary accounts'});
mat('cut',[255,240,208],.25,{tex:'cut.jpg',emit:1.1,conf:'B',src:'Cut glass bowls in the Walker photograph. Light level is a choice'});
mat('ledside',[243,232,200],.3,{tex:'glass-side.jpg',emit:.8,conf:'B',src:'Leaded glass lit from behind, after The Shipbuilder, 1911, figure 75, simplified. Colours are a choice'});
mat('ledmid',[243,232,200],.3,{tex:'glass-centre.jpg',emit:.8,conf:'B',src:'Leaded glass lit from behind, after The Shipbuilder, 1911, figure 75, simplified. Colours are a choice'});
mat('dooroak',[70,46,30],.45,{conf:'B',src:'Dark door leaves in The Shipbuilder, 1911, plate 2. Colour is a choice'});mat('ironw',[196,186,164],.45,{metal:.3,conf:'B',src:'Light scrollwork in The Shipbuilder, 1911, plate 2. Material is a choice'});
mat('clear',[220,232,230],.05,{alpha:.14,conf:'B',src:'Clear glazing in the Walker photograph'});
mat('plain',[205,200,188],.8,{conf:'D',src:'Limit of this zone. The space behind belongs to another builder'});
const Z=zone('ddeck-saloon'),{g,inst,col}=Z;
// lighter mouldings for this room, the same outlines with fewer steps
const P1=[[0,0],[.045,.075],[.155,0]],SK=[[0,.1],[.5,.1],[.62,.03],[.64,0]],DR=[[2.3,0],[2.36,.05],[2.44,.12],[2.54,.13],[2.6,0]];
// tables and chairs go to eighteen groups of about 28 ft, split at the beams, so that only those near the visitor load in full
const seatZone=(x,y)=>{const s=y<-27?'port-bay':y>27?'stbd-bay':y<-10.6?'port':y>10.6?'stbd':'mid';return `ddeck-saloon-seats-${s}-${s==='mid'?(x<424?1:2):x<397?1:x<424?2:x<452?3:4}`;};
const X0=368.5,X1=482.7,Y=45.2,CP=-10.6,CS=10.4,FX=390.5,AX=453.9,SP=8.45,SB=2;
const wal=SRC.wal,f76=SRC.f76;
// ---------- ceiling height: flat, and a cove of 3 ft on both sides of every beam and at the shell
const BAY=[[-Y,-29.5],[-28.9,-10.9],[-10.3,10.3],[10.9,28.9],[29.5,Y]],H=(x,y)=>{const t=hC(x,y);for(const [a,b] of BAY)if(y>=a&&y<=b){const d=Math.min(y-a,b-y);return d>=3?t:SP+(t-SP)*sin(Math.acos(1-d/3));}return SP;};
const YS=(a,b)=>{const L=Array.from({length:10},(_,i)=>3*(1-cos(i/9*TAU/4)));return [...L.map(v=>a+v),...L.map(v=>b-v).reverse()];};
// Map the relief by distance along the arc, not its foreshortened width in plan.
const strip=(x0,x1,a,b)=>{
 const q=g('Coved plaster ceiling','ceilw','B',wal+' and '+SRC.fb,{tex:1}),k=q.fs.length,n=Math.ceil((x1-x0)/9);
 const ys=YS(a,b),arc=[0],x=(x0+x1)/2;
 for(let j=1;j<ys.length;j++)arc.push(arc[j-1]+Math.hypot(ys[j]-ys[j-1],H(x,ys[j])-H(x,ys[j-1])));
 const xx=i=>lerp(x0,x1,i/n);
 q.gridUV(Array.from({length:n+1},(_,i)=>ys.map(y=>[xx(i),y,H(xx(i),y)])),(i,j)=>[(xx(i)-x0)/9,arc[j]/arc[arc.length-1]]);
 q.face_to(k,[0,0,-1]);
};
for(const [a,b] of BAY)Math.abs(a+b)<1?strip(FX-SB,AX+SB,a,b):strip(X0,X1,a,b);
{const q=g('Patterned lino floor','lino','B',wal+'; '+f76,{tex:1}),k=q.uv.length/2,out=[[X0-.2,-Y],[X1,-Y],[X1,CP],[AX+SB,CP],[AX+SB,CS],[X1,CS],[X1,Y],[X0-.2,Y],[X0-.2,CS],[FX-SB,CS],[FX-SB,CP],[X0-.2,CP]];
 q.region([out],(a,b)=>[a,b,0]);for(let i=k;i<q.fv.length;i++){const p=q.pos[q.fv[i]];q.uv[2*i]=p[0]/2.22;q.uv[2*i+1]=p[1]/2.22;}
 col.region([out],(a,b)=>[a,b,0]);col.region([[[X0,-Y],[X1,-Y],[X1,Y],[X0,Y]]],(a,b)=>[a,b,SP],{flip:true,sa:12,sb:12});}
// ---------- walls. top: list of [s,h] is taken from the coves
const PIL=[[0,.0]];
function wall(p,q,o={}){const f=plane(p,q),L=f.L,c=o.conf||'B',s=o.src||wal,W=g('White walls','white',c,s),M=g('Wall mouldings','white',c,s,{lod:'full'}),A=o.arches||[],WI=o.wins||[],DO=(o.doors||[]).sort((a,b)=>a.s0-b.s0);
 // top line follows the coves on the cross walls
 const at=x=>{const t=f(x,0);return H(t[0],t[1]);},cross=Math.abs(f.e[1])>.9&&!o.low,ts=new Set([0,L]);if(cross)for(const [a,b] of BAY)for(const y of YS(a,b)){const x=f.s(p[0],y);if(x>0&&x<L)ts.add(+x.toFixed(3));}
 const tl=[...ts].sort((a,b)=>b-a).map(x=>[x,o.top||(cross?at(x):SP+.02)]);
 const holes=[...A.filter(a=>!a.blind).map(a=>arch(a.s-a.w/2,a.s+a.w/2,a.h0,a.h1,a.w/2,14)),...WI.map(w=>rect(w.s-w.w/2,w.s+w.w/2,w.h0,w.h1))],out=[[0,0]];for(const d of DO)out.push([d.s0,0],[d.s0,d.h1],[d.s1,d.h1],[d.s1,0]);out.push([L,0],...tl);
 let k=W.fs.length;W.region([out,...holes],(a,b)=>f(a,b),{sa:9,sb:20});W.face_to(k,f.n);if(!o.nocol){k=col.fs.length;const cout=[[0,0]];for(const d of DO)cout.push([d.s0,0],[d.s0,d.h1],[d.s1,d.h1],[d.s1,0]);cout.push([L,0],[L,SP],[0,SP]);col.region([cout],(a,b)=>f(a,b),{sa:12,sb:20});col.face_to(k,f.n);}
 const imp=o.imp||5.95;
 for(const a of A){const h=a.w/2,l=arch(a.s-h,a.s+h,a.h0,a.h1,h,14);if(!a.blind)REV(W,f,l,a.depth||.2);archivolt(M,f,a.s,h,a.h0,a.h1-h,h,{key:a.key??1,n:13,prof:[[0,.02],[.04,.11],[.16,.08],[.23,.09],[.28,0]]});for(const e of[-1,1])run(M,f,a.s+e*(h+.13)-.13,a.s+e*(h+.13)+.13,[[a.h0,.02],[a.h0,.07],[a.h1-h,.07],[a.h1-h,.02]]);run(M,f,a.s-h-.28,a.s+h+.28,[[a.h0-.2,0],[a.h0-.16,.08],[a.h0-.06,.15],[a.h0,.15],[a.h0,-.05]],{ends:1});if(a.fan){
  const q=g('Fan over the two panels','white','D',SRC.f75+'. Bay and side uncertain');
  for(let i=1;i<16;i++){const t=TAU*i/32,C=r=>f(a.s+r*cos(t),a.h1-h+r*sin(t),.046);q.tube([C(.32),C(h-.05)],.029,3,{normal:f.n});}
  for(const d of [-1,1])mould(q,f,rect(a.s+d*h/2-.72,a.s+d*h/2+.72,a.h0+.1,a.h1-h-.1),P1);
 }else if(a.blind)mould(M,f,rect(a.s-h+.12,a.s+h-.12,a.h0+.12,a.h1-h-.1),P1);}
 for(const w of WI){const l=rect(w.s-w.w/2,w.s+w.w/2,w.h0,w.h1);REV(W,f,l,.3);const q2=g('Leaded windows lit from behind',w.m||'ledside','B',w.src||SRC.f75+'; '+wal,{tex:1});quad(q2,f,w.s-w.w/2,w.s+w.w/2,w.h0,w.h1,-.28,[0,0,1,1]);mould(M,f,rect(w.s-w.w/2-.24,w.s+w.w/2+.24,w.h0-.24,w.h1+.24),[[0,0],[.02,.08],[.08,.11],[.15,.08],[.2,.09],[.24,.0]]);}
 for(const d of DO){REV(W,f,[[d.s0,0],[d.s0,d.h1],[d.s1,d.h1],[d.s1,0]],d.depth||.2,true);for(const e of[0,1]){const x=e?d.s1:d.s0,g_=e?1:-1;run(M,f,Math.min(x,x+g_*.4),Math.max(x,x+g_*.4),[[0,.06],[d.h1+.05,.06]]);bx(M,f,x+g_*.08-.03,x+g_*.08+.03,0,d.h1+.08,.06,.11);bx(M,f,x+g_*.34-.05,x+g_*.34+.05,0,d.h1+.3,.06,.14);}run(M,f,d.s0-.4,d.s1+.4,[[d.h1,.06],[d.h1+.08,.11],[d.h1+.14,.06],[d.h1+.28,.06],[d.h1+.36,.16],[d.h1+.42,.18],[d.h1+.46,0]],{ends:1});}
 const seg=[];let a0=0;for(const d of DO){seg.push([a0,d.s0-.4]);a0=d.s1+.4;}seg.push([a0,L]);for(const [u,v] of seg){run(M,f,u,v,SK);run(M,f,u,v,DR);const len=v-u;if(len<.8)continue;const m=Math.max(1,Math.round(len/3)),w=len/m;for(let i=0;i<m;i++)mould(M,f,rect(u+i*w+.18,u+(i+1)*w-.18,1.0,2.12),P1);}
 // cornice at the spring of the coves; carved frieze above it on the cross walls
 run(M,f,0,L,[[8.1,0],[8.16,.06],[8.27,.04],[8.4,.16],[8.45,.15],[8.45,.0]]);
 if(cross&&o.frieze!==0){const F=g('Carved frieze above the cornice','relief','B',PL2+'. Pattern simplified',{tex:1,lod:'full'});for(const [a,b] of BAY){const s0=f.s(p[0],a+(a<0&&a>-Y+1||a>0?1.4:1.4)),s1=f.s(p[0],b-1.4),u=Math.max(.3,Math.min(s0,s1)),v=Math.min(L-.3,Math.max(s0,s1));if(v-u<2)continue;const m=Math.max(1,Math.round((v-u)/3.6)),w=(v-u)/m;for(let i=0;i<m;i++)quad(F,f,u+i*w,u+(i+1)*w,8.56,9.16,.02,ATL.frieze);}}
 // impost band and pilasters in the free stretches
 const oc=[...A.map(a=>[a.s-a.w/2-.28,a.s+a.w/2+.28]),...WI.map(w=>[w.s-w.w/2-.25,w.s+w.w/2+.25]),...DO.map(d=>[d.s0-.42,d.s1+.42]),...(o.keep||[])].sort((x,y)=>x[0]-y[0]);let e=0;const fr=[];for(const r of oc){fr.push([e,r[0]]);e=Math.max(e,r[1]);}fr.push([e,L]);
 const pil=(s_,w)=>{pilaster(Z,f,s_,w,2.6,8.12,7.62,{conf:c,src:s,label:'Saloon pilasters',slim:1});run(M,f,s_-w/2-.03,s_+w/2+.03,[[imp,.1],[imp+.02,.15],[imp+.14,.15],[imp+.2,.1]],{ends:1});const D=g('Diaper carving','diaper',c,s,{tex:1,lod:'full'});quad(D,f,s_-w/2+.06,s_+w/2-.06,2.95,imp-.12,.112,[0,0,1,(imp-3)/w/2]);quad(g('Carved pilaster panels','relief',c,s,{tex:1}),f,s_-w/2+.05,s_+w/2-.05,imp+.35,7.58,.112,ATL.arab,{v0:.5});};
 for(const [u,v] of fr){const len=v-u;if(len<.4)continue;if(len<1.3){pil((u+v)/2,Math.min(.5,len-.1));continue;}
  if(len<2.4){pil(u+.36,.46);pil(v-.36,.46);run(M,f,u+.6,v-.6,[[imp,0],[imp+.03,.07],[imp+.15,.07],[imp+.2,0]]);continue;}
  pil(u+.36,.46);pil(v-.36,.46);const a=u+.72,b=v-.72,m=Math.max(1,Math.round((b-a)/3.2)),w=(b-a)/m;for(let i=0;i<m;i++){mould(M,f,rect(a+i*w+.12,a+(i+1)*w-.12,2.95,imp-.15),P1);mould(M,f,rect(a+i*w+.12,a+(i+1)*w-.12,imp+.35,7.9),P1);}run(M,f,a,b,[[imp,0],[imp+.03,.07],[imp+.15,.07],[imp+.2,0]]);}
 return f;}
const W=(p,q,n,o={})=>{const [a,b]=face(p,q,n),f=plane(a,b),s=(t)=>Array.isArray(t)?f.s(...t):t;return wall(a,b,{...o,arches:(o.arches||[]).map(a=>({...a,s:s(a.s)})),wins:(o.wins||[]).map(a=>({...a,s:s(a.s)})),doors:(o.doors||[]).map(d=>{const k=[s(d.a),s(d.b)].sort((i,j)=>i-j);return {...d,s0:k[0],s1:k[1]};})});};
// shell, with bow windows. Sidelights from the project openings list
edgeFinish(Z,X0-.2,X1,Y);
const SL=[373.5,400.5,403.4,412.5,415.5,418.5,424.5,427.5,433.5,436.5,439.3,448.5,451.5,475.5,478.5],LEG=[406,442],bowsrc=SRC.f75+' for the window; '+f76+' for the curve in plan';
for(const e of[-1,1]){const n=[0,-e],seg=[[X0,377],[390,LEG[0]-.25],[LEG[0]+.25,LEG[1]-.25],[LEG[1]+.25,454.5],[467.5,X1]];
 const centres=sidelightX(e,SL);
 for(const [a,b] of seg)W([a,e*Y],[b,e*Y],n,{arches:a===390?[{s:[391.98,e*Y],w:3.34,h0:2.9,h1:7.94,blind:1,fan:1}]:[],wins:centres.filter(x=>x>a+1.2&&x<b-1.2).map(x=>({s:[x,e*Y],w:2.05,h0:3.2,h1:7.4})),src:wal+'; '+f76});
 for(const c of[383.5,461]){const B=[[-6.5,0],[-4.9,.55],[-1.9,.9],[1.9,.9],[4.9,.55],[6.5,0]].map(p=>[c+p[0],e*(Y-p[1])]);
  B.slice(0,-1).forEach((p,i)=>{const q=B[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]),nn=un([e*(q[1]-p[1]),-e*(q[0]-p[0]),0]);W(p,q,[nn[0],nn[1]*1],{low:1,src:bowsrc,wins:i>0&&i<4?[{s:L/2,w:i===2?3.0:2.2,h0:3.1,h1:7.5,m:i===2?'ledmid':'ledside',src:bowsrc}]:[]});});
  const q=g('Ledge over the bow windows','white','D',SRC.inf),k=q.fs.length;q.poly(B.map(p=>[...p,SP+.02]));q.face_to(k,[0,0,1]);}}
// forward and after cross walls
const AYF=[19.6,23.45,27.3,31.15,35,38.85,42.7];
for(const e of[-1,1]){const yi=e<0?CP:CS;W([X0,yi],[X0,e*Y],[1,0],{src:wal+'; '+PL2,arches:AYF.map(y=>({s:[X0,e*y],w:2.35,h0:3.1,h1:7.5,depth:.2})),doors:[{a:[X0,e*11.1],b:[X0,e*17.9],h1:7.5}]});
 const sa=SRC.ga+'; '+f76+' for the doors. Panels inferred';W([X1,yi],[X1,e*Y],[-1,0],{conf:'C',src:sa,doors:[{a:[X1,e*11.1],b:[X1,e*16.7],h1:7.2},{a:[X1,e*25.9],b:[X1,e*29.1],h1:7.0},{a:[X1,e*30.5],b:[X1,e*33.7],h1:7.0}]});
 const lp=(w,h,sc)=>P.doorLeaf(w,h,'dooroak',sc?{scroll:'ironw'}:{solid:1}),d=(key,w,h,sc,y,rot,sw,label)=>inst(key,lp(w,h,sc),X1+.1,y,0,{rot,flat:0,door:sw,conf:'D',src:'Opening from the 1911 plans. Leaf inferred',label});
 for(const [y,rot] of[[11.12,e>0?90:-90],[16.68,e>0?-90:90]])d('after door',2.75,7.15,1,e*y,rot,(rot===90?1:-1)*85,'Double door in the after wall');
 for(const y of[25.92,30.52])d('service door',3.16,6.95,0,e*y,e>0?90:-90,(e>0?1:-1)*85,'Service door to the pantries');
 // casing sides, blind arches as in plate 2
 for(const [a,b] of[[X0,FX],[AX,X1]]){const y=e<0?CP:CS,m=5,w=(b-a)/m;W([a,y],[b,y],[0,e],{conf:a===X0?'B':'D',src:PL2+(a===X0?'':'. Repeated on the after casing'),top:SP+.02,arches:Array.from({length:m},(_,i)=>({s:[a+(i+.5)*w,y],w:2.2,h0:3.1,h1:7.4,blind:1}))});}}
// ---------- beams on two rows of pillars each side
const pin=(a,b)=>Array.from({length:Math.round((b-a)/9)+1},(_,i)=>a+9*i),PX=pin(397,451);
for(const e of[-1,1])for(const [y,x0,x1] of[[10.6,X0,X1],[29.2,X0,X1]]){const h=[[.3,8.47],[.42,8.47],[.42,8.42],[.36,8.36],[.36,8.3],[.3,8.26],[.3,8.1],[.24,8.04],[0,8.04]],pr=[...h,...h.slice(0,-1).reverse().map(p=>[-p[0],p[1]])],q=g('Ceiling beams','white','B',wal),n=Math.ceil((x1-x0)/9),k=q.fs.length;q.grid(Array.from({length:n+1},(_,i)=>pr.map(t=>[lerp(x0,x1,i/n),e*y+t[0],t[1]])));q.face_to(k,[0,0,-1]);col.box(x0,x1,e*y-.3,e*y+.3,8.04,8.6);}
const pillar=(x,y,c,s)=>{inst('slim pillar',li=>[['white',T2.slimPillar,{smooth:28}]],x,y,0,{conf:c,src:s,label:'Octagonal pillar'});col.box(x-.4,x+.4,y-.4,y+.4,0,8);};
const PX2=[385.9,464.2,475.6];
for(const e of[-1,1]){for(const x of PX)pillar(x,e*10.6,x<445?'B':'D',x<445?wal:SRC.inf+'. Continues the 9 ft spacing of the Walker photograph');for(const x of PX2)pillar(x,e*29.2,'D',x<390?wal+' shows one near this place':SRC.inf+'. The plans show none, so they stand where no table is');}
// ---------- plaster pattern and lamps
const lamp=(x,y,c,s)=>{inst('ceiling lamp',li=>[['white',R3.rosette],['cut',R3.bowl,{tex:.5,smooth:70}],...(li?[]:[['bead',P.lampBeads,{tex:1}]])],x,y,-.004,{ceil:1,conf:c,src:s,label:'Ceiling lamp, cut glass bowl'});Z.lights.push([x,y,hC(x,y)-1.05]);};
const cs=x=>x>396&&x<452?['B',wal]:['D',SRC.inf+'. Continues the pattern of the Walker photograph'],ds=['D',PL2+' shows the same pattern in the side bays. Places inferred'];
const rib=(key,fn,x,y,rot,cs_)=>inst('ceiling '+key,()=>[['bead',fn,{tex:1}]],x,y,-.004,{ceil:1,rot,conf:cs_[0],src:cs_[1],label:'Plaster ribs'});
// R03. The pattern stands on the 9 ft bays of the pillars: the fan 2.2 ft aft of each pillar, the lamp half a bay from it.
// Measured on Titanic in the starboard side bay between X 415 and 446 with parts/ddeck/r9/cams/titanic.json.
const tit=SRC.fb+', camera solved again for release 9',FAN=399.2,LAMP=FAN-4.5;
const band=(x0,x1,a,b,L,hx,hy,cx,sc)=>{const mid=(a+b)/2,half=(b-a)/2,st=f=>pin(f-45,f+90).filter(x=>x>x0-4.5&&x<x1+4.5);
 // L: distance of the lamp row from the beam. One row in the middle of the bay if L is half the width
 const one=Math.abs(L-half)<.01,rows=one?[mid]:[a+L,b-L],top=R3.vOf(L-1.7),lt=R3.vOf(L-hy),r2=v=>+v.toFixed(2);
 for(const x of st(FAN)){const u0=Math.max(-9,r2(x0-x)),u1=Math.min(9,r2(x1-x));
  for(const [y,s] of[[a,1],[b,-1]]){const [p,q]=s>0?[u0,u1]:[-u1,-u0],t=one?R3.vOf(3.5):lt,cp=p<=-4.6?-9:p,cq=q>=4.6?9:q;
   inst(`fan ${r2(top)} ${r2(t)} ${cp} ${cq}`,()=>[['bead',R3.fan(top,t,cp,cq),{tex:1}]],x,y,SP,{rot:s>0?0:180,conf:sc(x,y)[0],src:sc(x,y)[1],label:'Plaster ribs on the cove'});}
  if(u0<-hx&&u1>hx)for(const y of rows){const l=u0<-2.8&&u1>2.8?2.8:0;rib(`lozenge ${hx} ${hy} ${l}`,R3.loz(hx,hy,l),x,y,0,sc(x,y));}
  if(!one){const p=u0<-3.4?-9:u0,q=u1>3.4?9:u1,sy=half-L-hy;rib(`quatrefoil ${r2(sy)} ${p} ${q}`,R3.quatre(3.05,sy,p,q),x,mid,0,sc(x,mid));}
 }
 for(const x of st(LAMP)){if(x<x0+1.9||x>x1-1.9)continue;for(const y of rows)lamp(x,y,...sc(x,y));if(!one)rib(`middle lozenge ${r2(half)}`,R3.loz(1.45,1.5,0,half-L-1.7),x,mid,0,sc(x,mid));}};
band(FX-SB,AX+SB,-10.3,10.3,5.15,1.4,1.5,0,x=>x>396&&x<452?['B',tit+'; '+wal]:['D',SRC.inf+'. Continues the pattern of the photographs']);
for(const e of[-1,1]){const [a,b]=e>0?[10.9,28.9]:[-28.9,-10.9];band(X0,X1,a,b,4.85,1.4,1.38,0,x=>e>0&&x>414&&x<448?['B',tit]:['C',tit+'. Continues the pattern of the starboard bay']);
 const [c,d]=e>0?[29.5,Y]:[-Y,-29.5];band(X0,X1,c,d,(d-c)/2,1.37,1.3,0,()=>['D',tit+'. The window bays are hardly visible. One lamp row is inferred']);}
// ---------- T shaped screens
for(const e of[-1,1])for(const [a,b,leg,ar] of[[397,415.5,406,[398.8,402.4,407.15+.6,411.3]],[433,451,442,[434.8,438.4,443.9,447.5]]]){const s=wal+'; '+f76,AR=[a+1.75,a+5.35,b-5.35,b-1.75],yi=e*28.95,yo=e*29.45,o=(y)=>({src:s,top:SP+.02,imp:5.95,arches:AR.map(x=>({s:[x,y],w:2.0,h0:2.85,h1:7.35,depth:.25}))});
 W([a,yi],[b,yi],[0,-e],o(yi));for(const [u,v] of[[a,leg-.25],[leg+.25,b]])W([u,yo],[v,yo],[0,e],{...o(yo),arches:o(yo).arches.filter(t=>t.s[0]>u&&t.s[0]<v)});
 for(const [x,n] of[[a,-1],[b,1]])W([x,yi],[x,yo],[n,0],{src:s,top:SP+.02,low:1,frieze:0,keep:[[0,1]],nocol:0});
 for(const d of[-1,1])W([leg+d*.25,yo],[leg+d*.25,e*Y],[d,0],{src:SRC.ga+'; '+f76+'. Panels inferred',conf:'C',frieze:0,doors:[{a:[leg,e*41.6],b:[leg,e*44.6],h1:7,depth:.25}]});
 inst('screen door',P.doorLeaf(2.96,6.95,'white'),leg,e*44.58,0,{rot:e>0?-90:90,flat:0,door:e>0?-85:85,conf:'D',src:f76+' shows a quarter circle here, read as a door. Leaf inferred',label:'Door in the screen'});}
// ---------- carved oak sideboards on the ends of both casings. d is the distance in front of the back panel
for(const [xb,dir] of[[FX-SB,1],[AX+SB,-1]]){const fwd=dir>0,c=fwd?'B':'D',s=fwd?wal:SRC.inf+'. The plan shows a sideboard here. Form repeated from the forward one',[p,q]=face([xb,CP],[xb,CS],[dir,0]),f=plane(p,q),sy=y=>f.s(xb,y),o=(d)=>f2(f,d),m=dir>0?1:-1;
 const K=g('Carved oak sideboard','darkoak',c,s,{tex:2}),V=g('Sideboard carving','reliefo',c,s,{tex:1}),N=g('Sideboard mouldings','darkoak',c,s,{tex:2,lod:'full'}),R=(a,b)=>[sy(a),sy(b)].sort((i,j)=>i-j),box=(a,b,h0,h1,d0,d1,G_=K)=>{const [u,v]=R(a,b);bx(G_,f,u,v,h0,h1,d0,d1);},pic=(id,a,b,h0,h1,d,mir)=>{const [u,v]=R(a,b);quad(V,o(d),u,v,h0,h1,.012,ATL[id],{mir});},fr=(a,b,h0,h1,d,pr)=>{const [u,v]=R(a,b);mould(N,o(d),rect(u,v,h0,h1),pr||P1);},rn=(a,b,d,pr)=>{const [u,v]=R(a,b);run(N,o(d),u,v,pr,{ends:1});};
 // back, top follows the coves
 {const T=[];for(const y of YS(-10.3,10.3))T.push([sy(y),H(xb,y)]);T.push([sy(CP),SP],[sy(CS),SP]);T.sort((a,b)=>b[0]-a[0]);const k=K.fs.length;K.region([[[0,0],[f.L,0],...T]],(a,b)=>f(a,b),{sa:4,sb:20});K.face_to(k,f.n);
  col.box(Math.min(xb-dir*.3,xb+dir*2),Math.max(xb-dir*.3,xb+dir*2),CP,CS,0,SP);}
 for(const e of[-1,1]){pic('end',e*8.5,e*10.2,3.3,7.35,0,e<0);fr(e*8.42,e*10.25,3.24,7.42,0);fr(e*8.5,e*10.2,7.55,8.35,0);pic('lion',e*4.0,e*7.25,3.3,6.9,.05,0);fr(e*4.0,e*7.25,7.0,8.3,.02);
  pic('up',e*.3,e*3.05,4.85,6.95,.05,e<0);fr(e*.3,e*3.05,7.05,8.2,.02);
  // cabinets
  box(e*3.15,e*10.35,.25,3.02,.02,1.9);box(e*3.2,e*10.3,0,.25,.02,1.8);box(e*3.05,e*10.4,3.02,3.15,0,2.08);
  for(const [a,b] of[[3.3,4.7],[4.8,6.6],[6.7,8.5],[8.6,10.2]]){fr(e*a,e*b,.4,2.1,1.9);fr(e*a,e*b,2.22,2.92,1.9,[[0,0],[.02,.03],[.06,.03],[.08,0]]);const kx=e*(a+b)/2;box(kx-.13,kx+.13,2.55,2.6,1.9,1.98,N);}pic('opil',e*3.4,e*4.6,.55,1.95,1.92);
  // piers and spandrels of the arcade
  for(const [a,b] of[[3.12,3.9],[7.35,8.1]]){box(e*a,e*b,3.15,8.55,1.3,1.75);pic('opil',e*(a+.08),e*(b-.08),3.3,8.0,1.75);rn(e*a-0,e*b,1.75,[[8.0,0],[8.04,.08],[8.14,.12],[8.2,.06],[8.22,0]]);rn(e*a,e*b,1.75,[[5.0,.02],[5.04,.08],[5.12,.08],[5.16,.02]]);}
  // side of the arcade
  box(e*8.05,e*8.1,3.15,8.55,0,1.3);}
 // front board with one flat and two round arches
 {const arcs=[[-7.35,-3.9,6.55,1.72],[3.9,7.35,6.55,1.72],[-3.12,3.12,6.95,1.3]],AR=arcs.map(([a,b,sp,ri])=>{const [u,v]=R(a,b);return arch(u,v,3.15,sp+ri,ri,20);}),[u,v]=R(-8.1,8.1);
  for(const d of[1.62,1.36]){const k=K.fs.length;K.region([[[u,6.2],[v,6.2],[v,8.6],[u,8.6]],...AR.map(l=>l.map(t=>[t[0],Math.max(6.2+(t[1]<6.2?-.001:0),t[1])]))].slice(0,1).concat(AR.map(l=>{const z=l.filter(t=>t[1]>6.2);return [[l[0][0],6.2001],[l[1][0],6.2001],...z];})),(a,b)=>f(a,b,d),{sa:4,sb:20});K.face_to(k,d>1.5?f.n:f.n.map(t=>-t));}
  for(const l of AR){const A=l.slice(2),k=K.fs.length;K.grid([1.36,1.62].map(d=>A.map(t=>f(t[0],t[1],d))));K.face_to(k,[0,0,-1]);const k2=N.fs.length;const cx=(A[0][0]+A[A.length-1][0])/2,cz=A[0][1];N.grid([[0,.0],[0,.08],[.1,.1],[.16,.04],[.2,0]].map(pr=>A.map(t=>{const w=un([t[0]-cx,(t[1]-cz)||0.0001,0]);return f(t[0]+w[0]*pr[0],t[1]+w[1]*pr[0],1.62+pr[1]);})));N.face_to(k2,f.n);}
  pic('ospan',-3.1,-.05,7.25,8.55,1.625,0);pic('ospan',.05,3.1,7.25,8.55,1.625,1);}
 // frieze and cornice
 box(-8.1,8.1,8.55,9.2,.0,1.75);for(const [a,b] of[[-7.9,-4],[-3.9,-.3],[.3,3.9],[4,7.9]])pic('ofrieze',a,b,8.66,9.08,1.75,a>0);for(const y of[-7.95,-3.95,0,3.95,7.95]){const w=.16;box(y-w,y+w,8.62,9.14,1.75,1.86,N);box(y-.05,y+.05,8.7,9.06,1.86,1.92,N);}
 rn(-8.1,8.1,1.75,[[8.5,0],[8.53,.1],[8.6,.12],[8.63,0]]);rn(-8.1,8.1,1.75,[[9.14,0],[9.18,.1],[9.26,.16],[9.34,.24],[9.38,.24],[9.38,-1.7]]);
 // middle: low cabinet with an inlaid front, centre pier with console, shelf
 box(-3.0,3.0,.25,4.5,.02,.95);box(-3.1,3.1,4.5,4.62,0,1.12);pic('low',-2.95,2.95,2.9,4.42,.95);for(const [a,b] of[[-2.9,-1],[-.95,.95],[1,2.9]])fr(a,b,.4,2.75,.95);box(-.24,.24,4.62,8.3,0,.4);pic('opil',-.2,.2,5.0,7.6,.4);box(-.32,.32,7.6,8.45,0,.75);box(-.3,.3,6.6,6.72,0,.52);
 for(const [a,b] of[[-3.05,-.26],[.26,3.05]])rn(a,b,0,[[4.7,0],[4.72,.1],[4.8,.14],[4.84,0]]);}
// ---------- tables, chairs and settings from figure 76
const F=J('parts/ddeck/saloon-seats.json'),sP=f76+' for the place; '+wal+' for the form',boxes=[],moved=[];
const rb=(x,y,a,b,r)=>{const t=r*TAU/360,c=cos(t),s=sin(t);return [[a,b],[-a,b],[-a,-b],[a,-b]].map(p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c]);};
let col2=col;const cbox=(Q4,h)=>{const col=col2,k=col.fs.length;col.grid([0,h].map(z=>Q4.map(p=>[p[0],p[1],z])),{closeJ:true});col.poly(Q4.map(p=>[p[0],p[1],h]));col.orient(k);};
const depth=(A,B)=>{let m=1e9;for(const Q of[A,B])for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,(a[0]-b[0])/l],p=A.map(v=>v[0]*n[0]+v[1]*n[1]),q=B.map(v=>v[0]*n[0]+v[1]*n[1]);m=Math.min(m,Math.min(Math.max(...p),Math.max(...q))-Math.max(Math.min(...p),Math.min(...q)));}return Math.max(0,m);};
const solid=[...PX.flatMap(x=>[10.6,-10.6].map(y=>[x-.4,x+.4,y-.4,y+.4])),...PX2.flatMap(x=>[29.2,-29.2].map(y=>[x-.4,x+.4,y-.4,y+.4])),[X0-1,FX+.1,CP,CS],[AX-.1,X1+1,CP,CS],...[1,-1].flatMap(e=>[[397,415.5],[433,451]].map(([a,b])=>[a,b,...[e*28.95,e*29.45].sort((i,j)=>i-j)])),...[1,-1].flatMap(e=>LEG.map(x=>[x-.25,x+.25,...[e*29.4,e*Y].sort((i,j)=>i-j)])),[X0-2,X1+2,Y,Y+3],[X0-2,X1+2,-Y-3,-Y],[X0-2,X0,-Y,Y],[X1,X1+2,-Y,Y]];
const qz=v=>Math.round(v*4)/4;let chairs=0,lamps=0;const hits=[];
for(const f of F){const id=f.id.slice(-3),x=f.x_ft+(id==='033'?.75:0)-(/012|042|088/.test(id)?.3:0);let y=f.y_ft;const a0=f.size_fore_aft_ft,b0=f.size_athwart_ft,kind=/round/.test(f.type)||/centre oval/.test(f.type)?'o':/long oval/.test(f.type)?'s':'r',sub=seatZone(x,y);col2=Z.sub(sub).col;
 if(!f.seats){if(id==='118'){inst('side table 118',T2.sideTable(a0,b0),x,y,0,{sub,conf:'B',src:sP,label:'Serving table'});}else{const a=qz(a0),b=Math.max(.9,qz(b0));if(Math.abs(y)>43)y=Math.sign(y)*(Y-.62-b/2);inst(`side table ${a} ${b}`,T2.sideTable(a,b),x,y,0,{sub,conf:'D',src:f76+' for the place. Form inferred',label:'Serving table'});}cbox(rb(x,y,a0/2,Math.max(.4,b0/2),0),2.8);boxes.push([id,rb(x,y,a0/2,b0/2,0)]);continue;}
 const a=kind==='r'?qz(a0):a0,b=kind==='r'?qz(b0):b0,k=`${kind} ${a} ${b}`,lab=kind==='o'?(a0>6?'Oval centre table':'Round table'):kind==='s'?'Long oval table':'Table';
 inst('table '+k,T2.diningTable(a,b,kind),x,y,0,{sub,conf:x===f.x_ft?'B':'D',src:sP,label:lab});inst('cloth '+k,T2.cloth(a,b,kind),x,y,0,{sub,conf:'B',src:PL2,label:'White table cloth'});cbox(kind==='o'?Array.from({length:12},(_,i)=>[x+a/2*.97*cos(i/12*TAU),y+b/2*.97*sin(i/12*TAU)]):rb(x,y,a/2,b/2,0),2.5);boxes.push([id,rb(x,y,a/2*.72,b/2*.72,0)]);
 // No table lamps. Absent on the tables visible in the photograph of the saloon on Titanic, present on Olympic in The Shipbuilder, 1911, plate 2
 f.chairs.forEach(([u,v,r],i)=>{let cx=x+u,cy=y+v,ok=false;const t=r*TAU/360;const out=(d)=>rb(cx+d*cos(t),cy+d*sin(t),T2.DC.d/2*.95,T2.DC.w/2*.95,r);let use=0;const T=[];for(const d of[0,.15,.3,.45,.6,.75])for(const l of[0,.2,-.2,.4,-.4,.6,-.6])T.push([d,l]);T.sort((p,q)=>p[0]+Math.abs(p[1])-q[0]-Math.abs(q[1]));
  const at=([d,l])=>rb(cx+d*cos(t)-l*sin(t),cy+d*sin(t)+l*cos(t),T2.DC.d/2*.95,T2.DC.w/2*.95,r),mine=boxes.filter(q=>q[0].startsWith(id+'c')||Math.abs(q[1][0][0]-cx)<6);
  const m=T.find(m=>{const o=at(m);return !solid.some(s=>depth(o,rect(...s))>.02)&&!mine.some(q=>depth(q[1],o)>.12);})||T.find(m=>!solid.some(s=>depth(at(m),rect(...s))>.02));if(m){ok=true;if(m[0]||m[1]){moved.push([id,i,...m]);cx+=m[0]*cos(t)-m[1]*sin(t);cy+=m[0]*sin(t)+m[1]*cos(t);}}
  if(!ok)hits.push([id,i]);
  const o4=rb(cx,cy,T2.DC.d/2*.95,T2.DC.w/2*.95,r);inst('dining chair',li=>T2.diningChair(li,params.near),cx,cy,0,{sub,rot:r,conf:x!==f.x_ft||cx!==x+u||cy!==y+v?'D':'B',src:sP,label:'Dining chair, oak and leather'});cbox(o4,3.2);boxes.push([id+'c'+i,o4]);chairs++;
  // the place lies on the table in front of the chair
  let px,py;if(kind==='r'){const c=Math.abs(cos(t))>.7;px=c?-Math.sign(cos(t))*Math.max(a/2-.56,.3):u;py=c?v:-Math.sign(sin(t))*Math.max(b/2-.56,.3);if(!c)px=Math.max(-a/2+.5,Math.min(a/2-.5,px));else py=Math.max(-b/2+.5,Math.min(b/2-.5,py));}else{let k=1;for(let q=0;q<60;q++){const m=[u*k,v*k],inn=kind==='o'?Math.hypot(m[0]/(a/2-.58),m[1]/(b/2-.58)):Math.hypot(Math.max(0,Math.abs(m[0])-(a/2-b/2)),m[1])/(b/2-.58);if(inn<=1)break;k-=.015;}px=u*k;py=v*k;}
  inst('place setting',T2.place,x+px,y+py,2.53,{sub,rot:r,conf:'D',src:PL2+'. One place for every chair',label:'Place setting'});});}
const over=[];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const p=boxes[i],q=boxes[j];if(Math.abs(p[1][0][0]-q[1][0][0])>9)continue;const d=depth(p[1],q[1]);if(d>.12)over.push([p[0],q[0],+d.toFixed(2)]);}
const r=await Z.finish('parts/ddeck/saloon.blend');return {...r,chairs,lamps,moved,hits,over};
