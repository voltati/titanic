// SPDX-License-Identifier: GPL-3.0-or-later
// Furniture and lamps of the A deck lounge, each built once at the origin in feet. Local x is the way a sitter faces.
import {G,lerp,rect,TAU,sin,cos,un,cr,orn} from './common.js';
const cum=P=>{const U=[0];for(let i=1;i<P.length;i++)U.push(U[i-1]+Math.hypot(...P[i].map((v,k)=>v-P[i-1][k])));return U;};
const RW=.98,RH=1.30;                                   // damask repeat, feet
const inward=(q,k)=>{let z=0;for(let j=0;j<k;j++)z+=q.fs[j];q.flipFrom(k,z);};
// cloth over closed rings. picture runs over y (or x) and height
const skin=(q,R,o={})=>{const C=R.map(r=>o.open?r:[...r,r[0]]),k=q.fs.length,rw=o.rw||RW,rh=o.rh||RH;q.gridUV(C,(i,j)=>{const p=C[i][j%C[i].length];return o.uv?o.uv(p,i,j):[(p[1]+(o.side?p[0]:0))/rw,(p[2]-(o.flat?p[0]:p[0]*.3))/rh];});if(o.n)q.face_to(k,o.n);else q.orient(k);};
const rr=(x0,x1,y0,y1,r,n,h)=>{const L=[];for(const [cx,cy,a0] of[[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]])for(let i=0;i<=n;i++){const t=(a0+i/n)*TAU/4;L.push([cx+r*cos(t),cy+r*sin(t),typeof h==='function'?h(cx+r*cos(t),cy+r*sin(t)):h]);}return L;};
const cush=(q,x0,x1,y0,y1,h0,h1,li,o={})=>{const n=li?1:3,r=o.r||.16,c=[(x0+x1)/2,(y0+y1)/2],m=o.puff??.09,L=li?[[0,h0],[0,h1-.02],[.14,h1+m*.7]]:[[.03,h0],[0,h0+.05],[0,h1-.09],[.03,h1-.02],[.12,h1+m*.4],[.34,h1+m*.85]];
 const R=L.map(([i,h])=>{const a=Math.min(i,(x1-x0)*.35),b=Math.min(i,(y1-y0)*.35);return rr(x0+a,x1-a,y0+b,y1-b,Math.min((x1-x0-2*a)/2,(y1-y0-2*b)/2,Math.max(.03,r-i*.3)),n,h)});R.push(R[0].map(()=>[c[0],c[1],h1+m]));skin(q,R,{flat:1,...o});};
const roll=(q,A,B,r,li,o={})=>{const n=li?6:14,d=un(B.map((v,i)=>v-A[i])),s=un([-d[1],d[0],0]),ring=(p,k)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return [p[0]+s[0]*r*k*cos(a),p[1]+s[1]*r*k*cos(a),p[2]+r*k*sin(a)];}),L=Math.hypot(...B.map((v,i)=>v-A[i])),e=r*.25,P=t=>A.map((v,i)=>v+d[i]*t);
 const R=[ring(P(0),.02),ring(P(0),.82),ring(P(e*.6),1),ring(P(L-e*.6),1),ring(P(L),.82),ring(P(L),.02)];const k=q.fs.length;const C=R.map(x=>[...x,x[0]]);q.gridUV(C,(i,j)=>[[0,.25,.3,L,L+.05,L+.3][i]/RW,j/n*TAU*r/RH]);q.orient(k);};
// cabriole leg. foot points along (dx,dy)
export const cab=(q,x,y,a,h,li,s=1)=>{const c=cos(a),d=sin(a),P=[[-.02,h],[.065*s,h*.84],[.05*s,h*.6],[-.025*s,h*.32],[-.01*s,h*.12],[.07*s,.035]].map(p=>[x+c*p[0],y+d*p[0],p[1]]),R=[.115,.112,.078,.05,.042,.062].map(v=>v*s);const Q=li?[P[0],P[1],P[3],P[5]]:cr(P,2),r=li?t=>lerp(.1*s,.045*s,t):t=>{const z=Math.min(4.999,t*5),i=Math.floor(z);return lerp(R[i],R[i+1],z-i);};
 q.tube(Q,r,li?3:5,{normal:[-d,c,0]});if(!li)q.ball([x+c*.09*s,y+d*.09*s,.045*s],[.055*s,.055*s,.045*s],5,3);};
