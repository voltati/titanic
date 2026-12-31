// SPDX-License-Identifier: GPL-3.0-or-later
// Repeated parts, built once at the origin (feet) and shared by every placement.
const PI=Math.PI, TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
const spiral=(cx,cy,r0,r1,a0,turns,n=20)=>Array.from({length:n+1},(_,i)=>{const t=i/n,r=r0+(r1-r0)*t,a=a0+turns*TAU*t;return [cx+r*cos(a),cy+r*sin(a)];});
const oval=(cx,cy,a,b,n=12)=>Array.from({length:n+1},(_,i)=>[cx+a*cos(i/n*TAU),cy+b*sin(i/n*TAU)]);
// smooth curve through control points (Catmull-Rom), k steps per span
const cr=(P,k=5,closed)=>{const n=P.length,at=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))],R=[];for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let q=0;q<k;q++){const t=q/k;R.push(b.map((_,z)=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t*t+(3*b[z]-a[z]-3*c[z]+d[z])*t*t*t)));}}R.push(at(closed?0:n-1).slice());return R;};
const un=v=>{const l=Math.hypot(...v)||1;return v.map(t=>t/l);},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// solid leaf or petal along a spine: S side direction, w(t) half width, th thickness of the midrib
function leafy(g,P,S,w,th){const n=P.length,R=P.map((p,i)=>{const t=un([0,1,2].map(k=>P[Math.min(n-1,i+1)][k]-P[Math.max(0,i-1)][k])),N=un(crs(t,S)),q=w(i/(n-1));return [p.map((v,k)=>v-S[k]*q),p.map((v,k)=>v+N[k]*th),p.map((v,k)=>v+S[k]*q),p.map((v,k)=>v-N[k]*th*.5)];});
  const f0=g.fs.length;g.grid(R,{closeJ:true});return g.orient(f0);}
// broad carved leaf: spine P, side S, half width w(t), cupped and lobed. Closed, with a plain back
function acan(g,P,S,w,o={}){if(o.eco){leafy(g,P.filter((q,i)=>i%2===0||i===P.length-1),S,w,(o.th||.03)*1.2);return g;}const n=P.length,lob=o.lob||4,th=o.th||.03,cup=o.cup||0,R=P.map((p,i)=>{const T=un([0,1,2].map(k=>P[Math.min(n-1,i+1)][k]-P[Math.max(0,i-1)][k])),N=un(crs(T,S)),t=i/(n-1),q=w(t)*(1-.2*Math.pow(Math.abs(cos(t*PI*lob)),4)),at=(x,z)=>p.map((v,k)=>v+S[k]*q*x+N[k]*z);
   return [at(-1,cup*q),at(-.12,th*.5),at(0,th*1.25),at(.12,th*.5),at(1,cup*q),at(0,-th*.5)];});const f0=g.fs.length;g.grid(R,{closeJ:true});return g.orient(f0);}
