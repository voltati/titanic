// SPDX-License-Identifier: GPL-3.0-or-later
// First class reception room, D deck, X 314.1 to 368.3 ft.
import {edgeFinish,sidelightX,G,FT,lerp,rect,arch,TAU,sin,cos,J,S,zD,hC,map,SRC,ATL,mat,zone,plane,mould,run,quad,bx,REV,P1,P2,SK,DR,ENT,pilaster,archivolt,f2,cr} from './ddeck/common.js';
import * as P from './ddeck/parts.js';
import * as R3 from './ddeck/parts3.js';
import {walls,face,CONSOLE} from './ddeck/walls.js';
await ba.session.reset({width:1600,height:1100,fps:24});
const c1=[235,231,219];
mat('white',c1,.5,{conf:'B',src:'White painted carving in the Rau photograph. Warm tone is a choice'});
mat('relief',c1,.55,{tex:'relief-white.jpg',conf:'B',src:'Carving taken from the Rau photograph, 1911'});
mat('bandw',c1,.55,{tex:'bands-white.jpg',norm:'bands-n.jpg',conf:'B',src:'Running moulding, form modelled freely after the Rau photograph'});
mat('bead',c1,.55,{tex:'bead.jpg',conf:'B',src:'Beaded plaster rib in the Rau and Walker photographs'});
mat('ceilw',[226,222,210],.8,{conf:'B',src:'White plaster ceiling, The Shipbuilder, 1911'});
mat('carpet',[84,24,24],.95,{tex:'carpet.jpg',conf:'C',src:'Pattern redrawn from the Rau photograph. Red from the White Star Line booklet in colour'});
mat('wicker',[186,152,98],.7,{tex:'wicker.jpg',norm:'wicker-n.jpg',conf:'B',src:'Wicker weave in the Rau photograph. Straw colour is a choice'});
mat('cane',[186,152,98],.65,{tex:'cane.jpg',conf:'B',src:'Bound cane rims in the Rau photograph. Straw colour is a choice'});
mat('chair',[186,152,98],.7,{tex:'chair.jpg',norm:'chair-n.jpg',conf:'B',src:'Wicker weave, lattice bands and cloth panels in the Rau photograph. Straw and green are a choice'});
mat('damask',[60,78,52],.85,{tex:'damask.jpg',conf:'C',src:'Pattern from the Rau photograph. Green from secondary accounts'});
mat('floral',[74,84,62],.9,{tex:'floral.jpg',conf:'D',src:'Dark flowered cloth is visible in the Rau photograph. Pattern and colours are a choice'});
mat('tabletop',[204,198,182],.2,{conf:'B',src:'Pale polished top with a metal edge on three tables in the Rau photograph. Material and exact tone are not known'});
mat('brass',[176,140,78],.3,{metal:.85,conf:'D',src:'Bright metal in the photographs, colour is a choice'});
mat('gilt',[190,152,86],.38,{metal:.75,conf:'C',src:'Gilt lamp frames, secondary accounts'});
mat('cut',[255,240,208],.25,{tex:'cut.jpg',emit:1.1,conf:'B',src:'Cut glass bowls in the Rau photograph. Light level is a choice'});
mat('leaded',[243,232,200],.3,{tex:'glass-arch.jpg',emit:.8,conf:'C',src:'Leaded glass lit from behind. Pattern after The Shipbuilder, 1911, figure 75, simplified'});
mat('clear',[220,232,230],.05,{alpha:.14,conf:'B',src:'Clear glazing towards the saloon in the Walker photograph'});
mat('tapestry',[112,112,74],.95,{tex:'tapestry.jpg',conf:'B',src:'Tapestry picture taken from the Rau photograph. Its colours are a choice'});
mat('rug',[92,40,34],.95,{tex:'rug.jpg',conf:'C',src:'Striped rug with patterned borders in the Rau photograph. Colours are a choice'});mat('rugedge',[70,30,26],.95,{conf:'D',src:SRC.inf});
mat('sign',[238,234,222],.6,{tex:'sign.jpg',conf:'B',src:SRC.rau});
mat('ebony',[34,27,23],.2,{conf:'D',src:'Piano finish is a choice'});
mat('dooroak',[70,46,30],.45,{conf:'B',src:'Dark door leaves in The Shipbuilder, 1911, plate 2. Colour is a choice'});mat('ironw',[196,186,164],.45,{metal:.3,conf:'B',src:'Light scrollwork in The Shipbuilder, 1911, plate 2. Material is a choice'});
mat('palm',[62,92,44],.7,{conf:'D',src:'Palm colour is a choice'});
mat('pot',[222,214,196],.5,{conf:'D',src:SRC.inf});
const Z=zone('ddeck-reception'),{g,inst,col}=Z;
const X0=314.1,X1=368.1,Y=45.2,CX=340.92,CP=-10.6,CS=10.4,WU=[[X0,-10.05],[321.5,-10.05],[322.6,-8.9],[322.6,8.9],[321.5,10.05],[X0,10.05]];
const wall=walls(Z);
// ---------- floor and ceiling. The floor is cut by the stair well of the project openings list
const WD=J('records/openings.json').openings.find(o=>o.id==='stair-well-D').poly_ft.filter(p=>p[0]>X0).sort((a,b)=>b[1]-a[1]),CUT=[[X0,WD[0][1]],...WD,[X0,WD[WD.length-1][1]]];
{const q=g('Carpet','carpet','B',SRC.rau+'; '+SRC.f76,{tex:1});const k=q.uv.length/2,out=[[X0,-Y],[X1+.2,-Y],[X1+.2,CP],[CX,CP],[CX,CS],[X1+.2,CS],[X1+.2,Y],[X0,Y],...CUT];q.region([out],(a,b)=>[a,b,0]);
 for(let i=k;i<q.fv.length;i++){const p=q.pos[q.fv[i]];q.uv[2*i]=p[0]/1.8;q.uv[2*i+1]=p[1]/2.06;}
 // End the walkable floor at the partition except across the two portals.
 const path=out.map(([x,y])=>[x>X1?X1:x,y]);
 col.region([path],(a,b)=>[a,b,0]);
 for(const e of [-1,1]) {
   const [lo,hi]=e<0?[-17.9,-11.1]:[11.1,17.9];
   col.region([rect(X1,X1+.2,lo,hi)],(x,y)=>[x,y,0]);
   const q=g('Partition returns','white','D','Plain stops between the reception room and saloon linings. Depth inferred from the plan');
   q.region([rect(X1,X1+.4,lo,hi)],(x,y)=>[x,y,7.5],{flip:true});
   const side=e*Y;
   const k=q.fs.length;q.poly([[X1,side,0],[X1+.4,side,0],[X1+.4,side,9.7],[X1,side,9.7]]);q.face_to(k,[0,-e,0]);
   q.region([rect(X1,X1+.4,...(e>0?[CS,Y]:[-Y,CP]))],(x,y)=>[x,y,hC(x,y)],{flip:true});
   // Actual returns on the two reveals prevent entering the wall from a doorway.
   for(const y of [lo,hi])col.poly([[X1,y,0],[X1+.4,y,0],[X1+.4,y,7.5],[X1,y,7.5]]);
 }
 const c=[[X0,-Y],[X1,-Y],[X1,CP],[CX,CP],[CX,CS],[X1,CS],[X1,Y],[X0,Y],[X0,10.05],...WU.slice(1,5).reverse(),[X0,-10.05]];
 g('Plaster ceiling','ceilw','B',SRC.rau).region([c],(a,b)=>[a,b,hC(a,b)],{flip:true});col.region([c],(a,b)=>[a,b,hC(a,b)],{flip:true});}