const knee=(q,x,y,a,h,s=1)=>{const c=cos(a),d=sin(a);const f=(u,v,o)=>{const t=(h-v)/h,b=t<.16?lerp(.0,.065,t/.16):t<.4?lerp(.065,.05,(t-.16)/.24):lerp(.05,-.02,(t-.4)/.3);return [x+c*((b)*s+.1*s*Math.cos(u*5)*lerp(1,.6,t)+o*.7)-d*u*.8,y+d*((b)*s+.1*s*Math.cos(u*5)*lerp(1,.6,t)+o*.7)+c*u*.8,v];};orn(q,Object.assign(f,{n:[c,d,0]}),'knee',0,h-.62*s,{w:.27*s,h:.6*s,li:1});};
const LEG=(W,D,o)=>[[D,W,1],[D,-W,-1],[-D,W,1],[-D,-W,-1]].map(([x,y,e])=>[x,y,x>0?e*.75:e*(TAU/2-.75)]);
const legs=(li,W,D,h,s=1,backInset=0)=>[['wood',q=>{for(const [x,y,a] of LEG(W,D))cab(q,x,y-Math.sign(y)*(x<0?backInset:0),a,h,li,s);}]].concat(li?[]:[['ornwood',q=>{for(const [x,y,a] of LEG(W,D))knee(q,x,y-Math.sign(y)*(x<0?backInset:0),a,h,s);},{tex:1}]]);
const merge=L=>{const M=new Map();for(const [m,b,o] of L.flat()){if(!M.has(m))M.set(m,[m,[],o]);M.get(m)[1].push(b);}return [...M.values()].map(([m,B,o])=>[m,(q,li)=>B.forEach(b=>b(q,li)),o]);};
// carved rail with a serpentine lower edge round a rounded rectangle
const rail=(q,x0,x1,y0,y1,h,li,dip=.1,tub=false)=>{const W=y1-y0,D=x1-x0,k=q.fs.length,low=(x,y)=>{const u=Math.abs(y-(y0+y1)/2)/(W/2),v=Math.abs(x-(x0+x1)/2)/(D/2);const t=u>v?v:u;return h-.17-dip*.55*Math.pow(cos(Math.min(1,t)*TAU/4),2)-dip*.5*Math.pow(t,6);};const n=li?1:3,L=li?[[0,l=>low(...l)],[0,()=>h]]:[[.05,l=>low(...l)],[.0,l=>low(...l)+.02],[0,()=>h-.06],[-.03,()=>h-.03],[.02,()=>h]];
 const base=i=>{
 if(tub){
 // The Welch photograph shows a continuous curved rail directly under the upholstered back.
 const r=.95-i,cy=W/2-i-r,cx=x0+i+r,m=li?3:8
 const rear=Array.from({length:2*m+2},(_,j)=>{
 const side=j<=m?1:-1,a=TAU*(.25+.25*((j<=m?j:j-1)/m))
 return [cx+r*cos(a),side*cy+r*sin(a),0]})
 return [[x1-i,y1-i,0],...rear,[x1-i,y0+i,0]]
 }
 const r=rr(x0+i,x1-i,y0+i,y1-i,.16,n,0);if(li)return r;const o=[];r.forEach((p,j)=>{const z=r[(j+1)%r.length];o.push(p);if(Math.hypot(z[0]-p[0],z[1]-p[1])>.4)for(const t of[.25,.5,.75])o.push(p.map((v,c)=>lerp(v,z[c],t)));});return o;};
 q.grid(L.map(([i,f])=>base(i).map(p=>[p[0],p[1],f(p)])),{closeJ:true});q.poly(base(.05).map(p=>[p[0],p[1],low(...p)+.02]));q.orient(k);};
// ---------- tub chair
const U_=(w,d,r,n)=>{const P=[],x0=-d/2,x1=d/2,y=w/2;const s=[[x1,-y]];for(let i=1;i<3;i++)s.push([lerp(x1,x0+r,i/3),-y-.03]);for(let i=0;i<=n;i++){const a=-TAU/4-i/n*TAU/4;s.push([x0+r+r*cos(a),-y+r+r*sin(a)]);}for(let i=0;i<=n;i++){const a=TAU/2-i/n*TAU/4;s.push([x0+r+r*cos(a),y-r+r*sin(a)]);}for(let i=2;i>=1;i--)s.push([lerp(x1,x0+r,i/3),y+.03]);s.push([x1,y]);return s;};
export const tub=(o={})=>li=>{const w=2.25,d=2.05,hb=2.72,ha=2.2,hs=1.42,P=U_(w,d,.95,li?2:6),L=cum(P),T=L[L.length-1],N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)];return un([a[1]-c[1],c[0]-a[0]]);}),top=P.map(p=>lerp(ha,hb,Math.pow(Math.min(1,Math.max(0,(d/2-p[0])/(d*.8))),1.2))-(p[0]>d/2-.02?.12:0)),at=(i,e,h)=>[P[i][0]+N[i][0]*e-(.17*(h-1)/1.7)*(P[i][0]<0?1:0),P[i][1]+N[i][1]*e*1,h],h0=1.0;
 return merge([[['cloth',q=>{// one skin: outside, over the rolled top, down the inside
   const S=li?[[0,0,.02],[.07,.95,0],[-.06,1,.03],[-.2,.9,0],[-.16,0,.35]]:[[0,0,.02],[.03,.4,0],[.05,.8,0],[.08,.93,0],[.05,1,.02],[-.03,1,.06],[-.12,.985,.03],[-.17,.92,0],[-.24,.7,0],[-.26,.4,0],[-.2,0,.38]];
   const R=S.map(([e,t,a])=>P.map((_,i)=>at(i,e,lerp(h0,top[i],t)+a))),k=q.fs.length;let v=0;const V=R.map((r,i)=>{if(i){const m=r.length>>1;v+=Math.hypot(...r[m].map((z,c)=>z-R[i-1][m][c]));}return v;});q.gridUV(R,(i,j)=>[(L[j]-T/2)/RW,(V[i]+.35)/RH]);
   for(const j of[0,P.length-1]){const c=R.map(r=>r[j]),m=[c[0][0]+.05,(c[0][1]+c[R.length-1][1])/2,(h0+top[j])/2],E=[c,c.map((p)=>[p[0]+.045,lerp(p[1],m[1],.2),lerp(p[2],m[2],.06)]),c.map(()=>m)];q.gridUV(E,(i,z)=>[E[i][z][1]/RW,E[i][z][2]/RH]);}
   q.orient(k,[-.2,0,1.6]);cush(q,-d/2+.2,d/2+.03,-w/2+.17,w/2-.17,h0,hs,li,{r:.53});},{tex:1,smooth:62}],
  ['wood',q=>rail(q,-d/2+.02,d/2+.02,-w/2+.02,w/2-.02,h0+.03,li,.1,true)]],legs(li,w/2-.2,d/2-.13,.95,1,.34)]);};
// the outer skin faces out by the volume rule, but the inside of the back must look at the sitter: the sheet is continuous, so one flip fits all