// iron and bronze panel in a frame L long, H high. f(s,t)->[u,y,h]. iron, bronze (relief), o.br2 (plain modelled bronze), o.oak (frame): G
export function panel(iron,br,f,L,H,o={}){
  const m=p=>p.map(q=>f(q[0],q[1])),A=f(0,0),B=f(L,0),Nat=s=>{const a=f(Math.max(0,s-.1),0),b=f(Math.min(L,s+.1),0),x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return [-y/l,x/l,0];},N=(()=>{const x=B[0]-A[0],y=B[1]-A[1],l=Math.hypot(x,y);return [-y/l,x/l,0];})();
  const K=o.eco?2:3,ec=o.eco?.38:.62,T=(p,r=.026,k=o.eco?3:4)=>iron.tube(m(p),r,k,{normal:N});
  const nL=o.straight?1:Math.max(3,Math.round(L/(o.eco?.8:.5))),seg=(a,b,n=1)=>Array.from({length:n+1},(_,i)=>[lp(a[0],b[0],i/n),lp(a[1],b[1],i/n)]);
  if(o.light){for(const t of[.05,H-.05])T(seg([0,t],[L,t],nL),.036);for(let s=.35;s<L;s+=.7)T(seg([s,.05],[s,H-.05]),.03,3);T(oval(L/2,H/2,.24*H,.36*H,8),.035,3);return;}
  // stepped wood mould on all four sides of the opening, both faces
  if(o.oak){const S=[[.012,.148],[.03,.15],[.042,.128],[.05,.108],[.072,.104],[.08,.075],[.098,.05]],P=o.eco?[S[0],S[2],S[4],S[6]]:S,pr=[...P,...P.slice().reverse().map(q=>[q[0],-q[1]])],lp_=[...seg([0,0],[L,0],nL),...seg([L,H],[0,H],nL)],f0=o.oak.fs.length;o.oak.ring(lp_,pr,(a,b,t)=>{const q=f(a,b),n=Nat(a);return [q[0]+n[0]*t,q[1]+n[1]*t,q[2]];});o.oak.orient(f0,f(L/2,H*3));}
  const b2=o.br2,med=(id,s,t,w,h,nx,ny,dep)=>{for(const e of[1,-1])o.relief(br,id,(x,y,z)=>{const q=f(s+e*x,t+y);return [q[0]+N[0]*e*(z*dep+.015),q[1]+N[1]*e*(z*dep+.015),q[2]];},w,h,Math.round(Math.max(o.eco?14:12,2*(nx+ny))*ec),Math.max(2,Math.round(ny*.5*ec)),N.map(v=>v*e),{disc:1});};
  const loop=(s,t,a,b,r,n)=>T(oval(s,t,a,b,Math.max(n<=10?5:9,Math.round(n*ec))),r),dot=(s,t,r=.035)=>{const q=f(s,t);iron.ball(q,[r,r,r],4,3);};
  const e0=.12,yi=.15*H,yo=.085*H,q_=.075*H,ros=(s,t,r=.058*H)=>med('ros',s,t,2.3*r,2.3*r,3,3,.5);
  // iron line inside the frame. It steps outwards in a small square round every rosette of the list
  const line=S=>{for(const [y,z] of[[yi,yo],[H-yi,H-yo]]){const l=[[e0,y]];for(const s of S)if(s-q_>e0&&s+q_<L-e0)l.push([s-q_,y],[s-q_,z],[s+q_,z],[s+q_,y]);l.push([L-e0,y]);
      const l2=[];for(let i=0;i+1<l.length;i++){const k=o.straight?1:Math.max(1,Math.round(Math.abs(l[i+1][0]-l[i][0])/.5));l2.push(...seg(l[i],l[i+1],k).slice(0,-1));}l2.push(l[l.length-1]);T(l2,.015);
      for(const s of S)if(s-q_>e0&&s+q_<L-e0){T(seg([s,z],[s,z<H/2?.05:H-.05]),.02);const r=q_*.93;T([[s-r,y-r],[s+r,y-r],[s+r,y+r],[s-r,y+r],[s-r,y-r]],.015);}}
    for(const s of[e0,L-e0]){T(seg([s,yi],[s,H-yi]),.015);T(seg([s,H/2],[s<L/2?.05:L-.05,H/2]),.02);}};
  const bars=s=>{T(seg([s,yo],[s,H-yo]),.022);ros(s,yi);ros(s,H-yi);};
  const mask=(s,a,b,n=30)=>{loop(s,H/2,a,b,.03,n);loop(s,H/2,a*.76,b*.82,.016,n);med('med',s,H/2,a*1.24,b*1.42,7,8,.6);for(const [x,y] of[[0,1],[0,-1],[1,0],[-1,0]]){loop(s+x*a*1.13,H/2+y*b*1.08,.028*H,.03*H,.013,8);}};
  if(L<2*H){const S=L>.8?[.17*H+e0,L-.17*H-e0]:[];if(L>1.35*H){for(const g of[-1,1]){const c=L/2+g*(L/2+.1*H)*.62,r=Math.min(.16*H,(L/2-.42*H)*.8);if(r>.05)T(cr([[c+g*r,.18*H],[c-g*r*.6,.24*H],[c-g*r,.38*H],[c,.5*H],[c+g*r,.64*H],[c+g*r*.6,.78*H],[c-g*r*.4,.82*H],[c-g*r*.5,.72*H],[c,.7*H]],K));}}
    line(S);S.forEach(bars);mask(L/2,Math.min(.2*H,L*.22),.31*H);for(const t of[yi,H-yi])if(L<=.8)ros(L/2,t);return;}
  const key=o.end==='key',fr=g=>key&&o.free!==g,m0=fr(-1)?.52*H:.17*H,m1=fr(1)?.52*H:.17*H,c=key?(L+m0-m1)/2:L/2,long=!key&&L/2>1.52*H,W=key?Math.max(.85*H,(L-m0-m1)/2):long?L/2/1.78:Math.min(L/2-.3*H,1.3*H),S=[];mask(c,.19*H,.34*H,36);
  for(const g of[-1,1]){const P=l=>cr(l.map(p=>[c+g*p[0]*W,(.06+.88*p[1])*H]),K);
    // two curves that wind into volutes with round ends
    T(P([[.235,.92],[.36,.475],[.457,.29],[.555,.16],[.75,.07],[.877,.11],[.945,.27],[.945,.42],[.877,.56],[.75,.54],[.70,.44],[.75,.32],[.83,.31],[.85,.38],[.80,.41]]),t=>.024-.008*t);dot(c+g*.80*W,(.06+.88*.41)*H,.045);
    T(P([[.84,.80],[.78,.79],[.79,.69],[.86,.665],[.945,.79],[.84,.965],[.7,.96],[.6,.87],[.555,.62],[.6,.40],[.75,.22],[.91,.25]]),t=>.014+.01*Math.min(1,2*t));dot(c+g*.83*W,(.06+.88*.79)*H,.04);
    T(P([[.37,.87],[.32,.86],[.325,.79],[.38,.77],[.43,.86],[.395,.955],[.52,.84],[.555,.6]]),.02);dot(c+g*.36*W,(.06+.88*.85)*H,.03);
    // square key at the foot beside the middle
    T([[.44,.03],[.44,.21],[.23,.21],[.23,.09],[.36,.09],[.36,.155],[.29,.155]].map(p=>[c+g*p[0]*W,(.05+.9*p[1])*H]),.02);
    if(b2){// garland of buds and leaves on a flat core, with a tassel at its end
      const G1=cr([[.13,.9],[.225,.8],[.33,.55],[.40,.36],[.5,.2]].map(p=>[c+g*p[0]*W,p[1]*H]),6),nh=o.eco?6:11,k=o.eco?4:6,D=[0];for(let i=1;i<G1.length;i++)D.push(D[i-1]+Math.hypot(G1[i][0]-G1[i-1][0],G1[i][1]-G1[i-1][1]));const tot=D[D.length-1];
      const at=t=>{const s=Math.min(.9999,t)*tot;let i=1;while(D[i]<s)i++;const q=(s-D[i-1])/(D[i]-D[i-1]),a=G1[i-1],d=G1[i],l=Math.hypot(d[0]-a[0],d[1]-a[1]);return [lp(a[0],d[0],q),lp(a[1],d[1],q),(d[0]-a[0])/l,(d[1]-a[1])/l];};
      const ringAt=(t,w,wave)=>{const [s,y,dx,dy]=at(t);return Array.from({length:k},(_,j)=>{const v=j/k*TAU,q=w*(wave&&j%2?.78:1),e=q*cos(v),z=q*.72*sin(v),P=f(s-dy*e,y+dx*e);return [P[0]+N[0]*z,P[1]+N[1]*z,P[2]];});};
      const rows=[];for(let i=0;i<nh;i++){const t0=i/nh,t1=(i+1)/nh,w=(.03+.034*Math.pow((i+1)/nh,1.4))*H;rows.push(ringAt(t0,w*.42),ringAt(lp(t0,t1,.55),w*.95),ringAt(lp(t0,t1,.96),w*1.12,!o.eco));}
      {const f0=b2.fs.length;b2.grid(rows,{closeJ:true});b2.poly(rows[0]);b2.poly(rows[rows.length-1]);b2.orient(f0);const [s,y]=at(1),e=G1[G1.length-1];if(!o.eco){const q=f(s,y);b2.ball(q,[.05*H,.05*H,.055*H],8,5);b2.tube([q,f(e[0]+g*.05*H,e[1]-.1*H)],t=>.022*H+.02*H*t,6,{normal:N});}}}
    S.push(c+g*W);
    if(key&&!fr(g))continue;
    if(key){const s=((g>0?L:0)+c+g*W)/2,a=Math.min(.17*H,.52*H*.34),b=a*.42,t0=.2*H,t1=.8*H,d=.1*H;
      T([[-a,t1],[a,t1],[a,t1-d],[b,t1-d],[b,t0+d],[a,t0+d],[a,t0],[-a,t0],[-a,t0+d],[-b,t0+d],[-b,t1-d],[-a,t1-d],[-a,t1]].map(q=>[s+q[0],q[1]]),.018);loop(s,H/2,b*.95,b*1.1,.013,10);for(const e of[-1,1])T(seg([s,H/2+e*.3*H],[s,H/2+e*.35*H]),.02);continue;}
    if(!long){const x=L/2-W;if(x>.2*H){const s=c+g*(L/2-.13*H),a=.07*H;T(cr([[s+a,.2*H],[s-a,.26*H],[s-a,.4*H],[s,.5*H],[s+a,.6*H],[s+a,.74*H],[s-a,.8*H]],K),.02);}continue;}
    {const s=c+g*((W+.17*H)+(L/2-.13*H))/2,a=Math.min(.17*H,.25*W);loop(s,H/2,a,.31*H,.026,24);loop(s,H/2,a*.74,.25*H,.014,20);med('med',s,H/2,a*1.25,.44*H,5,7,.5);for(const y of[-1,1])loop(s,H/2+y*.335*H,.024*H,.026*H,.012,8);for(const x of[-1,1])loop(s+x*a*1.2,H/2,.024*H,.026*H,.012,8);}
    S.push(c+g*(W+.17*H),c+g*(L/2-.13*H));}
  S.sort((a,b)=>a-b);line(S);S.forEach(bars);
  if(b2)for(const e of[-1,1])for(const [id,t,w] of[['bow',.9,.66],['spr',.1,.46]]){const k=o.uv[id],h=w*k.h/k.w;o.cut(br,id,(x,y,z)=>{const q=f(c+e*x*w*H,t*H+y*h*H);return [q[0]+N[0]*e*(z*.55*H+.012),q[1]+N[1]*e*(z*.55*H+.012),q[2]];},N.map(v=>v*e));}
}
const lp=(a,b,t)=>a+(b-a)*t;
// fruit drop: chain of small balls on a face at (x,y) with outward normal n
export function drop(g,x,y,h0,h1,n,w=.13){const N=Math.max(4,Math.round((h1-h0)/.13));for(let i=0;i<N;i++){const t=(i+.5)/N,q=w*(.6+.6*sin(Math.PI*Math.min(1,.25+t*.75))),s=(i%2?1:-1)*q*.45;g.ball([x+n[0]*.02-n[1]*s,y+n[1]*.02+n[0]*s,h0+(h1-h0)*t],[q*.62,q*.62,q*.7],5,3);}}
// square oak newel or pier: w wide, from h0 to cap top h1, faces sunk inside a mould. o.notch: recessed corners
export function newel(g,w,h0,h1,o={}){
  const b=w/2,c=o.light?0:w>.6&&!o.plain?.042:.012,nt=o.notch||0;
  const sq=(r,h)=>{if(!c)return [[-r,-r,h],[r,-r,h],[r,r,h],[-r,r,h]];const q=[[r,-r],[r,r],[-r,r],[-r,-r]],R=[];for(const [i,[x,y]] of q.entries()){const sx=Math.sign(x),sy=Math.sign(y);let k=nt?[[x-sx*nt,y],[x-sx*nt,y-sy*nt],[x,y-sy*nt]]:[[x-sx*c,y],[x,y-sy*c]];if(i%2===1)k.reverse();if(i===3||i===1){}R.push(...k);}
    // order each corner so the ring runs one way round
    return R.sort((p,q)=>{const A=v=>Math.atan2(v[1],v[0]);return A(p)-A(q);}).map(p=>[...p,h]);};
  const k=(o.cap??.36)/.36,bs=(o.base??.42)/.42;
  const BP=[[b+.1,0],[b+.1,.22],[b+.085,.25],[b+.05,.27],[b+.05,.31],[b+.03,.35],[b,.38]].map(p=>[p[0],h0+p[1]*bs]);
  const CP=[[b,.36],[b+.025,.35],[b+.035,.33],[b+.025,.31],[b+.012,.3],[b+.02,.25],[b+.06,.19],[b+.09,.17],[b+.1,.14],[b+.14,.115],[b+.16,.1],[b+.165,.07],[b+.155,.03],[b+.13,0]].map(p=>[p[0],h1-p[1]*k]);
  if(o.light){const f0=g.fs.length;g.grid([BP[0],BP[1],BP[6],CP[0],CP[7],CP[12],CP[13]].map(q=>sq(q[0],q[1])),{closeJ:true});g.poly(sq(b+.13,h1));g.orient(f0);return;}
  const ya=BP[6][1],yb=CP[0][1],sunk=yb-ya>.8&&!o.plain;let f0=g.fs.length;
  g.grid([...BP,...(sunk?[]:CP)].map(q=>sq(q[0],q[1])),{closeJ:true});if(sunk){g.orient(f0);f0=g.fs.length;g.grid(CP.map(q=>sq(q[0],q[1])),{closeJ:true});}g.poly(sq(b+.13,h1));g.orient(f0);
  if(!sunk)return;
  f0=g.fs.length;g.grid([sq(b-.03,ya-.01),sq(b-.03,yb+.01)],{closeJ:true});g.orient(f0);
  const i=b-Math.max(nt,c);for(const n of[[1,0],[-1,0],[0,1],[0,-1]]){const F=(s,t,out)=>[n[0]*(b+out)-n[1]*s,n[1]*(b+out)+n[0]*s,t],k=g.fs.length;
    g.ring([[-i,ya],[i,ya],[i,yb],[-i,yb]],[...(nt?[[0,-.035]]:[]),[0,0],[.06,0],[.066,.014],[.084,.018],[.1,.01],[.108,-.012],[.125,-.03]],F);g.orient(k,F(0,(ya+yb)/2,-.2));}
}
// carved finial after the Rau photo: thin pad, foot of four volutes with leaves between, bead collar, leafed cup with four curled handles, cone cut in lozenges
export function urn(g,li){
  const sq=(r,h)=>[[-r,-r,h],[r,-r,h],[r,r,h],[-r,r,h]],f0=g.fs.length;g.grid([[.3,0],[.3,.025],[.285,.04]].map(p=>sq(...p)),{closeJ:true});g.poly(sq(.285,.04));g.orient(f0);
  const CN=t=>{const a=t*PI/2;return [.172*Math.pow(cos(a),.8)+.002,.86+.33*Math.pow(sin(a),1.05)];};
  const eco=li===2;if(li===1){g.lathe([[.2,.04],[.12,.2],[.08,.33],[.17,.46],[.23,.62],[.24,.82],[.17,.88],[.1,1.08],[0,1.19]],[0,0,0],8);return;}
  g.lathe([[.0,.04],[.17,.04],[.165,.08],[.125,.16],[.09,.24],[.075,.31],[.08,.35],[.1,.365],[.1,.385],[.118,.4],[.135,.45],[.165,.52],[.19,.61],[.2,.72],[.2,.8],[.215,.845],[.205,.87],[.17,.88]],[0,0,0],eco?10:14);
  // cone: surface pushed out between two sets of diagonal cuts
  {const NC=eco?16:24,NR=eco?6:10,tri=x=>{const k=x-Math.floor(x);return Math.min(k,1-k)*2;};g.grid(Array.from({length:NR},(_,j)=>{const t=j/(NR-1)*.985,[r,h]=CN(t);return Array.from({length:NC},(_,i)=>{const a=i/NC*TAU,x=i/NC*(eco?6:10),y=j/4,k=Math.min(1,3.2*Math.min(tri(x+y),tri(x-y+.0))),q=r*(1+.2*k*(1-.5*t))-.006;return [q*cos(a),q*sin(a),h+.012*k];});}),{closeJ:true,flip:true});g.ball([0,0,1.2],[.026,.026,.034],8,5);}
  const k5=2,k4=2,at=(a,l)=>l.map(p=>[p[0]*cos(a),p[0]*sin(a),p[1]]),sd=a=>[-sin(a),cos(a),0],tip=(k,w)=>t=>w*Math.pow(sin(PI*(k+(.985-k)*t)),.62);
  for(let i=0;i<(eco?0:16);i++){const a=i/16*TAU;g.ball([.112*cos(a),.112*sin(a),.383],[.023,.023,.023],5,3);}
  for(let i=0;i<4;i++){const v=i/4*TAU,a=v+PI/4;
    // foot: a wide ribbon runs down each corner and winds up, small curl under the neck, leaf between
    const V=at(a,cr([[.085,.345],[.12,.36],[.135,.33],[.115,.29],[.125,.22],[.18,.165],[.25,.155],[.3,.115],[.285,.062],[.235,.055],[.21,.09],[.232,.122],[.258,.1]],k5));g.tube(V,t=>.05-.016*t,4,{normal:sd(a),flat:.62});
    acan(g,at(a,cr([[.11,.33],[.13,.25],[.19,.195],[.27,.185]],k4)),sd(a),tip(.3,.06),{eco,lob:3,th:.02});
    acan(g,at(v,cr([[.085,.33],[.105,.22],[.15,.12],[.225,.062]],k4)),sd(v),t=>.045+.055*t,{eco,lob:3,th:.025});
    // four lower leaves at the corners, turned out and down as handles
    acan(g,at(a,cr([[.115,.4],[.185,.44],[.235,.52],[.285,.6],[.345,.615],[.375,.575],[.352,.53],[.32,.545]],k5)),sd(a),tip(.26,.12),{eco,lob:4,th:.03,cup:-.12});
    // four large leaves on the faces, tips rolled out over the rim
    acan(g,at(v,cr([[.12,.4],[.185,.48],[.215,.6],[.225,.72],[.25,.82],[.3,.865],[.345,.835],[.335,.785],[.305,.79]],k5)),sd(v),tip(.3,.165),{eco,lob:5,th:.032,cup:-.1});
    acan(g,at(a,cr([[.165,.54],[.205,.66],[.22,.77],[.25,.835],[.285,.825],[.28,.79]],k4)),sd(a),tip(.3,.125),{eco,lob:4,th:.026,cup:-.1});}
  // small curls along the rim
  if(!eco)for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;acan(g,at(a,cr([[.185,.8],[.2,.865],[.225,.905],[.25,.89],[.243,.865]],k4)),sd(a),tip(.3,.055),{eco,lob:2,th:.018});}
}
// round column. order: 'ionic' (A deck) or 'leaf' (Boat Deck)
export function column(g,r,h0,h1,order,light){
  const eco=light===2;if(eco)light=0;const k=light?8:eco?10:14,H=h1-h0,ion=order==='ionic',sh=t=>r*(t<.33?1:1-.14*Math.pow((t-.33)/.67,1.6)),arc=(cx,cy,q,a0,a1,n)=>light?[[cx+q*cos((a0+a1)/2),cy+q*sin((a0+a1)/2)]]:Array.from({length:n+1},(_,i)=>{const a=lp(a0,a1,i/n);return [cx+q*cos(a),cy+q*sin(a)];});
  const P=[...arc(r*1.27,h0+.16,.07,-PI/2,PI/2,3),[r*1.2,h0+.232],[r*1.2,h0+.245],[r*1.1,h0+.27],[r*1.09,h0+.295],[r*1.16,h0+.315],[r*1.16,h0+.325],...arc(r*1.13,h0+.365,.04,-PI/2,PI/2,3),[r*1.07,h0+.407],[r*1.07,h0+.42],[r*1.015,h0+.44],[r,h0+.48]];
  g.box(-r*1.5,r*1.5,-r*1.5,r*1.5,h0,h0+.09);
  const top=h1-(ion?.82:1.0);for(const t of[.33,.6,.82,1])P.push([sh(t),h0+.48+(top-h0-.48)*t]);const e=sh(1);
  P.push(...arc(e*1.02,top+.025,.028,-PI/2,PI/2,3),[e,top+.06]);
  if(ion)P.push([e*.99,top+.12],[e*1.02,top+.3],[e*1.1,top+.4],...arc(e*1.12,top+.43,.02,-PI/2,PI/2,2),[e*1.2,top+.47],[e*1.32,top+.53],[e*1.35,top+.58],[e*1.25,top+.67]);
  else P.push([e*.98,top+.1],[e*1.0,top+.5],[e*1.14,top+.72],[e*1.34,top+.85]);
  g.lathe(P,[0,0,0],k);
  // abacus with hollow sides
  const a=e*1.62,ab=h=>{const R=[];for(let q=0;q<4;q++){const w=q/4*TAU+PI/4,x=[cos(w),sin(w)],y=[-x[1],x[0]];const w2=w+PI/2,x2=[cos(w2),sin(w2)];R.push([a*1.36*x[0]+y[0]*-.03,a*1.36*x[1]+y[1]*-.03],[a*1.36*x[0]+y[0]*.03,a*1.36*x[1]+y[1]*.03]);if(!light)for(const t of[.25,.5,.75]){const m=[lp(x[0],x2[0],t)*a*1.36,lp(x[1],x2[1],t)*a*1.36],s=1-.14*sin(PI*t);R.push([m[0]*s,m[1]*s]);}}return s=>R.map(p=>[p[0]*s,p[1]*s,h]);};
  {const t=h1-.13,f0=g.fs.length;g.grid([ab(t)(.92),ab(t+.05)(.94),ab(t+.07)(1),ab(h1)(1)],{closeJ:true});g.poly(ab(t)(.92));g.orient(f0);}
  if(light)return;
  const at=(w,l)=>l.map(p=>[p[0]*cos(w),p[0]*sin(w),p[1]]),sd=w=>[-sin(w),cos(w),0];
  for(let q=0;q<4;q++){const w=q/4*TAU+PI/4;
    if(ion){for(const s of[-1,1]){const w1=w+s*.13,V=spiral(e*1.42,h1-.275,.135,.02,PI*.62,-1.5,eco?8:11).map(p=>[p[0]*cos(w1),p[0]*sin(w1),p[1]]);g.tube(V,t=>.026-.01*t,4,{normal:sd(w1)});}
      const C=at(w,[[e*1.42,h1-.275]])[0],D=sd(w),f0=g.fs.length;g.grid([-1,1].map(s=>Array.from({length:12},(_,j)=>{const t=j/12*TAU;return [C[0]+D[0]*s*.045+cos(w)*.115*cos(t),C[1]+D[1]*s*.045+sin(w)*.115*cos(t),C[2]+.115*sin(t)];})),{closeJ:true});for(const s of[-1,1])g.poly(Array.from({length:12},(_,j)=>{const t=s*j/12*TAU;return [C[0]+D[0]*s*.045+cos(w)*.115*cos(t),C[1]+D[1]*s*.045+sin(w)*.115*cos(t),C[2]+.115*sin(t)];}));g.orient(f0);
      // flower between the volutes and leaves on the necking
      const v=q/4*TAU;for(let i=0;i<(eco?0:4);i++){const t=i/4*TAU,cc=at(v,[[e*1.32,h1-.2]])[0],d=sd(v);g.ball([cc[0]+d[0]*.035*cos(t),cc[1]+d[1]*.035*cos(t),cc[2]+.035*sin(t)],[.03,.03,.03],4,3);}}
    else{const V=spiral(e*1.55,h1-.235,.11,.018,PI*.75,-1.5,11).map(p=>[p[0]*cos(w),p[0]*sin(w),p[1]]);leafy(g,at(w,cr([[e*1.05,top+.46],[e*1.2,top+.68],[e*1.5,top+.86]],3)),sd(w),t=>.035,.02);g.tube(V,t=>.03-.012*t,4,{normal:sd(w)});
      const v=q/4*TAU,c=at(v,[[e*1.42,h1-.09]])[0];g.ball(c,[.05,.05,.05],8,5);}}
  // carved leaves round the neck: one row under the volutes in the hall, two spreading rows on the Boat Deck
  const row=(n,ph,b,h,o,wd)=>{for(let j=0;j<n;j++){const w=(j+ph)/n*TAU;acan(g,at(w,cr([[e*1.0,b],[e*1.05,b+h*.4],[e*lp(1.06,o,.4),b+h*.8],[e*o,b+h],[e*(o+.07),b+h*.84]],2)),sd(w),t=>e*wd*Math.pow(sin(PI*(.2+.7*t)),.6),{lob:3,th:.026,cup:.02,eco:true});}};
  if(ion){row(8,0,top+.06,.36,1.24,.36);if(!eco)row(8,.5,top+.06,.3,1.14,.22);}
  else{row(8,0,top+.06,.36,1.42,.38);row(8,.5,top+.06,.66,1.56,.36);}
}
// ceiling bowl: openwork crown, leafed rim, cut-glass bowl with bead rows, small pendant
export function lamp(rim,glass,li,eco){
  if(li){rim.lathe([[0,0],[.16,0],[.1,-.1],[.5,-.22],[.44,-.31]].reverse(),[0,0,0],8);glass.lathe([[0,-.98],[.28,-.85],[.44,-.48],[.42,-.31]],[0,0,0],8);return;}
  rim.lathe([[.3,0],[.31,-.03],[.27,-.055],[.12,-.06],[.09,-.09],[.08,-.17],[.4,-.195],[.47,-.21],[.5,-.235],[.5,-.26],[.47,-.285],[.45,-.32],[.42,-.33]].reverse(),[0,0,0],eco?9:12);
  const at=(a,l)=>l.map(p=>[p[0]*cos(a),p[0]*sin(a),p[1]]),sd=a=>[-sin(a),cos(a),0];
  for(let i=0;i<(eco?0:8);i++){const a=i/8*TAU;rim.tube(at(a,[[.26,-.05],[.33,-.1],[.38,-.2]]),.016,3,{normal:sd(a)});leafy(rim,at(a,[[.485,-.2],[.53,-.27],[.56,-.35]]),sd(a),t=>.085*sin(PI*(.25+.7*t)),.018);}
  rim.lathe([[0,-1.1],[.02,-1.08],[.035,-1.05],[.02,-1.02],[.05,-1.0],[.07,-.97],[.0,-.96]],[0,0,0],6);
  const B=t=>{const a=t*PI/2*.96;return [.435*sin(a)+.0,-.36-.62*cos(a)];},R=[[0,-.985]],n=eco?3:5;for(let i=0;i<n;i++){const p=B((i+.15)/n),q=B((i+.5)/n),s=B((i+1)/n);R.push(p,[q[0]*1.035+.004,q[1]-.012],s);}R.push([.425,-.32]);glass.lathe(R,[0,0,0],eco?10:14);}
