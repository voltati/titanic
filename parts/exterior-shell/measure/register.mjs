// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the project root after chains.py, seams.py and butts.py.
// Private section measurements. Do not ship reference images or linework.
import { readFileSync, writeFileSync } from 'node:fs';
import { S, OP } from '../../../src/hull/model.mjs';
import { pl } from '../../../src/lib/ship.js';
const get=f=>JSON.parse(readFileSync(f)), d='parts/exterior-shell/measure/', T=get(d+'tracks.json'), B=get(d+'butts.json');
const keep=[1,4,5,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,24,27,28,29,30,31,32,33,34,35,36,37,38,39,40,43,44,46,48,49,52,54,56,59,61];
const P=get('records/exterior-ports.json'), O=new Map(OP.map(o=>[o.id,o]));
const rounded=a=>a.map(v=>+v.toFixed(3)), controls=[];
for (const [row,list] of Object.entries(P.starboard.rows)) list.forEach((v,i)=>{
 const dk=row==='C'&&v.x_ft>775?'poop':row, o=O.get('light-starboard-'+dk+'-'+(i+1));
 if(v.x_ft>810 && (!o||Math.abs(o.x_ft-v.x_ft)>.02)) return; // Radial counter positions are separately fitted.
 if(!o || Math.abs(o.x_ft-v.x_ft)>.02) throw Error(dk+i);
 controls.push([v.x_ft,v.girth_ft,o.z_ft,row]);
});
const cache=new Map();
function section(x) {
 if(cache.has(x))return cache.get(x);
 const a=[[0,0]], z0=S.keelZ(x);
 let g=z0, z=z0, y=0;
 if(z0>0)a.push([z0,z0]);
 while(z<91){const dz=z<1?.05:z<7?.2:.5, h=S.hb(x,z+dz); g+=Math.hypot(h-y,dz); y=h; z+=dz; a.push([g,z]);}
 cache.set(x,a); return a;
}
const raw=(x,g)=>pl(section(x),g);
// At each station estimate a smooth local correction to the integral using nearby lights.
// Keep girth monotone, fade to the keel and do not extrapolate a side row across the counter.
const bias=controls.map(([x,g,z,row])=>[x,g,z-raw(x,g),row]);
const biasTable=[];
for(let x=0;x<=850;x+=2) {
 const L=bias.filter(p=>Math.abs(p[0]-x)<50);
 const values=[];
 for(let z=0;z<=90;z+=5) {
  let sum=0,w=0;
  for(const [a,b,e] of L) {
   const k=Math.exp(-(((a-x)/19)**2)-(((raw(a,b)-z)/10)**2));
   sum+=k*e;w+=k;
  }
  values.push([z,sum/(w+.00001)*Math.min(1,Math.max(0,(z-10)/22))]);
 }
 biasTable.push(values);
}
const zOf=(x,g)=>{const z=raw(x,g);return z+pl(biasTable[Math.min(425,Math.round(x/2))],z)};
const err=controls.map(([x,g,z])=>Math.abs(zOf(x,g)-z)).sort((a,b)=>a-b);
console.log('controls',err.length,'median',err[300],'95%',err[570],'max',err.at(-1));
const seams=[];
for(const k of keep){
 const points=T[k].filter(([x,g])=>x<=850 && x>=S.stemX(raw(x,g))+.25 && !(k===8 && x<76) && !(k===1&&x>812));
 const ps=points.filter(([x],i)=>i===0||i===points.length-1||x%((x<120||x>750)?4:8)===0);
 seams.push([k,ps.map(([x,g])=>rounded([x,zOf(x,g)]))]);
}
const butts=[];
for(const [x,a,b,lo,hi,dash] of B.butts){
 if(!keep.includes(lo)||!keep.includes(hi)||x>849||b-a>7.5)continue;
 if(x<76&&lo===8)continue;
 const alt=B.butts.find(q=>q[3]===lo&&q[4]===hi&&q[5]!==dash&&Math.abs(q[0]-x)<12);
 butts.push([...rounded([x,zOf(x,a),zOf(x,b)]),dash?-1:alt?1:0]);
}
// In the doubled bilge the longitudinal joint is hidden. Use the termination of each K butt.
const jk=B.odd.filter(([x,a,b,lo,hi])=>hi===16&&lo==null&&b-a>2&&x>120&&x<580).map(([x,g])=>[x,g]);
console.log('J/K witness points',jk);
const straps=[[183,237,jk],[576,645,[...T[16].filter(p=>p[0]>=568),[600,42.4],[618,41.4],...T[24]]]].map(([a,b,L])=>Array.from({length:13},(_,i)=>{const x=a+(b-a)*i/12;return rounded([x,zOf(x,pl(L,x))])}));
const bilge=T[25].filter(([x],i)=>i%3===0||x===574).map(([x,g])=>rounded([x,zOf(x,g)]));
const vents=[[594,42.85,5.2,2.9],[624,40.75,5.2,2.9],[596.6,66.45,4.2,2.3]].map(([x,g,w,h])=>rounded([x,zOf(x,g),w,h]));
console.log('seams',seams.length,'butts',butts.length,'vents',vents,'bilge',bilge[0],bilge[24],bilge.at(-1));
writeFileSync('parts/exterior-shell/landings.json',JSON.stringify({src:'Bob Read rev 9, private station measurements registered to records/openings.json, feet. See inventory.md',conf:'C',seams,butts,straps,bilge,vents}));