// ---------- wing chair with a carved frame and open arms
export const wing=(o={})=>li=>{const w=2.15,d=2.1,hs=1.45,h0=1.05,n=li?6:10,H=4.0,lean=h=>-d/2+.12-(h-h0)*.13;
 const half=t=>t<.42?lerp(.86,1.0,t/.42):t<.86?lerp(1.0,1.08,sin((t-.42)/.44*TAU/4)):1.08*Math.sqrt(Math.max(0,1-Math.pow((t-.86)/.14,2)*.55));
 const hgt=t=>lerp(1.2,H-.28,t);const out=[];for(let i=0;i<=n;i++)out.push([half(i/n),hgt(i/n)]);for(const [a,b] of li?[[.5,.24],[0,.28]]:[[.66,.05],[.45,.02],[.28,.12],[.14,.24],[0,.28]])out.push([a,H-.28+b]);
 const loop=[...out.map(p=>[p[0],p[1]]),...out.slice(0,-1).reverse().map(p=>[-p[0],p[1]])],B=(y,h,e)=>[lean(h)+e,y,h];
 const cloth=q=>{const m=[0,2.7];for(const [e0,e1,sg] of[[.12,.2,1],[-.06,-.1,-1]]){const R=[[1,e0*.4],[.93,e0],[.6,e1],[0,e1]].map(([s,e])=>loop.map(p=>B(lerp(m[0],p[0],s),lerp(m[1],p[1],s),e))),C=R.map(r=>[...r,r[0]]),k=q.fs.length;q.gridUV(C,(i,j)=>[C[i][j][1]/RW,(C[i][j][2]+.2)/RH]);q.face_to(k,[sg,0,0]);}
   // wings: from the back edge forwards
   for(const s of[-1,1]){const R=[];const m2=li?3:6;for(let i=0;i<=m2;i++){const t=i/m2,h=lerp(2.25,H-.42,t),dep=.72*Math.pow(sin(Math.PI*Math.min(1,.12+t*.8)),.7),y=s*(half((h-1.2)/(H-1.48))-.02);const row=[[0,0],[.5,.05],[1,.1]];R.push([...row.map(([u,b])=>[lean(h)+.08+dep*u,y+s*b*1.0+s*.05,h]),...row.slice().reverse().map(([u,b])=>[lean(h)+.12+dep*u*.98,y+s*b-s*.07,h])]);}const C=R.map(r=>[...r,r[0]]),k=q.fs.length;q.gridUV(C,(i,j)=>[C[i][j][0]/RW,C[i][j][2]/RH]);q.orient(k);
     const A=cr([[lean(2.3)+.2,s*1.06,2.32],[-.3,s*1.1,2.3],[.3,s*1.12,2.26]],li?1:3);q.tube(A,.085,li?4:7);}
   cush(q,-d/2+.12,d/2+.02,-w/2+.04,w/2-.04,h0,hs,li,{r:.24,puff:.12});};
 const wood=q=>{const nn=li?3:5;q.tube([...loop,loop[0]].map(p=>B(p[0],p[1],.03)),.062,nn,{normal:[1,0,0]});
   for(const s of[-1,1]){const E=[];for(let i=0;i<=(li?4:7);i++){const t=i/(li?4:7),h=lerp(2.2,H-.38,t),dep=.72*Math.pow(sin(Math.PI*Math.min(1,.12+t*.8)),.7);E.push([lean(h)+.1+dep,s*(half((h-1.2)/(H-1.48))+.11),h]);}q.tube(E,.05,nn,{normal:[0,1,0]});
     q.tube(cr([[lean(2.24)+.1,s*1.02,2.2],[-.3,s*1.1,2.2],[.42,s*1.13,2.18],[.62,s*1.1,2.02],[.5,s*1.05,1.75],[.62,s*1.0,1.4],[.84,s*.96,1.05]],li?1:3),.055,nn,{normal:[0,1,0]});if(!li)q.ball([.6,s*1.12,2.1],[.09,.075,.09],8,6);}
   rail(q,-d/2+.05,d/2+.02,-w/2+.04,w/2-.04,h0+.03,li,.13);};
 return merge([[['cloth',cloth,{tex:1,smooth:62}],['wood',wood]],legs(li,w/2-.16,d/2-.14,.98),li?[]:[['ornwood',q=>{const f=Object.assign((u,v,e)=>[lean(v)+.08+e*.6,u,v],{n:[1,0,0]});orn(q,f,'cmid',0,H-.32,{w:1.1,li:1});const g=Object.assign((u,v,e)=>[d/2+.04+e*.5,u,v],{n:[1,0,0]});orn(q,g,'cmid',0,.78,{w:.9,li:1});},{tex:1}]]]);};
// ---------- low chair with a rolled back and solid sides
export const lowchair=(o={})=>li=>{const w=2.3,d=2.35,h0=.62;return merge([[['cloth',q=>{cush(q,-d/2+.3,d/2,-w/2+.28,w/2-.28,h0,1.42,li,{r:.1,puff:.12});
   for(const s of[-1,1]){const y=s*(w/2-.15);cush(q,-d/2+.2,d/2-.02,y-.15,y+.15,h0,1.86,li,{r:.13,puff:.05,uv:p=>[p[0]/RW,p[2]/RH]});}
   const R=[];for(const [x,h,t] of li?[[-.7,h0,.3],[-.98,2.2,.26],[-1.3,3.0,.1]]:[[-.72,h0,.3],[-.78,1.3,.32],[-.9,1.9,.3],[-1.02,2.4,.27],[-1.18,2.8,.24],[-1.36,3.0,.2]])R.push(rr(x-t/2,x+t/2,-w/2+.02,w/2-.02,Math.min(.1,t*.45),li?1:2,(X)=>h+(X-x)*.35));skin(q,R,{uv:p=>[p[1]/RW,p[2]/RH]});roll(q,[-1.42,-w/2+.02,2.98],[-1.42,w/2-.02,2.98],.2,li);},{tex:1,smooth:62}],
  ['wood',q=>{q.box(-d/2+.18,d/2-.03,-w/2+.02,w/2-.02,h0-.1,h0+.01);}]],legs(li,w/2-.18,d/2-.2,.55,.9)]);};
