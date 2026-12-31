// SPDX-License-Identifier: GPL-3.0-or-later
// First class standard cabin furniture. Sizes scaled from The Shipbuilder 1911, Figs 107 to 111 (Olympic) and the B 21 picture.
import {lerp,rect,cr,arc,rrect,TAU,sin,cos,swap,move,chain,mirrorX} from './core.mjs';
import {bail,knob,cup,screw,gallery,hook,URN,VASE,SPOOL,spools,soft,drape} from './hard.mjs';
const W='mahogany';
const XZ=(y,s=1)=>(a,b,c)=>[a,y+s*c,b],YZ=(x,s=1)=>(a,b,c)=>[x+s*c,a,b];
export const BEAD=[[0,0],[.008,.012],[.02,.014],[.03,.006],[.036,-.012],[.05,-.018]];
// drawer front on +Y
export function drawer(p,m,x0,x1,z0,z1,y,o={}){p.box(m,x0,x1,y,y+.028,z0,z1,.006);p.frame(m,rect(x0+.03,x1-.03,z0+.03,z1-.03),[[0,0],[.007,.01],[.018,.01],[.026,0]],XZ(y+.028),[0,1,0]);if(o.h==='bail')bail(p,o.m||'brass',(x0+x1)/2,y+.028,(z0+z1)/2+.03,o.w||.26);else if(o.h==='knob')knob(p,o.m||'brass',(x0+x1)/2,y+.028,(z0+z1)/2,.026);else if(o.h==='cup')cup(p,o.m||'brass',(x0+x1)/2,y+.028,(z0+z1)/2,.17);if(o.lock)p.at(chain(move((x0+x1)/2,y+.028,z1-.05),q=>[q[0],q[2],q[1]]),()=>p.turn('brass',[[.012,0],[.012,.004]],0,0,0,10));}
export function dressing(p){
 const hw=1.32,d=1.5,h=2.5;
 // legs: square block, then turned
 for(const sx of[-1,1])for(const y of[.13,d-.13]){const x=sx*(hw-.14);p.box(W,x-.085,x+.085,y-.085,y+.085,1.72,h-.06,.01);
  p.turn(W,[[.03,0],[.036,.02],[.038,.06],[.032,.1],[.04,.13],[.052,.6],[.066,1.12],[.05,1.17],[.045,1.2],[.062,1.225],[.045,1.25],[.05,1.3],[.082,1.42],[.09,1.52],[.078,1.62],[.05,1.665],[.075,1.69],[.075,1.72]],x,y,0,15);}
 // carcass rail with stepped apron, front and sides
 const ap=[[-hw+.2,h-.06],[-hw+.2,h-.62],[-.62,h-.62],[-.56,h-.6],[-.5,h-.5],[-.44,h-.46],[.44,h-.46],[.5,h-.5],[.56,h-.6],[.62,h-.62],[hw-.2,h-.62],[hw-.2,h-.06]];
 p.plate(W,ap,0,.06,XZ(d-.17),.006);
 p.plate(W,[[-hw+.2,h-.06],[-hw+.2,h-.6],[hw-.2,h-.6],[hw-.2,h-.06]],0,.05,XZ(.08),0);
 for(const s of[-1,1])p.plate(W,[[.2,h-.06],[.2,h-.6],[d-.2,h-.6],[d-.2,h-.06]],0,.05,(a,b,c)=>[s*(hw-.2+c),a,b],0);
 p.box(W,-hw+.2,hw-.2,.1,d-.17,h-.62,h-.6,0);
 drawer(p,W,-hw+.26,-.6,h-.54,h-.12,d-.11,{h:'bail'});drawer(p,W,.6,hw-.26,h-.54,h-.12,d-.11,{h:'bail'});drawer(p,W,-.5,.5,h-.42,h-.12,d-.11,{h:'bail',lock:1});
 // top with moulded edge and gallery
 const top=[[0,0],[.03,.004],[.045,.02],[.045,.035],[.03,.045],[.035,.055],[.02,.062]];
 const L=o=>[[-hw-o,-0],[hw+o,-0],[hw+o,d+o],[-hw-o,d+o]];p.skin(W,[[0,0],[.03,.008],[.046,.022],[.046,.04],[.03,.052]].map(([o,z])=>L(o-.02).map(q=>[q[0],q[1],h-.06+z])),{closeJ:true,caps:1});
 gallery(p,'brass',[[-hw+.01,.62],[-hw+.01,d-.02],[hw-.01,d-.02],[hw-.01,.62]],h-.008,.075);
 // upper stage: two drawer boxes and a lower centre
 const z1=h-.008,z2=h+.88;
 for(const s of[-1,1]){const x0=s>0?.5:-1.16,x1=s>0?1.16:-.5;p.box(W,x0,x1,.03,.62,z1,z2,.008);p.box(W,x0-.03,x1+.03,.03,.66,z2,z2+.04,.012);drawer(p,W,x0+.05,x1-.05,z2-.32,z2-.05,.62,{h:'knob'});drawer(p,W,x0+.05,x1-.05,z1+.05,z2-.38,.62,{});gallery(p,'brass',[[x0,.05],[x0,.63],[x1,.63],[x1,.05]],z2+.04,.075);}
 p.box(W,-.5,.5,.03,.55,z1,z1+.5,.008);p.box(W,-.5,.5,.03,.6,z1+.5,z1+.53,.008);gallery(p,'brass',[[-.5,.58],[.5,.58]],z1+.53,.075);drawer(p,W,-.46,-.06,z1+.07,z1+.26,.55,{});drawer(p,W,-.46,-.06,z1+.28,z1+.46,.55,{});
 p.box(W,-.5,.5,.03,.1,z1+.53,z2+.2,0);
 // mirror: standards with scrolled feet, eared head, cut corners
 const b=z2+.03,t=6.06,o=[];const half=[[1.03,b],[1.05,b+.05],[1.0,b+.1],[.93,b+.14],[.9,b+.22],[.88,b+.4],[.88,t-.42],[1.0,t-.36],[1.02,t-.3],[.97,t-.29],...arc(1.0,t,.3,262,190,6).slice(1).map(q=>q),[.68,t-.01],[.66,t]];
 for(const q of half)o.push(q);for(const q of half.slice().reverse())o.push([-q[0],q[1]]);
 const gl=[[-.5,b+.12],[.5,b+.12],[.62,b+.24],[.62,t-.38],[.48,t-.24],[-.48,t-.24],[-.62,t-.38],[-.62,b+.24]];
 p.plate(W,[o,gl],.1,.2,XZ(0),.012);
 p.frame(W,gl.map(q=>q),[[-.05,0],[-.042,.022],[-.02,.028],[0,.012],[.012,-.03]],XZ(.2),[0,1,0]);
 for(const s of[-1,1]){p.turn(W,[[.045,b+.5],[.05,b+.52],[.036,b+.55],[.042,b+.9],[.046,t-.7],[.036,t-.52],[.052,t-.49],[.045,t-.46]],s*.78,.2,0,14);}
 p.plate(W,o,.03,.1,XZ(0),0);
 const g=p.m('mirror',30);const k=g.fs.length;g.poly(gl.map(q=>[q[0],.165,q[1]]));g.face_to(k,[0,1,0]);
 p.at(chain(move(0,.2,t-.14),q=>[q[0],q[2],q[1]]),()=>p.plate('brass',[[-.035,-.05],[.035,-.05],[.035,.01],...arc(0,.01,.035,0,180,6).slice(1)],0,.012,(a,c,e)=>[a,c,e],.004));
}
// lattice bedstead of Fig 111. Head at x=0 end, runs along +X, back rail on the wall (y=0)
export const BED={L:6.3,W:2.7};
export function bedLattice(p){const {L,W:B}=BED,r=.075,H=3.42,F=2.55;
 const post=(x,y,h)=>{p.skin(W,[[r*.7,0],[r*.72,.3],[r,1.1],[r,h-.05]].map(([q,z])=>[[x-q,y-q,z],[x+q,y-q,z],[x+q,y+q,z],[x-q,y+q,z]]),{closeJ:true,caps:1});p.box(W,x-r-.018,x+r+.018,y-r-.018,y+r+.018,h-.05,h-.01,.008);p.turn(W,URN.map(q=>[q[0]*1.05,q[1]*1.1]),x,y,h-.01,12);};
 const end=(x,h)=>{for(const y of[r,B-r])post(x,y,h);const y0=2*r,y1=B-2*r,bar=(z0,z1,w)=>p.box(W,x-w,x+w,y0,y1,z0,z1,.008);
  bar(h-.15,h-.07,.04);bar(h-.62,h-.55,.034);bar(1.35,1.55,.045);
  const n=3,w=(y1-y0)/n;for(let i=0;i<n;i++){const a=y0+i*w,b=a+w,c=(a+b)/2,zm=h-.35;if(i)p.box(W,x-.026,x+.026,a-.026,a+.026,h-.56,h-.14,.006);
   for(const [q0,q1] of[[[a+.02,h-.55],[b-.02,h-.15]],[[a+.02,h-.15],[b-.02,h-.55]]])p.tube(W,[[x,q0[0],q0[1]],[x,q1[0],q1[1]]],.02,6,{normal:[1,0,0]});
   p.at(q=>[x+q[2],c+q[0],zm+q[1]],()=>{const O=arc(0,0,.105,0,342,p.li?9:17,.062);p.plate(W,O,-.036,.036,(u,v,t)=>[u,v,t],.012);});}
  const m=8;for(let i=1;i<m;i++){const y=lerp(y0,y1,i/m);p.box(W,x-.018,x+.018,y-.024,y+.024,1.53,h-.6,.004);}};
 end(r,H);end(L-r,F);
 // side boards: the head end sweeps up against rolling
 for(const y of[r-.03,B-r-.03]){const top=[[L-2*r,2.0],[2.3,2.0],[1.9,2.03],[1.6,2.12],[1.42,2.27],[1.3,2.46],[1.12,2.58],[.85,2.62],[2*r,2.62]];const o=[[2*r,1.42],[L-2*r,1.42],...cr(top,p.li?1:5)];
  p.plate(W,o,0,.075,XZ(y),.014);if(y>1&&!p.li)p.box(W,1.9,L-.4,y+.075,y+.087,1.52,1.545,.004);}
 p.box('iron',2*r,L-2*r,r,B-r,1.42,1.47,0);for(let i=0;i<4&&!p.li;i++)p.box('iron',.6+i*1.7,.7+i*1.7,.08,B-.08,1.37,1.42,.004);
 bedding(p,2*r+.02,L-2*r-.02,.13,B-.13,1.47);
 drape(p,'cotton',[[.16,B-.09],[L-.16,B-.09]],1.44,.07,{seed:1,flip:0});}
