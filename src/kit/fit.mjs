// SPDX-License-Identifier: GPL-3.0-or-later
// Doors, sidelights, wall panelling and electric fittings
import {lerp,rect,cr,arc,rrect,TAU,sin,cos,move,chain,ROOT,unit,Part} from './core.mjs';
import {screw,knob,drape,hook} from './hard.mjs';import {BEAD} from './first.mjs';
const Y=(q)=>[q[0],q[2],q[1]];                      // lathe axis becomes +Y
const XZ=(y,s=1)=>(a,b,c)=>[a,y+s*c,b];
// numerals and letters as strokes in a box 0.6 wide and 1 high, x to the reader's right
const A=(x,y,r,a,b,ry)=>arc(x,y,r,a,b,10,ry),GL={0:[A(.3,.5,.24,90,450,.46)],1:[[[.12,.78],[.32,.96],[.32,.03]]],2:[[...A(.3,.7,.22,170,-35,.25),[.08,.04],[.54,.04]]],3:[[...A(.28,.73,.2,150,-80,.22)],[...A(.28,.28,.24,85,-150,.25)]],4:[[[.42,.03],[.42,.96],[.05,.3],[.57,.3]]],5:[[[.5,.95],[.15,.95],[.11,.55],...A(.29,.31,.24,120,-150,.28)]],6:[[...A(.42,.5,.35,115,180,.46),...A(.3,.29,.23,180,540,.26)]],7:[[[.07,.95],[.54,.95],[.22,.03]]],8:[A(.3,.73,.18,-90,270,.22),A(.3,.27,.23,90,450,.24)],9:[[...A(.3,.7,.23,0,360,.26),...A(.18,.5,.35,0,-65,.46)]],
 A:[[[.03,.03],[.3,.97],[.57,.03]],[[.13,.36],[.47,.36]]],B:[[[.1,.03],[.1,.96],...A(.3,.74,.2,90,-90,.22),[.1,.52]],[[.28,.52],...A(.3,.28,.24,90,-90,.25),[.1,.03]]],C:[A(.34,.5,.27,50,310,.47)],D:[[[.1,.03],[.1,.96],...A(.24,.5,.31,90,-90,.46),[.1,.04]]],E:[[[.5,.96],[.1,.96],[.1,.04],[.52,.04]],[[.1,.52],[.42,.52]]],F:[[[.5,.96],[.1,.96],[.1,.03]],[[.1,.52],[.42,.52]]],G:[[...A(.34,.5,.27,50,330,.47),[.58,.45],[.38,.45]]]};
