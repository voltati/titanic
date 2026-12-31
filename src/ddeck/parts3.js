// SPDX-License-Identifier: GPL-3.0-or-later
// Raised plaster ribs of the dining saloon ceiling, R03. Traced in the photograph of the saloon on Titanic
// (parts/ddeck/r9, camera titanic.json). Every rib is geometry, so that it catches the light as in the photograph.
// Cove pieces: local x along the ship from the centre of the fan, v is the length along the cove from the beam.
import {lerp,TAU,sin,cos,un} from './common.js';
import {VMAX,CW,CH} from './parts2.js';
import {rib as rib0,leaf} from './parts.js';
const PI=Math.PI,Q=TAU/4;
// half width and height of a rib in feet
export const RW=.11,RH=.1;
const AT=[[0,0]];for(let i=1;i<=60;i++){const a=(i-1)/60*Q,b=i/60*Q;AT.push([b,AT[i-1][1]+Math.hypot(CW*(cos(a)-cos(b)),CH*(sin(b)-sin(a)))]);}
const cove=(u,v,d)=>{if(v>=VMAX)return [u,CW+v-VMAX,CH-d];let i=1;while(AT[i][1]<v&&i<60)i++;const t=lerp(AT[i-1][0],AT[i][0],(v-AT[i-1][1])/(AT[i][1]-AT[i-1][1])),n=un([0,CH*cos(t),-CW*sin(t)]);return [u,CW*(1-cos(t))+n[1]*d,CH*sin(t)+n[2]*d];};
// distance from the beam face to length along the cove, for places on the flat ceiling
export const vOf=d=>VMAX+d-CW;
const crib=(q,P,li)=>{const k=q.fs.length,U=[0];for(let i=1;i<P.length;i++)U.push(U[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 const R=P.map((p,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],[x,y]=un([-(c[1]-a[1]),c[0]-a[0]]);return [[-RW,-.01],[0,RH],[RW,-.01]].map(r=>cove(p[0]+x*r[0],Math.max(0,p[1]+y*r[0]),r[1]));}),vv=[0,.5,1];
 q.gridUV(R,(i,j)=>[U[i]/.3,vv[j]]);q.face_to(k,[0,.6,-1]);if(!li)caps(q,R);};
// closes both ends, so that no light shows through an open rib
function caps(q,R){const n=R.length;for(const [e,b] of[[R[0],R[1]],[R[n-1],R[n-2]]]){const k=q.fs.length;q.poly(e);q.face_to(k,[0,1,2].map(i=>e[1][i]-b[1][i]));}}
const rib=(q,P,o={})=>{rib0(q,P,o);const w=o.w||1,n=P.length;if(n<2)return;caps(q,[0,1,n-2,n-1].map(i=>{const a=P[Math.max(0,i-1)],c=P[Math.min(n-1,i+1)],[x,y]=un([-(c[1]-a[1]),c[0]-a[0]]);return [[-.1,0],[0,-.08],[.1,0]].map(r=>[P[i][0]+x*r[0]*w,P[i][1]+y*r[0]*w,(P[i][2]||0)+r[1]]);}));};
// smooth curve through traced points, n pieces between two points
const through=(P,n)=>{const at=i=>P[Math.max(0,Math.min(P.length-1,i))],R=[];for(let i=0;i<P.length-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let j=0;j<n;j++){const t=j/n;R.push([0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t*t+(3*b[z]-a[z]-3*c[z]+d[z])*t*t*t)));}}R.push(at(P.length-1));return R;};
// Traced outlines of the right half, mirrored for the left. Set from the picture in trace.py.
export const TRACE={
 lobe:[[0,3.65],[.7,3.5],[1.2,3.05],[1.35,2.55],[1.12,1.9]],   // round lobe under the lozenge, from its top to the half arch
 arch:[[.55,.95],[1.08,1.75],[1.8,1.96],[2.42,1.6],[2.86,.9],[3.05,0]], // half arch beside it, down to the beam
 leg:[[.03,2.6],[.12,1.55],[.55,.75],[1.25,0]],                  // curve from the leaf in the lobe to the beam
 vee:[[4.5,2.0],[3.9,1.0],[3.28,0]],                          // one side of the V under the lamp panel
};
// part of a path between u0 and u1, cut exactly at the end walls
export const clipU=(P,u0,u1)=>{const out=[];let c=[];const cut=(a,b,x)=>{const t=(x-a[0])/(b[0]-a[0]);return a.map((v,i)=>lerp(v,b[i],t));},ok=p=>p[0]>=u0&&p[0]<=u1;
 for(let i=0;i<P.length;i++){const p=P[i],o=P[i-1];if(o&&ok(o)!==ok(p)){const z=ok(o)?p:o,x=z[0]<u0?u0:u1,m=cut(o,p,x);if(ok(o)){c.push(m);out.push(c);c=[];}else c=[m];}if(ok(p))c.push(p);}
 if(c.length)out.push(c);return out.filter(c=>c.length>1);};