// The wreck record reports a different grille. Do not copy Olympic's scroll pattern.
export function gate(g,W,H,li){
  const w=W/2,bar=(a,b,c,d,r)=>g.tube([[0,a,b],[0,c,d]],r,li?3:4,{normal:[1,0,0]});
  for(const h of [.07,1.18,1.34,H-.72,H-.06])bar(-w,h,w,h,.04);
  const count=li?10:18;
  // The head moves with the leaf so no fixed crossbar passes through the rider.
  const r=w-.08,top=y=>H+Math.sqrt(Math.max(0,r*r-y*y))
  for(let i=0;i<=count;i++){const y=(W-.06)*(i/count-.5);bar(y,.04,y,top(y),i===0||i===count||i===count/2?.05:.022);}
  const n=li?10:20
  g.tube(Array.from({length:n+1},(_,i)=>[0,r*cos(i*PI/n),H+r*sin(i*PI/n)]),.035,li?3:4,{normal:[1,0,0]});
}
export function pilaster(g,w,H,d=.16){const b=w/2,sec=(x,o)=>[[0,-x],[-o,-x],[-o,x],[0,x]],lv=(P,T0)=>{const f0=g.fs.length;g.grid(P.map(([x,o,h])=>sec(x,o).map(q=>[q[0],q[1],h])));if(T0)g.poly(sec(P[P.length-1][0],P[P.length-1][1]).map(q=>[q[0],q[1],P[P.length-1][2]]));g.orient(f0,[.0,0,(P[0][2]+P[P.length-1][2])/2]);};
  lv([[b+.09,d+.09,0],[b+.09,d+.09,.32],[b+.06,d+.06,.34],[b+.07,d+.07,.39],[b+.04,d+.04,.43],[b+.02,d+.02,.47],[b,d,.5]]);
  const c=H-.42;lv([[b,d,c],[b+.03,d+.03,c+.02],[b+.03,d+.03,c+.05],[b,d,c+.07],[b,d,c+.17],[b+.03,d+.03,c+.2],[b+.07,d+.08,c+.27],[b+.09,d+.1,c+.3],[b+.09,d+.1,c+.42]],1);
  const n=5,S=[[0,-b],[-d,-b]],p=(w-.08)/n;for(let i=0;i<n;i++){const y=-b+.04+p*(i+.5);for(const [q,e] of[[-.36,0],[-.3,.035],[-.12,.06],[.12,.06],[.3,.035],[.36,0]])S.push([-d+e,y+q*p]);}S.push([-d,b],[0,b]);
  const f0=g.fs.length;g.grid([.5,c].map(h=>S.map(q=>[q[0],q[1],h])));g.face_to(f0,[-1,0,0]);}