export function text(p,m,str,h,y){if(p.li)return;const g=p.m(m),W=.72,tot=str.length*W-.12;[...String(str)].forEach((ch,i)=>{for(const st of GL[ch]||[]){const k=g.fs.length,q=st.map(a=>[(tot/2-i*W-a[0])*h,a[1]*h]),w=h*.055;g.grid(q.map((a,j)=>{const b=q[Math.max(0,j-1)],c=q[Math.min(q.length-1,j+1)],l=Math.hypot(c[0]-b[0],c[1]-b[1])||1,n=[-(c[1]-b[1])/l*w,(c[0]-b[0])/l*w];return [[a[0]-n[0],y,a[1]-n[1]],[a[0]+n[0],y,a[1]+n[1]]];}));g.face_to(k,p.dir([0,1,0]));}});}
// ---------- doors. leaf: hinge axis at the origin, leaf along +X, room face at y=0, thickness towards -Y
export const DOOR={first:{w:2.17,h:6.3,t:.125},second:{w:2.0,h:6.2,t:.115},narrow:{w:1.86,h:6.3,t:.125},third:{w:2.0,h:6.1,t:.11},bath:{w:2.0,h:6.3,t:.125}};
export function doorLeaf(p,o={}){const {w,h,t}=DOOR[o.kind||'first'],m=o.m||'enamel',z0=.05;const lock=w-.22,pan=o.kind==='third'?[[.24,.35,w-.24,2.55],[.24,2.85,w-.24,h-.32]]:[[.27,.42,w-.44,2.72],[.27,3.25,w-.44,h-.3]];
 const loops=[rect(.006,w-.006,z0,h-.012),...pan.map(q=>rect(q[0],q[2],q[1],q[3]))];if(o.slot!==0&&!o.number)loops.push(arcs(w-.2,3.3,4.62,.062,p.li?4:9));
 p.plate(m,loops,-t,0,XZ(0),.008);for(const q of pan){p.box(m,q[0]-.01,q[2]+.01,-t/2-.018,-t/2+.018,q[1]-.01,q[3]+.01,0);const L=rrect(q[0],q[2],q[1],q[3],.0001,1).filter((_,i)=>i%2===0);for(const s of[1,-1])p.frame(m,rect(q[0],q[2],q[1],q[3]),[[-.03,0],[-.026,.012],[-.012,.016],[0,.008],[.012,-.006],[.03,-(t/2-.008)]],s>0?XZ(0):(a,b,c)=>[a,-t-c,b],[0,s,0]);}
 for(const z of[.75,3.2,h-.85]){p.turn('brass',[[.02,z-.15],[.02,z+.15]],-.004,.012,0,10);for(const e of[-.165,.15])p.turn('brass',[[.012,z+e],[.02,z+e+.006],[.012,z+e+.016]],-.004,.012,0,10);p.box('brass',-.002,.004,-t+.02,.004,z-.15,z+.15,.001);}
 // knobs, roses, escutcheons, mortice lock
 for(const s of[1,-1])p.at(s>0?q=>q:q=>[q[0],-t-q[1],q[2]],()=>{p.at(chain(move(w-.24,0,3.05),Y),()=>{p.turn('brass',[[.085,0],[.085,.01],[.05,.022],[.026,.03],[.022,.1],[.03,.115]],0,0,0,20);p.ball('brass',[0,0,.165],[.095,.062,.055],18,10);});p.at(chain(move(w-.24,0,2.86),Y),()=>p.turn('brass',[[.034,0],[.034,.008],[.024,.012]],0,0,0,14));p.box('black',w-.246,w-.234,.0122,.0128,2.84,2.875,0);});
 p.box('brass',w-.0065,w-.001,-t/2-.03,-t/2+.03,2.72,3.2,.001);p.box('brass',w-.002,w+.028,-t/2-.016,-t/2+.016,3.0,3.1,.004);
 if(o.number)p.at(q=>[w/2-q[0],-t-q[1],q[2]],()=>number(p,o.number,0,5.35));}
const arcs=(x,z0,z1,r,n)=>[...arc(x,z1-r,r,0,180,n),...arc(x,z0+r,r,180,360,n)];
export function number(p,str,x,z){p.at(move(x,0,z),()=>{p.plate('white',arc(0,0,.21,0,350,p.li?12:35,.12),0,.012,XZ(0),.004);p.frame('brass',arc(0,0,.215,0,350,35,.125),[[-.012,0],[-.01,.014],[0,.018],[.012,.012]],XZ(0),[0,1,0]);p.at(q=>[q[0],q[1],q[2]-.05],()=>text(p,'black',str,.12,.0135));});}
// frame: opening from x=0 (hinge) to w. wall from y=-T to 0. architraves on both faces
export function doorFrame(p,o={}){const {w,h}=DOOR[o.kind||'first'],T=o.T||.21,m=o.m||'enamel',a=.3,U=(q,y,s)=>(u,v,c)=>[u,y+s*c,v];
 if(o.fill){const e=(o.fill[0]-w)/2+.01;for(const [x0,x1] of[[-e,-.04],[w+.04,w+e]])if(x1-x0>.01)p.box(m,x0,x1,-T-.012,.012,0,o.fill[1]+.01,.004);p.box(m,-e,w+e,-T-.012,.012,h+.04,o.fill[1]+.01,.004);}
 for(const [x0,x1] of[[-.045,0],[w,w+.045]])p.box(m,x0,x1,-T,0,0,h+.045,.004);p.box(m,-.045,w+.045,-T,0,h,h+.045,.004);
 const st=DOOR[o.kind||'first'].t;for(const [x0,x1,z0,z1] of[[0,.04,0,h],[w-.04,w,0,h],[0,w,h-.04,h]])p.box(m,x0,x1,-T+.01,-st-.01,z0,z1,.004);
 const A=[[0,0],[.004,.034],[.012,.042],[.03,.045],[.045,.04],[.05,0]];
 for(const s of[1,-1]){const L=[[0,0],[0,h],[w,h],[w,0]];const g=p.m(m),k=g.fs.length;const off=[[-1,0],[-1,1],[1,1],[1,0]];g.grid((p.li?[A[0],A[2],A[4],A[5]]:A).map(([i,c])=>L.map((q,j)=>[q[0]+off[j][0]*(i+.01),s>0?c:-T-c,q[1]+off[j][1]*(i+.01)])));g.face_to(k,[0,s,0]);}
 p.box('brass',-0,w,-T-.02,.02,-.004,.03,.01);p.box('brass',w-.004,w+.001,-st/2-.03,-st/2+.03,2.9,3.2,.001);}
