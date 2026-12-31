// SPDX-License-Identifier: GPL-3.0-or-later
// camera of The Shipbuilder Fig 111 in cabin C 15
import {solve} from './solve.mjs';import {ship} from './room.mjs';import fs from 'node:fs';import {ROOT} from './core.mjs';
const x0=206.9,y0=32.1,yb=ship.hb(x0,ship.deckZ('C',x0,44)+5)-.8,D=Math.PI/180;
export const r=solve([
 {n:'lintel L',p:s=>[x0,s.dy,6.3],px:[1145,292]},{n:'lintel R',p:s=>[x0,s.dy+2.17,6.3],px:[1424,297]},{n:'sill R',p:s=>[x0,s.dy+2.17,0],px:[1427,1255]},
 {n:'cornice under, L',p:[x0,33.3,7.36],px:[null,95],w:.3},
 {n:'table L',p:s=>[x0+1.55,s.ty-1.35,2.5],px:[443,1016]},{n:'table R',p:s=>[x0+1.55,s.ty+1.35,2.5],px:[970,1006]},
 {n:'mirror top L',p:s=>[x0+.25,s.ty-1.0,6.0],px:[517,370],w:.5},{n:'mirror top R',p:s=>[x0+.25,s.ty+1.0,6.0],px:[920,378],w:.5},
 {n:'finial 1',p:s=>[x0+.12,s.b1,3.75],px:[378,706],w:.6},
 {n:'finial 3',p:s=>[x0+1.93,s.b3,3.75],px:[1687,738],w:.6},
 {n:'wardrobe top',p:s=>[x0+1.9,yb-.04-1.98,6.85],px:[1690,142],w:.6},
 {n:'leaf top',p:s=>[x0+2.17*Math.sin(s.th*D),s.dy+2.17-2.17*Math.cos(s.th*D),6.3],px:[1643,218]},{n:'leaf foot',p:s=>[x0+2.17*Math.sin(s.th*D),s.dy+2.17-2.17*Math.cos(s.th*D),.05],px:[1628,1388]}],
 [1989,1479],{x:214.5,y:37.2,h:4.05,yaw:175,f:.95},{dy:39,ty:36.5,b1:34.8,b3:yb-2.67,th:80},'C',{dy:.5,ty:.5,b1:.3,b3:.3,th:15});
fs.writeFileSync(ROOT+'/parts/kit/view/cam-fig111.json',JSON.stringify(r.cam));
if(process.argv[1]===new URL(import.meta.url).pathname){console.log(r.s,r.cam,r.err.join(' | '));const b=(n,u,v)=>console.log(n,r.back([u,v],0,x0).join(' '));
 const c=(n,u,v,h)=>console.log(n,r.back([u,v],2,h).join(' '));c('seat FL',820,1262,1.49);c('seat FR',1083,1355,1.49);c('seat BR',1183,1232,1.49);c('back foot',1175,1460,0);c('head rail L',990,890,2.95);c('head rail R',1220,918,2.95);console.log('pillow',r.back([200,905],0,x0+.9).join(' '),'side board head',r.back([412,930],1,34.8).join(' '),r.back([245,1065],1,34.7).join(' '));b('bracket',288,612);b('bell',348,612);b('casing L',427,300);b('casing R',455,300);b('box top',440,695);b('box foot',440,795);b('pear',467,718);b('cup hook a',366,412);b('double b',500,240);b('triple',1000,425);b('cup c',1003,275);b('cup under',500,665);b('cornice foot at L',250,90);b('cornice foot R',1100,135);b('cornice top',300,45);b('panel top',330,170);b('panel top2',780,190);b('panel edges',195,400);b('p',255,400);b('p',410,400);b('p',472,200);b('p',648,200);b('p',700,200);b('p',877,200);b('p',930,210);b('p',1078,205);b('strip',1080,400);b('strip',1140,400);b('strip',1435,200);b('strip',1485,200);b('transom L top',1175,150);b('transom R bot',1405,245);b('lower rail',640,1210);b('floor',640,1310);}