export function bedding(p,x0,x1,y0,y1,z,o={}){ // mattress, sheet turned down, counterpane, bolster and pillow. Head at x0
 const h=o.h||.5,t=z+h;soft(p,'ticking',x0,x1,y0,y1,z,t,{e:.12,v:.22,n:8,k:28,tex:2});
 const nx=p.li?6:20,ny=p.li?6:16,xs=x0+(o.turn||1.55);
 const skin=(m,a,b,lift,tex)=>{const R=[];for(let i=0;i<=nx;i++){const x=lerp(a,b,i/nx);R.push(Array.from({length:ny+1},(_,j)=>{const v=j/ny*2-1,e=Math.abs(v),drop=e>.86?(e-.86)/.14:0,y=lerp(y0-.012,y1+.012,.5+.5*Math.sign(v)*Math.min(1,e/.93)),crown=.05*(1-v*v),rip=p.li?0:.016*sin(x*1.9+v*2.3+sin(v*3.1+x))+.011*sin(x*4.3-v*5+2*sin(x*1.3))+.006*sin(x*9-v*7+3*sin(v*2));const xe=(x-a)/(b-a),foot=xe>.94?(xe-.94)/.06:0;return [x,y,t+lift+crown+rip*(1-drop)-drop*drop*.16-foot*foot*.1];}));}
  const g=p.m(m,70,tex),k=g.fs.length;g.grid(R);g.face_to(k,[0,0,1]);};
 skin('linen',xs-.02,x1+.01,.022,2);
 // turned down sheet, a soft roll and a flat fold
 {const R=[],n=p.li?6:20;for(const [dx,dz] of[[-.02,.03],[-.05,.05],[-.035,.078],[.02,.085],[.5,.062],[.53,.05],[.52,.028]])R.push(Array.from({length:n+1},(_,j)=>{const v=j/n*2-1,e=Math.abs(v),d=e>.86?(e-.86)/.14:0;return [xs+dx+.012*sin(v*5),lerp(y0-.02,y1+.02,.5+.5*Math.sign(v)*Math.min(1,e/.93)),t+dz+.05*(1-v*v)-d*d*.17];}));const g=p.m('linen',70,2),k=g.fs.length;g.grid(R);g.face_to(k,[0,0,1]);}
 const c=(y0+y1)/2,w=Math.min(1.08,(y1-y0)/2-.03);soft(p,'linen',x0+.02,x0+1.42,c-w,c+w,t+.02,t+.62,{e:.45,v:.72,sag:.12,rip:.012,n:14,k:24,tex:2});}