// square fluted shaft with base and cap, for the foot of the stair on D deck
export function squarePier(g,w,H,li){const b=w/2,sq=(x,h)=>[[-x,-x,h],[x,-x,h],[x,x,h],[-x,x,h]];let f0=g.fs.length;const c=H-.5;
  g.grid([[b+.1,0],[b+.1,.12],[b+.06,.2],[b+.02,.28],[b,.3]].map(q=>sq(...q)),{closeJ:true});g.orient(f0);f0=g.fs.length;g.grid([[b,c],[b+.03,c+.03],[b,c+.08],[b,c+.2],[b+.05,c+.27],[b+.1,c+.33],[b+.12,c+.5]].map(q=>sq(...q)),{closeJ:true});g.orient(f0);
  f0=g.fs.length;if(li){g.grid([sq(b,.3),sq(b,c)],{closeJ:true});return g.orient(f0);}
  const S=[],n=4,p=(w-.1)/n;for(const [x,y] of[[1,0],[0,1],[-1,0],[0,-1]]){const P=(s,e)=>[x*(b-e)-y*s,y*(b-e)+x*s];S.push(P(-b,0));for(let i=0;i<n;i++){const y0=-b+.05+p*(i+.5);for(const [q,e] of[[-.36,0],[-.26,.035],[0,.05],[.26,.035],[.36,0]])S.push(P(y0+q*p,e));}}
  g.grid([.3,c].map(h=>S.map(q=>[q[0],q[1],h])),{closeJ:true});g.orient(f0);}