// ---------- shell linings with leaded windows
edgeFinish(Z,X0,X1+.2,Y,false);
const WX0=[319.5,325.5,331.5,337.5,346.5,352.5,358.5,364.5];
for(const e of[-1,1]){const WX=sidelightX(e,WX0),p=e<0?[X1,-Y]:[X0,Y],q=e<0?[X0,-Y]:[X1,Y],ff=plane(p,q);const src=SRC.rau+'; '+SRC.f76;
 const F=wall(ff.n[1]*-e>0?p:q,ff.n[1]*-e>0?q:p,{src,arches:WX.map(x=>{const s0=ff.n[1]*-e>0?p[0]:q[0];return {s:Math.abs(x-s0),w:2.3,h0:3.5,h1:8.2,depth:.45};})});
 for(const x of WX){const s=F.s(x,0),q2=g('Leaded windows lit from behind','leaded','B',src+'. Pattern after figure 75 of The Shipbuilder',{tex:1}),k=q2.fs.length,l=arch(s-1.15,s+1.15,3.5,8.2,1.15,14);q2.poly(l.map(t=>F(t[0],t[1],-.42)));let z=q2.uv.length/2-l.length;for(let i=0;i<l.length;i++){q2.uv[2*(z+i)]=(l[i][0]-s+1.15)/2.3;q2.uv[2*(z+i)+1]=(l[i][1]-3.5)/4.7;}q2.face_to(k,F.n);
   // glazing bars that divide the light
   const b=g('Window bars','white','D',SRC.inf,{lod:'full'});bx(b,F,s-1.15,s+1.15,6.98,7.1,-.42,-.33);bx(b,F,s-.035,s+.035,3.5,6.98,-.42,-.35);}}