export function chair(p,arms){ // lattice back, cane seat. Front looks along +Y, origin under the seat centre
 const H=2.98,z=1.46,w=.74;
 for(const s of[-1,1]){p.skin(W,[[.045,.0,.66],[.05,.55,.7],[.058,z-.18,.72],[.062,z,.72]].map(([q,h,y])=>[[s*(w-.04)-q,y-q,h],[s*(w-.04)+q,y-q,h],[s*(w-.04)+q,y+q,h],[s*(w-.04)-q,y+q,h]]),{closeJ:true,caps:1});
  const bk=cr([[-.86,0],[-.74,.6],[-.69,1.2],[-.69,1.6],[-.76,2.2],[-.88,2.86],[-.92,H]],p.li?1:3);p.skin(W,bk.map(([y,h])=>{const q=.05,x=s*(w-.14+.02*(h/H));return [[x-q,y-q,h],[x+q,y-q,h],[x+q,y+q*.8,h],[x-q,y+q*.8,h]];}),{closeJ:true,caps:1});
  p.box(W,s*(w-.09)-.025,s*(w-.09)+.025,-.66,.68,z-.2,z-.02,.006);}
 p.box(W,-w+.09,w-.09,.69,.75,z-.2,z-.02,.006);p.box(W,-w+.17,w-.17,-.71,-.65,z-.2,z-.02,.006);
 // seat frame with rounded front corners, cane panel dished
 const fr=[[-w+.12,-.66],[w-.12,-.66],...arc(w-.08,.7,.09,-10,90,p.li?1:5).map(q=>q),...arc(-w+.08,.7,.09,90,190,p.li?1:5)],inn=rrect(-w+.17,w-.17,-.5,.6,.06,4);p.plate(W,[fr,inn],z-.03,z+.035,(a,b,c)=>[a,b,c],.014);
 const n=p.li?1:6,R=Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>{const u=i/n*2-1,v=j/n*2-1;return [u*(w-.165),.05+v*.555,z+.02-.03*(1-u*u)*(1-v*v)];}));for(const s of[1,-1]){const g=p.m('cane',60,.75),k=g.fs.length;g.grid(R.map(r=>r.map(q=>[q[0],q[1],q[2]-(s<0?.01:0)])));g.face_to(k,[0,0,s]);}
 // back: serpentine top rail, lower rail, crossing ribs
 const lean=(h)=>h<1.6?-.69:lerp(-.69,-.92,((h-1.6)/1.38)**1.15),f=o=>(a,b,c)=>[a,lean(b)-.03+c+o,b],e=w-.17;
 const tr=[[-e,2.62],...cr([[-e,2.62],[-.3,2.6],[0,2.6],[.3,2.6],[e,2.62]],p.li?1:4).slice(1),...cr([[e,2.84],[.44,2.83],[.24,2.9],[0,2.95],[-.24,2.9],[-.44,2.83],[-e,2.84]],p.li?1:5)];p.plate(W,tr,0,.06,f(0),.012);p.plate(W,rect(-e,e,1.78,1.9),0,.055,f(0),.01);
 for(const s of[-1,1])for(const [a,b] of[[.3,.2],[.19,-.07]]){const P=cr([[s*a,1.88],[s*lerp(a,b,.62),2.06],[s*b,2.26],[s*lerp(a,b,.62),2.46],[s*a,2.64]],p.li?1:6);p.skin(W,P.map(q=>[[-.022,-.012],[.022,-.012],[.022,.012],[-.022,.012]].map(t=>[q[0]+t[0],lean(q[1])+t[1]-.002*s,q[1]])),{closeJ:true,caps:1});}}
export function lamp(p){ // portable table lamp, pleated shade. Height 1.45
 const m='cream';p.box(m,-.17,.17,-.17,.17,0,.045,.012);p.box(m,-.13,.13,-.13,.13,.045,.09,.012);
 p.turn(m,[[.1,.09],[.105,.11],[.07,.14],[.045,.19],[.05,.24],[.075,.3],[.08,.36],[.06,.42],[.035,.47],[.055,.5],[.055,.515],[.03,.53],[.03,.56]],0,0,0,24);
 p.at(q=>[q[0],q[2],q[1]],()=>{});for(const s of[-1,1])p.tube(m,cr([[s*.02,0,.55],[s*.085,0,.6],[s*.1,0,.68],[s*.075,0,.76],[s*.02,0,.8]],p.li?1:5),.016,8,{normal:[0,1,0]});p.ball(m,[0,0,.665],[.058,.058,.062],16,10);
 p.turn(m,[[.035,.79],[.06,.82],[.08,.87],[.085,.92],[.05,.95],[.02,.97],[.02,1.02]],0,0,0,20);p.turn('brass',[[.03,1.02],[.032,1.1],[.026,1.12]],0,0,0,14);p.turn('frost',[[.03,1.12],[.055,1.17],[.05,1.22],[0,1.25]],0,0,0,14);
 const n=p.li?14:60;const R=[[.315,1.0],[.29,1.12],[.2,1.27],[.085,1.38]].map(([r,h])=>Array.from({length:n},(_,j)=>{const a=j/n*TAU,q=p.li?1:1+(j&1?.04:-.04);return [cos(a)*r*q,sin(a)*r*q,h];}));p.skin(p.m('silk',12),R,{closeJ:true});for(const [r,h] of[[.322,1.004],[.09,1.378]])p.tube('cream',Array.from({length:p.li?9:25},(_,j)=>{const a=j/(p.li?8:24)*TAU;return [cos(a)*r,sin(a)*r,h];}),.008,5);p.turn('brass',[[.03,1.385],[.03,1.4],[.012,1.41],[.018,1.43],[0,1.45]],0,0,0,12);
 for(let i=0;i<3;i++){const a=i/3*TAU;p.tube('brass',[[cos(a)*.03,sin(a)*.03,1.1],[cos(a)*.3,sin(a)*.3,1.02]],.006,5);}}