// ---------- open back side chair
export const side=(o={})=>li=>{const n=li?10:20,w=1.65,d=1.6,h0=1.32,bx=h=>-d/2+.06-(h-1.4)*.16,E=(s)=>Array.from({length:n+1},(_,i)=>{const a=i/n*TAU,y=.78*sin(a)*(1-.12*Math.pow(cos(a),2)),z=2.45+.48*cos(a)*(1+.1*cos(2*a));return [bx(z),y*s,lerp(2.45,z,s)];});
 return merge([[['cloth',q=>{for(const [e,sg] of[[.06,1],[-.05,-1]]){const R=[E(.93),E(.6),E(0)].map((r,i)=>r.map(p=>[p[0]+e*(i?1.5:.4),p[1],p[2]])),k=q.fs.length;q.gridUV(R,(i,j)=>[R[i][j][1]/RW,(R[i][j][2]-.6)/RH]);q.face_to(k,[sg,0,0]);}cush(q,-d/2+.06,d/2,-w/2+.03,w/2-.03,h0,1.52,li,{r:.22,puff:.08});},{tex:1,smooth:62}],
  ['wood',q=>{q.tube(E(1),.055,li?3:7,{normal:[1,0,0]});for(const s of[-1,1])q.tube(cr([[bx(2.1),s*.62,2.1],[bx(1.8),s*.55,1.8],[bx(1.5),s*.66,1.45],[-d/2+.1,s*.7,1.2]],li?1:3),.055,li?3:6,{normal:[0,1,0]});rail(q,-d/2+.04,d/2+.02,-w/2+.02,w/2-.02,h0+.03,li,.1);}]],
  legs(li,w/2-.13,d/2-.12,1.22,.85),li?[]:[['ornwood',q=>{const f=Object.assign((u,v,e)=>[bx(v)+.05+e*.5,u,v],{n:[1,0,0]});orn(q,f,'cmid',0,2.83,{w:.65,li:1});},{tex:1}]]]);};
// ---------- settee with scroll arms, all cloth
export const sofa=(W=6.1)=>li=>{const w=W,d=2.55,h0=.78;return merge([[['cloth',q=>{const m=w/2-.42;for(const s of[-.5,.5])cush(q,-d/2+.45,d/2-.02,s*m-m/2,s*m+m/2,h0,1.45,li,{r:.1,puff:.13});
   for(const s of[-1,1]){const y=s*(w/2-.22);cush(q,-d/2+.1,d/2-.04,y-.17,y+.17,h0,2.05,li,{r:.07,puff:.02,uv:p=>[p[0]/RW,p[2]/RH]});roll(q,[-d/2+.1,s*(w/2-.16),2.12],[d/2-.02,s*(w/2-.16),2.12],.27,li);}
   const R=[];for(const [x,h,t] of li?[[-.95,h0,.34],[-1.08,2.2,.28]]:[[-.93,h0,.36],[-.95,1.5,.38],[-1.03,2.0,.32],[-1.1,2.22,.26]])R.push(rr(x-t/2,x+t/2,-w/2+.12,w/2-.12,.1,li?1:2,h));skin(q,R,{uv:p=>[p[1]/RW,p[2]/RH]});roll(q,[-1.16,-w/2+.1,2.2],[-1.16,w/2-.1,2.2],.25,li);},{tex:1,smooth:62}],
   ['wood',q=>{const k=q.fs.length;q.box(-d/2+.12,d/2-.04,-w/2+.06,w/2-.06,h0-.12,h0+.01);q.orient(k);cab(q,d/2-.2,0,0,.68,li,.95);}]],legs(li,w/2-.25,d/2-.2,.68,1)]);};
// ---------- settee with a high shaped back in a carved frame
export const highsofa=(W=6.1)=>li=>{const w=W,d=2.4,h0=1.0,n=li?10:20,bx=h=>-d/2+.2-(h-1.4)*.12,top=y=>{const u=Math.abs(y)/(w/2);return 3.15+.38*Math.pow(cos(Math.min(1,u*1.9)*TAU/4),2)+.18*Math.pow(sin(Math.min(1,Math.max(0,(u-.45)/.55))*Math.PI),2)-.75*Math.pow(Math.max(0,(u-.86)/.14),2);};
 const Y=Array.from({length:n+1},(_,i)=>lerp(-w/2+.08,w/2-.08,i/n));return merge([[['cloth',q=>{for(const [e,sg] of[[.18,1],[-.06,-1]]){const T=li?[0,1]:[0,.3,.75,.93,1],R=T.map(t=>Y.map(y=>{const h=lerp(1.2,top(y)-.05,t);return [bx(h)+e*(t>.95?.35:1),y,h];})),k=q.fs.length;q.gridUV(R,(i,j)=>[R[i][j][1]/RW,(R[i][j][2]+.1)/RH]);q.face_to(k,[sg,0,0]);}
   cush(q,-d/2+.25,d/2,-w/2+.12,w/2-.12,h0,1.46,li,{r:.2,puff:.13});for(const s of[-1,1])q.tube([[-.55,s*(w/2-.05),2.2],[.35,s*(w/2-.02),2.17]],.095,li?4:7);},{tex:1,smooth:62}],
   ['wood',q=>{q.tube([[bx(1.1),Y[0],1.1],...Y.map(y=>[bx(top(y))+.05,y,top(y)]),[bx(1.1),Y[n],1.1]],.07,li?3:6,{normal:[1,0,0]});for(const s of[-1,1])q.tube(cr([[bx(2.4)+.05,s*(w/2-.08),2.3],[-.5,s*(w/2-.04),2.12],[.45,s*(w/2),2.08],[.72,s*(w/2-.03),1.9],[.55,s*(w/2-.07),1.6],[.7,s*(w/2-.1),1.3],[.95,s*(w/2-.14),1.02]],li?1:3),.062,li?3:5,{normal:[0,1,0]});rail(q,-d/2+.1,d/2+.02,-w/2+.05,w/2-.05,h0+.03,li,.13);cab(q,d/2-.13,0,0,.9,li);}]],
   legs(li,w/2-.2,d/2-.14,.92),li?[]:[['ornwood',q=>{const f=Object.assign((u,v,e)=>[bx(v)+.08+e*.6,u,v],{n:[1,0,0]});orn(q,f,'crest',0,2.95,{w:1.9});for(const s of[-1,1])orn(q,f,'cmid',s*(w*.31),3.12,{w:1.1,li:1});const g=Object.assign((u,v,e)=>[d/2+.04+e*.5,u,v],{n:[1,0,0]});for(const s of[-1,1])orn(q,g,'cmid',s*w*.24,.76,{w:1.0,li:1});},{tex:1}]]]);};