// ---------- casing
{const N=[345.7,354.5,363.7];for(const [y,w] of[[CS,[0,1]],[CP,[0,-1]]]){const [a,b]=face([CX,y],[X1,y],w);const f=plane(a,b);wall(a,b,{niches:N.map((x,i)=>({s:f.s(x,y),conf:i||y<0?'D':'B'}))});}
 const [a,b]=face([CX,CP],[CX,CS],[-1,0]),f=plane(a,b),s=y=>f.s(CX,y);wall(a,b,{niches:[{s:s(-7.05)},{s:s(6.95)}],keep:[[s(4.8)<s(-4.8)?s(4.8):s(-4.8),Math.max(s(4.8),s(-4.8))]]});
 for(const y of[-4.35,4.35])pilaster(Z,f,s(y),.6,2.6,8.7,7.03,{pic:'arab',label:'Tapestry pilasters'});
 const q=g('Tapestry','tapestry','B',SRC.rau+'. Subject and colours not identified',{tex:1});quad(q,f,s(0)-3.3,s(0)+3.3,3.1,8.2,.07,[0,0,1,1]);
 const T=g('Tapestry frame','white','B',SRC.rau,{lod:'full'});mould(T,f,rect(s(0)-3.52,s(0)+3.52,2.88,8.42),[[0,0],[.02,.13],[.06,.17],[.1,.15],[.13,.09],[.17,.08],[.2,.12],[.24,.06]]);run(T,f,s(0)-.18,s(0)+.18,CONSOLE(8.1,8.72),{ends:1});}
// ---------- forward wall, posts and cross walls
for(const e of[-1,1]){const yi=e<0?18.2:20.3,[a,b]=face([X0,e*yi],[X0,e*Y],[1,0]),fw=plane(a,b),dd=[fw.s(X0,e*20.7),fw.s(X0,e*24.9)].sort((u,v)=>u-v);wall(a,b,{conf:'C',src:SRC.ga+' for the place and the double doors. Panels inferred',doors:[{s0:dd[0],s1:dd[1],h1:7.2}]});
 inst('pillar 8.81',P_=>pil(P_),314.9,e*18.8,0,{conf:'B',src:SRC.rau,label:'White post before the lifts'});col.box(314.3,315.5,e*18.8-.6,e*18.8+.6,0,8.8);
 // short cross wall at the shell
 const xs=340.5,y0=e*41.3,y1=e*Y;for(const d of[-1,1]){const [p,q]=face([xs+d*.5,y0],[xs+d*.5,y1],[d,0]);wall(p,q,{src:SRC.f76,frieze:0});}
 {const [p,q]=face([xs-.5,y0],[xs+.5,y0],[0,-e]);const f=plane(p,q);wall(p,q,{src:SRC.f76,frieze:0,keep:[[0,1]]});pilaster(Z,f,.5,.62,2.6,8.7,7.03,{src:SRC.f76,label:'Cross wall ends'});}}
