// SPDX-License-Identifier: GPL-3.0-or-later
// Repeated pieces, each built once at the origin in feet and shared by every placement.
import {G,lerp,rect,TAU,sin,cos,un,cross,cr,ATL} from './common.js';
const cum=P=>{const U=[0];for(let i=1;i<P.length;i++)U.push(U[i-1]+Math.hypot(...P[i].map((v,k)=>v-P[i-1][k])));return U;};
// ---------- plaster ribs hanging from a flat ceiling (h = 0 at the ceiling)
const RB=[[-.1,0],[0,-.08],[.1,0]];
export function rib(q,P,o={}){if(P.length<2)return;const U=cum(P),n=P.length,k=q.fs.length,w=o.w||1;const R=P.map((p,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(n-1,i+1)],[x,y]=un([-(c[1]-a[1]),c[0]-a[0]]);return RB.map(r=>[p[0]+x*r[0]*w,p[1]+y*r[0]*w,(p[2]||0)+r[1]]);});
 const vv=[0,.5,1];q.gridUV(R,(i,j)=>[U[i]/.3,vv[j]]);q.face_to(k,o.n||[0,0,-1]);}
const clip=(P,f)=>{const out=[];let c=[];for(const p of P){if(f(p))c.push(p);else if(c.length){out.push(c);c=[];}}if(c.length)out.push(c);return out;};
export function leaf(q,p,a,L,w,o={}){const n=o.n||5,k=q.fs.length,c=cos(a),s=sin(a),R=Array.from({length:n+1},(_,i)=>{const t=i/n,b=w*Math.pow(sin(Math.PI*Math.min(1,.12+.88*t)),.8)*(1+.25*sin(t*14)),h=-(.03+.09*sin(Math.PI*t));return [[-b,0],[-b*.4,h],[0,h*.55],[b*.4,h],[b,0]].map(v=>[p[0]+c*t*L-s*v[0],p[1]+s*t*L+c*v[0],(p[2]||0)+v[1]]);});q.grid(R);q.face_to(k,[0,0,-1]);}
export const clover=(keep)=>(q,li)=>{for(let l=0;l<4;l++){const a0=l*TAU/4,sc=l%2?.95:1,P=[],n=li?7:14;for(let i=0;i<=n;i++){const t=i/n,a=lerp(-101.5,li?101.5:300,t)*Math.PI/180,r=a<1.77?1.4:lerp(1.4,.42,Math.pow((a-1.77)/3.47,.8));const u=(1.65+r*cos(a))*sc,v=r*sin(a);P.push([u*cos(a0)-v*sin(a0),u*sin(a0)+v*cos(a0)]);}
  for(const c of clip(P,keep||(()=>true)))rib(q,c);if(!li){const e=P[n],b=P[n-2];if(!keep||keep(e))leaf(q,e,Math.atan2(e[1]-b[1],e[0]-b[0]),.62,.15,{n:4});}}};
// lozenge with a short link rib at both ends along local x
export const lozenge=(q,li)=>{const r=1.5;for(let i=0;i<4;i++){const a=i*TAU/4,b=a+TAU/4;rib(q,[[r*cos(a),r*sin(a)],[r*cos(b),r*sin(b)]]);}for(const e of[-1,1])rib(q,[[e*1.5,0],[e*2.78,0]]);};
export const link=(L)=>(q)=>rib(q,[[0,0],[L,0]]);
const lathe=(q,prof,k,o={})=>q.lathe(prof,o.c||[0,0,0],k,o);
export const lampPanel=(q,li)=>{const f=(a,b,o)=>[a,b,-o],fr=(s,pr)=>{const k=q.fs.length;q.ring(rect(-s,s,-s,s),pr,f);q.face_to(k,[0,0,-1]);};
  fr(1.7,li?[[0,0],[.05,.13],[.2,.1],[.24,0]]:[[0,0],[.02,.1],[.07,.135],[.11,.1]]);if(li)return;fr(1.46,[[0,.1],[.03,.09],[.08,.02],[.1,0]]);
  // ring round the bowl, and a scrolled ribbon end on two sides
  let k=q.fs.length;q.lathe([[1.0,0],[.98,-.06],[.89,-.07],[.84,0]],[0,0,0],24);q.face_to(k,[0,0,-1]);
  for(const e of[-1,1]){for(const m of[-1,1]){const P=[];for(let i=0;i<=6;i++){const t=i/6*4.6,r=.05+.13*(1-i/6);P.push([e*(1.2+r*cos(t)),m*(.16+r*sin(t))]);}rib(q,P,{w:.55});leaf(q,[e*.9,m*.42],e>0?m*.55:Math.PI-m*.55,.55,.14,{n:3});}leaf(q,[e*.92,0],e>0?0:Math.PI,.4,.12,{n:3});}};