// fan with half of the V on both sides, one per 9 ft. top is the length v at which the V meets the lamp panel,
// lt the one at which the lobe meets the lozenge. Two neighbouring fans make one V. Only the +u side draws the bar above it.
export const fan=(top,lt,u0=-9,u1=9)=>(q,li)=>{const n=li?1:2,thin=P=>li&&P.length>3?P.filter((_,i)=>i===0||i===P.length-1||i%2===(P.length>5?0:1)||P.length===5&&i===2):P,put=P=>{for(const c of clipU(P,u0,u1))crib(q,c,li);},b=TRACE.lobe[TRACE.lobe.length-1][1],lobe=TRACE.lobe.map(p=>[p[0],b+(p[1]-b)*(lt-b)/(TRACE.lobe[0][1]-b)]);
 for(const e of[-1,1]){const M=P=>P.map(p=>[e*p[0],p[1]]);for(const P of[lobe,TRACE.arch,TRACE.leg])put(li?thin(M(P)):through(M(P),n));put(li?[M(TRACE.vee)[0],M(TRACE.vee)[2]]:M(TRACE.vee));}
 if(u1>=4.5){const v0=TRACE.vee[0][1]-.08;crib(q,Array.from({length:li?3:4},(_,i,m=li?2:3)=>[4.5,lerp(v0,top+.05,i/m)]),li);}};
// quatrefoil: four lobes, each with an end that curls in to a leaf. sx along the ship, sy across
export const quatre=(sx,sy,u0=-9,u1=9)=>(q,li)=>{for(let l=0;l<4;l++){const a0=l*Q,P=[],n=li?5:14;for(let i=0;i<=n;i++){const t=i/n,a=lerp(-101.5,li?101.5:300,t)*PI/180,r=a<1.77?1.4:lerp(1.4,.42,Math.pow((a-1.77)/3.47,.8)),u=1.65+r*cos(a),v=r*sin(a);P.push([sx/3.05*(u*cos(a0)-v*sin(a0)),sy/3.05*(u*sin(a0)+v*cos(a0))]);}
 for(const c of clipU(P,u0,u1))rib(q,c,{w:RW/.1});}};
// lozenge, half width hx along the ship and hy across, with ribs that reach out to lx and ly
export const loz=(hx,hy,lx=0,ly=0)=>(q)=>{const C=[[hx,0],[0,hy],[-hx,0],[0,-hy]];for(let i=0;i<4;i++)rib(q,[C[i],C[(i+1)%4]],{w:RW/.1});
 if(lx)for(const e of[-1,1])rib(q,[[e*hx,0],[e*lx,0]],{w:RW/.1});if(ly)for(const e of[-1,1])rib(q,[[0,e*hy],[0,e*ly]],{w:RW/.1});};

// ornament of leaves, raised on a surface. at(u,v,d) places a point d in front of the surface, u runs along the ornament from 0 to L
export const spray=(q,at,L,w,n,out)=>{const E=[.25,.75,.5,1,.7,.85,.42,.5,.06],T=[0,.12,.24,.4,.52,.68,.78,.9,1],k=q.fs.length;
 const R=T.map((t,i)=>{const b=w*E[i],h=.05+.06*sin(PI*Math.min(1,t+.15))*(i%2?1:.7);return (n>2?[[-b,-.01],[-b*.5,h],[0,h*.55],[b*.5,h],[b,-.01]]:[[-b,-.01],[0,h],[b,-.01]]).map(v=>at(t*L,v[0],v[1]));});q.grid(R);q.face_to(k,out);};