// folding wash cabinet, Fig 109 and negatives G10779, G10780. basin: -1 or 1, the side of the open basin
export function washstand(p,basin=1,both=false){const hw=1.525,d=.98;
 p.box(W,-hw,-hw+.06,0,d,0,3.42,.008);p.box(W,hw-.06,hw,0,d,0,3.42,.008);p.box(W,-.03,.03,0,d-.03,.1,3.42,.004);p.box(W,-hw,hw,0,.03,.02,3.95,0);
 p.box(W,-hw+.02,hw-.02,.03,d-.03,.0,.2,.006);p.box(W,-hw+.06,hw-.06,.03,d-.04,1.0,1.04,0);
 for(const s of[-1,1])drawer(p,W,s<0?-hw+.09:.05,s<0?-.05:hw-.09,.26,.84,d-.04,{h:'cup'});
 p.box(W,-hw+.06,hw-.06,.03,d-.04,.2,.88,0);
 // hollow moulding over the drawers
 p.mould(W,[hw,d-.05,0],[-hw,d-.05,0],[[0,.88],[.09,.9],[.11,.94],[.1,.99],[.06,1.04],[.03,1.1],[.02,1.18],[0,1.2]]);
 for(const s of[-1,1]){const x0=s<0?-hw+.09:.05,x1=s<0?-.05:hw-.09;p.box(W,x0,x1,d-.04,d-.012,1.24,2.16,.006);p.frame(W,rect(x0+.13,x1-.13,1.38,2.02),BEAD,XZ(d-.012),[0,1,0]);for(const q of[x0+.25,x1-.25])p.box('brass',q-.09,q+.09,d-.014,d-.005,1.225,1.24,.002);}
 p.box(W,-hw+.06,hw-.06,.03,d-.04,1.2,2.2,0);p.box(W,-hw-.01,hw+.01,0,d+.02,2.2,2.26,.012);
 // spool gallery and frieze
 p.box(W,-hw,hw,0,d-.02,3.3,3.36,.008);spools(p,W,-hw+.06,hw-.06,d-.08,3.36,.16);p.box(W,-hw,hw,0,d-.02,3.52,3.56,.008);p.box(W,-hw+.03,hw-.03,0,d-.1,3.56,3.88,.008);p.box(W,-hw-.02,hw+.02,0,d-.04,3.88,3.93,.014);p.turn(W,[[.03,3.6],[.035,3.63],[.02,3.7],[.035,3.8],[.03,3.86]],0,d-.09,0,10);
 // bays
 for(const s of[-1,1]){const x0=s<0?-hw+.06:.03,x1=s<0?-.03:hw-.06,open=both||s===basin,c=(x0+x1)/2;
  if(open){p.box('porcelain',x0,x1,.03,.06,2.26,3.3,.004);
   p.box(W,x0+.01,x1-.01,.5,d+.98,2.2,2.36,.012);p.box('porcelain',x0+.05,x1-.05,.55,d+.93,2.36,2.4,.008);
   // oval bowl, raised back
   const n=p.li?14:48,by=d+.33,ring=(r,z,h=0)=>Array.from({length:n},(_,j)=>{const a=j/n*TAU,k=Math.max(0,-sin(a));return [c+cos(a)*.6*r,by+sin(a)*.5*r,z+h*k**4];});
   p.skin('porcelain',[ring(.5,2.4),ring(.72,2.43),ring(.92,2.52),ring(.99,2.62),ring(1,2.68,.09),ring(.985,2.695,.09),ring(.95,2.68,.09),ring(.9,2.6),ring(.74,2.49),ring(.45,2.44),ring(.1,2.43)],{closeJ:true,orient:false});{const g=p.m('porcelain');}
   p.turn('nickel',[[.05,2.432],[.045,2.436],[.02,2.434]],c,by,0,14);
   // soap trays and tap on the back
   for(const q of[-1,1]){const R=[[0,0],[.0,.09],[.02,.1],[.12,.1],[.14,.08],[.12,.06],[.06,.02],[0,0]];const xs=[0,.02,.06,.24,.28,.3];p.skin('porcelain',xs.map((x,i)=>R.map(([o,z])=>[c+q*(.1+x),.06+o*(i===0||i===5?.82:1),2.9+z])),{caps:1});}
   tap(p,'nickel',c,.06,2.93);
   for(const q of[x0+.03,x1-.03])p.tube('brass',[[q,d-.05,3.16],[q,d+.86,2.4]],.01,6,{normal:[1,0,0]});}
  else{p.box(W,x0,x1,.03,.06,2.26,3.3,.004);p.box(W,x0+.01,x1-.01,.1,d+.92,2.26,2.31,.01);for(const q of[x0+.2,x1-.2])p.box('brass',q-.09,q+.09,d-.12,d+.1,2.309,2.316,.002);for(const q of[x0+.03,x1-.03])p.tube('brass',[[q,d-.05,3.16],[q,d+.8,2.32]],.01,6,{normal:[1,0,0]});}
  // upper drawers and shelves with galleries
  const a=s<0?-hw:.8,b=s<0?-.8:hw;p.box(W,a,b,.02,.62,3.93,4.28,.006);drawer(p,W,a+.05,b-.05,3.97,4.24,.62,{h:'knob'});p.box(W,a-(s<0?.03:0),b+(s>0?.03:0),.02,.68,4.28,4.32,.01);
  spools(p,W,a+.03,b-.03,.64,4.32,.12,.11);p.box(W,a-.005,b+.005,.625,.66,4.44,4.465,.006);const ex=s<0?a:b;p.box(W,ex-.018,ex+.018,.04,.65,4.44,4.465,.006);
  const a2=s<0?-1.38:.8,b2=s<0?-.8:1.38;p.box(W,a2,b2,.02,.5,4.84,4.88,.01);spools(p,W,a2+.03,b2-.03,.46,4.88,.11,.11);p.box(W,a2,b2,.445,.475,4.99,5.012,.006);const e2=s<0?a2:b2;p.box(W,e2-.016,e2+.016,.04,.47,4.99,5.012,.006);
  // scrolled wings behind the shelves
  const w=[[.79,4.32],[1.3,4.32],[1.2,4.4],[1.12,4.55],[1.14,4.7],[1.26,4.84],[1.3,4.88],[1.3,5.0],[1.12,5.08],[1.0,5.26],[.93,5.5],[.9,5.62],[.94,5.7],[.88,5.78],[.79,5.76]];p.plate(W,p.li?w:[...w.slice(0,2),...cr(w.slice(1,7),4).slice(1),...cr(w.slice(7,13),4),w[13],w[14]],.02,.075,(u,v,t)=>[s*u,t,v],.01);
  // bottle and tumbler rings are cut as shelves: carafe and tumblers
  carafe(p,s*1.1,.27,4.88);for(const q of[-.13,.13])tumbler(p,s*1.17+q,.33,4.32);}
 // hinged mirror, moulded frame
 const x=.79,z0=3.95,z1=5.95;p.box(W,-x+.02,x-.02,.02,.4,z0,z1-.03,0);const lo=rect(-x,x,z0,z1);p.frame(W,lo,[[0,0],[0,.03],[.02,.05],[.05,.052],[.06,.036],[.08,.034],[.09,.045],[.12,.045],[.135,.03],[.15,.028],[.16,.01],[.17,-.02]],XZ(.42),[0,1,0]);p.skin(W,[lo.map(q=>[q[0],.38,q[1]]),lo.map(q=>[q[0],.42,q[1]])],{closeJ:true});p.box(W,-x,x,.38,.385,z0,z1,0);
 const g=p.m('mirror',30),k=g.fs.length;g.poly(rect(-x+.165,x-.165,z0+.165,z1-.165).map(q=>[q[0],.405,q[1]]));g.face_to(k,[0,1,0]);knob(p,'brass',x-.07,.465,(z0+z1)/2,.018);
 p.box(W,-x-.03,x+.03,.02,.5,z1,z1+.035,.012);}