// ---------- loose cushion leaning in the corner of a settee
// Pinch the seam, let the two faces bulge independently, and take the piping round the same edge.
const pillow0=li=>{
 const n=li?6:11,at=(i,j,sg=1)=>{
  const u=i/n*2-1,v=j/n*2-1,du=1-u*u,dv=1-v*v,fill=Math.pow(Math.max(0,du*dv),.45);
  const crease=(.035*cos(15*u+2*v)*dv**3+.035*sin(16*v-3*u)*du**3)*(1-fill);
  const x=.05*(v*v-u*u)+sg*fill*((sg>0?.48:.35)-crease-.055*sin(4*u+v)*sin(3*v));
  return [x,v*(.79-.09*u*u)+.025*sin(2*u),u*(.68-.078*v*v)+.04*v*v-.035*dv*du];
 };
 return [['net',q=>{for(const sg of[1,-1]){const k=q.fs.length;
  q.gridUV(Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>at(i,j,sg))),(i,j)=>[j/n*2.8,i/n*2.4]);
  q.face_to(k,[sg,0,0]);}},{tex:1,smooth:76}],
 ['cord',q=>{const P=[];for(const f of[t=>at(t,0),t=>at(n,t),t=>at(n-t,n),t=>at(0,n-t)])for(let t=0;t<n;t+=li?2:1)P.push(f(t));q.tube([...P,P[0]],.025,li?3:6,{normal:[1,0,0]});}]];
};
const tilt=(b,f)=>(q,li)=>{const k=q.pos.length;b(q,li);for(let i=k;i<q.pos.length;i++)q.pos[i]=f(q.pos[i]);};export {tilt};
export const pillow=li=>pillow0(li).map(([m,b,o])=>[m,tilt(b,([x,y,z])=>{const c=.87,s=.493,Y=y*c-z*s,Z=y*s+z*c,a=.82;return [x*cos(a)-Z*sin(a),Y,x*sin(a)+Z*cos(a)];}),o]);
// ---------- tables
const edge=(H,ax)=>[[-.09,H-.13],[-.01,H-.125],[.0,H-.1],[-.03,H-.07],[.0,H-.045],[0,H-.02],[-.02,H]];
export const table=(L,D,H=2.42,o={})=>li=>{const x=D/2,y=L/2,rnd=(i,h)=>rr(-x+i,x-i,-y+i,y-i,Math.max(.03,.2-i*.4),li?2:5,h);return merge([[['wood',q=>{const k=q.fs.length,E=li?[[-.03,H-.12],[0,H-.1],[0,H]]:edge(H);q.grid(E.map(p=>rnd(-p[0],p[1])),{closeJ:true});q.poly(rnd(.03,H-.13));q.orient(k);const k2=q.fs.length;q.grid([rnd(.02,H),rnd(o.baize?.2:.01,H)],{closeJ:true});if(!o.baize)q.poly(rnd(.01,H));q.face_to(k2,[0,0,1]);
    rail(q,-x+.14,x-.14,-y+.14,y-.14,H-.12,li,.2);}],...(o.baize?[['baize9',q=>{const k=q.fs.length;q.poly(rnd(.2,H-.004));q.face_to(k,[0,0,1]);}],['brass',q=>{if(li)return;const k=q.fs.length;q.grid([rnd(.18,H+.003),rnd(.21,H+.003)],{closeJ:true});q.face_to(k,[0,0,1]);}]]:[])],
   legs(li,y-.22,x-.22,H-.2,1.12),li?[]:[['ornwood',q=>{for(const [a,s] of[[0,x],[1,y],[2,x],[3,y]]){const t=a*TAU/4,c=cos(t),e=sin(t),f=Object.assign((u,v,z)=>[c*(s-.12+z*.7)-e*u,e*(s-.12+z*.7)+c*u,v],{n:[c,e,0]});orn(q,f,'apr',0,H-.62,{w:Math.min(1.7,(a%2?D:L)*.56),h:.46,li:1});}},{tex:1}]]]);};