export {acan};
export {spiral,oval,cr,leafy,un,crs};

// pilaster with a flat shaft on a wall. f(s,h,out), s from its middle, half width b, projection d. o.cap and o.base: heights
export function flatPil(g,f,b,h0,h1,d,o={}){const cap=o.cap??.7,bs=o.base??.5,lv=(P)=>{const f0=g.fs.length,S=([e,h])=>[f(-b-e,h,0),f(-b-e,h,d+e),f(b+e,h,d+e),f(b+e,h,0)];g.grid(P.map(S));g.poly(S(P[0]));g.poly(S(P[P.length-1]));g.orient(f0);};
  const B=[[.12,0],[.12,.42],[.1,.46],[.1,.56],[.06,.62],[.05,.72],[.075,.78],[.06,.86],[.02,.9],[0,1]].map(p=>[p[0],h0+p[1]*bs]),C=[[0,0],[.035,.03],[.035,.09],[0,.12],[0,.36],[.03,.39],[.03,.47],[.07,.55],[.11,.66],[.13,.7],[.13,.76],[.17,.78],[.17,.96],[.15,1]].map(p=>[p[0]*(o.k||1),h1-cap+p[1]*cap]);
  lv([...(bs?B:[[0,h0]]),...(cap?C:[[0,h1]])]);}