// place on a flat ceiling at p, turned by a
export const flat=(p,a)=>(u,v,d)=>[p[0]+cos(a)*u-sin(a)*v,p[1]+sin(a)*u+cos(a)*v,-d];
// Lamp panel of both rooms: a moulded ring round the bowl with a scroll at both ends along the ship.
// Rau photograph: ring 1.10 ft outside and .95 inside, scroll tips at 1.34. On Titanic the ring with its scroll end shows on the nearest saloon lamp.
const ringLamp=(q,li,n)=>{let k=q.fs.length;q.lathe(li?[[1.1,0],[1.03,-.12],[.95,0]]:[[1.1,0],[1.09,-.09],[1.03,-.12],[.98,-.08],[.95,-.02]],[0,0,0],li?8:n);q.face_to(k,[0,0,-1]);if(li)return;
 for(const e of[-1,1])for(const m of[-1,1]){const P=[];for(let i=0;i<=6;i++){const t=i/6*4.4,r=.05+.13*(1-i/6);P.push([e*(1.2+r*cos(t)),m*(.17+r*sin(t)),-.02]);}rib0(q,P,{w:.6});}};
const square=(q,s,pr)=>{const k=q.fs.length;q.ring([[-s,-s],[s,-s],[s,s],[-s,s]],pr,(a,b,o)=>[a,b,-o]);q.face_to(k,[0,0,-1]);};
// R34. Saloon lamp on Titanic: a shallow bowl close under the ceiling in a white carved ring. The photograph shows no metal collar.
export const rosette=(q,li)=>{square(q,1.7,li?[[0,0],[.05,.13],[.24,0]]:[[0,0],[.04,.12],[.24,0]]);ringLamp(q,li,18);};
export const bowl=(q,li)=>q.lathe(li?[[.02,-.6],[.38,-.47],[.55,-.05]]:[[.02,-.6],[.24,-.56],[.43,-.42],[.53,-.25],[.55,-.05]],[0,0,0],li?6:14);
// ---------- reception room, after the Rau photograph. R32, R51
const ROW=(r,v)=>(7-r+.03+.94*v)/8;
// strip on the four sides of a square or oblong frame, with a row of the band picture. Section [offset inwards, height, v]
export const strips=(q,F,x0,x1,y0,y1,sec,row,per,out)=>{const C=[[x0,y0,1,1],[x1,y0,-1,1],[x1,y1,-1,-1],[x0,y1,1,-1]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.round(l/per*8)/8,k=q.fs.length;
  q.gridUV(sec.map(s=>[a,b].map(c=>F(c[0]+c[2]*s[0],c[1]+c[3]*s[0],s[1]))),(r,j)=>[(j?1-sec[r][0]/l:sec[r][0]/l)*m,ROW(row,sec[r][2])]);q.face_to(k,out);}};
// ceiling rib .30 ft wide with two mouldings and a channel of flowers and balls, .145 ft from one to the next
const RS=[[-.15,0,0],[-.105,-.1,.2],[.105,-.1,.8],[.15,0,1]];
export const rrib=(q,P,closed)=>{const n=P.length,U=[0];for(let i=1;i<=n;i++)U.push(U[i-1]+Math.hypot(P[i%n][0]-P[i-1][0],P[i%n][1]-P[i-1][1]));
 const N=closed?n+1:n,R=Array.from({length:N},(_,i)=>{const p=P[i%n],a=closed?P[(i+n-1)%n]:P[Math.max(0,i-1)],c=closed?P[(i+1)%n]:P[Math.min(n-1,i+1)],d1=un([p[0]-a[0],p[1]-a[1]]),d2=un([c[0]-p[0],c[1]-p[1]]),e1=i||closed?d1:d2,e2=i<n-1||closed?d2:d1;let x=-(e1[1]+e2[1]),y=e1[0]+e2[0];const l=Math.hypot(x,y),g=Math.min(1.6,2/l);x*=g/l;y*=g/l;return RS.map(r=>[p[0]+x*r[0],p[1]+y*r[0],r[1]]);});
 const k=q.fs.length;q.gridUV(R,(i,j)=>[U[i]/1.16,ROW(7,RS[j][2])]);q.face_to(k,[0,0,-1]);if(!closed)caps(q,R);};