export function tap(p,m,x,y,z){p.tube(m,cr([[x,y,z],[x,y+.12,z+.01],[x,y+.2,z+.05],[x,y+.27,z+.02],[x,y+.29,z-.05]],p.li?1:5),t=>.028-.008*t,12,{normal:[1,0,0]});p.at(chain(move(x,y,z),q=>[q[0],q[2],q[1]]),()=>p.turn(m,[[.055,0],[.055,.012],[.035,.022]],0,0,0,16));p.turn(m,[[.022,z+.02],[.026,z+.08],[.018,z+.1],[.03,z+.125],[.012,z+.14]],x,y+.13,0,12);for(const a of[0,1]){const c=a?[0,.07]:[.07,0];p.tube(m,[[x-c[0],y+.13-c[1],z+.115],[x+c[0],y+.13+c[1],z+.115]],.011,7);for(const s of[-1,1])p.ball(m,[x+s*c[0],y+.13+s*c[1],z+.115],.016,8,6);}}
export const carafe=(p,x,y,z)=>{p.turn('glass',[[.14,z],[.17,z+.03],[.175,z+.1],[.15,z+.2],[.07,z+.32],[.052,z+.4],[.055,z+.5],[.075,z+.54]],x,y,0,18,{s:0,open:1});if(!p.li)p.turn('glass',[[.13,z+.012],[.158,z+.04],[.16,z+.1],[.137,z+.19],[.0,z+.19]],x,y,0,12);};
export const tumbler=(p,x,y,z)=>{p.turn('glass',[[.075,z],[.085,z+.06],[.1,z+.26]],x,y,0,14,{open:1});if(!p.li)p.turn('glass',[[.092,z+.26],[.078,z+.05],[0,z+.045]].reverse(),x,y,0,12,{open:1});};
export function wardrobe(p,o={}){const w=o.w||1.9,d=o.d||1.75,H=o.H||6.75,x=w/2; // door on +Y
 p.box(W,-x,x,0,d-.05,.3,H-.3,.01);p.box(W,-x+.04,x-.04,.03,d-.1,0,.32,.006);
 const lp=rrect(-x+.32,x-.32,.95,H-.82,-.1,4);p.box(W,-x+.05,x-.05,d-.05,d,.42,H-.36,.008);p.frame(W,lp,BEAD,XZ(d),[0,1,0]);knob(p,'brass',-x+.17,d,3.35,.036);p.box('brass',-x+.15,-x+.19,d,d+.006,3.1,3.2,.002);for(const z of[1.0,3.4,H-.9])p.box('brass',x-.055,x-.035,d-.03,d+.01,z,z+.25,.004);
 // framed ends: these show when the wardrobe stands at a bed head
 for(const s of[-1,1]){const f=(a,b,c)=>[s*(x+c),a,b];p.plate(W,[rect(0,d-.05,.3,H-.3),rect(.2,d-.25,.7,H-.72)],0,.03,f,.006);p.frame(W,rect(.2,d-.25,.7,H-.72),[[0,.03],[.008,.036],[.022,.03],[.035,.005]],f,[s,0,0]);}
 // cornice and plinth
 const C=(o,z)=>[[-x-o,-0,z],[x+o,-0,z],[x+o,d+o,z],[-x-o,d+o,z]];p.skin(W,[[.03,H-.3],[.045,H-.27],[.05,H-.2],[.08,H-.17],[.13,H-.09],[.2,H-.05],[.2,H],[.17,H]].map(q=>C(...q)),{closeJ:true,caps:1});p.skin(W,[[.02,0],[.035,.01],[.035,.24],[.015,.29],[0,.3]].map(q=>C(...q)),{closeJ:true,caps:1});}