// ---------- wall panelling. f(s,h,out) with f.n the way it faces. cuts: [s0,s1,h0,h1] openings
export const CORN=[[0,-.36],[.03,-.355],[.04,-.32],[.06,-.31],[.06,-.27],[.085,-.26],[.085,-.22],[.11,-.21],[.11,-.17],[.14,-.16],[.15,-.12],[.19,-.07],[.24,-.04],[.25,0],[0,0]];
export function wall(p,f,L,H,o={}){const m=o.m||'enamel',li=p.li,cuts=o.cuts||[],hp=o.hp||[.3,.98,1.14,H-.72],g=p.m(m,30),bay=o.bay||4.05,sty=.17,holes=[],top=H;
 // strips at the ends, beside openings and every bay
 const xs=[0,L];for(const c of cuts)xs.push(c[0],c[1]);xs.sort((a,b)=>a-b);const panels=[];
 for(let i=0;i+1<xs.length;i++){const a=xs[i],b=xs[i+1],q=cuts.find(c=>c[0]<=a+1e-6&&c[1]>=b-1e-6);if(b-a<.3)continue;
  if(q){const w=b-a;if(q[2]<.1){if(H-.5-q[3]>.5)panels.push([a+.2,b-.2,q[3]+.3,H-.46,1]);}else{panels.push([a+.1,b-.1,hp[0],Math.min(hp[1],q[2]-.3),0]);if(q[2]-hp[2]>.9)panels.push([a+.1,b-.1,hp[2],q[2]-.32,0]);}continue;}
  if(o.list){for(const [s0,s1] of o.list)if(s0>=a-.01&&s1<=b+.01){panels.push([s0,s1,hp[0],hp[1],0]);panels.push([s0,s1,hp[2],hp[3],1]);}continue;}const n=Math.max(1,Math.round((b-a)/bay)),w=(b-a)/n;for(let k=0;k<n;k++){const u=a+k*w,k2=Math.max(1,Math.round(w/(o.pitch||1.36))),v=w/k2;if(k)p.at(q=>f(q[0],q[2],q[1]),()=>p.box(m,u-.09,u+.09,0,.03,.24,H-.36,.01));for(let r=0;r<k2;r++){const s0=u+r*v+sty,s1=u+(r+1)*v-sty;if(s1-s0<.3)continue;panels.push([s0,s1,hp[0],hp[1],0]);panels.push([s0,s1,hp[2],hp[3],1]);}}}
 for(const c of cuts)if(c[2]<.1)for(const u of[c[0]-.13,c[1]+.13])if(u>.13&&u<L-.13)p.at(q=>f(q[0],q[2],q[1]),()=>p.box(m,u-.13,u+.13,0,.03,0,H-.34,.008));
 const outer=[rect(0,L,0,H)],k0=g.fs.length;
 const loops=panels.map(([a,b,c,d,s])=>s===1&&!li?rrect(a,b,c,d,.1,2,[0,0,1,1]):rect(a,b,c,d));
 g.region([...outer,...(li?[]:loops),...cuts.map(c=>rect(c[0],c[1],c[2],c[3]))],(a,b)=>f(a,b,0),{sa:50,sb:50});g.face_to(k0,f.n);
 if(!li)for(const l of loops){const k=g.fs.length;g.ring(l,[[0,0],[.007,.013],[.02,.013],[.03,0],[.036,-.022]],(a,b,c)=>f(a,b,c));g.face_to(k,f.n);const k2=g.fs.length;g.ring(l,[[.036,-.022],[.0365,-.022]],(a,b,c)=>f(a,b,c));g.face_to(k2,f.n);
  const A=Math.min(...l.map(q=>q[0]))+.036,B=Math.max(...l.map(q=>q[0]))-.036;const C=l.map(q=>q),mid=[(A+B)/2,l.reduce((s,q)=>s+q[1],0)/l.length];const k3=g.fs.length;g.poly(inset(l,.036).map(q=>f(q[0],q[1],-.022)));g.face_to(k3,f.n);}
 if(o.cornice!==0){const k=g.fs.length,C=(li?[CORN[0],CORN[10],CORN[13]]:CORN.slice(0,-1));for(const [a,b] of[[0,L]])g.grid([a,b].map((s,i)=>C.map(q=>f(s+(o.mitre?.[i]??0)*q[0],H+q[1],q[0]))));g.face_to(k,f.n);}
 // skirting between door openings
 const D=cuts.filter(c=>c[2]<.1).sort((a,b)=>a[0]-b[0]);let s=0;for(const c of[...D,[L,L]]){if(c[0]-s>.05){const k=g.fs.length;g.grid([s,c[0]].map(u=>[[.045,0],[.045,.17],[.03,.2],[.015,.21],[0,.23]].map(q=>f(u,q[1],q[0]))));g.face_to(k,f.n);}s=c[1];}
 return panels;}
