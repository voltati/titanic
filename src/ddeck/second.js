// SPDX-License-Identifier: GPL-3.0-or-later
// Olympic Fig 113, laid out on the 1911 D plan. All heights above local camber.
import {rect,arch,J,S,zD,hC,mat,zone,plane,mould,run,bx,TAU,sin,cos} from './ddeck/common.js';
import {doorLeaf} from './ddeck/parts.js';
await ba.session.reset({width:1500,height:1080,fps:24});
const rec=J('parts/ddeck/second/plan.json'),landing=params.zone==='ddeck-landing',Z=zone(landing?'ddeck-landing':'ddeck-second'),{g,col,inst}=Z;
const GA='The Shipbuilder, June 1911, D deck general arrangement of Olympic and Titanic',PH='The Shipbuilder, June 1911, figure 113, second class dining saloon on Olympic',W=PH+' and figure 114, detail of panelling',layout=PH+'. The text gives 394 places. Table and chair positions are estimates',infer=GA+'. Detail inferred';
mat('rim',[61,49,38],.45,{metal:.51,src:PH+'. Dark rim in monochrome. Colour unknown'});
mat('reflection',[152,157,146],.24,{metal:.22,src:PH+'. Reflecting panel inferred. No opening on the plan'});
mat('reveal',[191,195,182],.26,{src:PH+'. An area of light in the glass. Source unknown'});
mat('carved',[141,94,58],.55,{tex:'second-frieze.jpg',norm:'second-frieze-n.png',src:PH+'. Repeat inferred from the after wall'});
mat('plinth',[113,77,49],.56,{src:PH+'. Profile estimated'});
mat('stem',[74,80,51],.77,{src:PH+'. Stems visible. Colour unknown'});
mat('oak',[150,98,53],.45,{tex:'oak.jpg',conf:'B',src:PH+'. Wood colour is a choice'});
mat('shadow',[87,50,28],.47,{src:W});
mat('floor',[135,93,64],.52,{tex:'second-floor.jpg',conf:'D',src:PH+'. Colours and scale inferred. No source for a red floor'});
mat('strap',[251,249,245],.84,{tex:'second-strap.jpg',norm:'second-strap-n.png',conf:'D',src:PH+'. Approximate repeat. White plaster tone and its brightness are choices'});
mat('ivory',[237,234,217],.73,{src:PH});
mat('glass',[255,249,230],.27,{src:W});
// The only light source here. Same lit glass strength as the bowls in the first class saloon. Named apart from 'glass', which the viewer draws as a window.
mat('opal',[255,240,208],.25,{emit:1.1,conf:'D',src:W+'. Light level is a choice'});
mat('clear',[208,221,219],.23,{alpha:.3,src:PH});
mat('brass',[172,121,55],.32,{metal:.75,src:infer});
mat('mahogany',[96,48,30],.37,{conf:'C',src:'Surviving chair from Olympic, The Titanic Museum'});
mat('hide',[124,44,35],.45,{src:'Leather upholstery, red in the secondary account Second and third class facilities on the Titanic. Exact colour unknown'});
mat('iron',[54,46,41],.41,{metal:.6,src:PH});
mat('cloth',[246,243,235],.84,{conf:'B',src:PH});
mat('silver',[193,195,186],.24,{metal:.76,src:PH});
// The plain space behind the casing has its own wall face at x 668.23 to 668.34. The casing's inner face
// stood behind it in places, so it showed through at the joints. Bring the face to x 668.37.
for(const e of rec.edges)if(e.type!=='open')for(const k of ['a','b']){const [x,y]=e[k];if(x>668.05&&x<668.25&&y>-4.6&&y<5.4)e[k]=[668.23,y];}
const floor=landing?rec.landing:rec.outline.map(p=>p.slice()),H=9.4;
if(!landing){
 // Follow the edge of stair opening 9 without carrying a floor across the well.
 const [x0,x1,y0,y1]=rec.holes[0],i=floor.findIndex(p=>Math.abs(p[0]-637.959)<.03&&Math.abs(p[1]+35.7)<.03);
 if(i!==0)throw Error('check D-179 ring origin');
 // First point is the forward port edge. Last segment runs towards it.
 const j=floor.findIndex(p=>Math.abs(p[0]-637.959)<.03&&Math.abs(p[1]+32.22)<.03);
 if(j!==floor.length-1)throw Error('check well junction '+j);
 floor.splice(j,1,[floor[j][0],y1],[x1,y1],[x1,y0],[floor[0][0],y0]);
}
function finishPlane(q,loop,z,repeat){
 const k=q.fv.length;
 q.region([loop],(x,y)=>[x,y,z],{flip:z>0,sa:6,sb:6});
 for(let i=k;i<q.fv.length;i++){const [x,y]=q.pos[q.fv[i]];q.uv[i*2]=(x-639)/repeat;q.uv[i*2+1]=y/repeat;}
}
for(const z of [0,H]){
 const loop=z&&!landing?rec.outline:floor;
 finishPlane(g(z?'Strapwork ceiling':'Framed linoleum',z?'strap':'floor','D',landing?infer:PH+'. Pattern repeat and colours inferred',{tex:1}),loop,z,z?3.9:3.3);
 col.region([loop],(x,y)=>[x,y,z],{flip:z>0,sa:6,sb:6});
}
function lamp(x,y){
 inst('second lamp',li=>[['rim',q=>q.lathe(li?[[.132,-.2],[.045,-.075],[.09,0]]:[[.14,-.207],[.14,-.19],[.093,-.159],[.043,-.104],[.036,-.055],[.077,-.04],[.083,-.014],[.079,0]],[0,0,0],li?6:8)],['opal',q=>q.ball([0,0,-.276],[.088,.088,.122],li?6:8,li?3:4)]],x,y,H,{conf:'D',src:PH+'. Lamp positions inferred',label:'Electric ceiling lamp'});
 Z.lights.push([x,y,H-.43]);
}
if(landing){
 // No plan shows a lamp here. Two, centred in ceiling fields.
 for(const y of [-5.85,5.85])lamp(715.05,y);
 return await Z.finish('parts/ddeck/landing.blend');
}
for(const p of rec.lamps)lamp(...p);
const oak=g('Oak wall planes','oak','B',GA),sc=g('Panel frames and rails','oak','D',W+'. Moulding section inferred',{lod:'full'}),trim=g('Cornice and skirting','oak','D',W),dark=g('Panel shadows','shadow','D',W,{lod:'full'});
const mirror=g('Fixed glazed panels','reflection','D',PH+'. No doorway at these stations on the general arrangement. Glass or mirror uncertain');
const reflected=g('Light in arched panel','reveal','D',PH+'. Two bright marks in the panel. Reflection inferred');
const frieze=g('Carved oak frieze','carved','D',PH+'. The carved repeat does not resolve in the plate',{tex:1});
function pane(q,p,loop,d){
 const k=q.fs.length;q.poly(loop.map(([s,h])=>p(s,h,d)));q.face_to(k,p.n);
}
function glazing(p,a,b,arched=false,lights=false){
 const lo=2.94,hi=arched?8:7.78,c=(a+b)/2;
 const line=arched?arch(a,b,lo,hi,1.3,20):rect(a,b,lo,hi);
 mould(sc,p,line,[[0,.013],[.057,.164],[.126,.196],[.184,.061]]);
 pane(mirror,p,arched?arch(a+.1,b-.1,lo+.1,hi-.1,1.25,20):rect(a+.1,b-.1,lo+.1,hi-.1),.048);
 if(lights){
  // Two bright rounded squares low in the arched glass, figure 113. Size and height read by eye.
  for(const t of [.26,.71]){
   const x=a+(b-a)*t;
   pane(g('Light in arched panel, two squares','ivory','D',PH+'. Two bright rounded squares. Reflection inferred'),p,[[x-.22,4.08],[x+.22,4.08],[x+.31,4.2],[x+.31,4.66],[x+.22,4.78],[x-.22,4.78],[x-.31,4.66],[x-.31,4.2]],.059);
   mould(sc,p,rect(x-.33,x+.33,4.06,4.8),[[0,.05],[.05,.1],[.09,.05]]);
  }
 }else if(arched){
  // The bright ovals are painted light in a fixed panel, not ports through the vent.
  for(const z of [3.98,5.86,6.69])bx(sc,p,a+.11,b-.11,z-.056,z+.056,.055,.136);
  for(const t of [-1,1]){
   const x=c+t*(b-a)*.181;
   const loop=Array.from({length:20},(_,i)=>[x+.36*cos(i*TAU/20),4.97+.525*sin(i*TAU/20)]);
   pane(reflected,p,loop,.059);
  }
  bx(sc,p,c-.045,c+.045,4.03,5.82,.05,.123);
 }else{
  pane(reflected,p,rect(a+.24,b-.24,3.35,6.47),.057);
  for(const t of [-1,0,1])bx(sc,p,c+t*(b-a)*.224-.047,c+t*(b-a)*.224+.047,3.29,6.52,.06,t===0?.178:.119);
  for(const h of [3.26,4.39,5.43,6.53])bx(sc,p,a+.215,b-.215,h-.055,h+.055,.06,.147);
  pane(sc,p,[[a+.18,6.8],[c,7.63],[b-.18,6.8],[b-.18,6.66],[c,7.44],[a+.18,6.66]],.159);
 }
}
function frame(f,s,t,h,k){
 if(t-s<.55)return;
 mould(sc,f,rect(s,t,h,k),[[0,.013],[.054,.103],[.11,.105],[.15,.016]]);
}
// Cover the hairline wedge left in the cornice where two wall faces meet at a slight angle.
const walls=rec.edges.filter(e=>e.type!=='open'&&!(e.a[0]<639&&e.b[0]<639)).map(e=>({e,f:e.forward?plane(e.a,e.b):plane(e.b,e.a),d:e.type==='shell'?0:.14}));
walls.forEach((u,i)=>walls.slice(i+1).forEach(v=>{
 const dot=u.f.n[0]*v.f.n[0]+u.f.n[1]*v.f.n[1];if(dot<.94||dot>.99999)return;
 for(const p of [u.e.a,u.e.b])for(const q of [v.e.a,v.e.b])if(Math.hypot(p[0]-q[0],p[1]-q[1])<.01){
  const nx=u.f.n[0]+v.f.n[0],ny=u.f.n[1]+v.f.n[1],m=Math.hypot(nx,ny),ex=ny/m,ey=-nx/m,d=Math.max(u.d,v.d);
  bx(trim,plane([p[0]-ex*.07,p[1]-ey*.07],[p[0]+ex*.07,p[1]+ey*.07]),0,.14,8.04,H,d?d-.04:.02,d+.37); // on the plating, stay inside it
 }
}));
for(const edge of rec.edges){
 if(edge.type==='open')continue;
 const {a,b,forward,nb}=edge,side=edge.type==='shell',pair=nb==='D-u152';
 const f=forward?plane(a,b):plane(b,a),L=f.L;
 const cut=edge.openings.map(o=>forward?o:{...o,t0:L-o.t1,t1:L-o.t0}).sort((p,q)=>p.t0-q.t0);
 const outline=[[0,0]],head=pair?7.45:6.7;
 const pantry=(a[0]<639&&b[0]<639&&Math.abs(b[1]-a[1])>1&&Math.abs(f.n[0])>.9);
 const depth=s=>pantry?(639-f(s,0)[0])/f.n[0]:side?0:.14; // .14 clears the neighbouring plain walls, which stand .11 to .125 off the line
 const panel=(s,h,d=0)=>f(s,h,d+depth(s));panel.n=f.n;panel.e=f.e;
 for(const {t0,t1,kind} of cut){
  outline.push([t0,0],[t0,head],[t1,head],[t1,0]);
  if(kind==='gap')continue;
  for(const s of [t0,t1]){
   const k=oak.fs.length;
   oak.poly([f(s,0,-.11),panel(s,0,.07),panel(s,head,.07),f(s,head,-.11)]);
   oak.face_to(k,[...f.e.map(t=>t*(s===t0?1:-1)),0]);
   if(pantry)col.poly([f(s,0),panel(s,0),panel(s,head),f(s,head)]);
   bx(trim,panel,s-.076,s+.076,0,head+.11,.012,.14);
  }
  bx(trim,panel,t0-.08,t1+.08,head,head+.2,-depth(t0)-.12,.18);
  const w=(t1-t0)/(pair?2:1);
  for(const rev of pair?[false,true]:[false]){
   const [x,y]=f(rev?t1:t0,0),rot=Math.atan2(f.e[1],f.e[0])*360/TAU+(rev?180:0);
   inst('second leaf '+w.toFixed(2)+(pair?' glazed':''),doorLeaf(w,head-.07,'oak',{solid:!pair,panes:pair}),x,y,.015,{rot,door:rev?90:-90,flat:0,conf:'D',src:pair?PH+'. Upper glazing divisions estimated':GA+'. Leaf finish inferred',label:pair?'After glazed door':'Service or entrance door'});
  }
 }
 outline.push([L,0],[L,H],[0,H]);
 const lights=side?rec.ports.filter(p=>(p.side==='port')===(a[1]<0)&&p.x>=Math.min(a[0],b[0])&&p.x<Math.max(a[0],b[0])).map(p=>({s:(p.x-f(0,0)[0])/f.e[0],h:p.h})).sort((p,q)=>p.s-q.s):[];
 const holes=[];
 for(const {s,h} of lights){
  const r=Math.min(.91,s-.04,L-s-.04);if(r<.06)throw Error('sidelight outside '+s);
  const v=[[-r,-.68],[-.7*r,-1.03],[.7*r,-1.03],[r,-.68],[r,.68],[.7*r,1.03],[-.7*r,1.03],[-r,.68]].map(([u,z])=>[s+u,h+z]);
  holes.push(v);mould(sc,panel,v,[[0,.002],[.042,.105],[.095,.12],[.12,.01]]);
  const glass=g('Lit inner sidelights','glass','D',W+'. Light level inferred'),k=glass.fs.length;
  glass.poly(v.map(t=>panel(...t)));glass.face_to(k,f.n);
  for(const t of [s-1.34,s+1.34])if(t>.1&&t<L-.1){
   bx(sc,panel,t-.092,t+.092,3.8,7.77,0,.16);
   for(const z of [3.8,7.62])bx(sc,panel,t-.15,t+.15,z,z+.16,0,.23);
  }
 }
 for(const [q,loops] of [[oak,[outline,...holes]],[col,[outline]]]){
  const k=q.fs.length,i0=q.fv.length;q.region(loops,(s,h)=>panel(s,h),{sa:8,sb:12});q.face_to(k,f.n);
  if(q===oak)for(let i=i0;i<q.fv.length;i++){
   const [x,y,z]=q.pos[q.fv[i]];
   q.uv[2*i]=z-zD(x,y);q.uv[2*i+1]=1.64*(x*f.e[0]+y*f.e[1]);
  }
 }
 // The adjoining space sees a finished back. Leave the shell lights clear.
 if(!side) {
  const k=oak.fs.length;oak.region([outline],(s,h)=>f(s,h,-.11),{sa:8,sb:12});oak.face_to(k,f.n.map(t=>-t));
  for(const s of [0,L]){const k=oak.fs.length;oak.poly([f(s,0,-.11),panel(s,0),panel(s,H),f(s,H,-.11)]);oak.face_to(k,[...f.e.map(t=>t*(s===0?-1:1)),0]);}
 }
 run(trim,panel,0,L,[[8.04,.018],[8.1,.135],[8.23,.14],[8.31,.065],[8.91,.07],[9.02,.16],[9.11,.22],[9.22,.22],[H,.36]]);
 const k=frieze.fv.length;
 frieze.poly(rect(0,L,8.318,8.905).map(v=>panel(...v,.079)));
 for(let j=k;j<frieze.fv.length;j++){
  const [x,y,z]=frieze.pos[frieze.fv[j]];
  frieze.uv[2*j]=(x*f.e[0]+y*f.e[1])/1.54;frieze.uv[2*j+1]=(z-zD(x,y)-8.318)/.587;
 }
 // The casing face that looks across to the port side holds the arch at the plate's right edge.
 const front=nb==='D-s348'&&Math.abs(a[1]-10.774)<.1&&Math.abs(b[1]-10.774)<.1;
 if(front){
  const s=(Math.max(a[0],b[0])-.16-f(0,0)[0])/f.e[0],[x,y]=panel(s,0,.2);
  sc.lathe([[.22,2.72],[.22,2.95],[.14,3.04],[.12,7.55],[.17,7.62],[.14,7.7],[.23,7.9],[.23,8.04]],[x,y,0],10);
  col.box(x-.23,x+.23,y-.23,y+.23,0,8.04);
 }
 const divided=(u,v)=>{
  if(v-u<.2)return;
  if(front){
   const corner=(Math.max(a[0],b[0])-f(0,0)[0])/f.e[0],near=corner<L/2;
   const s=near?u+.4:u+.08,t=near?v-.08:v-.4;
   frame(panel,s,t,.53,2.42);glazing(panel,s,t,true,true);return;
  }
  const isArch=(nb==='D-s348'||nb==='D-s316')&&L>5;
  const count=isArch?1:Math.max(1,Math.round((v-u)/(side?3.05:2.9))),w=(v-u)/count;
  for(let j=0;j<count;j++){
   const s=u+w*j+.12,t=s+w-.24;frame(panel,s,t,.53,side?2.36:2.42);
   if(side)frame(panel,s,t,2.52,3.55);
   else if(isArch)glazing(panel,s+.055,t-.055,true);
   else {
    frame(panel,s,t,2.88,7.89);
    if(w>1.5){
     pane(dark,panel,rect(s+.172,t-.172,3.035,7.72),.017);
     pane(oak,panel,rect(s+.218,t-.218,3.086,7.67),.03);
     for(let i=oak.fv.length-4;i<oak.fv.length;i++){
      const [x,y,z]=oak.pos[oak.fv[i]];oak.uv[i*2]=z-zD(x,y);oak.uv[i*2+1]=1.7*(x*f.e[0]+y*f.e[1]);
     }
    }
   }
   if(!side&&w>1.3){
    const c=u+w*j+.04;
    bx(sc,panel,c-.064,c+.064,2.77,8.02,.024,.185);
    for(const z of [2.78,7.91])bx(trim,panel,c-.12,c+.12,z,z+.104,.017,.24);
   }
  }
 };
 let start=0;
 for(const {t0,t1} of [...cut,{t0:L,t1:L}]){
  if(t0-start>.2){
   bx(trim,panel,start,t0,0,.38,0,.11);
   bx(trim,panel,start,t0,side?3.67:2.55,side?3.81:2.72,0,.195);
   // The centre pair swings. The grilles beside it are fixed to the lining.
   const target=pair?8.05:nb==='D-201'?-18.77:undefined;
   const mid=target===undefined?-1:(target-f(0,0)[1])/f.e[1];
   if(mid>start+2.55&&mid<t0-2.55){
    divided(start,mid-2.5);divided(mid+2.5,t0);
    glazing(panel,mid-2.34,mid+2.34);
    frame(panel,mid-2.3,mid+2.3,.53,2.42);
   }else divided(start,t0);
  }
  start=t1;
 }
}
// The moulded plinth on the foreground column rises well above table height.
const post=li=>[['oak',q=>{
 q.box(-.39,.39,-.39,.39,0,2.77);
 if(li){q.lathe([[.46,2.7],[.46,2.91],[.22,3.11],[.19,8.48],[.34,8.67],[.29,9.12]],[0,0,0],10);return;}
 q.lathe([[.4,2.7],[.478,2.74],[.478,2.81],[.4,2.87],[.37,2.97],[.31,3.02],[.3,3.09],[.214,3.17]],[0,0,0],14);
 // 12 shallow full length flutes on a tapered shaft.
 const rings=[[.214,3.17,0],[.214,3.24,.018],[.19,8.23,.018],[.19,8.29,0]];
 q.grid(rings.map(([r,z,h])=>Array.from({length:48},(_,i)=>{
  const a=i*TAU/48,b=r-(i%4===2?h:0);return[b*cos(a),b*sin(a),z];
 })),{closeJ:true,flip:true});
 q.lathe([[.19,8.29],[.245,8.32],[.25,8.38],[.215,8.41],[.236,8.49],[.325,8.58],[.376,8.61],[.39,8.65],[.38,8.7],[.31,8.72],[.28,8.77],[.28,9.09]],[0,0,0],14);
 q.box(-.44,.44,-.44,.44,0,.25);q.box(-.423,.423,-.423,.423,2.51,2.72);
}]];
for(const [x,y] of rec.columns){
 inst('turned column',post,x,y,0,{conf:'D',src:PH+'. Three capitals fix the pitch. The continuation is inferred',label:'Turned oak column on a pedestal'});
 col.box(x-.46,x+.46,y-.46,y+.46,0,9.14);
}
for(const e of [-1,1])for(const [x0,x1,y] of [[639,695,26.193],[668.38,709.4,10.83]]){
 const q=g('Longitudinal girder','oak','D',PH+'. Endpoints inferred');
 for(let s=x0;s<x1;s+=5){
  const u=Math.min(x1,s+5);
  q.box(s,u,e*y-.38,e*y+.38,9.04,H);
  sc.box(s,u,e*y-.48,e*y+.48,9.2,9.32);
 }
}
// Closed Model K. Height is documented, the case width, depth and ornament are not.
{
 const [x,y,h]=rec.piano,q=g('Upright piano','oak','D','Steinway records and Titanic Piano, second class pianos, 2012. Closed case and dimensions apart from height inferred');
 const f=plane([x,y+2.55],[x,y-2.55]);
 bx(q,f,0,5.1,0,h,0,1.31);bx(q,f,-.04,5.14,h-.12,h,1.31,1.5);
 bx(q,f,0,5.1,2.09,2.62,1.31,2.22);
 for(const u of [.17,4.93])bx(q,f,u-.13,u+.13,0,2.09,1.77,2.1);
 for(const [a,b] of [[.16,1.42],[1.55,3.55],[3.68,4.94]])mould(q,Object.assign((s,t,d)=>f(s,t,1.31+d),{n:f.n}),rect(a,b,2.81,h-.24),[[0,.013],[.07,.064],[.12,.01]]);
 col.box(x,x+2.22,y-2.55,y+2.55,0,h);
}
// Common swivel chair. A splat and two returns meet a shaped crest rail.
// Beyond the seat group only the outline is kept: seat, bent rail, two arm posts and the splat.
const farSwivel=[['iron',q=>q.lathe([[.3,0],[.09,1.33]],[0,0,0],3)],['mahogany',q=>{
 const rail=[[-.8,.04,2.36,.18],[-.66,-.5,2.3,.14],[-.45,-.67,2.88,.3],[0,-.79,2.86,.62],[.45,-.67,2.88,.3],[.66,-.5,2.3,.14],[.8,.04,2.36,.18]];
 const k=q.fs.length;q.grid(rail.map(([y,x,z,h])=>[[x,y,z-h],[x,y,z],[x+.11,y*.9,z-h/2]]),{closeJ:true});q.orient(k);
 for(const s of [-1,1]){
  q.tube([[-.1,.68*s,1.4],[0,.775*s,2.27]],.09,3,{normal:[1,0,0]});
  const j=q.fs.length;q.poly([[-.6,.06*s,1.5],[-.6,.15*s,1.5],[-.72,.31*s,2.3],[-.72,.16*s,2.3]]);q.face_to(j,[1,0,0]);
 }
}],['hide',q=>{
 q.lathe([[.76,1.33],[.77,1.48]],[0,0,0],6);
 const k=q.fs.length;q.poly(Array.from({length:6},(_,i)=>[.77*cos(i*TAU/6),.77*sin(i*TAU/6),1.48]));q.face_to(k,[0,0,1]);
}]];
// Outline from figure 113: a broad shield with a nearly flat top and ears, a deep hollow to low
// arms with rolled ends, three splats that fan upwards and S shaped arm supports.
const bar=(q,sections)=>{
 const k=q.fs.length;q.grid(sections,{closeJ:true});q.poly(sections[0]);q.poly(sections.at(-1));q.orient(k);
};
const swivel=li=>li?farSwivel:[['iron',q=>{
 q.lathe([[.34,.006],[.09,.22],[.087,1.08],[.31,1.337]],[0,0,0],5);
}],['mahogany',q=>{
 // [y, x, top, bottom]. The half outline is mirrored, so both ears curl outwards.
 const half=[[.2,-.766,2.86,2.22],[.34,-.722,2.855,2.3],[.4,-.697,2.85,2.56],[.52,-.635,2.84,2.67],[.6,-.58,2.75,2.66]];
 const shield=half.slice().reverse().map(([y,...p])=>[-y,...p]).concat([[0,-.79,2.86,2.22]],half);
 bar(q,shield.map(([y,x,t,b])=>[[x,y,b],[x,y,t],[x+.11,y*.96,t],[x+.11,y*.96,b]]));
 for(const s of [-1,1]){
  const arm=[[.35,-.7,2.62,.3],[.55,-.57,2.34,.15],[.73,-.27,2.29,.13],[.775,.02,2.36,.14]];
  bar(q,arm.map(([y,x,t,h])=>[[x,(y-.07)*s,t-h],[x,(y-.07)*s,t],[x,(y+.07)*s,t],[x,(y+.07)*s,t-h]]));
  // The rolled end overhangs the support.
  const roll=[.68*s,.87*s].map(y=>Array.from({length:5},(_,i)=>[.08+.13*cos(i*TAU/5),y,2.25+.13*sin(i*TAU/5)]));
  bar(q,roll);
  q.tube([[-.1,.68*s,1.4],[.06,.775*s,1.7],[-.08,.73*s,2.02],[0,.775*s,2.25]],.072,4,{normal:[0,1,0]});
 }
 // Close together at the seat, fanning out to the crest.
 for(const t of [-1,0,1]){
  const k=q.fs.length;
  q.grid([[-.6,.105*t,.031,1.5],[-.72,.25*t,.062,2.3]].map(([x,y,w,z])=>[[x,y-w,z],[x,y+w,z],[x+.08,y+w,z],[x+.08,y-w,z]]),{closeJ:true});q.orient(k);
 }
}],['hide',q=>{
 q.lathe([[.76,1.33],[.77,1.45],[.62,1.55]],[0,0,0],8);
 for(const [z,r] of [[1.55,.62],[1.33,.76]]){
  const k=q.fs.length;q.poly(Array.from({length:8},(_,i)=>[r*cos(i*TAU/8),r*sin(i*TAU/8),z]));q.face_to(k,[0,0,z>1.4?1:-1]);
 }
}]];
// The photograph resolves narrow stems above a foot, but no species.
for(const t of rec.tables)inst('centre vase',li=>li?[]:[['silver',q=>q.lathe([[.17,0],[.07,.06],[.04,.5],[.09,.75],[.106,.84]],[0,0,0],9)],['stem',q=>{
 for(let i=0;i<6;i++){const a=i*TAU/6;q.tube([[0,0,.74],[.24*cos(a),.24*sin(a),1.25+.14*sin(2*a)]],.015,3,{normal:[1,0,0]});}
}],['ivory',q=>{
 for(let i=0;i<6;i++){const a=i*TAU/6;q.ball([.24*cos(a),.24*sin(a),1.25+.14*sin(2*a)],[.122,.122,.125],5,3);}
}]],t.x,t.y,2.52,{conf:'D',src:layout,label:'Flowers on stems in a footed vase'});
const settings=li=>li?[]:[['ivory',q=>{
 q.lathe([[.012,.008],[.3,.014],[.41,.054]],[0,0,0],8);
 for(const e of [-1,1]){
  const a=[-.12,0,.023],b=[.17,.155*e,.023],c=[-.126,.153*e,.023],v=[.07,.134*e,.536];
  q.poly([a,c,v]);q.poly([c,b,v]);q.poly([b,a,v]);
 }
}],['silver',q=>{
 for(const y of [-.54,.54])q.poly(rect(-.31,.29,y-.026,y+.026).map(p=>[...p,.016]));
}],['clear',q=>q.lathe([[.088,0],[.021,.08],[.11,.49]],[.44,-.37,0],4)]];
const cloth=l=>li=>[['iron',q=>{
 q.box(-l/2,l/2,-1.49,1.49,2.33,2.49);
 for(const x of [-l/2+1.25,0,l/2-1.25]){
  q.lathe(li?[[.16,0],[.16,2.35]]:[[.15,0],[.12,.45],[.12,1.68],[.26,1.95],[.28,2.36]],[x,0,0],li?5:7);
 }
}],['cloth',q=>{
 const P=rect(-l/2,l/2,-1.5,1.5);q.poly(P.map(p=>[...p,2.52]));
 for(let i=0;i<4;i++){
  const a=P[i],b=P[(i+1)%4],n=li?1:Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])*2);
  const k=q.fs.length,A=Array.from({length:n+1},(_,j)=>{
   const x=a[0]+(b[0]-a[0])*j/n,y=a[1]+(b[1]-a[1])*j/n,t=.048+.038*cos(j*2.7);
   return [[x,y,2.52],[x*(1+t/l),y*(1+t/3),2.44],[x*(1+2*t/l),y*(1+t/1.5),.64+.055*cos(j*2.7)]];
  });
  q.grid(A);q.face_to(k,[b[1]-a[1],a[0]-b[0],0]);
 }
}]];
for(const t of rec.tables){
 const {length:l,x,y,angle:rot}=t;
 inst('linen '+t.n+' '+l.toFixed(2),cloth(l),x,y,0,{rot,conf:'D',src:layout,label:'Long dining table under a cloth'});
 const dx=rot?1.5:l/2,dy=rot?l/2:1.5;col.box(x-dx,x+dx,y-dy,y+dy,0,2.52);
 for(const s of [-1,1])inst('cruets',li=>li?[]:[['silver',q=>{
  q.box(-.26,.26,-.136,.136,0,.125);
  for(const a of [-.16,0,.16])q.lathe([[.065,.125],[.07,.345],[.03,.389],[.03,.462]],[a,0,0],5);
 }]],x+(rot?0:s*l/4),y+(rot?s*l/4:0),2.52,{rot,conf:'D',src:layout,label:'Cruet stand'});
}
for(const {x,y,angle:rot} of rec.seats){
 const sub='ddeck-second-seats-'+Math.floor((x-638)/16)+'-'+Math.floor((y+47)/16);

 inst('fixed revolving chair',swivel,x,y,0,{sub,rot,conf:'C',src:PH+'. Outline from the plate, C. Depth, thickness and position D. Red seat from a secondary account, shade D',label:'Revolving chair fixed to the deck'});
 Z.sub(sub).col.box(x-.754,x+.754,y-.754,y+.754,0,2.88);
 inst('second setting',settings,x+1.61*cos(rot*TAU/360),y+1.61*sin(rot*TAU/360),2.52,{sub,rot,conf:'D',src:layout,label:'Plate, folded napkin, glass and cutlery'});
}
return await Z.finish('parts/ddeck/second.blend');
