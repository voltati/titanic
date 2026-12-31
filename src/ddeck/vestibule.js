// SPDX-License-Identifier: GPL-3.0-or-later
// The two D deck shell entrances and the cross passage before the lifts, X 281.1 to 313.7 ft. Limits from the 1911 plan.
import {edgeFinish,sidelightX,G,FT,lerp,rect,arch,TAU,sin,cos,J,S,zD,hC,map,SRC,ATL,mat,zone,plane,mould,run,quad,bx,REV,P1,P2,SK,DR,ENT,pilaster,archivolt,f2,cr} from './ddeck/common.js';
import * as P from './ddeck/parts.js';import {walls,face} from './ddeck/walls.js';
await ba.session.reset({width:1600,height:1100,fps:24});
const c1=[235,231,219];
mat('white',c1,.5,{conf:'B',src:'White painted carving in the Rau photograph. Warm tone is a choice'});
mat('relief',c1,.55,{tex:'relief-white.jpg',conf:'B',src:'Carving taken from the Rau photograph, 1911'});
mat('bandw',c1,.55,{tex:'bands-white.jpg',norm:'bands-n.jpg',conf:'B',src:'Running moulding, form modelled freely after the Rau photograph'});
mat('bead',c1,.55,{tex:'bead.jpg',conf:'B',src:'Beaded plaster rib in the Rau and Walker photographs'});
mat('ceilw',[226,222,210],.8,{conf:'B',src:'White plaster ceiling, The Shipbuilder, 1911'});
mat('brass',[176,140,78],.3,{metal:.85,conf:'D',src:'Bright metal in the photographs, colour is a choice'});
mat('gilt',[190,152,86],.38,{metal:.75,conf:'C',src:'Gilt lamp frames, secondary accounts'});
mat('cut',[255,240,208],.25,{tex:'cut.jpg',emit:1.1,conf:'B',src:'Cut glass bowls in the Rau photograph. Light level is a choice'});
mat('leaded',[243,232,200],.3,{tex:'glass-arch.jpg',emit:.8,conf:'C',src:'Leaded glass lit from behind. Pattern after The Shipbuilder, 1911, figure 75, simplified'});
mat('lino',[200,190,170],.45,{tex:'tile.jpg',conf:'D',src:'Lino tile, as in the entrance halls of the other decks. No source for this floor'});
mat('iron',[30,28,26],.45,{metal:.6,conf:'C',src:'A wrought iron gate is reported inside this entrance on the wreck. Its pattern is not known'});
mat('oak',[132,92,56],.4,{tex:'oak.jpg',conf:'D',src:SRC.inf});
const Z=zone('ddeck-entrance'),{g,inst,col}=Z,wall=walls(Z),A=281.1,B=313.7,I=286.8,Y=45.2,YP=-18.2,YS=20.3,pn=SRC.ga+' for the place. Panels and mouldings inferred',o0={conf:'D',src:pn,frieze:0};
edgeFinish(Z,A,314.1,Y);
const stair=J('records/openings.json').openings.find(o=>o.id==='plain-well-D-8');
const out=[[A,-Y],[B,-Y],[B,YP],[I,YP],[I,YS],[B,YS],[B,Y],[A,Y]],well=rect(...stair.x_ft,...stair.y_ft);
{const q=g('Entrance floor','lino','D',SRC.inf,{tex:2});q.region([out,well],(a,b)=>[a,b,0]);col.region([out,well],(a,b)=>[a,b,0]);
 g('Plaster ceiling','ceilw','D',SRC.inf).region([out],(a,b)=>[a,b,hC(a,b)],{flip:true});col.region([out],(a,b)=>[a,b,hC(a,b)],{flip:true});}