export const inset=(l,d)=>{let A=0;l.forEach((q,i)=>{const r=l[(i+1)%l.length];A+=q[0]*r[1]-r[0]*q[1];});const sg=A>0?1:-1;return l.map((p,i)=>{const n=l.length,a=l[(i+n-1)%n],c=l[(i+1)%n],u=unit([p[0]-a[0],p[1]-a[1],0]),v=unit([c[0]-p[0],c[1]-p[1],0]);let x=-(u[1]+v[1]),y=u[0]+v[0];const L=Math.hypot(x,y)||1;x/=L;y/=L;const s=sg*d/Math.max(.45,x*-u[1]+y*u[0]);return [p[0]+x*s,p[1]+y*s];});};
// ---------- sidelight, inner side. Origin: centre of the opening on the lining. depth to the shell towards -Y
export function sidelight(p,o={}){const w=o.w||1.583,h=o.h||2.0,d=o.d||.75,round=o.round,n=p.li?5:12,W2=w/2,H2=h/2,L=round?arc(0,0,W2,0,345,p.li?11:47):rrect(-W2,W2,-H2,H2,.36,n),m=o.m||'enamel';
 const big=inset(L,-.1);p.skin(m,[big.map(q=>[q[0],0,q[1]]),L.map(q=>[q[0],-d*.55,q[1]])],{closeJ:true,orient:false});const g=p.m(m);
 p.frame(m,big,[[-.17,0],[-.165,.03],[-.14,.045],[-.05,.045],[-.02,.035],[0,.01],[.01,-.02]],XZ(0),[0,1,0]);
 if(round)p.plate(m,[rect(-.92,.92,-.92,.92),arc(0,0,W2+.1,0,345,p.li?11:47)],-.03,.018,XZ(0),.004); // square board that closes the lining round the hole
 // brass inner ring of the light with its glass and two dogs
 p.frame('brass',L,[[-.02,0],[0,.05],[.05,.06],[.1,.05],[.12,.01]],XZ(-d*.55),[0,1,0]);if(!p.li)for(const s of[-1,1]){const x=s*(W2-.02),z=round?0:-.35;p.tube('brass',[[x,-d*.55+.05,z],[x,-d*.55+.17,z]],.022,10);p.box('brass',x-.055,x+.055,-d*.55+.14,-d*.55+.17,z-.014,z+.014,.005);}
 if(o.curtain!==0){const t=H2+.32;p.tube('brass',[[-W2-.32,.12,t],[W2+.32,.12,t]],.02,10);for(const s of[-1,1]){p.ball('brass',[s*(W2+.34),.12,t],.035,10,8);p.tube('brass',[[s*(W2+.27),0,t],[s*(W2+.27),.12,t]],.014,7);p.at(q=>[q[0],q[1],q[2]],()=>drape(p,o.cloth||'cotton',[[s*(W2+.28),.12],[s*(W2-.38),.12]],t+.03,-H2-.42,{seed:2+s,amp:.05,wave:.17,rep:1.2,full:1.9,flip:s>0}));}}}