// two scroll brackets side by side under a pier. Origin at the middle of the plinth foot, against the board, x along the edge, out = +y
export function consoles(g,li){const V=[[.0,0],[.5,0],[.6,-.03],[.665,-.1],[.665,-.18],[.635,-.26],[.605,-.33],[.592,-.39],[.592,-.45],[.605,-.51],[.6,-.57],[.56,-.62],[.5,-.65],[.43,-.65],[.36,-.63],[.0,-.63]],P=li?[V[0],V[1],V[4],V[8],V[11],V[14],V[15]]:[V[0],...cr(V.slice(1,14),2),V[14],V[15]];
  for(const e of[-1,1]){const x0=e*.215,w=.19,n=li?1:20,f0=g.fs.length,m=P.length,rib=x=>li?0:.022*Math.abs(sin((x+w)/(2*w)*PI*4))-.012;
    g.grid(P.map(([y,h],i)=>Array.from({length:n+1},(_,j)=>{const x=-w+2*w*j/n,k=i>1&&h>-.44&&y>.3?rib(x):0;return [x0+x,y+k,h+(h>-.1?k*.6:0)];})));for(const s of[0,n])g.poly(P.map(([y,h])=>[x0-w+2*w*s/n,y,h]));g.orient(f0);if(li)continue;
    for(const s of[-1,1]){const N=[1,0,0],X=x0+s*(w+.004);g.tube(spiral(.53,-.13,.12,.02,PI/2,-1.7,20).map(q=>[X,q[0],q[1]]),t=>.02-.008*t,4,{normal:N});g.tube(spiral(.48,-.52,.085,.018,0,1.4,14).map(q=>[X,q[0],q[1]]),t=>.016-.006*t,4,{normal:N});}
    // leaf that wraps the foot
    for(const [x,q] of[[-.12,.075],[0,.09],[.12,.075]])acan(g,cr([[x0+x,.6,-.34],[x0+x,.615,-.43],[x0+x,.64,-.53],[x0+x,.61,-.65],[x0+x,.52,-.71],[x0+x,.44,-.68]],3),[1,0,0],t=>q*Math.pow(sin(PI*(.2+.76*t)),.6),{lob:4,th:.035,cup:-.1});}}
