// SPDX-License-Identifier: GPL-3.0-or-later
// Panelled rooms other than the lounge: walls, openings, cornices, hung doors. feet, h above the A deck floor. Every fitting has a full and a light mesh.
import {G,lerp,rect,arch,TAU,sin,cos,un,plane,mould,run,bx,REV,orn} from './common.js';
import {kit,at,ell,flat,along,border} from './fit.js';
export {at,ell,flat,along,border,rect,arch,plane,bx,REV,orn};
export const MO={flat:[[0,0],[.02,.045],[.05,.045],[.07,0]],panel:[[0,0],[.02,.06],[.06,.05],[.075,.025],[.11,.035],[.14,0]],bold:[[0,0],[0,.07],[.05,.11],[.11,.08],[.16,.07],[.2,0]],arc:[[0,0],[0,.06],[-.05,.1],[-.12,.09],[-.17,.05],[-.24,.06],[-.27,0]],arcL:[[0,0],[-.05,.1],[-.27,0]],
 skirt:[[0,.1],[.46,.1],[.52,.06],[.58,.045],[.6,0]]};
export const rail=D=>[[D-.24,0],[D-.21,.04],[D-.15,.05],[D-.11,.1],[D-.04,.13],[D,.1],[D+.02,0]];
// o: H ceiling, D dado height (0 = none), m material, c conf, src, corn list of [below the ceiling, out], top where the plain ground ends
export function room(Z,o){const K=kit(Z,{src:o.src}),{H,D=0,m='white',c='D',src}=o,W={K,H,D};
 const md=W.md=(l,f,p,pr=MO.panel,mm=m,cc=c,s=src)=>K.md(l,f,p,pr,mm,cc,s),rn=W.rn=(l,f,a,b,pr,x={},mm=m,cc=c,s=src)=>K.rn(l,f,a,b,pr,x,mm,cc,s);
 const g=W.g=(l,mm=m,cc=c,s=src,x={})=>Z.g(l,mm,cc,s,x);
 const cut=(L,ho)=>{let S=[[0,L]];for(const [a,b] of ho)S=S.flatMap(([p,q])=>b<=p||a>=q?[[p,q]]:[[p,a],[b,q]].filter(v=>v[1]-v[0]>.04));return S;};W.cut=cut;
 // holes: list of loops. bands: [s0,s1] where skirting and dado rail stop. n: dado panel width wanted
 W.wall=(f,x={})=>{const L=f.L,ho=x.holes||[];flat(g(o.label||'Wall panelling'),f,[rect(0,L,x.lo||0,x.top||H),...ho]);if(x.corn!==0&&o.corn)rn('Cornice',f,0,L,o.corn.map(([d,e])=>[H-d,e]));
  for(const [a,b] of cut(L,x.stop||[])){if(x.skirt!==0)rn('Skirting',f,a,b,MO.skirt,{ends:1});if(!D||x.dado===0)continue;}
  if(D&&x.dado!==0)for(const [a,b] of cut(L,x.stopD||x.stop||[])){rn('Dado rail',f,a,b,rail(D),{ends:1});const n=Math.max(1,Math.round((b-a)/(x.n||2.6))),w=(b-a)/n;if(w<.6)continue;for(let i=0;i<n;i++)md('Dado panels',f,rect(a+w*i+.16,a+w*(i+1)-.16,.82,D-.42),MO.flat);}};
 // window lining inside the hull's own window: reveal, architrave, sill
 W.lining=(f,loop,d,x={})=>{const xs=loop.map(p=>p[0]),ys=loop.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),y0=Math.min(...ys);REV(g('Window reveals'),f,loop,d);
  let i0=loop.findIndex((p,i)=>Math.abs(p[1]-y0)<.001&&Math.abs(p[0]-b)<.001);const P=[];for(let i=0;i<loop.length;i++)P.push(loop[(i0+i)%loop.length]);
  for(const [lod,pr] of[['full',MO.arc],['light',MO.arcL]])along(g('Window architraves'+(lod==='light'?' far':''),m,c,src,{lod}),f,P,pr);if(x.sill!==0)rn('Window sills',f,a-.34,b+.34,[[y0-.2,0],[y0-.18,.07],[y0-.1,.1],[y0-.05,.2],[y0,.2],[y0+.01,0]],{ends:1});};
 // square headed opening with a cased frame
 W.frame=(f,s0,s1,h1,d,x={})=>{if(d)REV(g(x.label||'Door reveals'),f,[[s1,0],[s1,h1],[s0,h1],[s0,0]],d,1);for(const [lod,pr] of[['full',MO.arc],['light',MO.arcL]])along(g((x.label||'Door cases')+(lod==='light'?' far':''),m,c,src,{lod}),f,[[s1,0],[s1,h1],[s0,h1],[s0,0]],x.w?pr.map(p=>[p[0]*x.w/.27,p[1]]):pr);};
 return W;}