// ---------- electric fittings
export function bulb(p,m='frost'){ // ceiling point: white rose and frosted globe, negative G10780
 p.at(q=>[q[0],q[1],-q[2]],()=>{const g0=p.m('porcelain');p.turn('porcelain',[[.17,0],[.17,.02],[.13,.05],[.08,.07],[.06,.12]].reverse().map(q=>q).reverse(),0,0,0,28);p.turn('brass',[[.055,.12],[.058,.18],[.045,.19]],0,0,0,16);p.turn(m,[[.04,.19],[.075,.24],[.105,.31],[.1,.38],[.06,.43],[0,.45]],0,0,0,22,{s:3});});}
export function bell(p){const T=chain(Y);p.at(Y,()=>{p.turn('porcelain',[[.105,0],[.105,.015],[.09,.035],[.045,.045],[.04,.035]],0,0,0,26);p.turn('black',[[.026,.03],[.026,.052],[.018,.058]],0,0,0,14);});}
export function switches(p){p.box('porcelain',-.14,.14,0,.02,-.28,.28,.01);for(const z of[.13,-.02])p.at(chain(move(0,.02,z),Y),()=>{p.turn('brass',[[.062,0],[.062,.02],[.05,.045],[.02,.055]],0,0,0,20);});for(const z of[.13,-.02]){p.tube('brass',[[0,.07,z],[0,.12,z+.03]],.012,7,{normal:[1,0,0]});p.ball('brass',[0,.125,z+.034],.018,8,6);}
 p.at(chain(move(0,.02,-.18),Y),()=>{p.turn('porcelain',[[.045,0],[.045,.012],[.035,.02]],0,0,0,16);p.turn('black',[[.016,.02],[.016,.03]],0,0,0,10);});for(const s of[-1,1])screw(p,'brass',0,.02,s*.25);}