const W=(p,q,n,o={})=>{const [a,b]=face(p,q,n),f=plane(a,b);const s=(x,y)=>f.s(x,y);const doors=(o.doors||[]).map(([u,v,h1,depth])=>{const k=[s(...u),s(...v)].sort((i,j)=>i-j);return {s0:k[0],s1:k[1],h1,depth};}),arches=(o.arches||[]).map(([x,y,w,h0,h1])=>({s:s(x,y),w,h0,h1,depth:.4}));wall(a,b,{...o0,...o,doors,arches});return f;};
// shell doors of the hull. Starboard: Titanic photograph. Port: the same places, inferred
const SD=J('records/openings.json').openings.filter(o=>/^shelldoor-(port|starboard)-D-[12]$/.test(o.id)),sdoor=e=>SD.filter(o=>o.side===(e<0?'port':'starboard')).sort((a,b)=>a.x_ft-b.x_ft);
if(SD.length!==4)throw Error('shell doors missing from records/openings.json: '+SD.length);
const solidDoor=(x,y,rot,w,h,label,src,sw)=>inst('panelled door '+w,P.doorLeaf(w,h,'white',{solid:1}),x,y,.04,{rot,flat:0,door:sw,conf:'D',src,label});
for(const e of[-1,1]){const Yi=e<0?YP:YS,n=[0,-e],SX=sdoor(e).map(o=>[o.x_ft-o.width_ft/2,o.x_ft+o.width_ft/2]),TOP=Math.max(...sdoor(e).map(o=>o.above_deck_ft+o.height_ft/2)),dsrc=e>0?'Place measured in the Odell photograph of the starboard side of Titanic, 11 April 1912. It lies 3 to 5 ft aft of the 1911 plan. Form inferred':'No photograph of the port doors found. Placed as on the starboard side. The 1911 plan has them 1.5 to 4.7 ft farther forward. Form inferred';
 // shell side with the inner doors of the two shell openings and one sidelight
 const f=W([A,e*Y],[B,e*Y],n,{doors:SX.map(([a,b])=>[[a,e*Y],[b,e*Y],TOP+.1,.35]),arches:[[284.2,e*Y,1.5,4.6,6.9]]});
 {const q=g('Leaded windows lit from behind','leaded','D',SRC.inf,{tex:1}),k=q.fs.length,s=f.s(284.2,e*Y),l=arch(s-.75,s+.75,4.6,6.9,.75,14);q.poly(l.map(t=>f(t[0],t[1],-.38)));const z=q.uv.length/2-l.length;l.forEach((t,i)=>{q.uv[2*(z+i)]=(t[0]-s+.75)/1.5;q.uv[2*(z+i)+1]=(t[1]-4.6)/2.3;});q.face_to(k,f.n);}
 for(const [a,b] of SX){
  // Close the clearance below the fixed inner leaf with a low sill. No walking floor past the lining.
  const sill=g('Inner door sill','white','D','Low sill inferred at the foot of the closed inner door. The outer door is raised in the Odell view');
  const i=sill.fs.length;sill.box(a,b,Math.min(e*Y,e*(Y+.35)),Math.max(e*Y,e*(Y+.35)),0,.16);sill.orient(i);
  col.poly([[a,e*Y,0],[b,e*Y,0],[b,e*Y,TOP],[a,e*Y,TOP]]);
  const h=e<0?a:b;solidDoor(h,e*(Y+.24),e<0?0:180,b-a,TOP+.05,'Inner door of the shell entrance',dsrc,0);}
 // short screen that divides the two openings
 {const x=(SX[0][1]+SX[1][0])/2,a=e*40,b=e*Y;for(const d of[-1,1])W([x+d*.14,a],[x+d*.14,b],[d,0]);const [p,q]=face([x-.14,a],[x+.14,a],[0,-e]),m=plane(p,q),t=g('Wall panelling','white','D',pn),k=t.fs.length;t.poly([m(0,0),m(.28,0),m(.28,9.45),m(0,9.45)]);t.face_to(k,m.n);}
 // Continue the finish through each gate up to the reception carpet.
 const sill=rect(B,314.1,...(e<0?[-24.9,-20.7]:[20.7,24.9]));
 for(const m of [g('Gate threshold','lino','D','Finish inferred across the doorway on the 1911 D plan',{tex:2}),col])
   m.region([sill],(x,y)=>[x,y,0]);
 // after wall with the double doors to the reception room, here closed by the iron gates
 W([B,Yi],[B,e*Y],[-1,0],{doors:[[[B,e*20.7],[B,e*24.9],7.2,.2]]});
 for(const [y,r,s] of[[20.72,e*90,-e*88],[24.88,-e*90,e*88]])inst('iron gate',P.ironGate(2.07,7.1),B+.2,e*y,.04,{rot:r,flat:0,door:s,conf:'C',src:'A wrought iron gate inside the D deck entrance is reported from dives to the wreck. Place in the double doors of the 1911 plan and pattern are inferred',label:'Wrought iron gate'});
 // side towards the stair hall
 W([I,Yi],[B,Yi],[0,e]);W([I+.4,Yi-e*.4],[B+.4,Yi-e*.4],[0,-e]);
 // forward wall with the passage opening
 const y0=e<0?18.3:18.0,y1=e<0?22.7:22.8;W([A,e*y0],[A,e*Y],[1,0],{doors:[[[A,e*y0+e*.36],[A,e*y1],7.6,.9]]});
 for(const x of[290,304])for(const y of[27,37])lampAt(x,e*y);}
function lampAt(x,y){inst('flush lamp',P.flushLamp,x,y,-.004,{ceil:1,conf:'D',src:'Glass bowl ceiling light as in the entrance halls of the class. Number and place inferred',label:'Ceiling light'});Z.lights.push([x,y,hC(x,y)-.9]);}
for(const y of[-12,1,14])lampAt(283.95,y);
W([A,-18.3],[A,18.0],[1,0]);W([I,YP],[I,YS],[-1,0]);W([I+.4,YP+.4],[I+.4,YS-.4],[1,0]);
// Plain S2 and S3 supply the three guards, the open head and the complete flight on E.
return await Z.finish('parts/ddeck/entrance.blend');