// the same panel with fewer mouldings, for the 92 lamps of the saloon
export const lampPanelMid=(q,li)=>{const f=(a,b,o)=>[a,b,-o];let k=q.fs.length;q.ring(rect(-1.7,1.7,-1.7,1.7),li?[[0,0],[.05,.13],[.24,0]]:[[0,0],[.03,.12],[.1,.12],[.24,0]],f);q.face_to(k,[0,0,-1]);if(li)return;k=q.fs.length;q.lathe([[1.0,0],[.93,-.08],[.84,0]],[0,0,0],16);q.face_to(k,[0,0,-1]);for(const e of[-1,1])for(const m of[-1,1])leaf(q,[e*.9,m*.55],e>0?m*.7:Math.PI-m*.7,.7,.17,{n:3});};
export const lampBeads=(q)=>{const s=1.52;for(let i=0;i<4;i++){const a=i*TAU/4,c=cos(a),d=sin(a);rib(q,[[-s,s],[s,s]].map(p=>[p[0]*c-p[1]*d,p[0]*d+p[1]*c,-.06]),{w:.62});}};
// eight sided gilt crown
export const lampCrown=(q,li)=>{const k=8;q.lathe([[.47,-.27],[.55,-.26],[.575,-.22],[.555,-.18],[.56,-.07],[.62,-.03],[.6,0]].slice(li?1:0),[0,0,0],k);if(!li){for(let i=0;i<8;i++){const a=i/8*TAU,b=a+TAU/16;q.ball([.565*cos(a),.565*sin(a),-.24],[.035,.035,.05],4,2);const c=.515,k0=q.fs.length;q.lathe([[0,-.02],[.05,0]].map(p=>[p[0],p[1]-.13]),[c*1.02*cos(b),c*1.02*sin(b),0],6);q.face_to(k0,[cos(b),sin(b),-.2]);}q.lathe([[0,-.86],[.045,-.79],[.025,-.73]],[0,0,0],6);}};
export const lampBowlMid=(q,li)=>q.lathe(li?[[.02,-.75],[.36,-.62],[.5,-.24]]:[[.02,-.75],[.2,-.71],[.4,-.57],[.49,-.41],[.5,-.24]],[0,0,0],li?6:14);
export const lampBowl=(q,li)=>{q.lathe([[.02,-.75],[.16,-.72],[.33,-.64],[.44,-.52],[.5,-.38],[.5,-.24]].filter((_,i)=>!li||i%2===0||i===5),[0,0,0],li?6:18);};
// ---------- square pillar of the reception room, to the beam at h
const sq=(r,h)=>[[-r,-r,h],[r,-r,h],[r,r,h],[-r,r,h]];
const stack=(q,L)=>{const k=q.fs.length;q.grid(L.map(p=>sq(p[0],p[1])),{closeJ:true});q.orient(k);};
const face=i=>{const a=i*TAU/4,c=cos(a),s=sin(a);return Object.assign((u,h,d)=>[c*d-s*u,s*d+c*u,h],{n:[c,s,0]});};
export const pillar=(H)=>(q,li)=>{stack(q,li?[[.41,0],[.41,2.47],[.61,2.5],[.61,2.72],[.4,2.95],[.305,3.13],[.305,4.6],[.265,4.7],[.265,8.2],[.42,8.6],[.46,H]]:
  [[.47,0],[.47,.24],[.44,.3],[.41,.34],[.41,2.3],[.45,2.36],[.47,2.42],[.56,2.47],[.6,2.5],[.61,2.56],[.61,2.68],[.58,2.72],[.46,2.74],[.45,2.82],[.41,2.88],[.42,2.94],[.38,3.02],[.33,3.08],[.305,3.13],[.305,4.43],[.33,4.46],[.35,4.52],[.32,4.58],[.29,4.62],[.265,4.68],[.265,8.12],[.29,8.16],[.31,8.22],[.28,8.27],[.29,8.33],[.35,8.4],[.41,8.5],[.43,8.6],[.47,8.63],[.47,H-.02],[.45,H]]);
  if(!li)for(let i=0;i<4;i++){const f=face(i),k=q.fs.length;q.ring(rect(-.19,.19,4.85,7.95),[[0,0],[.015,.03],[.035,.03],[.05,0],[.06,-.015]],(a,b,o)=>f(a,b,.265+o));q.face_to(k,f.n);}};
