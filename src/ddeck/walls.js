// SPDX-License-Identifier: GPL-3.0-or-later
// White panelled wall of the reception room and the entrances beside it. walls(Z) gives wall(p,q,o) for one zone
import {strips} from './parts3.js';
import {rect,arch,SRC,ATL,hC,plane,mould,run,quad,bx,REV,P1,SK,DR,ENT,pilaster,archivolt} from './common.js';
export const face=(a,b,want)=>{const f=plane(a,b);return f.n[0]*want[0]+f.n[1]*want[1]>0?[a,b]:[b,a];};
// scrolled console, profile between the heights a and b
export const CONSOLE=(a,b)=>[[a,.08],[a+.04,.19],[a+.13,.22],[a+.22,.15],[b-.16,.2],[b-.06,.33],[b,.33]];
export function walls(Z){const {g,col}=Z;
// ---------- one wall. o: niches, arches, doors, all by distance s
function wall(p,q,o={}){const f=plane(p,q),L=f.L,c=o.conf||'B',s=o.src||SRC.rau,W=g('Wall panelling','white',c,s),T=g('Wall mouldings','white',c,s,{lod:'full'}),A=o.arches||[],DO=(o.doors||[]).sort((a,b)=>a.s0-b.s0),NI=o.niches||[];const top=(s)=>hC(...f(s,0).slice(0,2));
 const holes=A.map(a=>arch(a.s-a.w/2,a.s+a.w/2,a.h0,a.h1,a.w/2,14)),out=[[0,0]];for(const d of DO)out.push([d.s0,0],[d.s0,d.h1],[d.s1,d.h1],[d.s1,0]);out.push([L,0],[L,top(L)],[0,top(0)]);
 let k=W.fs.length;W.region([out,...holes],(a,b)=>f(a,b),{sa:9,sb:20});W.face_to(k,f.n);
 k=col.fs.length;col.region([out],(a,b)=>f(a,b),{sa:12,sb:20});col.face_to(k,f.n);
 A.forEach((a,i)=>{REV(W,f,holes[i],a.depth||.4);const half=a.w/2;archivolt(T,f,a.s,half,a.h0,a.h1-half,half);
  for(const e of[-1,1])run(T,f,a.s+e*(half+.14)-.14,a.s+e*(half+.14)+.14,[[a.h0,.02],[a.h0,.08],[a.h1-half,.08],[a.h1-half,.02]]);
  run(T,f,a.s-half-.3,a.s+half+.3,[[a.h0-.2,0],[a.h0-.16,.08],[a.h0-.06,.16],[a.h0,.16],[a.h0,-.05]],{ends:1});});
 for(const d of DO){const l=[[d.s0,0],[d.s0,d.h1],[d.s1,d.h1],[d.s1,0]];REV(W,f,l,d.depth||.2,true);
  for(const e of[0,1]){const x=e?d.s1:d.s0,sg=e?1:-1;run(T,f,Math.min(x,x+sg*.34),Math.max(x,x+sg*.34),[[0,.06],[d.h1+.05,.06]]);bx(T,f,x+sg*.08-.03,x+sg*.08+.03,0,d.h1+.08,.06,.11);bx(T,f,x+sg*.3-.03,x+sg*.3+.03,0,d.h1+.3,.06,.12);}
  run(T,f,d.s0-.34,d.s1+.34,[[d.h1,.06],[d.h1+.08,.11],[d.h1+.14,.06],[d.h1+.28,.06],[d.h1+.36,.16],[d.h1+.42,.18],[d.h1+.46,0]],{ends:1});}
 // belts, broken at doors
 const seg=[];let a=0;for(const d of DO){seg.push([a,d.s0-.34]);a=d.s1+.34;}seg.push([a,L]);
 for(const [u,v] of seg){run(T,f,u,v,SK);run(T,f,u,v,DR);}
 // entablature with rosette and palmette frieze
 const n=Math.max(1,Math.ceil(L/9));k=T.fs.length;T.grid(Array.from({length:n+1},(_,i)=>{const x=L*i/n,t=top(x);return ENT(t).map(e=>f(x,e[0],e[1]));}));T.face_to(k,f.n);
 if(o.frieze!==0){const m=Math.max(1,Math.round(L/2.2)),w=L/m,F=g('Rosette and palmette frieze','relief',c==='B'?'B':'D',s,{tex:1,lod:'full'});for(let i=0;i<m;i++)quad(F,f,i*w,(i+1)*w,8.87,9.38,.055,ATL.frieze,{nx:1});}
 // niches with shell heads between arabesque pilasters
 for(const m of NI){const nc=m.conf||c,ns=nc===c?s:SRC.inf+'. Repeats the first niche in the Rau photograph',R=g('Carved niches','relief',nc,ns,{tex:1}),Q=g('Niche mouldings','white',nc,ns,{lod:'full'}),w=1.84;
  for(const e of[-1,1]){pilaster(Z,f,m.s+e*1.59,.66,2.6,7.15,6.93,{conf:nc,src:ns,pic:'arab',label:'Niche pilasters'});quad(R,f,e<0?m.s-w:m.s,e<0?m.s:m.s+w,7.18,8.7,.03,ATL.spand,{mir:e>0,v1:.916});}
  // R25, measured in the Rau photograph: ring 1.21 to 1.50 ft, crown at h 8.61, impost right across the niche, rope moulding round the panel
  archivolt(Q,f,m.s,1.23,3,7.18,1.16,{prof:[[0,.03],[.04,.1],[.1,.13],[.16,.11],[.2,.06],[.27,.03]],n:22,key:0});run(Q,f,m.s-.26,m.s+.26,CONSOLE(8.38,8.88),{ends:1});
  run(Q,f,m.s-2.1,m.s+2.1,[[6.86,.1],[6.9,.17],[7.0,.2],[7.06,.22],[7.1,.2],[7.18,0]],{ends:1});
  mould(Q,f,rect(m.s-1.05,m.s+1.05,3.07,6.63),[[0,0],[.01,.05],[.05,.07],[.08,.04],[.085,.02]]);mould(Q,f,rect(m.s-.77,m.s+.77,3.35,6.35),[[-.005,.02],[.02,.05],[.05,.03],[.07,0]]);
  strips(g('Rope moulding round the niche panel','bandw',nc,ns,{tex:1,lod:'full'}),f,m.s-.97,m.s+.97,3.15,6.55,[[0,.02,0],[.05,.085,.25],[.1,.1,.5],[.15,.085,.75],[.2,.02,1]],6,1.84,f.n);}
 // flat panels in the free stretches
 const oc=[...A.map(a=>[a.s-a.w/2-.42,a.s+a.w/2+.42]),...NI.map(m=>[m.s-2.12,m.s+2.12]),...DO.map(d=>[d.s0-.4,d.s1+.4]),...(o.keep||[])].sort((x,y)=>x[0]-y[0]);
 a=0;const free=[];for(const r of oc){free.push([a,r[0]]);a=Math.max(a,r[1]);}free.push([a,L]);
 for(const [u,v] of free){let len=v-u;if(len<.55)continue;
  if(len<1.35){pilaster(Z,f,(u+v)/2,Math.min(.62,len-.2),2.6,8.7,7.0,{conf:c,src:s});continue;}
  const pl=A.length&&len>2.6;let x0=u,x1=v;if(pl){for(const x of[u+.35,v-.35])pilaster(Z,f,x,.55,2.6,8.7,7.0,{conf:c,src:s});x0+=.72;x1-=.72;}
  len=x1-x0;const m=Math.max(1,Math.round(len/3.4)),w=len/m;for(let i=0;i<m;i++){const b=x0+i*w+.18,e=x0+(i+1)*w-.18;if(e-b>.4){mould(T,f,rect(b,e,3.0,8.35),P1);}}}
 // dado panels under everything except doors
 for(const [u,v] of seg){const len=v-u;if(len<.8)continue;const m=Math.max(1,Math.round(len/3)),w=len/m;for(let i=0;i<m;i++)mould(T,f,rect(u+i*w+.18,u+(i+1)*w-.18,1.0,2.12),P1);}
 return f;}
return wall;}
