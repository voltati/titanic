// SPDX-License-Identifier: GPL-3.0-or-later
// Corridor from the forward first class entrance to the lounge, A deck. X 340.5 to 412.2, Y 10.8 to 16.0. General arrangement plate, 1911.
import {G,lerp,rect,arch,TAU,sin,cos,plane,mat,zone,SRC} from './adeck/common.js';
import {room,at,ell,flat,along,MO,REV,scaled} from './adeck/walls.js';
import * as F from './adeck/furn.js';
await ba.session.reset({width:1600,height:1100,fps:24});
const GA=SRC.ga+'. Olympic arrangement, no Titanic plan of this corridor found',PL='White panelled corridors are described for the first class cabins (secondary). No photograph of this corridor found, panel layout inferred',LI='Lino tiles without a runner are described for the first class corridors (secondary). Colour and pattern inferred';
mat('white',[236,231,216],.55,{conf:'C',src:PL});mat('lino',[190,170,150],.4,{tex:'lino.jpg',conf:'C',src:LI});mat('gilt',[196,154,80],.3,{metal:1,conf:'C'});mat('glass',[250,240,214],.2,{emit:1.6,conf:'C'});
const Z=zone('corridor'),X0=340.5,X1=412.2,Y0=10.8,Y1=16.02,H=8.75;
const corn=[[.62,0],[.6,.04],[.52,.05],[.47,.1],[.36,.12],[.2,.28],[.12,.33],[.06,.33],[0,.36]],W=room(Z,{H,D:3.0,m:'white',c:'D',src:PL,corn});
const WX=[347,354.5,364.5,375,383.5,393,401.5];                 // hull windows, fixed by the hull thread from the 1911 plates
{// starboard wall: panels between the windows, all centred
 const f=plane([X1,Y1],[X0,Y1]),S=x=>X1-x,hs=WX.map(x=>arch(S(x)-1.165,S(x)+1.165,2.4,7.2,1.165,14)).reverse();
 W.wall(f,{holes:hs,stopD:WX.map(x=>[S(x)-1.46,S(x)+1.46]).reverse()});for(const h of hs){W.lining(f,h,.52);const c=(h[0][0]+h[1][0])/2;W.md('Dado panels',f,rect(c-1.0,c+1.0,.82,1.95),MO.flat);}
 const E=[X0,...WX.flatMap(x=>[x-1.46,x+1.46]),X1];for(let i=0;i<E.length;i+=2){const a=E[i],b=E[i+1],n=Math.max(1,Math.round((b-a)/2.7)),w=(b-a)/n;if(w<.75)continue;for(let j=0;j<n;j++)W.md('Wall panels',f,rect(S(a+w*(j+1))+.18,S(a+w*j)-.18,3.28,7.85));}}
const DX=394.25,DW=1.4,DH=6.85;
{// port wall with the door of the reading room
 const f=plane([X0,Y0],[X1,Y0]),S=x=>x-X0,d=S(DX);W.wall(f,{holes:[[[d-DW,0],[d+DW,0],[d+DW,DH],[d-DW,DH]]],stop:[[d-DW-.27,d+DW+.27]]});W.frame(f,d-DW,d+DW,DH,.0);
 for(const [a,b] of[[X0,DX-DW-.27],[DX+DW+.27,X1]]){const n=Math.round((b-a)/3.4),w=(b-a)/n;for(let j=0;j<n;j++)W.md('Wall panels',f,rect(S(a+w*j)+.18,S(a+w*(j+1))-.18,3.28,7.85));}}
{// forward end, seen from the corridor: the opening belongs to the staircase hall, Y 10.4 to 15.7, 6.6 ft high
 const f=plane([X0,Y1],[X0,Y0]),L=f.L;W.wall(f,{holes:[[[Y1-15.7,0],[L,0],[L,6.6],[Y1-15.7,6.6]]],stop:[[Y1-15.7,L]],dado:0});}
{// after end: the arched doors belong to the lounge
 const f=plane([X1,Y0],[X1,Y1]),L=f.L,c=13.25-Y0,p=arch(c-2.25,c+2.25,0,7.25,1.9,18);W.wall(f,{holes:[p],stop:[[c-2.45,c+2.45]],dado:0});for(const [lod,pr] of[['full',MO.arc],['light',MO.arcL]])along(W.g('Door cases'+(lod==='light'?' far':''),'white','D',PL,{lod}),f,[[c+2.25,0],...p.slice(2),[c-2.25,0]],pr.map(v=>[v[0]*.72,v[1]]));}
{const O=rect(X0,X1,Y0,Y1),C=Object.assign((a,b,o=0)=>[a,b,H-o],{n:[0,0,-1]});flat(W.g('White ceiling'),C,[O]);
 const q=Z.g('Lino tile floor','lino','D',LI,{tex:3}),k=q.fs.length;q.region([rect(X0-.5,X1+.4,Y0,Y1)],(a,b)=>[a,b,0],{sa:4,sb:4});q.face_to(k,[0,0,1]);Z.col.region([rect(X0-.6,X1+.5,Y0-.4,Y1)],(a,b)=>[a,b,0],{sa:8,sb:8});
 // threshold into the reading room is laid by that room
 const n=7,w=(X1-X0)/n,Lm='Cut glass and ormolu ceiling lights are described for the first class corridors (secondary). Number and places inferred';for(let i=0;i<n;i++){const x=X0+w*(i+.5);W.md('White ceiling frames',C,rect(x-w/2+.55,x+w/2-.55,Y0+.85,Y1-.85),MO.bold);Z.inst('Ceiling light',scaled(F.bowl,.55),x,(Y0+Y1)/2,H,{conf:'D',src:Lm});if(i%2===0)Z.lights.push([x,(Y0+Y1)/2,7.6]);}}
Z.col.box(X0,X1,Y1,Y1+.3,-.2,H);Z.col.box(X0,DX-DW,Y0-.3,Y0,-.2,H);Z.col.box(DX+DW,X1,Y0-.3,Y0,-.2,H);Z.col.box(DX-DW,DX+DW,Y0-.3,Y0,DH,H);Z.col.box(X0,X1,Y0,Y1,H,H+.2);Z.col.box(X0-.1,X0,15.7,Y1,-.2,H);
return await Z.finish('parts/adeck/corridor.blend');