export const pillarCarve=(q,li)=>{for(let i=0;i<4;i++){const f=face(i);for(const [id,w,a,b,d] of[['strap',.33,.42,2.24,.413],['lancet',.295,3.15,4.42,.309]]){const A=ATL[id],k=q.fs.length;q.gridUV([[a,A[1]],[b,A[3]]].map(r=>[-w,w].map(u=>f(u,r[0],d))),(r,j)=>[j?A[2]:A[0],r?A[3]:A[1]]);q.face_to(k,f.n);}}};
export const pillarBand=(q)=>{for(let i=0;i<4;i++){const f=face(i),k=q.fs.length;q.gridUV([[-.35,8.41,.352],[.35,8.41,.352]].map(a=>[f(a[0],8.4,.362),f(a[0]*1.23,8.6,.442)]),(r,j)=>[r*.9,(5+(j?.985:.015))/8]);q.face_to(k,f.n);}};
// ---------- wicker chairs and settees. Local x is the way the sitter faces. Four cane posts, flat back with a raised crest, arms that sweep down from the back
const QA={bo:[0,.5,.5,1],so:[.5,.5,1,1],bi:[0,0,.5,.5],si:[.5,0,1,.5]};
export const tubParts=(o,cloth)=>li=>{const {w,d,hs}=o,ear=o.hb-.22,cst=.26,ha=o.ha-.06,B0=.74,m=Math.max(1,Math.round(w/2)),full=o.full,T=full?.24:.11;
 const lean=h=>-d/2-.15*Math.max(0,h-.5)/2.4,flare=h=>w/2+.05*Math.max(0,h-.5)/2.4;
 const topB=s=>ear+(o.arch?-.16:0)+(o.arch?cst+.16:cst)*Math.pow(cos(Math.min(1,Math.abs(s))*TAU/4),o.arch?.75:1.5),bowx=(s,h)=>lean(h)-.06*(1-s*s);
 const armH=t=>ha+(ear-.4-ha)*Math.pow(1-Math.min(1,t/.45),2.1)+.03*sin(t*Math.PI),front=d/2;
 const nb=(li?2:8)*(m>1&&!li?Math.max(1,m-1):1),na=li?2:6,sb=Array.from({length:nb+1},(_,i)=>-1+2*i/nb),ta=Array.from({length:na+1},(_,i)=>li?i/na:Math.pow(i/na,1.25));
 const uv=(Q,u,v)=>[lerp(Q[0]+.004,Q[2]-.004,Math.min(1,Math.max(0,u))),lerp(Q[1]+.004,Q[3]-.004,Math.min(1,Math.max(0,v)))];
 // each grid column inside one picture. A settee repeats the picture for every seat
 const back=(q,Q,h0,off,flip,span)=>{for(let c=0;c<nb;c++){const cols=[sb[c],sb[c+1]],mid=(cols[0]+cols[1])/2,seat=Math.min(m-1,Math.floor((mid+1)/2*m)),k=q.fs.length,rows=[0,1].map(r=>cols.map(s=>{const h=r?topB(s)-.03:h0;return [bowx(s,h)+off,s*(flare(h)-off*.3),h];}));
   q.gridUV(rows,(r,j)=>full?[cols[j]*w/2/1.6,rows[r][j][2]/1.6]:uv(Q,(cols[j]+1)/2*m-seat,(rows[r][j][2]-h0)/span));q.face_to(k,[flip?1:-1,0,0]);}};
 const side=(q,Q,h0,off,span)=>{for(const e of[-1,1]){const k=q.fs.length,R=[0,1].map(r=>ta.map(t=>{const h=r?armH(t)-.03:h0;return [lerp(lean(h)+(off?.05:0),front-.01,t),e*(flare(h)-off),h];}));q.gridUV(R,(r,j)=>full?[ta[j]*d/1.6,R[r][j][2]/1.6]:uv(Q,ta[j],(R[r][j][2]-h0)/span));q.face_to(k,[0,off?-e:e,0]);}};
 const M=full?cloth:'chair',L=[];
 L.push([M,q=>{back(q,QA.bo,full?.42:B0,0,0,2.45);side(q,QA.so,full?.42:B0,0,2.45);back(q,QA.bi,hs-.05,T,1,1.89);side(q,QA.si,hs-.05,T,1.89);
   const k=q.fs.length,h1=hs-.1;q.gridUV([full?.42:B0,h1].map(h=>[-1,1].map(e=>[front-.02,e*w/2,h])),(r,i)=>full?[i*w/1.6,r]:uv(QA.so,i,r*(h1-B0)/2.45));q.face_to(k,[1,0,0]);},{tex:1,smooth:50}]);
 const roll=q=>{const r=full?.15:.075;for(const e of[-1,1]){const A=ta.map(t=>{const h=armH(t);return [lerp(lean(h),front-.1,t),e*(flare(h)-T/2),h];}),z=A[A.length-1][2];
    if(li){q.tube([[lean(ear-.4),e*(w/2),ear-.4],[lerp(-d/2,d/2,.45),e*w/2,ha],[front,e*w/2,ha-.05]],r,3,{normal:[1,0,.3]});continue;}
    q.tube([...A,[front-.03,e*(flare(z)-T/2),z-.03],[front,e*(w/2-T/2+.02),z-.12]],r,6,{normal:[0,1,0],flat:.8});}
   const S=sb.filter((_,i)=>!li||i%1===0).map(s=>[bowx(s,topB(s))+T/2,s*flare(ear),topB(s)]);q.tube(S,r*(li?1.1:.95),li?3:6,{normal:[1,0,0]});};
 if(full)L.push([M,roll,{tex:1.6,smooth:70}]);
 L.push([full?'ebony':'cane',q=>{if(!full)roll(q);const k=li?3:5;if(full){for(const a of[-1,1])for(const b of[-1,1])q.lathe([[.05,0],[.09,.06],[.06,.14],[.1,.25],[.11,.42]],[a*(d/2-.12),b*(w/2-.15),0],li?5:12);if(li)return;q.box(-d/2,d/2,-w/2+.05,w/2-.05,.36,.44);return;}
   for(const e of[-1,1]){if(!li){q.tube([[lean(ear)+.02,e*(flare(ear)-.02),ear+.03],[lean(1.8)-.005,e*(flare(1.8)+.005),1.8],[-d/2-.01,e*(w/2+.01),.7],[-d/2-.1,e*(w/2+.06),0]],t=>.065-.012*t,k,{normal:[1,0,0]});q.tube([[front,e*(w/2-.02),ha-.1],[front+.01,e*w/2,.75],[front+.05,e*(w/2+.05),0]],.058,k,{normal:[1,0,0]});}
     else{q.tube([[-d/2,e*w/2,.8],[-d/2-.1,e*(w/2+.05),0]],.06,3,{normal:[1,0,0]});q.tube([[front,e*w/2,.8],[front+.05,e*(w/2+.05),0]],.06,3,{normal:[1,0,0]});}}
   if(li)return;const C4=[[front+.01,-w/2-.01],[front+.01,w/2+.01],[-d/2-.02,w/2+.01],[-d/2-.02,-w/2-.01]];
   for(let i=0;i<4;i++){const a=C4[i],b=C4[(i+1)%4],n=i%2?1:m;for(let j=0;j<n;j++){const p=lerp(a[0],b[0],j/n),p1=lerp(a[1],b[1],j/n),r=lerp(a[0],b[0],(j+1)/n),r1=lerp(a[1],b[1],(j+1)/n),Lh=Math.hypot(r-p,r1-p1),at=t=>[lerp(p,r,t/Lh),lerp(p1,r1,t/Lh)];
       q.tube([[...at(.02),.36],[...at(.13),.56],[...at(.36),.68],[...at(Lh-.36),.68],[...at(Lh-.13),.56],[...at(Lh-.02),.36]],.03,3,{normal:[.3,.3,1]});}}
   if(m>1)for(const a of[front-.02,-d/2+.05])for(let j=1;j<m;j++)q.tube([[a,-w/2+w*j/m,.75],[a*1.04,-w/2+w*j/m,0]],.05,5,{normal:[1,0,0]});},{tex:.5,smooth:70}]);
 L.push([cloth||'damask',q=>{const y=w/2-T-.02,x0=-d/2+T-.02,x1=front+.03,R=[];for(const [ins,h] of li?[[0,hs-.15],[0,hs+.02]]:[[.05,hs-.17],[0,hs-.12],[0,hs-.03],[.05,hs+.04],[.22,hs+.1]]){const a=x0+ins,b=x1-ins,c=y-ins,r=li?0:Math.max(.08,.18-ins*.3),K=[];for(const [cx,cy,a0] of[[b-r,c-r,0],[a+r,c-r,1],[a+r,-c+r,2],[b-r,-c+r,3]])for(let i=0;i<=(li?0:3);i++){const t=(a0+i/3)*TAU/4;K.push([cx+r*cos(t),cy+r*sin(t),h]);}R.push(K);}
   const k=q.fs.length;q.grid(R,{closeJ:true});q.poly(R[R.length-1]);q.orient(k);},{tex:1.2,smooth:60}]);
 return L;};