// framed door leaf, hinge at the origin, leaf along x. P: list of [u0,u1,v0,v1,kind] as parts of width, height in feet. kind 'panel' | 'glass'
export const door=(w,h,P,o={})=>li=>{const t=o.t||.075,m=o.m||'white',a=.02,b=w-.02,E=rect(a,b,.04,h-.03),F=e=>Object.assign((x,y,d=0)=>[x,e*(t+d),y],{n:[0,e,0]}),R=P.map(([u0,u1,v0,v1,k])=>[rect(lerp(a,b,u0),lerp(a,b,u1),v0,v1),k]),gl=R.filter(r=>r[1]==='glass').map(r=>r[0]);
 return [[m,q=>{for(const e of[-1,1]){const f=F(e),k=q.fs.length;q.region([E,...gl],(x,y)=>f(x,y),{sa:9,sb:9});q.face_to(k,f.n);if(!li)for(const l of gl)REV(q,f,l,t);if(!li)for(const [l,kd] of R)mould(q,f,l,kd==='panel'?MO.panel.map(v=>[v[0]*.8,v[1]*.6]):[[-.05,0],[-.04,.03],[.0,.02],[.01,-.03]]);}const k=q.fs.length;q.grid([E.map(p=>[p[0],-t,p[1]]),E.map(p=>[p[0],t,p[1]])],{closeJ:true});q.orient(k);},{smooth:35}],
  ...(gl.length?[[o.glass||'clear',q=>{for(const e of[-1,1])for(const l of gl){const k=q.fs.length;q.poly(l.map(p=>[p[0],e*.012,p[1]]));q.face_to(k,[0,e,0]);}}]]:[]),
  ...(li?[]:[['brass',q=>{for(const e of[-1,1]){const x=w-.2;const k=q.fs.length;q.box(x-.07,x+.07,Math.min(e*t,e*(t+.014)),Math.max(e*t,e*(t+.014)),2.95,3.6);q.orient(k);q.tube([[x,e*t,3.3],[x,e*(t+.12),3.3]],.022,6);q.ball([x,e*(t+.16),3.3],[.075,.06,.075],9,6);}for(const z of[.7,h/2,h-.6])q.tube([[0,-t-.01,z-.17],[0,-t-.01,z+.17]],.028,7,{normal:[1,0,0]});}]])];};
// small ceiling fitting, scaled copy of another part list
export const scaled=(parts,k)=>li=>parts(li).map(([m,b,o])=>[m,(q,l)=>{const n=q.pos.length;b(q,l);for(let i=n;i<q.pos.length;i++)q.pos[i]=q.pos[i].map(v=>v*k);},o]);
// curtains: a pair, tied back. local x into the room, y along the wall, h = 0 at the floor. foot, tie and top in feet
export const curtain=(w,top,foot=3.46,tie=5.6,nw=.32,kw=.52)=>li=>[['curtain',q=>{for(const e of[-1,1]){const n=li?6:16,m=li?4:7,R=Array.from({length:m+1},(_,i)=>{const t=i/m,h=lerp(top,foot,t),k=h>tie?Math.pow((h-tie)/(top-tie),.8):Math.pow((tie-h)/(tie-foot),.7)*.45,wd=lerp(nw,w*kw,k),o0=w+.02;return Array.from({length:n+1},(_,j)=>{const u=j/n;return [.13+.05*sin(u*TAU*5)*lerp(.6,1,k)+.05*(1-k),e*(o0-wd*u),h];});});for(const sg of[1,-1]){const k=q.fs.length;q.grid(R);q.face_to(k,[sg,0,0]);}}}],
 ['brass',q=>{q.tube([[.16,-w-.1,top+.05],[.16,w+.1,top+.05]],.035,li?4:7,{normal:[1,0,0]});for(const e of[-1,1]){q.ball([.16,e*(w+.14),top+.05],[.07,.07,.07],8,5);q.tube([[.02,e*(w+.05),tie],[.2,e*(w+.02),tie-.05],[.24,e*(w-.2),tie],[.12,e*(w-.36),tie+.06]],.04,4);}}]];
