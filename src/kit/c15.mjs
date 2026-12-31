// SPDX-License-Identifier: GPL-3.0-or-later
// Sample 1: first class three berth cabin C 15, C deck forward, starboard. node src/kit/c15.mjs [open]
import {Room,face,ship,stage} from './room.mjs';import {rect,lerp,arc} from './core.mjs';import {wall,CORN,DOOR} from './fit.mjs';import {S} from './registry.mjs';import {hullFace,slab} from './sample.mjs';import {G,toMesh} from './core.mjs';
export function c15(open){
 // records/partitions.json room C-71 is X 204.9 to 213.2, Y 32.0 to 43.9. Measured sidelights at X 205.5 and 211.5 show the plate reading
 // to be about 1.9 ft too far forward here, inside its stated 1.5 ft error plus the plate's own. The block moves by DX as one.
 const DX=1.9,x0=205+DX,x1=213.2+DX,y0=32.1,H=7.72,T=.21,ax0=202.55+DX,ax1=x0-T,ay0=35.2;
 const R=new Room('c15','C',{H,open}),N=new Room('c9alley','C',{H,open}),yb=x=>ship.hb(x,ship.deckZ('C',x,44)+5)-.8,pl=S.f106;
 const D1={y:39.15},D2={y:35.6},nw=DOOR.narrow.w,D3={x:x1-.13-DOOR.narrow.w}; // openings: C 9 alley, passage, bath lobby
 const w=DOOR.first.w,fh=6.345;
 // linings: room side
 const e=.75,A=face([x0,yb(x0)+e],[x0,y0]),B=face([x0,y0],[x1,y0]),C=face([x1,y0],[x1,yb(x1)+e]),E=face([x1,yb(x1)],[x0,yb(x0)]);
 const hull=(a,b)=>hullFace('C',[a,yb(a)],[b,yb(b)],H);
 const Eh=hull(x1,x0),sA=y=>yb(x0)+e-y,px=211.5,ph=5.35+.0;
 const cutA=[[sA(D1.y+w)-.045,sA(D1.y)+.045,0,fh]],cutB=[[D3.x-x0-.045,D3.x+nw-x0+.045,0,fh]],cutC=[[D2.y-y0-.045,D2.y+w-y0+.045,0,fh]],cutE=[[x1-px-.86,x1-px+.86,ph-1.06,ph+1.06]];
 R.lining('White panelled walls','B',S.f111,p=>{wall(p,A,A.L,H,{cuts:cutA,mitre:[0,-1],list:[[32.75,33.81],[34.12,34.92],[35.36,36.34],[36.64,37.68],[37.95,38.8],[41.75,42.7]].map(q=>[sA(q[1]),sA(q[0])])});wall(p,B,B.L,H,{cuts:cutB,mitre:[1,-1]});wall(p,C,C.L,H,{cuts:cutC,mitre:[1,0]});});
 R.lining('White panelling on the ship side','D','Type: '+S.f111+'. Ship side not shown in any photograph found',p=>wall(p,Eh,Eh.L,H,{cuts:cutE,cornice:0}));
 // outer faces, so that no wall is bare from behind
 const y9=yb(ax0),bA=face([ax1,ay0],[ax1,yb(ax1)+.75]);
 N.lining('Panelling in the alley of C 9','B',S.f111,p=>{const f=bA,c=[[D1.y-ay0-.045,D1.y+w-ay0+.045,0,fh]];wall(p,f,f.L,H,{cuts:c});const g=face([ax0,y9+.75],[ax0,ay0]);wall(p,g,g.L,H,{pitch:1.0,bay:9});const h=hull(ax1,ax0);wall(p,h,h.L,H,{cuts:[[ax1-205.5-.86,ax1-205.5+.86,ph-1.06,ph+1.06]]});});
 N.lining('Temporary end of the alley','D','The alley continues to cabin C 9, not built in this sample',p=>{const g=face([ax0,ay0],[ax1,ay0]);wall(p,g,g.L,H,{});});
 // jamb fillers in the wall thickness are part of the door frames; wall tops are closed by the ceiling
 R.lining('Carpet','B',S.f111+'. Colour and exact pattern unconfirmed',p=>{const g=p.m('carpet1',30,3.2),k=g.fs.length;g.region([[[x0-T,y0],[x1,y0],[x1,yb(x1)+.6],[x0-T,yb(x0)+.6]]],(a,b)=>[a,b,0],{sa:4,sb:4});g.face_to(k,[0,0,1]);});
 N.lining('Carpet of the alley','D','No source, taken to match the cabin',p=>{const g=p.m('carpet1',30,3.2),k=g.fs.length;g.region([[[ax0-.1,ay0-.1],[ax1,ay0-.1],[ax1,yb(ax1)+.6],[ax0-.1,yb(ax0)+.6]]],(a,b)=>[a,b,0],{sa:4,sb:4});g.face_to(k,[0,0,1]);});
 R.lining('Passage floor','D','Red brown linoleum by inference, colour unconfirmed',p=>{const g=p.m('linoplain'),k=g.fs.length;g.region([rect(x1,x1+3.4,y0-3.4,yb(x1)),rect(x0-T,x1,y0-3.4,y0)],(a,b)=>[a,b,0],{sa:4,sb:4});g.face_to(k,[0,0,1]);});
 R.lining('White door sill','B',S.f111,p=>p.box('enamel',x0-T+.0,x0+.02,D1.y,D1.y+w,-.01,.045,.01));
 R.lining('Ceiling','B',S.f111,p=>{const g=p.m('white'),k=g.fs.length;g.region([rect(x0-T,x1+T,y0-T,yb(x1)+1.0)],(a,b)=>[a,b,H],{sa:4,sb:4});g.face_to(k,[0,0,-1]);
  p.box('enamel',x0+2.6,x0+2.8,y0,yb(x0),H-.02,H+.02,.006);p.box('enamel',x0,x1,40.9,41.05,H-.02,H+.02,.006);});
 N.lining('Ceiling of the alley','D','As in the cabin',p=>{const g=p.m('white'),k=g.fs.length;g.region([rect(ax0-.1,ax1,ay0-.1,yb(ax1)+1.0)],(a,b)=>[a,b,H],{sa:4,sb:4});g.face_to(k,[0,0,-1]);});
 R.lining('Boxed casing along the ship side','B',S.f111,p=>{const y=yb(x0)-1.75;p.box('enamel',x0+.02,x1-.02,y+.1,yb(x0)+.5,H-.42,H+.01,.01);p.mould('enamel',[x1-.02,y+.1,H],[x0+.02,y+.1,H],[[0,-.44],[.05,-.42],[.07,-.36],[.07,-.3],[.03,-.26],[.03,-.14],[.09,-.1],[.12,-.02],[.12,.0],[0,.0]]);});
 R.shell([ax0-1.6,x1+3.4,y0-3.4,yb(x0)+1.3,H+3.6],[[205.5,ph,.93,1.14,yb(205.5)+.03],[px,ph,.93,1.14,yb(px)+.03]]);
 // closed bodies behind the linings. They stand for the plain ship's walls and keep the light out
 const port=(f,x)=>{const s=Math.abs(x-f.a);return [s-.86,s+.86,ph-1.06,ph+1.06];},Bd=(Q,list,l)=>{for(const o of[Q.full,Q.light]){const g=new G('white',{mat:'white',smooth:0,map:Q.map});for(const [f,e0,e1,d,h] of list)slab(g,f,-e0,f.L+e1,-.3,H+.25,-.05,-d,h,50,50);const k=g.fs.length;g.box(...l,H+.04,H+.25);o.push({name:Q.id+'_wall_body',mesh:toMesh([g]),extras:{conf:'D',src:'Stand in for the walls of the plain ship model',label:'Wall body'}});}};
 const dh=c=>c.map(q=>[q[0]+.045,q[1]-.045,-1,6.3]),h9=hull(ax1,ax0);Eh.a=x1;h9.a=ax1;
 Bd(R,[[A,.6,T,T,dh(cutA)],[B,T,T,T,dh(cutB)],[C,T,.6,T,dh(cutC)],[Eh,.3,.3,.75,[port(Eh,px)]]],[x0-T,x1+T,y0-T,yb(x1)+1.0]);
 Bd(N,[[face([ax0,y9+.75],[ax0,ay0]),.6,T,T,[]],[face([ax0,ay0],[ax1,ay0]),T,0,T,[]],[h9,0,.3,.75,[port(h9,205.5)]]],[ax0-T,ax1,ay0-T,yb(ax1)+1.0]);
 const LY=(x,h)=>(x<x0?h9:Eh)(Math.abs(x-(x<x0?h9:Eh).a),h)[1];
 // furniture
 const plan=S.f106,f=(id,x,y,r,h,c='B',s=S.f111,o={})=>R.put(id,x,y,r,h,{placeConf:c,placeSrc:s,...o});
 f('bed-lattice',x0+.05,y0+.05,0,0);f('pullman-folded',x0+.05,y0+.0,0,0);
 f('dressing-table',x0+.0,36.55,-90,0);f('table-lamp',x0+1.02,36.3,-90,2.5);
 f('chair-lattice',x0+2.49,37.95,-131,0);
 f('bed-lattice-m',x0+1.86,yb(x1)-.04,180,0);f('wardrobe',x0+.94,yb(x0)-.04,180,0);
 f('wash-cabinet-l',x1,39.62,90,0,'B',plan);
 // no heater: the plan shows none, and on the only free wall it would block the door to the bath lobby
 N.put('chest',ax0,41.6,-90,0,{placeConf:'B',placeSrc:S.f111+' and Fig 106'});
 // doors
 f('door-first-frame',x0,D1.y+w,-90,0);f('door-first',x0,D1.y+w,-90,0,'B',S.f111,{swing:84,ajar:open?90:0});
 f('door-first-frame',x1,D2.y,90,0,'B',plan);if(open!==1)f('door-first',x1,D2.y,90,0,'D',plan+'. Hinge side inferred, no leaf shows in Fig 111',{swing:88,ajar:open?88:0,number:'C15',kind:'first'});
 f('door-narrow-frame',D3.x+nw,y0-T,180,0,'C',plan);f('door-narrow-m',D3.x,y0-T,180,0,'C',plan,{swing:-88});
 for(const [Q,x,f,n] of[[R,px,Eh,'C 5'],[N,205.5,h9,'C 4']])Q.put('sidelight-oblong',x,LY(x,ph),180,ph,{tilt:f.tilt,placeConf:'C',placeSrc:'List of the ship side openings, light starboard '+n});
 // small things on the forward wall, places read from Fig 111 through the solved camera
 for(const [id,y,h] of SMALL)f(id,x0+(id==='socket-box'?.03:0),y,-90,h);
 f('hook-triple',x0+.94+.89,43.0,-90,5.62);f('hook-triple',x0+.94+.89,42.62,-90,5.62);f('hook-double',x0+.94+.93,42.9,-90,6.5);
 f('switch-plate',x1,38.02-.02,90,4.3,'D','No source for its place in this room');
 f('ceiling-lamp',x0+4.2,37.6,0,H,'C',S.f111+', edge of a fitting at the top of the picture');N.put('ceiling-lamp',(ax0+ax1)/2,38,0,H,{placeConf:'D',placeSrc:'No source for its place'});
 // solids: floor, ceiling, walls
 const LT=[[205.5,ph,.93,1.14],[px,ph,.93,1.14]],ye=yb(x0),W=(a,b,c,d,z0=0,z1=H)=>[a,b,c,d,z0,z1],sol=[[ax0-.2,x1+T,y0-T,ye+.4,-2.5,0],[ax0-.2,x1+T,y0-T,ye+.4,H+.02,H+.3],W(x0-T,x0,y0-T,D1.y),W(x0-T,x0,D1.y+w,ye+.3),W(x0-T,x0,D1.y,D1.y+w,6.3),W(x0-T,D3.x,y0-T,y0),W(D3.x+nw,x1+T,y0-T,y0),W(D3.x,D3.x+nw,y0-T,y0,6.3),W(x1,x1+T,y0,D2.y),W(x1,x1+T,D2.y+w,ye+.3),W(x1,x1+T,D2.y,D2.y+w,6.3),...Room.hullside(ax0-.2,x1+T,H,(x,h)=>ship.hb(x,ship.deckZ('C',x,44)+h)-.8,ye+1.25,LT),W(ax0-.2,ax0,ay0,ye),W(ax0,ax1,ay0-.2,ay0)];
 R.solid([...sol,[x0-T,x1+T,y0-3.4,y0-T,-2.5,0],[x1+T,x1+3.4,y0-3.4,ye+.4,-2.5,0]]);N.solid([[ax0,ax1,ay0,ye,-2.5,0]]);R.alley=N;return R;}
export const SMALL=[['lamp-bracket',34.2,4.48],['bell-push',34.52,4.48],['socket-box',35.1,3.68],['cup-hook',34.7,5.66],['cup-hook',38.43,6.5],['hook-triple',38.39,5.55],['hook-double',35.5,6.6]];
if(process.argv[1]===new URL(import.meta.url).pathname){const open=+process.argv[2]||0,R=c15(open),m=(x,y,h)=>[x,y,ship.deckZ('C',x,y)+h].map(v=>+(v*.3048).toFixed(3));stage('kit-c15',[R,R.alley],[['C','Cabin C 15',...m(211.5,38.2,0)]]);}