// low tub chair of the 1911 photograph: one level rim that runs round the back and both arms, D shaped seat
export const roundTub=(o)=>li=>{const {w,d,hs}=o,n=li?6:14,T=.1,B0=.74,H=u=>lerp(o.ha,o.hb,Math.pow(sin(u*Math.PI),2)),x1=-.12,rx=d/2+x1,L0=d/2-x1,arc=2.9,tot=2*L0+arc;
 const P=(u,ins=0,h=2)=>{const s=u*tot,k=-.1*Math.max(0,.9-h)*0+.05*Math.max(0,h-.7);if(s<L0)return [d/2-s,-(w/2-ins+k),h];if(s>tot-L0)return [d/2-(tot-s),w/2-ins+k,h];const a=(s-L0)/arc*Math.PI;return [x1-(rx-ins+k)*sin(a),-(w/2-ins+k)*cos(a),h];};
 const U=Array.from({length:n+1},(_,i)=>i/n),uv=(Q,u,v)=>[lerp(Q[0]+.004,Q[2]-.004,Math.min(1,Math.max(0,u))),lerp(Q[1]+.004,Q[3]-.004,Math.min(1,Math.max(0,v)))];
 const skin=(q,inn)=>{const h0=inn?hs-.05:B0,sp=inn?1.89:2.45;for(let i=0;i<n;i++){const m=(U[i]+U[i+1])/2,third=m<1/3?0:m<2/3?1:2,Q=third===1?(inn?QA.bi:QA.bo):(inn?QA.si:QA.so),x=u=>third===0?1-u*3:third===1?u*3-1:u*3-2,k=q.fs.length,R=[0,1].map(r=>[U[i],U[i+1]].map(u=>P(u,inn?T:0,r?H(u)-.02:h0)));q.gridUV(R,(r,j)=>uv(Q,x(U[i+j]),r?.93-(o.hb-H(U[i+j]))/sp:0));const a=P(m),c=[a[0]-x1,a[1],0];q.face_to(k,inn?c.map(t=>-t):c);}};
 const legs=[[.012,1],[.36,0],[.64,0],[.988,1]];
 return [['chair',q=>{skin(q,0);skin(q,1);const k=q.fs.length;q.gridUV([B0,hs-.1].map(h=>[-1,1].map(e=>[d/2-.02,e*w/2,h])),(r,i)=>uv(QA.so,i,r*(hs-.1-B0)/2.45));q.face_to(k,[1,0,0]);},{tex:1,smooth:60}],
 ['cane',q=>{const R=U.map(u=>P(u,T/2,H(u)));q.tube([[d/2+.02,-(w/2-T/2+.02),o.ha-.14],...R,[d/2+.02,w/2-T/2+.02,o.ha-.14]],.075,li?3:6,{normal:[0,0,1]});
  for(const [u,f] of legs){const a=P(u,0,0),t=P(u,0,f?o.ha-.1:.8),c=[a[0]+(f?.05:-.07),a[1]*1.04,0];q.tube(f?[t,P(u,0,.75),c]:[t,c],.058,li?3:5,{normal:[1,0,0]});}
  if(!li)for(const [a,b] of[[legs[0],legs[1]],[legs[1],legs[2]],[legs[2],legs[3]],[legs[3],legs[0]]]){const p=P(a[0],0,0),r=P(b[0],0,0),far=a===legs[3];q.tube([.03,.13,.33,.67,.87,.97].map((t,i)=>{const h=[.34,.56,.69,.69,.56,.34][i];if(far)return [lerp(p[0],r[0],t),lerp(p[1],r[1],t),h];return P(lerp(a[0],b[0],t),.0,h);}),.03,3,{normal:[.3,.3,1]});}},{tex:.5,smooth:70}],
 ['damask',q=>{const m=li?6:12,ring=(ins,h)=>{const A=[];for(let i=0;i<=m;i++)A.push(P(lerp(.02,.98,i/m),T+.03+ins,0).slice(0,2));A[0][0]=A[m][0]=d/2+.02-ins;return A.map(p=>[p[0],p[1],h]);},R=(li?[[0,hs-.15],[0,hs+.04]]:[[.05,hs-.17],[0,hs-.1],[0,hs],[.06,hs+.08],[.24,hs+.13]]).map(r=>ring(...r)),k=q.fs.length;q.grid(R,{closeJ:true});q.poly(R[R.length-1]);q.orient(k);},{tex:1.2,smooth:60}]];};