export const oval=(L,D,H=2.42,o={})=>li=>{const n=li?16:48,E=(i,h)=>Array.from({length:n},(_,j)=>[(D/2-i)*cos(j/n*TAU),(L/2-i)*sin(j/n*TAU),h]),A=[.62,Math.PI-.62,Math.PI+.62,-.62].map(a=>[(D/2-.3)*cos(a),(L/2-.3)*sin(a),Math.atan2(sin(a)*L,cos(a)*D)]);
 return merge([[['wood',q=>{let k=q.fs.length;q.grid((li?[[-.02,H-.12],[0,H]]:edge(H)).map(p=>E(-p[0],p[1])),{closeJ:true});q.poly(E(.03,H-.13));q.orient(k);k=q.fs.length;q.poly(E(.02,H));q.face_to(k,[0,0,1]);
    k=q.fs.length;const low=j=>{const a=j/n*TAU;let m=9;for(const t of[.62,Math.PI-.62,Math.PI+.62,-.62]){let e=Math.abs(((a-t)%TAU+TAU*1.5)%TAU-TAU/2);m=Math.min(m,e);}return H-.55+.2*Math.min(1,m/.5)-.07*Math.pow(Math.max(0,cos(m*3)),3);};q.grid([E(.24,0).map((p,j)=>[p[0],p[1],low(j)]),E(.2,0).map((p,j)=>[p[0],p[1],low(j)+.03]),E(.2,H-.12)],{closeJ:true});q.orient(k);if(!li){k=q.fs.length;q.grid([E(.24,0).map((p,j)=>[p[0],p[1],low(j)]),E(.26,H-.12)],{closeJ:true});q.orient(k);inward(q,k);}
    for(const [x,y,a] of A)cab(q,x,y,a,H-.12,li,1.2);
    // H1546: each stretcher leaves the leg as a scroll, dips, and meets a flat arch in the middle
    if(o.stretch)for(const s of[1,-1]){const L_=(t,h)=>[A[0][0]*t,s*A[0][1]*t,h];for(const e of[1,-1])q.tube(cr([L_(e*.99,1.08),L_(e*.93,.82),L_(e*.78,.6),L_(e*.6,.55),L_(e*.52,.66),L_(e*.58,.72)],li?1:4),.045,li?3:6);q.tube(cr([L_(-.6,.5),L_(-.32,.72),L_(0,.8),L_(.32,.72),L_(.6,.5)],li?1:4),.06,li?3:6);}}]],
   li?[]:[[o.stretch?'orngilt':'ornwood',q=>{for(const [x,y,a] of A)knee(q,x,y,a,H-.14,1.15);const g=(j,w,h)=>{const r0=j*TAU/4,c=cos(r0),s=sin(r0);const f=Object.assign((u,v,z)=>{const R=Math.abs(c)>.5?L/2:D/2,t=u/R,rx=D/2-.2+z*.7,ry=L/2-.2+z*.7,a=r0+t;return [rx*cos(a),ry*sin(a),v];},{n:[c,s,0]});orn(q,f,'apr',0,H-.5,{w,li:1});};if(!o.stretch)for(const j of[0,1,2,3])g(j,1.3);else{for(const j of[1,3])g(j,.7);for(const t of[.62,Math.PI-.62,Math.PI+.62,-.62]){const X=D/2-.2,Y=L/2-.2,R=Math.hypot(X*sin(t),Y*cos(t)),f=Object.assign((q1,v,z)=>{const a=t+q1/R;return [(X+z*.7+.02)*cos(a),(Y+z*.7+.02)*sin(a),v];},{n:un([cos(t)/X,sin(t)/Y,0])});orn(q,f,'apr',0,H-.52,{w:1.6,li:1});}}},{tex:1}]]]);};