function pil(li){return [['white',P.pillar(8.81),{smooth:25}],['relief',P.pillarCarve,{tex:1}],...(li?[]:[['bandw',P.pillarBand,{tex:1}]])];}
// ---------- pillars and beams
const PX=[323.4,332.4,341.4,350.4,359.4];
for(const e of[-1,1]){for(const x of PX){const seen=e>0&&x<333;inst('pillar 8.81',pil,x,e*31,0,{conf:seen?'B':'D',src:seen?SRC.rau:SRC.inf+'. Continues the 9 ft spacing of the Rau photograph',label:'Square pillar'});col.box(x-.6,x+.6,e*31-.6,e*31+.6,0,8.8);}
 inst('pillar 8.81',pil,332.4,e*10.6,0,{conf:'B',src:SRC.rau,label:'Square pillar'});col.box(331.8,333,e*10.6-.6,e*10.6+.6,0,8.8);
 for(const [y,x0,x1] of[[31,X0,X1],[10.6,X0,CX]]){const B=g('Ceiling beams','white','B',SRC.rau),R=g('Rosette and palmette frieze','relief','B',SRC.rau,{tex:1,lod:'full'}),half=[[.5,9.6],[.72,9.47],[.68,9.42],[.55,9.36],[.5,9.32],[.5,8.98],[.56,8.95],[.56,8.88],[.5,8.84],[.46,8.81],[.36,8.81],[.33,8.87],[0,8.87]],pr=[...half,...half.slice(0,-1).reverse().map(p=>[-p[0],p[1]])],n=6,k=B.fs.length;
  B.grid(Array.from({length:n+1},(_,i)=>pr.map(t=>[lerp(x0,x1,i/n),e*y+t[0],t[1]])));B.face_to(k,[0,0,-1]);col.box(x0,x1,e*y-.5,e*y+.5,8.81,9.5);
  for(const d of[-1,1]){const [a,b]=face([x0,e*y+d*.505],[x1,e*y+d*.505],[0,d]),f=plane(a,b),m=Math.round(f.L/2.2),w=f.L/m;for(let i=0;i<m;i++)quad(R,f,i*w,(i+1)*w,8.97,9.36,.003,ATL.frieze);}}}
// ---------- ceiling pattern
const SH=.45,LX=[318.9,327.9,336.9,345.9,354.9,363.9].map(x=>x+SH),KX=[314.4,323.4,332.4,341.4,350.4,359.4,368.4].map(x=>x+SH),LY=[15.8,24.8,34.4,42.8],KY=[11.3,20.3,29.3,38.6];
const near=x=>x>317&&x<347,rs=x=>near(x)?['B',SRC.rau]:['D',SRC.inf+'. Continues the pattern of the Rau photograph'];
const cl=(key,keep,x,y)=>{const [c,s]=rs(x);inst('ceiling scrolls '+key,li=>[['bandw',R3.rclover(keep),{tex:1,smooth:50}]],x,y,-.004,{ceil:1,conf:c,src:s,label:'Plaster scroll quatrefoil'});};
const lamp=(x,y)=>{const [c,s]=rs(x);inst('ceiling lamp',li=>[['white',R3.rpanel],['cut',(q,l)=>{R3.rcrown(q,l);R3.rbowl(q,l);},{tex:.5,smooth:35}],...(li?[]:[['bandw',R3.rpanelBand,{tex:1}],['brass',R3.rtip]])],x,y,-.004,{ceil:1,conf:c,src:s,label:'Ceiling lamp, cut glass bowl'});Z.lights.push([x,y,hC(x,y)-1.05]);};
const loz=(x,y,rot,key='lozenge',fn=R3.rloz(2.78,2.78))=>{const [c,s]=rs(x);inst('ceiling '+key,()=>[['bandw',fn,{tex:1}]],x,y,-.004,{ceil:1,rot,conf:c,src:s,label:'Plaster ribs'});};
for(const e of[-1,1]){for(const x of LX)for(const y of LY){lamp(x,e*y);}
 for(const x of KX)for(const y of KY){const wx=x<315?1:x>368?-1:0,by=y===11.3?1:y===29.3?-1:0,sy=by*e; // which side to keep
   const lim=y===11.3?.0:1.0;let key=`${wx} ${by?sy+' '+lim:0}`;cl(key,(wx||by)?(p=>(!wx||(wx>0?p[0]>-.7:p[0]<-.85))&&(!by||p[1]*sy>-lim)):null,x,e*y);}
 for(const x of KX.slice(1,-1))for(const y of LY){if(x>341&&x<342&&y===42.8)continue;loz(x,e*y,0);}
 for(const x of LX){loz(x,e*20.3,90);loz(x,e*38.6,90,'lozenge short',R3.rloz(2.5,2.5));for(const [y,L,r] of[[14.1,2.95,-1],[26.5,3.95,1],[32.7,1.15,-1]])loz(x,e*y,r*e*90,'link '+L,R3.rlink(L));}
 for(const y of LY){loz(317.65,e*y,180,'link 3.5',R3.rlink(3.5));loz(366.05,e*y,0,'link 2.0',R3.rlink(2.0));}}