export const wickerTable=(a,b,H=2.25)=>li=>{const r=Math.max(a,b)/2,o={ax:a/2/r,ay:b/2/r},k=li?14:36;return [
  ['tabletop',q=>{const f=q.fs.length;q.poly(Array.from({length:k},(_,i)=>[a/2*.985*cos(i/k*TAU),b/2*.985*sin(i/k*TAU),H]));q.face_to(f,[0,0,1]);}],
  ['brass',q=>{const f=q.fs.length;q.lathe([[r-.1,H-.07],[r-.01,H-.07],[r,H-.055],[r,H-.012],[r*.985,H]],[0,0,0],k,o);}],
  ['wicker',q=>{const n=k,R=[[r-.1,H-.1],[r-.12,H-.35],[r-.16,H-.72]].map(p=>Array.from({length:n+1},(_,i)=>[p[0]*o.ax*cos(i/n*TAU),p[0]*o.ay*sin(i/n*TAU),p[1]])),f=q.fs.length;q.gridUV(R,(i,j)=>[j/n*Math.round(TAU*r/1.6),[1,.78,.52][i]]);q.orient(f);if(!li){const f2=q.fs.length;q.gridUV(R.map(l=>l.map(p=>[p[0]*.97,p[1]*.97,p[2]])),(i,j)=>[j/n*Math.round(TAU*r/1.6),[1,.78,.52][i]]);q.orient(f2);let z=0;for(let j=0;j<f2;j++)z+=q.fs[j];q.flipFrom(f2,z);}},{tex:1,smooth:60}],
  ['cane',q=>{for(let i=0;i<4;i++){const t=(i+.5)*TAU/4,c=(r-.14)*o.ax*cos(t),s=(r-.14)*o.ay*sin(t);if(li){q.tube([[c,s,H-.3],[c*.9,s*.9,0]],.05,3);continue;}q.tube(cr([[c,s,H-.15],[c*.97,s*.97,1.6],[c*.86,s*.86,.7],[c*.98,s*.98,0]],2),.05,5,{normal:[1,0,0]});}
    if(!li){const n=28;for(const [rr,h] of[[r-.15,H-.74],[r-.1,H-.13]])q.tube(Array.from({length:n+1},(_,i)=>[rr*o.ax*cos(i/n*TAU),rr*o.ay*sin(i/n*TAU),h]),.03,3);
     for(let i=0;i<4;i++){const P=[];for(let j=0;j<=8;j++){const t=(i+.5+j/8)*TAU/4,z=H-.76-.5*Math.pow(Math.abs(j/4-1),2.4);P.push([(r-.17)*o.ax*cos(t),(r-.17)*o.ay*sin(t),z]);}q.tube(P,.026,3);}}},{tex:.5,smooth:70}]];};