export function chest(p){const w=2.3,d=1.55,H=3.3,x=w/2;p.box(W,-x+.03,x-.03,0,d-.04,.16,H-.09,.008);const C=(o,z)=>[[-x-o,0,z],[x+o,0,z],[x+o,d+o,z],[-x-o,d+o,z]];p.skin(W,[[0,0],[.02,.01],[.02,.13],[-.02,.17]].map(q=>C(...q)),{closeJ:true,caps:1});p.skin(W,[[-.02,H-.1],[.02,H-.07],[.045,H-.04],[.045,H-.01],[.03,H]].map(q=>C(...q)),{closeJ:true,caps:1});
 const n=5;for(let i=0;i<n;i++){const z0=lerp(.2,H-.13,i/n),z1=lerp(.2,H-.13,(i+1)/n)-.03;drawer(p,W,-x+.08,x-.08,z0,z1,d-.04,{});for(const s of[-1,1])cup(p,'brass',s*.62,d-.012,(z0+z1)/2,.2);}}
// Pullman upper berth, folded against the wall. Origin: wall, floor level. runs along +X from 0 to 6.3
export function pullman(p,open){const L=6.3,z0=5.15;
 const board=()=>{p.box(W,0,L,0,.06,0,2.35,.012);const n=3;for(let i=0;i<n;i++){const a=.14+i*(L-.28)/n,b=a+(L-.28)/n;p.frame(W,rect(a+.06,b-.06,.2,2.15),BEAD,XZ(.06),[0,1,0]);}p.mould(W,[L,.06,0],[0,.06,0],[[0,0],[.045,.01],[.05,.05],[.03,.08],[.025,.12],[0,.14]]);};
 if(!open){p.at(q=>{const a=-4*Math.PI/180,c=cos(a),s=sin(a);return [q[0],.5+q[1]*c-q[2]*s*.0+q[2]*.04,z0+q[2]];},board);for(const s of[0,L-.05])p.plate(W,[[0,z0],[.5,z0],[.6,z0+2.35],[0,z0+2.35]],0,.05,(a,b,c)=>[s+c,a,b],.008);p.box(W,0,L,0,.52,z0-.02,z0+.03,.01);p.box(W,.05,L-.05,.02,.55,z0+2.3,z0+2.34,0);
  for(const x of[.35,L-.35]){p.box('brass',x-.06,x+.06,.62,.7,z0+2.2,z0+2.32,.008);p.tube('brass',cr([[x,.66,z0+2.3],[x,.78,z0+2.36],[x,.8,z0+2.26],[x,.72,z0+2.24]],p.li?1:4),.016,8,{normal:[1,0,0]});}}
 else{const y1=2.35;p.at(q=>[q[0],q[2]+.03,z0-.0-q[1]],board);p.box(W,0,L,y1,y1+.06,z0-.02,z0+.42,.012);for(const s of[0,L-.05])p.box(W,s,s+.05,.02,y1,z0,z0+.32,.01);bedding(p,.08,L-.08,.08,y1-.03,z0+.02,{h:.36});for(const x of[.12,L-.12]){const a=[x,y1-.05,z0+.4],b=[x,.05,z0+2.2];p.tube('brass',[a,b],.016,6,{normal:[1,0,0]});p.box('brass',x-.05,x+.05,.0,.05,z0+2.12,z0+2.28,.005);}}}
export function netrack(p){const L=3.3;for(const x of[.08,L/2,L-.08])p.plate(W,[[0,0],[.12,.02],[.2,.14],[.62,.2],[.66,.26],[.66,.62],[.6,.62],[.6,.3],[0,.24]].map(q=>q),-.025,.025,(a,b,c)=>[x+c,a,b],.006);p.box(W,0,L,.0,.05,.2,.27,.006);p.box(W,0,L,.6,.66,.24,.29,.006);p.box(W,0,L,.6,.66,.58,.64,.006);p.box(W,0,L,0,.05,.58,.64,.006);
 const g=p.m('net',30,1.2);for(const [a,b,n] of[[[[0,.05,.25],[L,.05,.25],[L,.6,.25],[0,.6,.25]],0,[0,0,1]],[[[0,.63,.29],[L,.63,.29],[L,.63,.58],[0,.63,.58]],0,[0,1,0]]]){const k=g.fs.length;g.poly(a);g.face_to(k,n);}for(const x of[0,L-.04]){p.box(W,x,x+.04,0,.66,.58,.64,.006);p.box(W,x,x+.04,0,.66,.2,.27,.006);}}
export function sofa(p){ // origin: middle of the back on the wall. Scroll end at +X
 const L=5.6,x=L/2,d=2.1;p.box(W,-x+.05,x-.1,.05,d-.05,.62,.92,.012);p.mould(W,[x-.08,d-.05,.6],[-x+.03,d-.05,.6],[[0,0],[.04,.01],[.05,.06],[.03,.1],[.04,.2],[.02,.3],[0,.32]]);
 for(const s of[-1,1])for(const y of[.2,d-.2])p.turn(W,[[.05,0],[.06,.02],[.07,.07],[.05,.12],[.045,.2],[.075,.3],[.095,.42],[.08,.52],[.06,.56],[.09,.6],[.09,.63]],s*(x-.22),y,0,18);
 soft(p,'moquette1',-x+.08,x-.2,.42,d+.02,.9,1.5,{e:.14,v:.3,n:12,k:44,tex:1.6});p.at(chain(move(0,.34,1.38),q=>[q[0],q[1]*.97-q[2]*.18,q[2]+q[1]*.1]),()=>soft(p,'moquette1',-x+.1,x-.3,-.2,.22,-.05,1.35,{e:.14,v:.3,n:14,k:44,tex:1.6}));
 p.box(W,-x+.05,x-.1,0,.12,.7,2.72,.01);p.box(W,-x+.02,x-.1,0,.22,2.7,2.8,.02);
 // scrolled end
 const sc=[[.02,.7],[.02,1.5],[.05,2.0],[.12,2.35],[.28,2.55],[.44,2.56],[.54,2.46],[.55,2.34],[.47,2.26],[.39,2.29],[.38,2.36]],P=cr(sc,p.li?2:6);
 for(const y of[.05,d-.08]){const R=P.map((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],w=.055*(1-.35*i/P.length);return [[x-.34+q[0]-n[0]*w,y,q[1]-n[1]*w],[x-.34+q[0]+n[0]*w,y,q[1]+n[1]*w],[x-.34+q[0]+n[0]*w,y+.09,q[1]+n[1]*w],[x-.34+q[0]-n[0]*w,y+.09,q[1]-n[1]*w]];});p.skin(W,R,{closeJ:true,caps:1});}
 {const g=p.m('moquette1',60,1.6);for(const [o,s] of[[-.05,-1],[.05,1]]){const k=g.fs.length;g.grid(P.map((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [.12,d-.06].map(y=>[x-.34+q[0]-(b[1]-a[1])/l*o,y,q[1]+(b[0]-a[0])/l*o]);}));if(s<0)g.face_to(k,[-1,0,0]);else g.face_to(k,[1,0,0]);}}
 p.plate(W,[[0,.7],[d-.05,.7],[d-.05,1.55],[.5,2.0],[.2,2.72],[0,2.72]],0,.07,(a,b,c)=>[-x+c,a,b],.012);}