for(const x of[327.9+SH,336.9+SH]){for(const y of[-4.5,4.5])lamp(x,y);loz(x,0,90);}cl('0 0',null,332.4+SH,0);for(const y of[-4.5,4.5])loz(332.4+SH,y,0);
// ---------- after bulkhead with glazed arches and doors
{const AY=[19.6,23.45,27.3,31.15,35,38.85,42.7];for(const e of[-1,1]){const y0=e<0?CP:CS,[a,b]=face([X1,y0],[X1,e*Y],[-1,0]),f=plane(a,b),s=y=>f.s(X1,y);const ds=[s(e*11.1),s(e*17.9)].sort((u,v)=>u-v);
  wall(a,b,{src:SRC.rau+'; '+SRC.wal,arches:AY.map(y=>({s:s(e*y),w:2.35,h0:3.1,h1:7.5,depth:.2})),doors:[{s0:ds[0],s1:ds[1],h1:7.5}]});
  AY.forEach((y,i)=>{const q=g('Clear glazing to the saloon','clear',i<5?'B':'D',SRC.wal),k=q.fs.length;q.poly(arch(s(e*y)-1.175,s(e*y)+1.175,3.1,7.5,1.175,14).map(t=>f(t[0],t[1],-.19)));q.face_to(k,f.n);
   inst('palm '+i%3,P.palm(2.9,i%3+2),X1-.42,e*y+(i%2?.15:-.15),3.1,{rot:i*70,conf:'B',src:SRC.wal+'. Places are inferred',label:'Potted palm on the window ledge'});
   const l=g('Palm ledge','white','D',SRC.inf);bx(l,f,s(e*y)-1.3,s(e*y)+1.3,2.95,3.08,.16,.85);});
  // double doors, hinged at the outer edges, open into this room
  for(const [y,rot,d] of[[11.14,e>0?90:-90,1],[17.86,e>0?-90:90,-1]]){const sw=(rot===90?1:-1)*85;inst('saloon door '+(sw>0?'a':'b'),P.doorLeaf(3.34,7.45,'dooroak',{scroll:'ironw'}),X1+.1,e*y,0,{rot,flat:0,door:sw,conf:'B',src:'Opening from the 1911 plans. Dark leaves with scrollwork after The Shipbuilder, 1911, plate 2, simplified',label:'Door to the dining saloon'});}}}