export const palm=(H,seed)=>li=>{let s=seed*7.13;const rnd=()=>{s=(s*16807+.123)%1;return s;};return [['pot',q=>{q.lathe([[.0,.0],[.2,0],[.27,.42],[.3,.44],[.3,.52],[.25,.52],[.24,.46],[0,.46]],[0,0,0],li?8:16);}],['palm',q=>{const n=li?6:13;for(let i=0;i<n;i++){const a=i/n*TAU+rnd()*.5,R=H*(.32+.3*rnd()),z=H*(.62+.38*rnd()),P=cr([[0,0,.46],[R*.18,0,z*.6+.2],[R*.62,0,z],[R,0,z*.82]],li?1:3).map(p=>[p[0]*cos(a),p[0]*sin(a),p[2]]);
   q.tube(P,.012,3);const m=li?4:11;for(let j=2;j<=m;j++){const t=.25+.75*j/m*(P.length-1)/(P.length-1),x=t*(P.length-1),i0=Math.min(P.length-2,Math.floor(x)),b=P[i0].map((v,k)=>lerp(v,P[i0+1][k],x-i0)),d=un(P[i0+1].map((v,k)=>v-P[i0][k])),sd=[-sin(a),cos(a),0],L=H*.24*Math.pow(sin(Math.PI*(.15+.8*t)),.7);
    for(const e of[-1,1]){const tip=[0,1,2].map(k=>b[k]+sd[k]*e*L*.8+d[k]*L*.65-(k===2?L*.35:0)),w=[0,1,2].map(k=>d[k]*(li?.09:.035));q.poly([[0,1,2].map(k=>b[k]-w[k]),[0,1,2].map(k=>b[k]+w[k]),[0,1,2].map(k=>lerp(b[k],tip[k],.6)+w[k]*.8),tip]);}}}},{smooth:0}]];};