// leaf capital on a flat pilaster, 2b wide, from h0 to h1. f(s,h,out)
export function leafCap(g,f,b,h0,h1,d){const H=h1-h0,sd=un([0,1,2].map(k=>f(1,0,0)[k]-f(0,0,0)[k])),A=(l,w,o)=>acan(g,cr(l.map(p=>f(...p)),4),sd,t=>w*Math.pow(sin(PI*(.22+.74*t)),.6),{th:.03,cup:-.15,...o});
  const lv=[[.0,0],[.03,.02],[.03,.06],[0,.08],[.0,.8],[.08,.83],[.1,.9],[.12,.92],[.12,1]].map(([e,t])=>[f(-b-e,h0+t*H,0),f(-b-e,h0+t*H,d+e),f(b+e,h0+t*H,d+e),f(b+e,h0+t*H,0)]),f0=g.fs.length;g.grid(lv);g.poly(lv[lv.length-1]);g.poly(lv[0]);g.orient(f0);
  for(const x of[-.75,0,.75])A([[x*b,h0+.1*H,d],[x*b,h0+.3*H,d+.04],[x*b,h0+.45*H,d+.12],[x*b,h0+.42*H,d+.17]],b*.4,{lob:3});for(const x of[-.4,.4])A([[x*b,h0+.12*H,d],[x*b,h0+.45*H,d+.03],[x*b,h0+.68*H,d+.13],[x*b,h0+.62*H,d+.18]],b*.38,{lob:3});
  for(const e of[-1,1]){g.tube(spiral(e*b*.95,h0+.68*H,.115*H/.7,.02,e>0?PI:0,-e*1.5,18).map(p=>f(p[0],p[1],d+.1)),t=>.03-.013*t,5,{normal:crs(sd,[0,0,1])});g.tube(spiral(e*b*.3,h0+.7*H,.07*H/.7,.015,e>0?0:PI,e*1.3,12).map(p=>f(p[0],p[1],d+.06)),t=>.018-.008*t,4,{normal:crs(sd,[0,0,1])});}
  {const c=f(0,h0+.88*H,d+.12);for(let i=0;i<5;i++){const a=i/5*TAU;g.ball([c[0]+sd[0]*.05*cos(a),c[1]+sd[1]*.05*cos(a),c[2]+.05*sin(a)],[.035,.035,.035],5,4);}}}