export function heater(p){ // Prometheus electric heater, Fig 128. The body is a cast frame round glowing rods
 const m='brass',x=.72,d=.62,H=2.2,ring=(o,z,r=.12)=>rrect(-x-o,x+o,-o,d+o,r+o,p.li?1:5).map(q=>[q[0],q[1],z]);
 p.skin('black',[ring(.03,0),ring(.03,.1),ring(.0,.13)],{closeJ:true,caps:1});p.skin(m,[ring(.02,.12),ring(.045,.15),ring(.045,.2),ring(.0,.24)],{closeJ:true,caps:1});
 p.skin(m,[ring(0,H-.24),ring(.02,H-.2),ring(.03,H-.13),ring(.09,H-.1),ring(.1,H-.05),ring(.06,H-.03)],{closeJ:true,caps:1});
 for(const s of[-1,1]){p.box(m,s*(x-.045)-.075,s*(x-.045)+.075,d-.1,d+.01,.22,H-.22,.02);p.box(m,s*(x-.04)-.05,s*(x-.04)+.05,.02,.1,.22,H-.22,.01);p.box(m,s*x-.012,s*x+.012,.09,d-.1,.22,H-.22,0);}
 p.box('black',-x+.05,x-.05,.02,.05,.22,H-.22,0);p.box(m,-.045,.045,d-.07,d,.76,H-.22,.015);p.box(m,-x+.05,x-.05,d-.08,d+.005,.7,.79,.015);p.box(m,-x+.05,x-.05,d-.08,d+.005,H-.33,H-.22,.015);p.box(m,-x+.05,x-.05,d-.08,d+.005,.22,.31,.015);
 // leaf beads on the frame
 if(!p.li){const bead=(c,rx,ry,rz)=>{const g=p.m(m,85),k=g.fs.length,R=Array.from({length:5},(_,j)=>{const a=j/5*TAU;return [c[0]+cos(a)*rx,c[1]-.5*ry,c[2]+sin(a)*rz];}),t=[c[0],c[1]+ry,c[2]];R.forEach((q,j)=>g.poly([q,R[(j+1)%5],t]));g.face_to(k,[0,1,0]);};const row=(a,b,n)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,c=[lerp(a[0],b[0],t),d+.012,lerp(a[1],b[1],t)];bead(c,.026,.016,.026);}};for(const s of[-1,1])row([s*(x-.045),.28],[s*(x-.045),H-.28],30);row([-x+.12,H-.275],[x-.12,H-.275],20);row([-x+.12,.745],[x-.12,.745],20);row([-x+.12,.265],[x-.12,.265],20);
  for(let i=0;i<26;i++){const u=lerp(-x,x,(i+.5)/26);bead([u,d+.095,H-.075],.02,.014,.022);}}
 const g=p.li?4:12;for(let i=0;i<g;i++){const z=lerp(.9,H-.42,i/(g-1));p.tube('white',[[-x+.06,d-.12,z],[x-.06,d-.12,z]],.034,8);}for(let i=0;i<(p.li?2:5);i++)p.tube('black',[[-x+.06,d-.05,.36+i*.075],[x-.06,d-.05,.36+i*.075]],.014,6);
 // pierced top
 if(!p.li)for(let i=0;i<15;i++){const u=lerp(-x+.08,x-.08,i/14);p.box(m,u-.013,u+.013,.04,d-.04,H-.032,H-.012,.004);}for(const y of[.03,d/2,d-.03])p.box(m,-x+.04,x-.04,y-.014,y+.014,H-.034,H-.008,.004);}
export function fan(p){ // bracket fan, Fig 107. Origin at the ceiling fixing, hangs down, blows along +Y
 const m='black';p.turn(m,[[.0,-.02],[.16,-.02],[.16,-.05],[.09,-.09],[.05,-.12],[.05,-.3]].map(q=>[q[0],-q[1]]).map(([r,h])=>[r,-h]).reverse(),0,0,0,18);
 p.at(q=>[q[0],q[2],q[1]-.52],()=>{p.turn(m,[[.0,-.34],[.1,-.33],[.2,-.26],[.235,-.12],[.235,.08],[.19,.18],[.08,.22],[.05,.3]],0,0,0,24);
  for(let i=0;i<4;i++){const a=i/4*TAU,R=[];for(let k=0;k<=(p.li?2:7);k++){const r=lerp(.06,.5,k/(p.li?2:7)),w=.05+.13*sin(Math.min(1,k/(p.li?2:7)*1.1)*Math.PI*.78),row=[];for(let j=0;j<=4;j++){const u=(j/4-.5)*2*w,b=a+u/Math.max(r,.12)*.8;row.push([cos(b)*r,sin(b)*r,.3+u*.55]);}R.push(row);}p.skin('brass',R,{orient:false});p.skin('brass',R.map(r=>r.map(q=>[q[0],q[1],q[2]-.004]).reverse()),{orient:false});}
  p.turn('brass',[[.07,.27],[.075,.33],[.04,.37],[0,.38]],0,0,0,16);
  const n=p.li?16:48,c=(r,z,t)=>p.tube('brass',Array.from({length:n+1},(_,i)=>[cos(i/n*TAU)*r,sin(i/n*TAU)*r,z]),t,5,{normal:[0,0,1]});c(.56,.3,.009);c(.5,.44,.007);c(.3,.47,.006);c(.12,.48,.006);c(.5,.17,.007);for(let i=0;i<(p.li?6:18);i++){const a=i/(p.li?6:18)*TAU,s=(r,z)=>[cos(a)*r,sin(a)*r,z];p.tube('brass',[s(.12,.48),s(.3,.47),s(.5,.44),s(.56,.3),s(.5,.17),s(.24,.05)],.0055,4,{normal:[sin(a),-cos(a),0]});}});}