export const rclover=keep=>(q,li)=>{for(let l=0;l<4;l++){const a0=l*Q,sc=l%2?.95:1,P=[],n=li?7:16;for(let i=0;i<=n;i++){const t=i/n,a=lerp(-101.5,li?101.5:300,t)*PI/180,r=a<1.77?1.4:lerp(1.4,.42,Math.pow((a-1.77)/3.47,.8)),u=(1.65+r*cos(a))*sc,v=r*sin(a);P.push([u*cos(a0)-v*sin(a0),u*sin(a0)+v*cos(a0)]);}
 let c=[];const S=[];for(const p of P){if(!keep||keep(p))c.push(p);else{S.push(c);c=[];}}S.push(c);for(const s of S)if(s.length>1)rrib(q,s);
 if(!li){const e=P[n],b=P[n-2];if(!keep||keep(e))spray(q,flat(e,Math.atan2(e[1]-b[1],e[0]-b[0])),.85,.27,4,[0,0,-1]);}}};
export const rloz=(l0,l1)=>q=>{const r=1.5;rrib(q,[[r,0],[0,r],[-r,0],[0,-r]],1);if(l0)rrib(q,[[-1.6,0],[-l0,0]]);if(l1)rrib(q,[[1.6,0],[l1,0]]);};
export const rlink=L=>q=>rrib(q,[[0,0],[L,0]]);
export const rpanel=(q,li)=>{square(q,1.7,li?[[0,0],[.03,.12],[.28,.12],[.38,0]]:[[0,0],[.02,.1],[.28,.1],[.3,.13],[.34,.12],[.37,.05],[.42,0]]);ringLamp(q,li,28);if(li)return;
 // shallow shell flutes between the ring and the bowl
 const n=32,k=q.fs.length;q.grid([[.96,.05],[.6,.045]].map(([r,h],j)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return [r*cos(a),r*sin(a),-(h-(i%2?.045:0)*(j?0:1))];})),{closeJ:true});q.face_to(k,[0,0,-1]);
 {const k=q.fs.length;q.lathe([[.71,-.02],[.7,-.07],[.62,-.08]],[0,0,0],8);q.face_to(k,[0,0,-1]);}
 // rolled ribbon ends
 for(const e of[-1,1])for(const m of[-1,1]){const a=.62,c=cos(a)*e,s=sin(a)*m;rib0(q,[[1.02,-.03],[1.2,-.02],[1.36,-.06],[1.46,-.03]].map(([r,h])=>[r*c,r*s,h]),{w:1.15});}};
export const rpanelBand=q=>strips(q,(x,y,o)=>[x,y,-o],-1.68,1.68,-1.68,1.68,[[0,.104,.1],[.26,.104,.9]],7,1.16,[0,0,-1]);
// eight sided glass rim and shallow bowl, .60 ft half width, bottom .56 ft under the ceiling. No metal collar shows in the photograph
export const rcrown=(q,li)=>{q.lathe([[.5,-.25],[.61,-.23],[.62,-.2],[.6,-.06],[.65,-.03],[.63,0]].slice(li?1:0),[0,0,0],8);};
export const rbowl=(q,li)=>q.lathe(li?[[.02,-.55],[.36,-.46],[.55,-.22]]:[[.02,-.55],[.2,-.53],[.39,-.45],[.51,-.33],[.55,-.22]],[0,0,0],li?6:20);
export const rtip=q=>q.lathe([[0,-.62],[.05,-.58],[.05,-.555],[.02,-.53]],[0,0,0],8);