// glazed door leaf w wide, H high, hinge at the origin, leaf along local x
export const doorLeaf=(w,H,m,o={})=>li=>{const t=.075,F=(a,b,d)=>[a,d,b],L=[['x',0]];const fr=q=>{const pts=(q_,x0,x1,h0,h1)=>{const k=q_.fs.length;q_.box(x0,x1,-t,t,h0,h1);q_.orient(k);};pts(q,.02,.34,.03,H);pts(q,w-.36,w-.02,.03,H);pts(q,.34,w-.36,.03,.95);pts(q,.34,w-.36,H-.4,H);if(o.solid)q.box(.34,w-.36,-t*.5,t*.5,.95,H-.4);else pts(q,.34,w-.36,2.6,2.85);
   if(o.panes&&!o.solid){
    // Figure 113. Keep the six lights in the upper opening on the swinging leaf.
    const u=w/2-.01,lo=2.85,hi=H-.4;
    q.box(u-.036,u+.036,-.052,.052,lo,hi);
    for(const i of [1,2]){
     const z=lo+(hi-lo)*i/3;
     for(const [a,b] of [[.34,u-.036],[u+.036,w-.36]])q.box(a,b,-.05,.05,z-.034,z+.034);
    }
   }
   if(!li)for(const e of[-1,1])for(const r of o.solid?[[.44,w-.46,1.05,2.5],[.44,w-.46,2.9,H-.5]]:[]){const k=q.fs.length;q.ring(rect(...r),[[0,0],[.02,.03],[.07,.03],[.1,0]],(a,b,d)=>[a,e*(t*.5+d),b]);q.face_to(k,[0,e,0]);}};
  const R=[[m,fr]];if(!o.solid)R.push(['clear',q=>{for(const [a,b] of[[.95,2.6],[2.85,H-.4]]){const k=q.fs.length;q.poly([[.34,0,a],[w-.36,0,a],[w-.36,0,b],[.34,0,b]]);q.face_to(k,[0,1,0]);}}]);
  if(!li)R.push(['brass',q=>{for(const e of[-1,1]){q.tube([[w-.19,e*t,3.4],[w-.19,e*(t+.12),3.4]],.022,6);q.ball([w-.19,e*(t+.15),3.4],[.065,.05,.065],10,7);const k=q.fs.length;q.box(w-.25,w-.13,e*t-.006,e*t+.006,3.1,3.7);q.orient(k);}for(const h of[.8,H/2,H-.7])q.tube([[0,-t-.01,h-.14],[0,-t-.01,h+.14]],.028,6,{normal:[1,0,0]});}]);
  // scrollwork before the glass, after Plate II: an oval in the middle and C scrolls above and below
  if(!li&&o.scroll)R.push([o.scroll,q=>{const c=w/2,a=(w-.72)/2,T=(P,r=.028)=>q.tube(P.map(p=>[p[0],0,p[1]]),r,4,{normal:[0,1,0]}),ov=(cz,ax,az,n=20)=>T(Array.from({length:n+1},(_,i)=>[c+ax*cos(i/n*TAU),cz+az*sin(i/n*TAU)]));
    ov(4.6,a*.55,.95);ov(4.6,a*.36,.7,16);const S=(x,z,r,sx,sz)=>T(Array.from({length:11},(_,i)=>{const t=i/10*4.9,k=r*(1-.07*i);return [x+sx*k*cos(t),z+sz*k*sin(t)];}));
    for(const e of[-1,1])for(const m of[-1,1]){S(c+e*a*.52,4.6+m*1.35,a*.4,-e,m);S(c+e*a*.78,4.6+m*.62,a*.2,-e,-m);}for(const e of[-1,1])S(c+e*a*.5,1.75,a*.42,-e,1);}]);return R;};