export function basket(p){const n=p.li?8:20;const R=[];for(let i=0;i<=(p.li?3:8);i++){const t=i/(p.li?3:8);R.push(Array.from({length:n+1},(_,j)=>{const a=j/n*Math.PI,r=.32*(.55+.45*t**.6)*(1+(!p.li?(i&1?.02:-.02)*(j&1?1:-1):0));return [cos(a)*r,sin(a)*r*.75+.01,lerp(0,.36,t)];}));}const g=p.m('wicker',50,1),k0=g.fs.length;g.grid(R);g.face_to(k0,[0,1,0]);const k=g.fs.length;g.grid(R.map(r=>r.map(q=>[q[0]*.94,q[1]*.94,q[2]+.012])));g.face_to(k,[0,-1,0]);p.tube('wicker',R[R.length-1],.018,7);p.box('wicker',-.32,.32,0,.02,.0,.38,.006);const f=g.fs.length;g.poly(R[0]);g.face_to(f,[0,0,-1]);}
export function table(p){const H=2.4,n=p.li?18:64,E=(r,z)=>Array.from({length:n},(_,j)=>[cos(j/n*TAU)*1.35*r,sin(j/n*TAU)*.85*r,z]);p.skin(W,[E(.985,H-.07),E(1,H-.055),E(1.005,H-.03),E(.99,H)],{closeJ:true,caps:1});p.skin(W,[E(.93,H-.36),E(.93,H-.07)],{closeJ:true,caps:1});for(const [a,b] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=a*.86,y=b*.52;p.skin(W,[[.032,0],[.04,.3],[.062,H-.5],[.066,H-.08]].map(([q,h])=>[[x-q,y-q,h],[x+q,y-q,h],[x+q,y+q,h],[x-q,y+q,h]]),{closeJ:true,caps:1});}for(const s of[-1,1])p.tube(W,cr([[-.86,-.52*s,.62],[0,0,.66],[.86,.52*s,.62]],p.li?1:5),.022,6);}
// spindle bedstead of Figs 108 to 110 and the B 21 picture
export function bedSpindle(p){const {L,W:B}=BED,r=.08;const post=(x,y,h)=>{p.box(W,x-r,x+r,y-r,y+r,.35,h-.35,.012);p.turn(W,[[.05,0],[.06,.03],[.045,.08],[.06,.2],[.075,.33],[.075,.36]],x,y,0,16);p.turn(W,[[.075,0],[.085,.02],[.06,.05],[.05,.07],[.07,.11],[.08,.2],[.066,.32],[.045,.42],[.06,.45],[.05,.47],[.075,.51],[.07,.56],[0,.585]],x,y,h-.36,18);};
 const end=(x,h)=>{for(const y of[r,B-r])post(x,y,h+.12);const y0=2*r,y1=B-2*r,c=(y0+y1)/2,w=(y1-y0)/2,f=(a,b,t)=>[x+t,a,b],hi=h>3;
  const top=hi?[[y1,h-.75],[y1-.1,h-.62],[y1-.2,h-.45],[y1-.28,h-.3],[y1-.5,h-.18],[c,h-.05],[y0+.5,h-.18],[y0+.28,h-.3],[y0+.2,h-.45],[y0+.1,h-.62],[y0,h-.75]]:[[y1,h-.12],[y1-.25,h-.16],[c+.5,h-.1],[c,h],[c-.5,h-.1],[y0+.25,h-.16],[y0,h-.12]];
  const T=cr(top,p.li?1:5),lo=T.map(q=>[q[0],q[1]-(hi?.17:.16)]).reverse();p.plate(W,[...T,...lo],-.045,.045,f,.014);const zb=1.95;p.box(W,x-.045,x+.045,y0,y1,1.35,zb,.012);p.frame(W,rect(y0+.12,y1-.12,1.45,zb-.1),BEAD,(a,b,t)=>[x+(hi?1:1)*(.045+t),a,b],[1,0,0]);
  const at=y=>{let v=T[0][1];for(let i=1;i<T.length;i++)if((T[i][0]-y)*(T[i-1][0]-y)<=0){const t=(y-T[i-1][0])/((T[i][0]-T[i-1][0])||1);v=lerp(T[i-1][1],T[i][1],t);break;}return v-(hi?.16:.15);};
  const n=7;for(let i=0;i<n;i++){const y=lerp(y0+(hi?.32:.16),y1-(hi?.32:.16),i/(n-1)),z1=at(y);p.turn(W,VASE(.048,z1-zb).map(q=>q),x,y,zb,p.li?6:14);}};
 end(r,3.35);end(L-r,2.75);
 for(const y of[r-.03,B-r-.03]){const top=[[L-2*r,2.0],[3.2,2.0],[2.75,2.02],[2.5,2.12],[2.4,2.28],[2.5,2.4],[2.42,2.5],[2.2,2.46],[1.9,2.42],[2*r,2.42]];p.plate(W,[[2*r,1.42],[L-2*r,1.42],...cr(top,p.li?1:5)],0,.075,XZ(y),.014);}
 p.box('iron',2*r,L-2*r,r,B-r,1.42,1.47,0);bedding(p,2*r+.02,L-2*r-.02,.13,B-.13,1.47);drape(p,'cotton',[[.16,B-.09],[L-.16,B-.09]],1.44,.07,{seed:1});}