export function socket(p){p.box('enamel',-.1,.1,0,.075,-.3,.3,.015);p.box('enamel',-.07,.07,0,.045,.3,3.67,.012);p.tube('cord',cr([[0,.12,-.24],[.0,.15,-.4],[-.02,.07,-.8],[-.03,.05,-1.2],[-.14,.12,-1.36]],p.li?1:5),.011,6);p.tube('cord',cr([[-.12,.03,3.6],[-.1,.04,2.4],[-.15,.045,1.1],[-.15,.05,.2]],p.li?1:5),.01,6);p.at(move(-.15,.055,.06),()=>p.turn('porcelain',[[0,-.08],[.03,-.07],[.042,-.02],[.03,.06],[.012,.14]],0,0,0,14));p.at(chain(move(0,.075,.16),Y),()=>p.turn('porcelain',[[.06,0],[.06,.03],[.045,.04]],0,0,0,18));for(const z of[-.02,-.13,-.24])p.at(chain(move(0,.075,z),Y),()=>p.turn('brass',[[.03,0],[.03,.02],[.012,.028],[.012,.045],[.022,.05]],0,0,0,14));}
export function lampBracket(p){const o=cr([[0,.24],[.05,.2],[.075,.15],[.06,.1],[.08,.04],[.085,-.04],[.06,-.1],[.075,-.15],[.05,-.2],[0,-.24],[-.05,-.2],[-.075,-.15],[-.06,-.1],[-.085,-.04],[-.08,.04],[-.06,.1],[-.075,.15],[-.05,.2]],p.li?1:3,true);p.plate('brass',o,0,.018,XZ(0),.006);
 p.tube('brass',cr([[0,.02,.05],[0,.08,.07],[0,.15,.03],[0,.17,.06]],p.li?1:4),.017,8,{normal:[1,0,0]});p.at(move(0,.17,.05),()=>p.turn('brass',[[.03,0],[.045,.02],[.05,.06],[.04,.065],[.035,.03]],0,0,0,14));p.ball('brass',[0,.03,-.09],.03,10,7);for(const s of[-1,1])screw(p,'brass',0,.018,s*.18);}
export function cupHook(p){p.at(Y,()=>p.turn('brass',[[.03,0],[.03,.01],[.015,.02]],0,0,0,12));p.tube('brass',cr([[0,.01,0],[0,.06,.0],[0,.1,-.05],[0,.075,-.1],[0,.035,-.08]],p.li?1:5),.01,7,{normal:[1,0,0]});}
export function ventGrille(p,w=1,h=.5){p.plate('enamel',[rect(-w/2,w/2,0,h),rect(-w/2+.07,w/2-.07,.07,h-.07)],0,.03,XZ(0),.006);p.box('black',-w/2+.06,w/2-.06,0,.004,.06,h-.06,0);if(!p.li)for(let i=0;i<7;i++){const z=lerp(.1,h-.1,i/6);p.at(q=>[q[0],.012+q[1]*.7-q[2]*.7,z+q[1]*.7+q[2]*.7],()=>p.box('enamel',-w/2+.07,w/2-.07,-.005,.005,-.02,.02,0));}}

// ---------- boarded walls of the third class and crew: tongue and groove with real grooves
export function boards(p,f,L,H,o={}){const cuts=o.cuts||[],bw=o.bw||.36,g=p.m(o.m||'white',20),xs=new Set([0,L]);for(const c of cuts){xs.add(Math.max(0,c[0]));xs.add(Math.min(L,c[1]));}const K=[...xs].sort((a,b)=>a-b);
 for(let i=0;i+1<K.length;i++){const a=K[i],b=K[i+1];if(b-a<.02)continue;const m=(a+b)/2,C=cuts.filter(c=>c[0]<m&&c[1]>m).sort((p,q)=>p[2]-q[2]),spans=[];let z=0;for(const c of C){if(c[2]>z+.01)spans.push([z,c[2]]);z=c[3];}if(H>z+.01)spans.push([z,H]);
  const n=p.li?1:Math.max(1,Math.round((b-a)/bw)),q=[[a,0]];for(let k=1;k<n;k++){const u=lerp(a,b,k/n);q.push([u-.014,0],[u-.004,-.014],[u+.004,-.014],[u+.014,0]);}q.push([b,0]);
  for(const [z0,z1] of spans){const k=g.fs.length;g.grid([z0,z1].map(z=>q.map(([s,d])=>f(s,z,d))));g.face_to(k,f.n);}}
 const D=cuts.filter(c=>c[2]<.1).sort((a,b)=>a[0]-b[0]);const strip=(m,a,b,P)=>{const h=p.m(m,30),k=h.fs.length;h.grid([a,b].map(u=>P.map(q=>f(u,q[1],q[0]))));h.face_to(k,f.n);};
 let s=0;for(const c of[...D,[L,L]]){if(c[0]-s>.05)strip(o.m||'white',s,c[0],[[.05,0],[.05,.36],[.03,.4],[0,.42]]);s=c[1];}
 strip(o.m||'white',0,L,[[0,H-.3],[.04,H-.29],[.05,H-.24],[.07,H-.2],[.07,H],[0,H]]);
 for(const c of cuts)if(c[2]>.1&&!c[4]){const k=p.m('white').fs.length;}}