// electric candelabrum of the stair foot. h = 0 on top of the oak newel. Square pedestal, urn, branches in two tiers
export const candelabrum=li=>[['gilt',q=>{const k=li?6:20;stack(q,[[.44,0],[.44,.08],[.38,.14],[.35,.2],[.34,1.15],[.38,1.2],[.44,1.27],[.44,1.35],[.3,1.4]]);q.poly(sq(.3,1.4));
  q.lathe([[.0,1.38],[.18,1.4],[.2,1.46],[.09,1.56],[.07,1.64],[.12,1.7],[.19,1.95],[.22,2.1],[.36,2.2],[.38,2.27],[.34,2.32],[.1,2.36],[.06,2.6],[.05,3.2],[.09,3.25],[.05,3.32],[0,3.34]],[0,0,0],k,li?{}:{mod:(a,h)=>h>1.68&&h<2.3?1+.05*cos(a*12):1});
  if(!li)for(let i=0;i<4;i++){const f=face(i),z=q.fs.length;q.ring(rect(-.25,.25,.28,1.08),[[0,0],[.015,.025],[.04,.025],[.055,0]],(a,b,o)=>f(a,b,.342+o));q.face_to(z,f.n);
    const c=f(0,.78,.35);q.ball(c,[.1,.1,.12],10,6);for(const e of[-1,1])q.ball(f(e*.07,.88,.36),[.035,.035,.04],6,4);for(const e of[-1,1])for(let j=0;j<4;j++)q.ball(f(e*(.17-j*.045),.72-j*.09,.35),[.035,.035,.035],5,3);}
  for(const [n,R,z,a0] of ARMS)for(let i=0;i<n;i++){const a=(i+a0)/n*TAU,c=cos(a),s=sin(a);q.tube(cr([[.04*c,.04*s,z-.35],[R*.45*c,R*.45*s,z-.62],[R*.92*c,R*.92*s,z-.42],[R*c,R*s,z-.1]],li?1:4),.022,li?3:5,{normal:[-s,c,0]});
    q.lathe([[.0,z-.12],[.09,z-.1],[.1,z-.06],[.035,z-.04],[.035,z+.2],[0,z+.2]].map(p=>p),[R*c,R*s,0],li?4:8);}}],
 ['cut',q=>{for(const [n,R,z,a0] of [...ARMS,[1,0,3.62,0]])for(let i=0;i<n;i++){const a=(i+a0)/n*TAU;q.lathe([[.02,z+.2],[.05,z+.26],[.055,z+.33],[.03,z+.42],[0,z+.5]],[R*cos(a),R*sin(a),0],li?4:8);}}]];
const ARMS=[[8,.92,2.95,0],[4,.52,3.4,.5]];

// wrought iron gate leaf, hinge at the origin, leaf along local x. Pattern is plain: bars, two rails and C scrolls
export const ironGate=(w,H)=>li=>[['iron',q=>{const b=(x0,x1,h0,h1,t=.05)=>{const k=q.fs.length;q.box(x0,x1,-t,t,h0,h1);q.orient(k);};b(.02,.12,.06,H);b(w-.12,w-.02,.06,H);for(const h of[.06,2.9,H-1.5,H-.1])b(.12,w-.12,h,h+.1);
  const n=li?3:6;for(let i=1;i<n;i++){const x=lerp(.07,w-.07,i/n);q.tube([[x,0,.16],[x,0,H-1.5]],.022,li?3:5,{normal:[1,0,0]});}
  if(!li){const sc=(cx,cz,r,sg,up)=>{const P=[];for(let i=0;i<=16;i++){const t=i/16*5.4,a=r*(1-.72*i/16);P.push([cx+sg*a*cos(t),0,cz+up*a*sin(t)]);}q.tube(P,.02,4,{normal:[0,1,0]});};const c=w/2;for(const sg of[-1,1]){sc(c+sg*(w*.22),H-.72,w*.2,-sg,1);sc(c+sg*(w*.22),H-.98,w*.17,-sg,-1);sc(c+sg*(w*.22),1.5,w*.2,-sg,1);}b(w-.22,w-.1,3.2,3.5,.075);}},{smooth:40}]];
export const flushLamp=li=>[['gilt',q=>{const k=q.fs.length;q.lathe([[.5,-.2],[.56,-.16],[.58,-.05],[.62,0]],[0,0,0],li?8:28);q.orient(k,[0,0,1]);}],['cut',q=>q.lathe([[.02,-.6],[.2,-.56],[.38,-.44],[.48,-.28],[.5,-.16]],[0,0,0],li?8:28),{tex:.5,smooth:70}]];
