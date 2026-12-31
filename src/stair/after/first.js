// SPDX-License-Identifier: GPL-3.0-or-later
// Feet in ship plan, heights above B. Side flights terminate at the registered edge.
const well=cutOf('stair-aft-1st-A').poly_ft,sky=cutOf('stair-aft-1st-boat'),xb=cutOf('stair-aft-1st-B').x_ft;
const wall=542.69,center=p.face;
const X=548.2,xw=well[0][0],Y=Math.abs(well[0][1]),F=X+p.end,W=p.side,go=p.g,n=sol.n,ns=7,gs=(Y-W)/(ns-1);
const za=zone('after-A','A'),zb=zone('after-B','B'),zc=zone('after-C','C');
const inferred='Dimensions inferred from the Olympic photographs and the 1911 plans.';
function step(z,id,l,r,h,rise,m,src){
 const q=g(z,id+' treads',m,'D',src),b=g(z,id+' risers','oak','D',src);
 for(const a of[q,col(z)]){
  const k=a.fs.length;a.grid([l.map(v=>[...v,h]),r.map(v=>[...v,h])]);a.face_to(k,[0,0,1]);
  if(a===col(z))a.grid([r.map(v=>[...v,h]),r.map(v=>[...v,h-rise])]);
 }
 const v=b.fs.length;b.grid([r.map(t=>[...t,h-.07]),r.map(t=>[...t,h-rise])]);
 const dir=[r[0][0]-l[0][0],r[0][1]-l[0][1],0];b.face_to(v,dir);
 const path=r.map(t=>[...t,h-.037]);
 g(z,id+' nosing','oak','D',src,{lod:'full'}).sweep(path,[[-.044,.036],[.025,.036],[.049,.024],[.054,-.005],[.037,-.036],[-.044,-.036]]);
 g(z,id+' nosing','oak','D',src,{lod:'light'}).band(r,()=>h-.075,()=>h,.085);
 const k=b.fs.length;b.grid([l.map(t=>[...t,h-.42]),r.map(t=>[...t,h-.42-rise])]);b.face_to(k,[0,0,-1]);
 for(const j of [0,l.length-1]){
  const a=l[j],c=r[j];b.poly([[...a,h],[...a,h-.42],[...c,h-.42-rise],[...c,h]]);
 }
}
function first(z,hi,h,upper){
 const fit=upper?ph:lower,c=upper?'B':'D',s=(hi-h)/(n+ns),L=h+n*s;
 const opts={conf:c,src:fit},m=upper?'tread':'tread',b=g(z,'Landing and soffit','oak','D',fit);
 both(z,b,q=>q.box(wall,X,-W,W,L-.43,L-.008));g(z,'Landing covering',m,'D',fit).box(wall,X,-W,W,L-.01,L);
 const edge=i=>seq(24,t=>{const a=t*2-1,w=W+p.ywing*i+(i===10?.99:0),turn=i===10?.77:0;
  return [X+i*go-turn*Math.max(0,(Math.abs(a)-.67)/.33)**2,w*a];});
 for(let i=1;i<n;i++)step(z,'Main',edge(i-1),edge(i),L-i*s,s,m,fit);
 // First riser down off the landing and last riser up to the deck.
 for(const q of[b,col(z)])q.box(X-.055,X,-W,W,L-s,L);
 for(const e of[-1,1]){
  const side=i=>[[wall,e*(W+i*gs)],[X,e*(W+i*gs)]];
  for(let i=0;i<ns-1;i++)step(z,'Return',side(i+1),side(i),L+(i+1)*s,s,m,fit);
  both(z,b,q=>q.box(xw,X,Math.min(e*Y,e*(Y+.045)),Math.max(e*Y,e*(Y+.045)),hi-s,hi));
  const R=q=>L+(Math.abs(q[1])-W)/gs*s;
  balus(z,[[X,e*W],[X,e*Y]],q=>R(q)+3.12,q=>R(q)-.52,q=>R(q)+.92,{...opts,straight:true,e0:.39,e1:.23});
  post(z,X,e*W,.66,L-.24,L+p.top,{...opts,urn:upper});
  const wing=[[X,e*W],[X+4,e*(W+4*p.ywing/go)],[X+7.13,e*5.42],[X+7.88,e*5.83],[X+p.fnew,e*p.fw]];
  const M=q=>L-(q[0]-X)/go*s;
  balus(z,wing,q=>M(q)+3.1,q=>M(q)-.82,q=>M(q)+.74,{...opts,e0:.36,e1:.36,cuts:[.49]});
  const top=h+p.newH;post(z,X+p.fnew,e*p.fw,.71,h+.15,top,opts);
  if(upper){
   const f=[X+p.fnew,e*p.fw,top],q=g(z,'Chimney lamp','bronze',e===1?'B':'D',ph+' Opposite lamp inferred.');
   q.lathe([[.29,0],[.32,.055],[.2,.12],[.095,.19],[.11,.29],[.2,.36],[.18,.52],[.245,.61],[.255,.68],[.14,.72]],f,18);
   for(let j=0;j<6;j++){const a=j*TAU/6;q.tube([[.12,.13],[.28,.17],[.24,.24],[.14,.22],[.12,.38],[.32,.54],[.28,.62]].map(([r,v])=>[f[0]+r*Math.cos(a),f[1]+r*Math.sin(a),top+v]),.022,5);}
   g(z,'Lamp chimney','glow','D',ph).lathe([[.13,.68],[.15,.84],[.092,1.04],[.088,1.83],[.11,1.86]],f,12);
   balus(z,seq(8,t=>[X+p.fnew+.42*Math.sin(t*PI_),e*lerp(p.fw,Y,t)]),()=>h+3.1,()=>h-.08,()=>h+.79,{...opts,flat:true,e0:.32,e1:.25});
  }
 }
 const T=q=>L-(q[0]-X)/go*s;
 balus(z,[[X+p.centx,0],[F,0]],q=>T(q)+3.16,q=>T(q)-.68,q=>T(q)+.81,{...opts,cuts:[.51],e1:.52,straight:true});
 post(z,X+p.centx,0,.37,L-.67,L+p.cent,{...opts,plain:true});
 post(z,F,0,1.17,h+s,h+p.ch,{...opts,notch:.11,label:'Centre newel'});
 if(upper)cherub(z,F+.085,0,h+p.ch);
}
first(zb,A,B,true);first(zc,B,CC,false);
// In H1576 the arm that holds the torch is on the near side. Reflect the fittings,
// reverse face winding and reflect the body controls in compose.py.
for(const q of Z[zb].G.values())if(q.label.startsWith('Cherub')){
 for(const v of q.pos)v[1]=-v[1];q.flipFrom(0,0);
}
for(const [z,H] of [[za,A],[zb,B]]){
 const upper=z===za,s=upper?ph:lower,c=upper?'B':'D',opt={conf:c,src:s,flat:true};
 const rail=(path,o={})=>balus(z,path,()=>H+3.07,()=>H-.06,()=>H+.87,{...opt,...o});
 for(const e of [-1,1]){
  const x2=X+p.x2;
  rail([[X,e*Y],[x2,e*Y]],{e0:.24,e1:.25,straight:true});
  for(const x of [X,x2]){
   if(upper)colm(z,x,e*Y,H+3.05,H+8.29,'ionic',.25,opt);
   else colm(z,x,e*Y,H,H+A-1.11,'ionic',.23,opt);
  }
  if(upper)rail([[x2,e*Y],[560,e*Y]],{e0:.2});
 }
 const path=upper?[[X,-Y],...well.slice(1,-1),[X,Y]]:[[X,-Y],[X+p.x2,-Y],[557,-8.4],[557,-6.76]];
 if(upper){
  fascia(z,path,H,c,s);
  const a=well.slice(1,-1);
  rail(a,{cuts:[.25,.5,.75]});
 }else{
  for(const e of [-1,1]){
   const f=path.map(([x,y])=>[x,y*e]);fascia(z,f,H,c,s);
   // Finish the exposed width behind the rear edge of the opening at B.
   const q=g(z,'Well lining','oak','D',ga);q.box(556.95,557.06,Math.min(0,e*Y),Math.max(0,e*Y),H-.83,H-.015);
  }
 }
}
{
 const z=za,q=g(z,'Landing wall','oak','D',ga),orn=g(z,'Clock panel','oak','B',ph),dark=g(z,'Clock panel moulding','oak_dark','B',ph);
 both(z,q,t=>t.box(wall-.08,wall,-Y,Y,CC+5.25,boat-.47));
 // Return the lining over both exposed steel deck edges.
 for(const h of [A,B]){
  q.box(wall,xw+.038,-Y,Y,h-.58,h+.07);
  for(const z0 of [h-.62,h+.045])dark.box(wall,xw+.084,-Y,Y,z0,z0+.087);
 }
 for(const e of[-1,1]){
  const Xf=wall+.015;
  for(const [a,b] of [[2.74,3.8],[3.92,6.65],[6.76,9.52]]){
   const base=5.52+Math.max(0,a-W)*.6;
   orn.box(wall,Xf,Math.min(a*e,b*e),Math.max(a*e,b*e),base,17.1);
   for(const y of [a,b])orn.box(Xf,Xf+.07,e*y-.05,e*y+.05,base,17.15);
  }
  for(const h of [6.36,7.53,7.65,7.86])orn.sweep([[wall+.06,0,h],[wall+.06,e*W,h],[wall+.06,e*Y,h+3.48]],[[-.07,0],[.06,0],[.1,.08],[.06,.14],[-.07,.14]]);
  for(const y of [2.54,8.94]){const bot=y<4?5.5:8.45;inst(z,'Clock pilaster '+bot,t=>pilaster(t,.42,13.43-bot,.16),'oak','B',ph,wall+.21,e*y,bot,{label:'Oak pilaster'});}
 }
 for(const [r,w] of [[2.33,.034],[2.43,.058],[2.66,.08],[2.74,.044]])orn.tube(seq(44,t=>[wall+.13,r*Math.cos(PI_*t),13.5+r*Math.sin(PI_*t)]),w,7,{normal:[1,0,0]});
 for(const e of [-1,1])for(let i=0;i<5;i++){
  const y=1+i*.36,base=13.5+Math.sqrt(2.78**2-y*y);
  orn.tube(spiral(y,(base+16.68)/2,Math.min(.33,(16.68-base)*.45),.035,.25,e*1.25,21).map(([v,h])=>[wall+.115,e*v,h]),.038,5,{normal:[1,0,0]});
 }
 for(const e of [-1,0,1])orn.tube(cr([[wall+.17,e*.13,15.77],[wall+.32,e*.16,16.09],[wall+.24,e*.19,16.26]],4),.098,6,{normal:[0,1,0]});
 for(const e of [-1,1]){
  for(let i=0;i<5;i++){
   const y=1.02+i*.36,base=13.5+Math.sqrt(2.78**2-y*y);
   for(const s of [-1,1]){
    const h=(16.64-base)*.4,curve=cr([[wall+.095,e*y,base],[wall+.152,e*(y+.17*s),base+h],[wall+.185,e*(y+.06*s),base+h*1.6]],4);
    acan(orn,curve,[0,1,0],()=>.066);
   }
  }
  for(const h of [9.05,9.28,16.78,16.94])orn.box(wall,wall+.18,Math.min(e*2.7,e*9.51),Math.max(e*2.7,e*9.51),h,h+.06);
 }
 const u=wall+.18,K=(x,y)=>[u+.09,.76*x,center+.76*y];
 orn.box(wall,u,-.88,.88,center-1.04,center+1.11);
 for(const h of [center-1.12,center-1.03,center+1.14,center+1.28])orn.box(wall,u+.11,-1.10,1.10,h,h+.08);
 for(const e of [-1,1]){
  orn.tube(spiral(e*.64,center+.94,.23,.015,0,e*1.32,25).map(([y,h])=>[u+.06,y,h]),.039,6,{normal:[1,0,0]});
  for(let i=0;i<10;i++)dark.ball([u-.05,e*.983,center+.72-i*.165],[.086,.092,.128],6,4);
 }
 for(const r of [.69,.77])orn.tube([[-r,-r],[r,-r],[r,r],[-r,r],[-r,-r]].map(a=>K(...a)),.045,6,{normal:[1,0,0]});
 const dial=g(z,'Clock dial','face','D',ph);dial.poly(seq(48,t=>K(.52*Math.cos(TAU*t),.52*Math.sin(TAU*t))).slice(0,-1));
 for(const r of [.49,.55])dark.tube(oval(0,0,r,r,48).map(a=>K(...a)),.026,7,{normal:[1,0,0]});
 const hands=g(z,'Clock hands','iron','D',ph+' Dial marks simplified.'),pt=(a,r)=>[u+.111,.76*r*Math.sin(a),center+.76*r*Math.cos(a)];
 for(let i=0;i<60;i++)hands.tube([pt(i*TAU/60,.455),pt(i*TAU/60,i%5?.429:.362)],i%5?.006:.014,4,{normal:[1,0,0]});
 for(const [a,l] of [[-.83,.26],[1,.405]])hands.tube([pt(a,-.08),pt(a,l)],.021,5,{normal:[1,0,0]});
}
{
 const z=za,cx=(sky.x_ft[0]+sky.x_ft[1])/2,r=(sky.x_ft[1]-sky.x_ft[0])/2,h=boat+.64,rise=2.75,src=ph+' Radius from the cover limits. Crown inferred below the 3.60 ft underside.',N=12;
 const point=(a,t,d=0)=>[cx+(r-.13)*Math.cos(t)*Math.cos(a),(r-.13)*Math.cos(t)*Math.sin(a),h+rise*Math.sin(t)+d];
 for(const lod of ['full','light']){
  const li=lod==='light',ns=li?48:144,g1=g(z,'Dome glass','domeglass','D',src,{lod,smooth:80}),g2=g(z,'Dome ribs','iron','D',src,{lod,smooth:55}),o=g(z,'Dome cornice','white','D',src,{lod,smooth:40});
  const t0=1.415;
  g1.grid(seq(li?8:20,t=>seq(ns,a=>point(a*TAU,t*t0)).slice(0,-1)),{closeJ:true});
  g1.poly(seq(ns,a=>point(a*TAU,t0)).slice(0,-1),{flip:true});
  o.lathe([[r+.13,boat-1.48],[r-.18,boat-1.44],[r-.25,boat-1.31],[r-.15,boat-1.23],[r-.15,boat-1.04],[r-.34,boat-.86],[r-.31,boat-.79],[r-.13,boat-.72],[r-.15,boat-.25],[r-.28,boat-.18],[r-.28,boat-.12],[r-.12,boat+.05],[r-.12,h],[r+.3,h]].reverse(),[cx,0,0],ns);
  const a=g(z,'Dome lower moulding','oak_dark','D',src,{lod});a.lathe([[r+.23,boat-1.60],[r-.31,boat-1.56],[r-.35,boat-1.45],[r-.28,boat-1.22],[r+.04,boat-1.12]].reverse(),[cx,0,0],ns);
  const iron=(l,w)=>g2.tube(l,w,li?3:5,{normal:[0,0,1]});
  for(let i=0;i<N;i++){
   const a=(i+.5)*TAU/N,at=(b,t)=>point(a+b,t,-.03);
   g2.tube(seq(li?8:22,t=>at(-PI_/N,t*t0)),.037,li?3:5,{normal:[-Math.sin(a),Math.cos(a),0]});
   if(li)continue;
   const line=(q,w=.022)=>iron(q.map(([b,t])=>at(b,t)),w);
   if(i%2===1)line(oval(0,.62,.082,.246,28));
   else line([[-.06,.39],[.06,.39],[.06,.45],[.086,.49],[.086,.76],[.06,.80],[.06,.86],[-.06,.86],[-.06,.8],[-.086,.76],[-.086,.49],[-.06,.45],[-.06,.39]]);
   line([[0,.19],[0,.38]]);line([[0,.86],[0,t0]]);
   for(const e of[-1,1]){
    line(oval(e*.101,.61,.022,.049,12));
    line([[0,.19],[.075*e,.19],[.08*e,.145],[.095*e,.125],[.095*e,0]]);
    line(spiral(.057*e,.989,.055,.005,-1.62,e*1.22,18).map(([v,t])=>[v,.94+2*(t-.95)]));
   }
   line(oval(-PI_/N,.105,.047,.13,18),.029);
   for(const e of[-1,1]){line([[e*.095,.125],[e*.216,.125],[e*.216,0]]);line(spiral(.148*e,.788,.074,.006,-.4,e*1.1,18));}
   const v=a+PI_/N;for(let j=0;j<12;j++){
    const u=v+j*TAU/(N*12);inst(z,'Dome dentil',q=>q.box(-.09,.09,-.09,.09,0,.19),'white','D',src,cx+(r-.195)*Math.cos(u),(r-.195)*Math.sin(u),boat-.45,{rot:u,noLight:true});
   }
   const M=(t,r0)=>[cx+r0*Math.cos(t),r0*Math.sin(t),h+2.615];
   iron([[0,1.52],[.18,1.52],[.18,1.27],[.77,1.27],[.77,1.42],[.46,1.42],[.46,1.52],[1,1.52]].map(([t,q])=>M(a+t*TAU/N,q)),.031);
  }
  for(const z0 of [1.18,1.57])iron(seq(ns,t=>[cx+z0*Math.cos(t*TAU),z0*Math.sin(t*TAU),h+2.624]),.052);
 }
}
// H1579, near bowl under the cornice. Remaining lobby fittings belong to the room.
{
 const x=545.17,y=6.18,h=boat-1.55;
 inst(za,'lamp rim',(q,li)=>lamp(q,new G('x',{}),li,false),'bronze','D',ph,x,y,h,{label:'Bowl light rim'});
 inst(za,'lamp glass',(q,li)=>lamp(new G('x',{}),q,li,false),'cut','D',ph,x,y,h,{label:'Cut-glass bowl light',tex:.7});
 LIGHTS.push(map([x,y,h-.6]));
}
// Keep the B edge closed behind the curved foot. Only the border extends beyond the plain deck.
{
 const q=g(zb,'B threshold','tile','D',ga);
 both(zb,q,b=>b.box(557,xb[1],-9.60,9.70,-.34,0));
 both(zb,q,b=>b.box(556.5,557,-5,5,-.34,0));
 for(const [a,b] of [[-9.60,-Y],[Y,9.70]])both(zb,q,v=>v.box(xw,557,a,b,-.32,0));
}
for(const e of [-1,1]){
 const q=g(zb,'Foot return','oak','D',ga);
 both(zb,q,b=>b.box(555.17,557,Math.min(e*5,e*Y),Math.max(e*5,e*Y),-.46,0));
}
for(const e of [-1,1]){
 const r=[],at=(x,y,h)=>r.push(met(map([x,y*e,h])));
 for(const [top,bot] of [[A,0],[0,CC]]){
  at(553,12,top);at(545.55,12,top);at(545.55,2,bot+(top-bot)*n/(n+ns));at(546.6,2,bot+(top-bot)*n/(n+ns));at(559.85,2,bot);
  if(bot===0){at(559.85,12,0);}
 }
 routes[e===1?'starboard':'port']=r;
}