// ---------- rug before the stair foot, candelabrum on the centre newel of the stair zone
{const q=g('Rug before the stair foot','rug','B',SRC.rau+'. Its ends are the edges measured there. Colour is a choice',{tex:1}),x0=327.45,x1=331.2,y0=-12.6,y1=14.9,n=24,T=.035;const k=q.fs.length;q.gridUV([x0,x1].map(x=>Array.from({length:n+1},(_,i)=>[x,lerp(y0,y1,i/n),T])),(i,j)=>[i,j/n*4]);q.face_to(k,[0,0,1]);
 const e=g('Rug edges','rugedge','D',SRC.inf);for(const [a,b,c,d] of[[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]]){const m=Math.max(1,Math.round(Math.hypot(c-a,d-b)/2)),o=[Math.sign(d-b),-Math.sign(c-a),0],f=e.fs.length;e.grid([0,T].map(h=>Array.from({length:m+1},(_,i)=>[lerp(a,c,i/m),lerp(b,d,i/m),h])));e.face_to(f,o);}
 const NW_=J('parts/ddeck/newel.json');inst('candelabrum',P.candelabrum,NW_.x,NW_.y,NW_.h,{flat:0,conf:'B',src:SRC.rau+'. Bloom hides the branches, so their number and curve are inferred. The Shipbuilder, 1911, figure 77, also shows it',label:'Electric candelabrum on the stair foot newel'});Z.lights.push([NW_.x,NW_.y,NW_.h+3.53]);}
inst('floor palm',P.palm(6.4,9),316.4,24.6,0,{conf:'D',src:SRC.rau+' shows its leaves beside the white post. Pot and exact place are inferred',label:'Potted palm on the floor'});col.box(316.1,316.7,24.3,24.9,0,3);
// ---------- hanging sign
for(const [x0,y0] of[[336,10.6],[336.2,-10.6]]){const q=g('D deck sign','sign','B',SRC.rau+'. Two signs, one under each beam beside the stair',{tex:1}),w=g('D deck sign board','white','B',SRC.rau),h=g('D deck sign hangers','brass','D',SRC.inf);for(const d of[-1,1]){const [a,b]=face([x0,y0+d*.05],[x0+1.7,y0+d*.05],[0,d]);const f=plane(a,b);quad(q,f,0,1.7,8.11,8.69,0,d>0?[1,0,0,1]:[1,0,0,1]);}w.box(x0,x0+1.7,y0-.04,y0+.04,8.11,8.69);for(const x of[x0+.3,x0+1.4])h.tube([[x,y0,8.69],[x,y0,8.86]],.02,5,{normal:[1,0,0]});}
// ---------- furniture from figure 76
const F=J('records/rooms-reception-room.json').furniture,sP=SRC.f76+' for the place; '+SRC.rau+' for the form',CH={w:1.8,d:1.75,hb:2.65,ha:2.16,hs:1.2},CA={...CH,w:1.95,arch:1},CT={w:1.85,d:1.75,hb:2.36,ha:2.28,hs:1.15},AC={w:2.1,d:2.1,hb:3.35,ha:2.25,hs:1.35,r:.6},SE={w:6.0,d:2.2,hb:3.2,ha:2.3,hs:1.35,r:.6};
const KIND={a:['wicker chair crested',CH],b:['wicker chair tub',CT],c:['wicker chair arched',CA]};
const boxes=[];const rb=(x,y,a,b,r)=>{const t=r*TAU/360,c=cos(t),s=sin(t);return [[a,b],[-a,b],[-a,-b],[a,-b]].map(p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c]);};
const cbox=(P4,h)=>{const k=col.fs.length;col.grid([0,h].map(z=>P4.map(p=>[p[0],p[1],z])),{closeJ:true});col.poly(P4.map(p=>[p[0],p[1],h]));col.orient(k);};
// depth of overlap of two convex outlines, 0 when apart
const depth=(A,B)=>{let m=1e9;for(const Q of[A,B])for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,(a[0]-b[0])/l],p=A.map(v=>v[0]*n[0]+v[1]*n[1]),q=B.map(v=>v[0]*n[0]+v[1]*n[1]);m=Math.min(m,Math.min(Math.max(...p),Math.max(...q))-Math.max(Math.min(...p),Math.min(...q)));}return Math.max(0,m);};
const block=(x,y,r,h,id)=>{const o=Array.from({length:8},(_,i)=>[x+r*cos(i/8*TAU),y+r*sin(i/8*TAU)]);cbox(o,h);boxes.push([id,o]);};
const tub=(key,o,x,y,rot,id,pad,c='B',s=sP,l='Wicker armchair')=>{inst(key,o===CT?P.roundTub(o):P.tubParts(o,pad),x,y,0,{rot,conf:c,src:s,label:l});const o4=rb(x,y,o.d/2*.94,o.w/2*.94,rot);cbox(o4,o.ha);boxes.push([id,o4]);};
const ov=F.filter(f=>/oval/.test(f.type));const moved=[];
const solid=[[340,341,41.3,46],[340,341,-46,-41.3],...PX.flatMap(x=>[31,-31].map(y=>[x-.47,x+.47,y-.47,y+.47])),...[10.6,-10.6].map(y=>[331.93,332.87,y-.47,y+.47]),[CX,X1,CP,CS]];
// the groups that the 1911 photograph shows, measured with src/ddeck/unrau.py. They replace the pieces of figure 76 in the same part of the room
const PH='Place, form and size measured in the photograph of the reception room on Olympic by William H. Rau, 1911',GONE=['010','011','012','065','058'];
for(const [x,y,n] of[[328.0,36.1,'t1'],[330.4,22.2,'t2'],[321.6,31.8,'t3'],[337.0,31.4,'t4']]){inst('round wicker table',P.wickerTable(3.0,3.0),x,y,0,{conf:n==='t4'?'D':'B',src:PH,label:'Round wicker table'});block(x,y,1.1,2.25,n);}
for(const [k,x,y,r,id,c='B'] of[['c',327.5,33.15,90,'t1a'],['a',330.75,36.0,176,'t1b'],['b',325.15,36.35,0,'t1c'],['b',333.45,22.0,168,'t2a'],['a',330.75,24.75,-70,'t2b'],['c',330.5,19.5,90,'t2c'],['a',327.4,25.9,-14,'t2d'],
 ['b',325.0,28.0,142,'t3a'],['c',320.9,29.0,78,'t3b'],['a',322.4,34.75,-105,'t3c'],['c',325.0,23.4,90,'t3d','C'],['a',333.75,33.35,-18,'t4a'],['a',334.75,28.35,40,'t4b'],['a',337.3,26.9,98,'t4c'],['a',337.8,21.4,-80,'t5a','C'],['c',340.0,23.2,90,'t5b','C']])
 tub(KIND[k][0],KIND[k][1],x,y,r,id,undefined,c==='C'?'D':c,PH+(c==='C'?'. Partly hidden, so the place is less certain':''));