// deck beams over a room: steel channel with its riveted top angle. x of each beam, y0..y1, underside of the plate at zt
export function beam(p,x,y0,y1,zt,d=.83){const m='enamel';p.box(m,x-.025,x+.025,y0,y1,zt-d,zt,0);p.box(m,x-.025,x+.27,y0,y1,zt-d,zt-d+.05,.006);p.box(m,x-.32,x-.02,y0,y1,zt-.045,zt,.006);p.box(m,x-.065,x-.02,y0,y1,zt-.3,zt,.006);
 if(!p.li)for(let y=y0+.25;y<y1;y+=.5){p.ball(m,[x-.2,y,zt-.045],[.045,.045,.03],6,4);p.ball(m,[x-.068,y,zt-.18],[.03,.045,.045],6,4);}}
// pipe with sockets and saddles along a path of points, and a run of lead covered cables on clips
export function pipe(p,P,r=.11,m='iron'){p.tube(m,cr(P,p.li||P.length<3?1:4),r,14);if(!p.li)for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],L=Math.hypot(...b.map((v,j)=>v-a[j])),n=Math.floor(L/3);for(let k=0;k<=n;k++){const t=(k+.5)/(n+1),c=a.map((v,j)=>lerp(v,b[j],t)),e=b.map((v,j)=>(v-a[j])/L*.09);p.tube(m,[c.map((v,j)=>v-e[j]),c.map((v,j)=>v+e[j])],r*1.28,14);}}}
export function cables(p,a,b,n=4,up=[0,0,1],side){const L=Math.hypot(...b.map((v,j)=>v-a[j])),e=b.map((v,j)=>(v-a[j])/L),s=side||[-e[1],e[0],0];for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.07,q=[a,b].map(c=>c.map((v,j)=>v+s[j]*o-up[j]*.045));p.tube('steel',q,.026,7);}if(!p.li)for(let u=.5;u<L;u+=1.2){const c=a.map((v,j)=>v+e[j]*u-up[j]*.05),w=n*.04+.03;const P=[];for(const [k,h] of[[-w,-.03],[w,-.03],[w,.03],[-w,.03]])P.push(c.map((v,j)=>v+s[j]*k-up[j]*h));p.skin('iron',[P.map(q=>q.map((v,j)=>v-e[j]*.03)),P.map(q=>q.map((v,j)=>v+e[j]*.03))],{closeJ:true,caps:1});}}
// arched silk panel wall of the suites, negative H1728
export function silkWall(p,f,L,H,o={}){const cuts=o.cuts||[],XY=(a,b,c)=>f(a,b,c),m='enamel',xs=[0,L];for(const c of cuts)xs.push(c[0],c[1]);xs.sort((a,b)=>a-b);const P=[];
 for(let i=0;i+1<xs.length;i++){const a=xs[i],b=xs[i+1],q=cuts.find(c=>c[0]<=a+1e-6&&c[1]>=b-1e-6);if(b-a<.7||q)continue;const w=b-a,n=Math.max(1,Math.round(w/2.6)),v=w/n;for(let k=0;k<n;k++){const u=a+k*v+.22,t=a+(k+1)*v-.22,mid=k%2===(n>2?1:0)&&t-u>1;P.push([u,t,.98+.3,H-.95,mid]);}}
 const arch=(a,b,c,d)=>{const r=(b-a)/2;return [[a,c],[b,c],...arc((a+b)/2,d-r*.55,r,0,180,p.li?6:14,r*.55)];},big=P.map(([a,b,c,d,r])=>r?arch(a,b,c,d):rect(a,b,c,d)),low=P.map(([a,b])=>rect(a,b,.32,1.0)),g=p.m(m,30),k0=g.fs.length;
 g.region([rect(0,L,0,H),...big,...(p.li?[]:low),...cuts.map(c=>rect(c[0],c[1],c[2],c[3]))],(a,b)=>f(a,b,0),{sa:50,sb:50});g.face_to(k0,f.n);
 for(const l of big){const k=g.fs.length;g.ring(l,[[-.1,0],[-.09,.03],[-.07,.045],[-.04,.03],[-.02,.03],[0,.012],[.012,-.015]],XY);g.face_to(k,f.n);const h=p.m('damask',30,2.2),j=h.fs.length;h.region([l],(a,b)=>f(a,b,-.012),{sa:50,sb:50});h.face_to(j,f.n);}
 if(!p.li)for(const l of low){const k=g.fs.length;g.ring(l,[[0,0],[.01,.018],[.03,.018],[.045,-.005],[.05,-.015]],XY);g.face_to(k,f.n);const j=g.fs.length;g.poly(inset(l,.05).map(q=>f(q[0],q[1],-.015)));g.face_to(j,f.n);}
 const D=cuts.filter(c=>c[2]<.1).sort((a,b)=>a[0]-b[0]);const strip=(a,b,Q)=>{const k=g.fs.length;g.grid([a,b].map(u=>Q.map(q=>f(u,q[1],q[0]))));g.face_to(k,f.n);};let s=0;for(const c of[...D,[L,L]]){if(c[0]-s>.05){strip(s,c[0],[[.05,0],[.05,.2],[.03,.24],[0,.26]]);strip(s,c[0],[[0,1.08],[.04,1.09],[.06,1.12],[.06,1.15],[.03,1.17],[0,1.18]]);}s=c[1];}
 const k=g.fs.length;g.grid([0,L].map((u,i)=>CORN.slice(0,-1).map(q=>f(u+(o.mitre?.[i]??0)*q[0]*1.6,H+q[1]*1.5,q[0]*1.6))));g.face_to(k,f.n);
 for(const c of cuts)if(c[2]<.1&&!p.li){const x=(c[0]+c[1])/2,w=(c[1]-c[0])/2+.2,z=c[3]+.12;p.at(q=>f(q[0],q[2],q[1]),()=>{p.box(m,x-w,x+w,0,.16,z+.35,z+.43,.02);p.box(m,x-w+.05,x+w-.05,0,.05,z,z+.35,.01);for(const e of[-1,1])p.plate(m,cr([[0,0],[.09,.05],[.12,.2],[.1,.33],[0,.35]],3).map(q=>q),-.07,.07,(a,b,cc)=>[x+e*(w-.1)+cc,a,z+b],.01);
  for(let i=0;i<9;i++){const t=(i-4)/4;p.ball(m,[x+t*(w-.28),.055,z+.2-.1*(1-t*t)],[.055,.03,.05],8,5);}});}}
// round plaster moulding on a ceiling
export function rosette(p,x,y,H,r=1.9){const g=p.m('enamel',30),k=g.fs.length,n=p.li?16:64,Q=[[r+.16,0],[r+.14,.04],[r+.08,.07],[r,.05],[r-.05,.07],[r-.1,.03],[r-.12,0]];g.grid(Q.map(([q,d])=>Array.from({length:n},(_,j)=>[x+Math.cos(j/n*TAU)*q,y+Math.sin(j/n*TAU)*q,H-d])),{closeJ:true});g.face_to(k,[0,0,-1]);if(!p.li)for(let i=0;i<32;i++){const a=i/32*TAU;p.ball('enamel',[x+Math.cos(a)*(r-.32),y+Math.sin(a)*(r-.32),H-.005],[.09,.09,.045],6,3);}}
