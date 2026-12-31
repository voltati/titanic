// SPDX-License-Identifier: GPL-3.0-or-later
// Repeated pieces of the dining saloon, in feet, built once at the origin.
import {G,lerp,rect,TAU,sin,cos,un,cr} from './common.js';
const Q=TAU/4,PI=Math.PI;
// ---------- cove: quarter ellipse, 3 ft in and up to the ceiling. arc length v -> point
export const CW=3,CH=1.02;const AT=[[0,0]];for(let i=1;i<=60;i++){const a=(i-1)/60*Q,b=i/60*Q;AT.push([b,AT[i-1][1]+Math.hypot(CW*(cos(a)-cos(b)),CH*(sin(b)-sin(a)))]);}
export const VMAX=AT[60][1];
const cove=(u,v,d)=>{if(v>=VMAX)return [u,CW+v-VMAX,CH-d];let i=1;while(AT[i][1]<v&&i<60)i++;const t=lerp(AT[i-1][0],AT[i][0],(v-AT[i-1][1])/(AT[i][1]-AT[i-1][1])),n=un([0,CH*cos(t),-CW*sin(t)]);return [u,CW*(1-cos(t))+n[1]*d,CH*sin(t)+n[2]*d];};
const RB=[[-.1,-.01],[0,.08],[.1,-.01]];
// beaded rib on the cove, path in (u, arc length)
export const crib=(q,P)=>{if(P.length<2)return;const k=q.fs.length,U=[0];for(let i=1;i<P.length;i++)U.push(U[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 const R=P.map((p,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],[x,y]=un([-(c[1]-a[1]),c[0]-a[0]]);return RB.map(r=>cove(p[0]+x*r[0],Math.max(0,p[1]+y*r[0]),r[1]));}),vv=[0,.5,1];q.gridUV(R,(i,j)=>[U[i]/.3,vv[j]]);q.face_to(k,[0,.6,-1]);};
// half quatrefoil that springs from the beam, and the short bar between two of them
export const coveScroll=(q,li)=>{const n=li?6:11;for(const e of[-1,1]){const P=[];for(let i=0;i<=n;i++){const t=i/n,a=lerp(-28,li?200:285,t)*PI/180,r=a<2.6?1.4:lerp(1.4,.5,(a-2.6)/2.4);P.push([e*(1.72-r*cos(a+PI)*1),1.05+r*sin(a)]);}crib(q,P.filter(p=>p[1]>=0));}
 const C=[];for(let i=0;i<=n;i++){const a=lerp(-20,200,i/n)*PI/180;C.push([1.3*cos(a),2.3+1.2*sin(a)]);}crib(q,C);};
export const coveBar=(q)=>{crib(q,Array.from({length:7},(_,i)=>[0,i/6*VMAX]));};
// ---------- octagonal pillar with cap, consoles and curved brackets under the beam
const oct=(r,h)=>Array.from({length:8},(_,i)=>{const a=(i+.5)/8*TAU,k=r/cos(PI/8);return [k*cos(a),k*sin(a),h];});
export const slimPillar=(q,li)=>{let k=q.fs.length;q.grid((li?[[.46,0],[.4,.9],[.33,1],[.33,6.4],[.5,6.8]]:[[.5,0],[.5,.32],[.45,.38],[.42,.5],[.42,.84],[.37,.92],[.33,1],[.33,6.32],[.38,6.37],[.38,6.42],[.34,6.46],[.34,6.55],[.41,6.62],[.49,6.7],[.52,6.74],[.52,6.8],[.36,6.82]]).map(p=>oct(p[0]*.86,p[1])),{closeJ:true});q.orient(k); // R41: 0.57 ft over the flats, measured on Titanic
 k=q.fs.length;q.box(-.3,.3,-.27,.27,6.8,8.05);q.orient(k);
 for(const e of[-1,1]){const n=li?3:6,A=Array.from({length:n+1},(_,i)=>{const t=i/n*Q;return [e*(1.95-1.65*cos(t)),6.9+1.13*sin(t)];});
  k=q.fs.length;q.grid(A.map(p=>[-.2,.2].map(y=>[p[0],y,p[1]])));q.face_to(k,[e,0,-1]);for(const s of[-1,1]){k=q.fs.length;q.grid(A.map(p=>[[p[0],s*.2,p[1]],[p[0],s*.2,8.06]]));q.face_to(k,[0,s,0]);
   if(!li){k=q.fs.length;q.grid(A.map((p,i)=>{const t=i/n*Q,x=e*(1.95-1.52*cos(t)),z=6.9+1.26*sin(t);return [[p[0],s*.2,p[1]],[p[0],s*.25,p[1]],[x,s*.25,Math.min(z,8.05)],[x,s*.2,Math.min(z,8.05)]];}));q.face_to(k,[0,s,0]);}}}
 if(!li)for(const s of[-1,1]){const P=[[.27,6.95],[.36,6.98],[.39,7.12],[.34,7.3],[.36,7.55],[.48,7.78],[.6,7.95],[.62,8.15],[.54,8.32],[.3,8.36]];k=q.fs.length;q.grid([-.15,.15].map(x=>P.map(p=>[x,s*p[0],p[1]])));q.face_to(k,[0,s,0]);for(const x of[-.15,.15]){const z=q.fs.length;q.poly(P.map(p=>[x,s*p[0],p[1]]));q.face_to(z,[x,0,0]);
   const V=[];for(let i=0;i<=8;i++){const t=i/8*7.2,r=.15*(1-i/9.6);V.push([x*1.06,s*(.45+r*cos(t)),8.14+r*sin(t)]);}q.tube(V,.022,3,{normal:[1,0,0]});}}};
// ---------- dining chair. Local x is the way the sitter faces
export const DC={w:1.8,d:1.62};
// Walker, near back at x 1487..2405. Traced turn at 82% of half width.
const drop=t=>{const a=Math.abs(t);return a<.67?.11*(1-cos(a/.67*PI))/2:a<.86?.11-.048*(1-cos((a-.67)/.19*PI))/2:.062+.055*((a-.86)/.14)**2;};
// Walker, right foreground chair. The dark lower outline does not resolve
// the back foot. Use the plain taper there. The arm is a single sweep into
// a turned nose. All four posts and both arms belong to the same oak mesh.
function nearOak(q,X,Y){
 for(const e of [-1,1]){
  const y=e*Y;
  for(const x of X){
   const prof=x>0?[[.066,0],[.09,.15],[.056,.25],[.088,.88],[.056,1.02],[.096,1.18],[.082,1.52],[.052,1.69],[.098,2.14]]:
    [[.062,0],[.085,.2],[.061,.34],[.092,1.2],[.084,2.12]];
   const loop=prof.map(([r,h])=>Array.from({length:5},(_,i)=>{
    const a=TAU*(i+.25)/5;
    return [x+r*cos(a)-(x<0?Math.max(h-1.42,0)*.14:0),y+r*sin(a),h];
   }));
   const k=q.fs.length;q.grid(loop,{closeJ:true});q.poly(loop[0]);q.orient(k);
  }
  const R=[.102,.085,.075,.071,.079,.102,.089,.056];
  q.tube([[-.84,2.395],[-.62,2.31],[-.27,2.185],[.15,2.125],[.59,2.12],[.805,2.14],[.866,2.056],[.783,2.005]].map(([x,h],i)=>[x,y+e*.046*sin(i*PI/7),h]),t=>R[Math.round(t*7)],5,{normal:[0,1,0],flat:.92});
 }
}
export const diningChair=(li,near=false)=>{const {w,d}=DC,h0=1.95,H=1.45,T=.25,lean=h=>-d/2+.02-.3*(h-1.5)/1.9,C=li?[-1,0,1]:[-1,-.95,-.86,-.76,-.67,-.51,-.34,-.17,0,.17,.34,.51,.67,.76,.86,.95,1],n=C.length-1,top=t=>h0+H*(1-drop(t));
 return [['leather',q=>{let k=q.fs.length;const panel=(points,uv,d)=>{const a=q.fv.length,k=q.fs.length;q.poly(points);uv.forEach(([u,v],i)=>{q.uv[2*(a+i)]=u;q.uv[2*(a+i)+1]=v;});q.face_to(k,d);};
   const R=[0,1],F=(r,t)=>{const h=r?top(t):h0;return [lean(h)+T-.05,t*(w/2-.03),h-(r?.03:0)];};
   const outline=[[0,-1],...C.map(t=>[1,t]),[0,1]];
   panel(outline.map(([r,t])=>[lean(r?top(t):h0),t*w/2,r?top(t):h0]),outline.map(([r,t])=>[.004+.492*(t+1)/2,r?1-drop(t):0]),[-1,0,0]);
   panel(outline.map(([r,t])=>F(r,t)),outline.map(([r,t])=>[.53+.44*(t+1)/2,.3+.65*r]),[1,0,0]);
   const E=[];for(const t of C)E.push([[lean(top(t)),t*w/2,top(t)],F(R.length-1,t)]);k=q.fs.length;q.gridUV(E,(i,j)=>[.53+.44*i/n,.6+.08*j]);q.face_to(k,[0,0,1]);
   for(const s of[-1,1]){k=q.fs.length;const o=s<0?0:n;q.gridUV([[[lean(h0),s*w/2,h0],[lean(h0)+T-.05,s*(w/2-.03),h0]],E[o]],(i,j)=>[.6+.1*j,.4+.4*i]);q.face_to(k,[0,s,0]);}
   k=q.fs.length;q.gridUV([[[lean(h0),-w/2,h0],[lean(h0),w/2,h0]],[[lean(h0)+T,-w/2,h0],[lean(h0)+T,w/2,h0]]],(i,j)=>[.6+.3*j,.5+.1*i]);q.face_to(k,[0,0,-1]);
   // seat
   const o=(i,h)=>rect(-d/2+.1+i,d/2-i,-w/2+.07+i,w/2-.07-i).map(p=>[p[0],p[1],h]);const S=[o(0,1.24),o(0,1.5)];for(let i=0;i<4;i++){const z=q.fs.length,a=(i+1)%4;q.gridUV(S.map(s=>[s[i],s[a]]),(r,j)=>[.5+.5*j,r?.075:.002]);q.face_to(z,i===0?[0,-1,0]:i===1?[1,0,0]:i===2?[0,1,0]:[-1,0,0]);}
   k=q.fs.length;if(li)q.gridUV([[o(0,1.52)[0],o(0,1.52)[1]],[o(0,1.52)[3],o(0,1.52)[2]]],(i,j)=>[.55+.4*j,.4+.4*i]);else{const a=o(0,1.5),b=o(.26,1.66);for(let i=0;i<4;i++){const c=(i+1)%4;q.gridUV([[a[i],a[c]],[b[i],b[c]]],(r,j)=>[.55+.4*j,.4+.1*r]);}q.gridUV([[b[0],b[1]],[b[3],b[2]]],(i,j)=>[.55+.4*j,.4+.4*i]);}q.face_to(k,[0,0,1]);},{tex:1,smooth:50}],
  ['oak',q=>{const X=[-d/2+.02,d/2-.1],Y=w/2-.08;if(li){for(const x of X)for(const s of[-1,1])q.grid([0,1.24].map(h=>[0,1,2].map(i=>[x+.08*cos(i/3*TAU),s*Y+.08*sin(i/3*TAU),h])),{closeJ:true,flip:true});for(const s of[-1,1]){const k=q.fs.length;q.grid([[-d/2-.03,2.38],[X[1]+.08,2.16],[X[1],1.24]].map(([x,h],i)=>[[x-.06,s*Y-.07,h+.07],[x+.06,s*Y+.07,h-.07]]));q.face_to(k,[0,s,1]);}return;}
   if(near)nearOak(q,X,Y);else{
   // Continuous front and rear posts. The upper ends enter the arm and back.
   for(const x of X)for(const s of[-1,1]){
    const k=q.fs.length;const side=x>0?[[.07,0],[.095,.7],[.06,1.34],[.07,2.14]]:[[.07,0],[.09,.72],[.08,1.99]];
    q.grid(side.map(([r,h])=>[0,1,2].map(i=>[x+r*cos(i*TAU/3)-(x<0&&h>1.6?.05:0),s*Y+r*sin(i*TAU/3),h])),{closeJ:true,flip:true});q.orient(k);
   }
   for(const s of[-1,1])q.tube([[-d/2-.03,s*(Y+.01),2.42],[-d/2+.35,s*(Y+.03),2.2],[.25,s*(Y+.05),2.12],[X[1]+.13,s*(Y+.06),2.19],[X[1]+.19,s*(Y+.06),2.08]],t=>.078+.016*t,3,{normal:[0,1,0]});
   }
   const bar=(a,b,r=.052)=>{const k=q.fs.length,v=un([b[1]-a[1],a[0]-b[0],0]);q.grid([a,b].map(p=>[[1,-1],[0,1],[-1,-1]].map(c=>[p[0]+v[0]*r*c[0],p[1]+v[1]*r*c[0],p[2]+r*.8*c[1]])),{closeJ:true});q.orient(k);};
   for(const s of[-1,1])bar([X[0],s*Y,.17],[X[1],s*Y,.17]);for(const x of[-.22,.12])bar([x,-Y,.17],[x,Y,.17]);bar([X[1],-Y,.62],[X[1],Y,.62],.04);
   const skirt=rect(X[0],X[1],-Y,Y);q.grid([1.13,1.245].map(z=>skirt.map(p=>[...p,z])),{closeJ:true});
   const k=q.fs.length;q.poly(skirt.map(p=>[...p,1.13]));q.face_to(k,[0,0,-1]);
},{tex:1.4,smooth:55}]];};
// ---------- tables. kind r: rounded rectangle, o: ellipse, s: straight sides with round ends
export const outline=(a,b,kind,li,g=0)=>{const A=a/2+g,B=b/2+g;if(kind==='o'){const n=li?16:36;return Array.from({length:n},(_,i)=>[A*cos(i/n*TAU),B*sin(i/n*TAU)]);}const r=kind==='s'?B:.28+g,n=kind==='s'?(li?5:12):(li?1:4),P=[];for(const [x,y,t] of[[A-r,B-r,0],[-A+r,B-r,1],[-A+r,-B+r,2],[A-r,-B+r,3]])for(let i=0;i<=n;i++){const u=(t+i/n)*Q;P.push([x+r*cos(u),y+r*sin(u)]);}return P.filter((p,i)=>{const z=P[(i+P.length-1)%P.length];return Math.hypot(p[0]-z[0],p[1]-z[1])>1e-4;});};
export const diningTable=(a,b,kind)=>li=>{const L=k=>outline(a,b,kind,1,k),lv=(k,h)=>L(k).map(p=>[...p,h]);return [
 
 ['oak',q=>{let k=q.fs.length;if(!li){q.poly(lv(0,2.22));q.face_to(k,[0,0,-1]);q.grid([lv(0,2.22),lv(0,2.5)],{closeJ:true});}
  const long=a>=b,m=Math.max(a,b)>4.6?.27:Math.max(a,b)>3.4?.22:0,P=m?[-1,1].map(e=>long?[e*a*m,0]:[0,e*b*m]):[[0,0]];
  for(const [x,y] of P){q.lathe(li?[[.2,0],[.16,2.22]]:[[.3,.32],[.17,.5],[.24,1.35],[.15,1.7],[.3,2.22]],[x,y,0],li?4:5);if(li)continue;for(let i=0;i<4;i++){const t=(i+.5)*Q,c=cos(t),s=sin(t),f=Math.min(.62,Math.min(a,b)*.36);q.tube([[x+.08*c,y+.08*s,.95],[x+f*.45*c,y+f*.45*s,.32],[x+f*c,y+f*s,.09]],t=>.1-.02*t,3,{normal:[-s,c,0]});}}},{tex:1.4,smooth:50}]];};
export const cloth=(a,b,kind)=>li=>[['linen',q=>{const L=outline(a,b,kind,li,.03),n=L.length,P=[];for(let i=0;i<n;i++){const p=L[i],r=L[(i+1)%n],d=Math.hypot(r[0]-p[0],r[1]-p[1]),m=li?1:Math.max(1,Math.round(d/1.1));for(let j=0;j<m;j++)P.push([lerp(p[0],r[0],j/m),lerp(p[1],r[1],j/m)]);}
 let k=q.fs.length;q.poly(P.map(p=>[...p,2.525]));q.face_to(k,[0,0,1]);const N=P.length,nr=P.map((p,i)=>{const u=P[(i+N-1)%N],v=P[(i+1)%N];return un([v[1]-u[1],u[0]-v[0]]);}),cn=P.map(p=>kind==='r'?Math.pow(Math.max(0,1-Math.hypot(a/2-Math.abs(p[0]),b/2-Math.abs(p[1]))/.7),1.2):0);
 k=q.fs.length;q.grid((li?[[0,2.525],[.08,1.2]]:[[0,2.525],[.045,2.12],[.1,1.2]]).map(([o,h],r)=>P.map((p,i)=>{const w=r>1?(i%2?.035:-.035)*(r-1):0,s=o+w+(r>1?cn[i]*.09*(r-1):0);return [p[0]+nr[i][0]*s,p[1]+nr[i][1]*s,h-(r===(li?1:2)?cn[i]*.22:0)];})),{closeJ:true});q.face_to(k,[0,0,1]);q.orient(k);},{tex:2,smooth:70}]];
// one place: plate, folded napkin, glass, fork, knife and spoon. The sitter is at -x
export const place=li=>li?[['china',q=>{const k=q.fs.length;q.poly(Array.from({length:8},(_,i)=>[.42*cos(i/8*TAU),.42*sin(i/8*TAU),.02]));q.face_to(k,[0,0,1]);const b=[[-.12,-.17,.02],[.12,-.17,.02],[.12,.17,.02],[-.12,.17,.02]];for(let i=0;i<4;i++){const j=q.fs.length;q.poly([b[i],b[(i+1)%4],[0,0,.46]]);q.face_to(j,[b[i][0]+b[(i+1)%4][0],b[i][1]+b[(i+1)%4][1],.1]);}}]]:[
 ['china',q=>{let k=q.fs.length;const n=12,R=[[.42,.035]].map(p=>Array.from({length:n},(_,i)=>[p[0]*cos(i/n*TAU),p[0]*sin(i/n*TAU),p[1]]));q.poly(R[0]);q.face_to(k,[0,0,1]);}],
 ['linen',q=>{const F=(x)=>[[x,-.17,.02],[x,.17,.02],[x*.5,.15,.27],[x*.35,.09,.47],[x*.4,0,.26],[x*.35,-.09,.47],[x*.5,-.15,.27]];for(const x of[-.12,.12]){const k=q.fs.length;q.poly(F(x));q.face_to(k,[x,0,0]);}for(const s of[-1,1]){const k=q.fs.length;q.poly([[-.12,s*.17,.02],[.12,s*.17,.02],[.06,s*.15,.27],[-.06,s*.15,.27]]);q.face_to(k,[0,s,0]);}},{tex:1,smooth:0}],
 ['glass',q=>q.lathe([[.1,.005],[.018,.03],[.1,.28],[.09,.5]],[.42,-.42,0],5),{smooth:70}],
 ['silver',q=>{const b=(x0,x1,y0,y1)=>{const k=q.fs.length;q.poly([[x0,y0,.012],[x1,y0,.012],[x1,y1,.012],[x0,y1,.012]]);q.face_to(k,[0,0,1]);};b(-.36,.32,.485,.522);b(-.36,.34,-.52,-.475);b(-.34,.28,-.61,-.57);}]];
export const tableLamp=li=>[['brass',q=>q.lathe([[.24,0],[.06,.12],[.035,1.05]],[0,0,0],li?3:6)],['shade',q=>{const n=li?6:18,R=[[.46,.95],[.26,1.4]].map((p,r)=>Array.from({length:n},(_,i)=>{const k=li?1:1+(i%2?.045:-.045);return [p[0]*k*cos(i/n*TAU),p[0]*k*sin(i/n*TAU),p[1]];})),k=q.fs.length;q.grid(R,{closeJ:true});q.orient(k);},{smooth:20}]];
// narrow serving table against a wall or screen
export const sideTable=(a,b)=>li=>[['darktop',q=>{q.box(-a/2,a/2,-b/2,b/2,2.75,2.82);}],['oak',q=>{q.box(-a/2+.05,a/2-.05,-b/2+.05,b/2-.05,2.3,2.75);const X=a/2-.14,Y=Math.max(.1,b/2-.14);for(const x of[-X,X])for(const y of[-Y,Y])q.lathe(li?[[.08,0],[.08,2.3]]:[[.07,0],[.1,.12],[.06,.25],[.1,.9],[.06,1.6],[.1,2.3]],[x,y,0],li?4:5);if(!li)q.box(-X,X,-Y,Y,.45,.52);},{tex:1.4,smooth:50}]];