// table lamp with a pleated shade
export const tlamp=li=>[['brass',q=>{const k=li?6:18;q.lathe([[0,0],[.26,.01],[.27,.05],[.2,.09],[.07,.14],[.055,.3],[.09,.42],[.05,.55],[.04,.95],[0,.96]],[0,0,0],k);}],['shade',q=>{const k=li?8:24;const f=q.fs.length;q.lathe([[.5,.78],[.17,1.28]],[0,0,0],k);q.face_to(f,[0,0,1]);const f2=q.fs.length;q.lathe([[.49,.78],[.165,1.275]],[0,0,0],k);inward(q,f2);}]];
// ---------- wall bracket with three lights, drawn over photograph H1546 (bracket beside the port mirror). out of the wall along x, h 0 = middle.
// u, v are picture points of the enlarged photograph: 590 to the foot along the wall, 726 upwards. o.candle: length of a candle under the flame
const BR=(u,v,x)=>[x,(u-480)/590,.75-(v-70)/726];
export const CUPS=[[.44,-.55,.42],[.52,.03,.485],[.44,.55,.42]];
export const bracket=(o={})=>li=>{const cd=o.candle||0;return [['gilt',q=>{const T=(P,r0,r1,m=.5,k=5,st=3)=>{const L=P.map(p=>BR(...p)),n=un(cross3(sub3(L[L.length-1],L[0]),[1,0,.01]));q.tube(li?[L[0],...L.slice(1,-1).filter((_,i)=>i%2===1),L[L.length-1]]:cr(L,st),t=>lerp(r0,r1,t)+Math.abs(r0+r1)*.35*sin(Math.PI*t)*m,li?3:k,{normal:n});};
   // the two arms and their stems
   T([[480,570,.13],[400,592,.19],[335,652,.29],[262,688,.37],[190,655,.42],[155,585,.44],[155,480,.44]],.05,.026,.5,6);T([[455,705,.11],[540,690,.18],[620,716,.29],[700,680,.38],[752,605,.43],[765,535,.44],[803,482,.44]],.045,.026,.5,6);
   // body: a tall S up to the middle light, a C over it, the tail with two strands
   T([[372,728,.1],[445,708,.2],[512,655,.25],[530,590,.25],[505,520,.24],[498,460,.36],[498,418,.5]],.036,.04,.8,6);T([[350,700,.08],[392,625,.14],[402,560,.2],[425,490,.3],[470,440,.44]],.03,.03,.7);
   T([[520,690,.13],[478,770,.17],[446,850,.15],[436,930,.12],[462,1015,.09],[494,1080,.08],[482,1145,.09]],.05,.022,.7,6);T([[352,740,.08],[400,790,.13],[424,860,.12],[404,920,.09],[418,985,.07],[455,1040,.06]],.03,.014,.6);
   if(!li){T([[545,730,.13],[500,820,.13],[482,900,.1],[490,965,.08],[514,1000,.1]],.022,.012,.6,4);T([[215,548,.42],[182,582,.4],[200,640,.39],[260,672,.35]],.008,.018,.3,4,2);T([[716,548,.44],[748,574,.43],[752,602,.42]],.008,.014,.3,4,2);T([[352,760,.09],[395,790,.17],[448,785,.2]],.02,.02,.4,4,2);
    for(const [u,v,x,r] of[[160,652,.43,.022],[765,655,.41,.02],[512,850,.14,.022],[488,1088,.1,.03],[372,730,.14,.035],[545,640,.24,.026]])q.ball(BR(u,v,x),[r,r,r*1.15],5,4);}
   q.lathe(li?[[0,-.06],[.09,0],[0,.06]]:[[0,-.1],[.07,-.08],[.1,0],[.07,.08],[0,.1]],[.03,-.02,.02],li?4:8);{const k=q.fs.length;q.box(-.02,.12,-.06,.03,-.04,.05);q.orient(k);}
   // cups with a rim, and a ragged leaf plate under each
   for(const [c,[x,y,z]] of CUPS.entries()){q.lathe(li?[[.03,z-.2],[.075,z-.1],[.1,z],[0,z]]:[[.035,z-.23],[.035,z-.2],[.03,z-.18],[.062,z-.15],[.078,z-.1],[.066,z-.04],[.104,z],[.092,z+.006],[0,z-.004]],[x,y,0],li?6:10);
    const pl=z-.19,N=li?0:5;q.lathe([[0,pl-.03],[.05,pl-.02],[.085,pl],[0,pl+.012]],[x,y,0],li?5:9);for(let i=0;i<N;i++){const a=i/N*TAU+c*.7+.3,l=.13+.055*((i*7+c*3)%3),ca=cos(a),sa=sin(a),W=[[.05,.045,0],[.05+l*.45,.05,.022],[.05+l*.8,.024,.0],[.05+l,.004,-.045]];for(const d of[0,-.012]){const k=q.fs.length;q.grid(W.map(([r,w,h])=>[-1,0,1].map(e=>[x+ca*r-sa*w*e,y+sa*r+ca*w*e,pl+h+d+(e?.012:0)])));q.face_to(k,[0,0,d?-1:1]);}}}}],
  ...(cd?[['candle',q=>{for(const [x,y,z] of CUPS)q.lathe([[.045,z-.01],[.045,z+cd],[0,z+cd]],[x,y,0],li?5:9);}]]:[]),
  ['bulb',q=>{for(const [x,y,z] of CUPS){const b=z+cd-.005;q.lathe(li?[[.05,b],[.075,b+.09],[0,b+.255]]:[[.034,b],[.062,b+.035],[.077,b+.085],[.066,b+.145],[.036,b+.205],[.012,b+.245],[0,b+.255]],[x,y,0],li?5:9);}}]];};
export const sconce=bracket(),candles=bracket({candle:.26});
const sub3=(a,b)=>a.map((v,i)=>v-b[i]),cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// ---------- ceiling bowl with ribs, h = 0 at the ceiling
const bowlP=[[.03,-1.12],[.16,-1.1],[.42,-1.02],[.7,-.86],[.88,-.64],[.93,-.45]];
export const bowl=li=>[['glass',q=>{const m=li?1:4,n=8*m;q.grid((li?bowlP.filter((_,i)=>i%2===1):bowlP).map(([r,z])=>Array.from({length:n},(_,j)=>{const a=j/n*TAU,R=r*(1+.09*Math.abs(sin(j/m*Math.PI)));return [R*cos(a),R*sin(a),z];})),{closeJ:true});}],['gilt',q=>{const k=li?8:20;q.lathe([[0,-.02],[.3,-.03],[.34,-.01],[.32,0]].reverse(),[0,0,0],k);q.lathe([[.9,-.47],[.99,-.46],[1.0,-.38],[.93,-.34],[.9,-.4]],[0,0,0],k);
   for(let i=0;i<8;i++){const a=i/8*TAU,c=cos(a),s=sin(a);q.tube((li?[bowlP[0],bowlP[3],bowlP[5]]:bowlP).map(p=>[c*(p[0]+.015),s*(p[0]+.015),p[1]-.01]),.032,3,{normal:[-s,c,0]});if(!(i%2)||li)q.tube([[c*.93,s*.93,-.4],[c*.62,s*.62,-.2],[c*.25,s*.25,-.03]],.022,3);if(!li)q.ball([c*.98,s*.98,-.3],[.05,.05,.07],6,4);}
   q.lathe([[0,-1.34],[.04,-1.32],[.07,-1.25],[.03,-1.18],[.1,-1.13],[.05,-1.09]],[0,0,0],li?5:12);}]];