tub('armchair high round back',{...AC,arch:1,hb:3.05,ha:2.3},324.7,38.75,150,'d1','damask','D',PH+'. Only the top of the back is in the picture, so the rest of the form is inferred');
let turn=0;
for(const f of F){const id=f.id.slice(-3);let {x_ft:x,y_ft:y}=f;if(GONE.includes(id))continue;const a=f.size_fore_aft_ft,b=f.size_athwart_ft;
 if(/round table/.test(f.type)){inst('round wicker table',P.wickerTable(3.0,3.0),x,y,0,{conf:'B',src:sP,label:'Round wicker table'});block(x,y,.95,2.5,id);
  const n=f.seats;for(let i=0;i<n;i++){let t=45+90*i;if(n===3)t=[135,225,0][i]; // the three seat tables stand near the after wall
   for(const dt of[0,12,-12,22,-22]){const r=2.3,w=(t+dt)*TAU/360,cx=x+r*cos(w),cy=y+r*sin(w);const me=rb(cx,cy,.92,.9,t+dt);if(!solid.some(s=>depth(me,rect(...s))>.02)||dt===-22){if(dt)moved.push([id,i,dt]);{const [ky,o]=KIND['aabac'[turn++%5]];tub(ky,o,cx,cy,t+dt+180,id+'c'+i,undefined,'D',sP+'. Which of the three chair types stood here is inferred');}break;}}}}
 else if(/oval table/.test(f.type)){inst(`oval wicker table ${a>b?'a':'b'}`,P.wickerTable(a,b),x,y,0,{conf:'B',src:sP,label:'Oval wicker table'});block(x,y,.7,2.5,id);}
 else if(/corner/.test(f.type)){const r=Math.atan2(-Math.sign(y),x<340?1:-1)*360/TAU;tub('wicker settee corner',{...SE,w:4.6},x,y,r,id,'damask','B',sP,'Wicker settee across the corner');}
 else if(/settee/.test(f.type)){const r=a>b?(y<0?90:-90):(x<330?0:180),cas=id==='034';if(Math.abs(y)>43)y=Math.sign(y)*43.6;if(cas)x=339.3;tub(cas?'settee before the casing':'wicker settee',cas?{...SE,full:1}:SE,x,y,r,id,cas?'floral':'damask','B',sP,cas?'Settee under the tapestry':'Wicker settee');}
 else if(/armchair/.test(f.type)){let r=0,o=CH,key='wicker chair crested',pad;if(/casing/.test(f.type)){r=180;o=AC;key='armchair before the casing';pad='floral';x=339.2;}else if(/alone/.test(f.type)){r=x<340?0:180;}else{const n=ov.map(t=>[Math.hypot(t.x_ft-x,t.y_ft-y),t]).sort((p,q)=>p[0]-q[0])[0][1];r=Math.round(Math.atan2(n.y_ft-y,n.x_ft-x)*360/TAU);}
  tub(key,o,x,y,r,id,pad,'D',sP+(/alone/.test(f.type)?'. Facing is inferred':''));}
 else if(f.type==='piano'){const s='The plan shows a piano here. '+SRC.f76+'. Its form is inferred';inst('piano',li=>[['ebony',q=>{const O=cr([[-2.6,-2.3],[2.6,-2.3],[2.6,-.6],[1.6,.5],[.2,1.1],[-.6,2.2],[-1.7,2.35],[-2.6,1.6]],1).slice(0,-1);const R=[1.95,2.05,2.95,3.0].map((h,i)=>O.map(p=>[p[0]*(i%3?1:.985),p[1]*(i%3?1:.985),h]));let k=q.fs.length;q.grid(R,{closeJ:true});q.poly(R[0]);q.poly(R[3],{flip:true});q.orient(k);k=q.fs.length;q.box(-2.6,2.6,-2.95,-2.3,2.0,2.35);q.orient(k);
   for(const [a,b] of[[-2.2,-2.3],[2.2,-2.3],[-1.5,1.7]])q.lathe([[.1,0],[.1,.1],[.16,.2],[.12,.5],[.22,1.4],[.25,1.95]],[a,b,0],li?6:12);q.box(-.3,.3,-1.6,-1.45,.15,1.95);}],['pot',q=>q.box(-2.1,2.1,-2.92,-2.4,2.35,2.42)]],x,y+.2,0,{rot:180,conf:'B',src:s,label:'Piano'});col.box(x-2.4,x+2.4,y-2.4,Math.min(45,y+2.9),0,3);}
 else inst('piano stool',li=>[['ebony',q=>q.lathe([[.45,0],[.4,.08],[.12,.2],[.1,1.3],[.55,1.45],[.6,1.6]],[0,0,0],li?8:18)],['damask',q=>q.lathe([[.6,1.6],[.58,1.72],[0,1.78]],[0,0,0],li?8:18)]],x-1.5,y-.6,0,{conf:'B',src:SRC.f76,label:'Piano stool'});}
const hit=[];for(const b of boxes)for(const s of solid){const d=depth(b[1],rect(...s));if(d>.02)hit.push([b[0],+d.toFixed(2)]);}
const over=[];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j],d=depth(a[1],b[1]);if(d>.12)over.push([a[0],b[0],+d.toFixed(2)]);}
const r=await Z.finish('parts/ddeck/reception.blend');return {...r,moved,hit,over};