// small paned window with its own glass. loop s0..s1, h0..h1, cols x rows, heavy: list of column lines that are mullions
export function sash(W,f,s0,s1,h0,h1,cols,rows,o={}){const d=o.d||.3,h=rect(s0,s1,h0,h1),b=at(f,-d),c=o.c||'B',s=o.src,q=W.g('Window frames','white',c,s);W.lining(f,h,d,{sill:o.sill});const w=(s1-s0-.24)/cols,z=(h1-h0-.24)/rows;const P=[];
 for(const e of[[s0,s0+.12,h0,h1],[s1-.12,s1,h0,h1],[s0+.12,s1-.12,h0,h0+.12],[s0+.12,s1-.12,h1-.12,h1]])bx(q,b,...e,0,.12);for(let i=1;i<cols;i++){const t=(o.heavy||[]).includes(i)?.075:.028;bx(q,b,s0+.12+w*i-t,s0+.12+w*i+t,h0+.12,h1-.12,0,t>.05?.12:.08);}for(let j=1;j<rows;j++){const t=(o.trans||[]).includes(j)?.065:.028,y=o.at?o.at[j-1]:h0+.12+z*j;bx(q,b,s0+.12,s1-.12,y-t,y+t,.004,t>.05?.115:.075);}
 // The hull owns the clear opening. Only the blind top light above it needs backing.
 if(o.hull>=h1)return h;
 const glass=o.hull?rect(s0,s1,Math.max(h0,o.hull),h1):h;
 const g=W.g('Window glass',o.glass||'pane',c,s),k=g.fs.length;g.poly(glass.map(p=>b(p[0],p[1],.03)));g.face_to(k,f.n);return h;}
// Ionic column. n flutes (0 = plain)
export const ionic=(r,h0,h1,n=0)=>li=>[['white',q=>{const c=[0,0,0],sg=li?12:Math.max(20,n*4),hc=h1-r*1.05;const ring=(R,h,fl)=>Array.from({length:sg},(_,i)=>{const a=i/sg*TAU,k=fl&&n&&!li?1-.075*Math.pow(Math.abs(sin(a*n/2)),.7):1;return [R*k*cos(a),R*k*sin(a),h];});let k=q.fs.length;
  const m=li?3:6;q.grid([ring(r,h0+r*.95),...Array.from({length:m+1},(_,i)=>{const t=i/m;return ring(r*(1-.13*t*t),lerp(h0+r*1.02,hc-r*.12,t),1);}),ring(r*.87,hc-r*.08)],{closeJ:true});q.orient(k);
  q.lathe([[r*1.42,h0],[r*1.42,h0+r*.12],[r*1.5,h0+r*.2],[r*1.44,h0+r*.34],[r*1.2,h0+r*.4],[r*1.14,h0+r*.5],[r*1.18,h0+r*.6],[r*1.28,h0+r*.68],[r*1.22,h0+r*.8],[r*1.04,h0+r*.86],[r,h0+r*.95]],c,li?12:28);
  q.lathe([[r*.87,hc-r*.1],[r*.96,hc-r*.06],[r*.96,hc+r*.0],[r*.9,hc+r*.04],[r*1.05,hc+r*.2],[r*1.16,hc+r*.42]],c,li?12:28);
  k=q.fs.length;q.box(-r*1.2,r*1.2,-r*1.2,r*1.2,h1-r*.26,h1);q.box(-r*1.08,r*1.08,-r*1.02,r*1.02,h1-r*.62,h1-r*.26);q.orient(k);
  for(const e of[-1,1]){const x=e*r*1.18,z=h1-r*.72;q.tube([[x,-r*1.05,z],[x,-r*.5,z],[x,0,z],[x,r*.5,z],[x,r*1.05,z]],t=>r*(.44-.14*Math.pow(sin(Math.PI*t),2)),li?8:16,{normal:[1,0,0]});
   if(!li)for(const s of[-1,1]){const P=Array.from({length:26},(_,i)=>{const t=i/25,a=e*(TAU/4+t*TAU*2.1),R=r*lerp(.4,.05,Math.pow(t,.8));return [x+e*0+R*cos(a),s*r*1.07,z+R*sin(a)];});q.tube(P,r*.045,4,{normal:[0,1,0]});q.ball([x,s*r*1.07,z],[r*.09,r*.06,r*.09],8,4);}}
  if(!li)for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;q.ball([r*1.03*cos(a),r*1.03*sin(a),hc+r*.2],[r*.1,r*.1,r*.15],6,4);}}]];