// ---------- the electrolier over the middle, h = 0 at the ceiling, long axis along x. Photograph H1546 (Olympic).
// Measured: crown 1.70 x 1.00, 16 shades on an oval 3.19 x 2.35 at -1.56, dark ring 1.75 x 1.01 at -1.99, small bowl .62 x .38 at -2.2
export const electrolier=li=>{const N=16,p=(a,b,t,z)=>[a*cos(t),b*sin(t),z],T=i=>i/N*TAU+.01,oval=(a,b,z,n)=>Array.from({length:n+1},(_,i)=>p(a,b,i/n*TAU,z)),nk=li?16:48;
 const swag=(q,A,B,dip,r)=>{const m=li?2:6;q.tube(Array.from({length:m+1},(_,i)=>{const t=i/m;return A.map((v,k)=>lerp(v,B[k],t)-(k===2?dip*4*t*(1-t):0));}),r*(li?1.6:1.05),li?3:4,{normal:[0,0,1]});};
 const G1=[[2.85,2.02,-1.1],[2.72,1.88,-1.42],[2.45,1.62,-1.7],[2.1,1.3,-1.89],[1.75,1.01,-1.99]],G2=[[1.75,1.01,-1.99],[1.38,.78,-2.12],[1.0,.57,-2.18],[.62,.38,-2.2]],G3=[[.62,.38,-2.2],[.54,.33,-2.36],[.33,.2,-2.46],[.02,.02,-2.5]],SH=[3.19,2.35,-1.56];
 return [['gilt',q=>{let k=q.fs.length;q.grid([[0,0],[.02,-.06],[-.03,-.15],[-.08,-.26],[-.18,-.3],[-.27,-.24],[-.28,0]].filter((_,i)=>!li||i%2===0).map(([d,z])=>Array.from({length:nk},(_,i)=>p(1.7+d,1+d,i/nk*TAU,z))),{closeJ:true});q.orient(k);
   if(!li)for(let i=0;i<32;i++){const t=(i+.5)/32*TAU;q.ball(p(1.67,.97,t,-.18),[.075,.075,.05],6,3);}
   q.tube(oval(2.85,2.02,-1.08,nk),.05,li?3:5,{normal:[0,0,1]});q.tube(oval(1.75,1.01,-1.99,nk),.06,li?3:5,{normal:[0,0,1]});q.tube(oval(.62,.38,-2.2,li?10:28),.045,li?3:5,{normal:[0,0,1]});
   for(let i=0;i<N;i++){const t=T(i),c=cos(t),s=sin(t),w=[-s,c,0];const rib=G=>(li?[G[0],G[G.length>>1],G[G.length-1]]:G).map(g=>p(g[0]+.02,g[1]+.02,t,g[2]-.015));
     q.tube(rib(G1),.038,3,{normal:w});if(i%2===0)q.tube(rib(G2),.028,3,{normal:w});
     // flat strips from the crown to the bowl
     if(!li||i%2===0)q.tube(li?[p(1.5,.82,t,-.2),p(2.7,1.9,t,-1.1)]:cr([p(1.5,.82,t,-.2),p(1.56,.92,t,-.62),p(1.9,1.25,t,-1.0),p(2.7,1.9,t,-1.12)],2),.03,3,{normal:w});
     // open loop with a finial over each shade
     const at=(d,v,z)=>[(2.88+d)*c-s*v,(2.05+d)*s+c*v,z],m=li?5:12;q.tube(Array.from({length:m+1},(_,j)=>{const a=j/m*TAU;return at(0,.2*sin(a),-.79-.23*cos(a));}),.036,li?3:4,{normal:[c,s,0]});q.tube([at(0,0,-1.1),at(0,0,-1.0)],.05,li?3:5,{normal:w});q.tube([at(0,0,-.58),at(0,0,-.46)],.03,3,{normal:w});if(!li){q.ball(at(0,0,-.43),[.07,.07,.09],6,4);for(const e of[-1,1]){q.ball(at(.02,e*.2,-.68),[.05,.06,.08],5,3);q.ball(at(.02,e*.17,-.95),[.05,.07,.06],5,3);}}
     const x=SH[0]*c,y=SH[1]*s;q.tube([at(.02,0,-1.1),[lerp(at(.02,0,0)[0],x,.6),lerp(at(.02,0,0)[1],y,.6),-1.2],[x,y,-1.45]],.028,3,{normal:w});q.ball([x,y,SH[2]-.35],[.045,.045,.07],li?4:6,li?2:4);}}],
  ['glass',q=>{const m=li?1:4,n=N*m;for(const [G,b] of[[G1,.06],[G2,.03],[G3,0]]){const H_=li?[G[0],G[G.length>>1],G[G.length-1]]:G;q.grid(H_.map((g,i)=>Array.from({length:n},(_,j)=>{const e=b*Math.abs(sin(j/m*Math.PI))*(i&&i<H_.length-1?1:.3);return p(g[0]+e,g[1]+e,T(j/m),g[2]-e*.8);})),{closeJ:true});}
   for(let i=0;i<N;i++){const x=SH[0]*cos(T(i)),y=SH[1]*sin(T(i)),k=li?6:16,R=li?[[.07,-.3],[.27,-.02],[.36,.28]]:[[.06,-.3],[.18,-.24],[.255,-.1],[.28,.08],[.31,.2],[.375,.3]];q.grid(R.map(([r,z],l)=>Array.from({length:k},(_,j)=>{const a=j/k*TAU,v=!li&&l>3?cos(a*8)*(l-3)*.016:0;return [x+(r+v)*cos(a),y+(r+v)*sin(a),SH[2]+z-v];})),{closeJ:true});}
   q.ball([0,0,-2.72],[.1,.1,.11],li?5:10,li?3:6);}],
  ['bead',q=>{for(let i=0;i<N;i++){const a=T(i),b=T(i+1);swag(q,p(2.9,2.07,a,-.86),p(2.9,2.07,b,-.86),.26,.034);if(!li||i%2===0)swag(q,p(1.66,.96,a,-.28),p(1.66,.96,T(i+(li?2:1)),-.28),.26,.03);if(!li){swag(q,p(1.77,1.03,a,-2.02),p(1.77,1.03,b,-2.02),.21,.026);q.ball(p(1.77,1.03,a,-2.16),[.035,.035,.1],5,3);}}
   q.tube([[0,0,-2.5],[0,0,-2.64]],.02,3,{normal:[1,0,0]});}]];};
