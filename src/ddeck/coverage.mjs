// SPDX-License-Identifier: GPL-3.0-or-later
import {triangles} from '../../viewer/glb.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
const datum=JSON.parse(readFileSync('records/datum.json')),k=datum.sheer.k.DEFG
const z=(x,y)=>datum.decks_amidships.D.z_side_ft+k[x<426?'fwd':'aft']*((x-426)/425)**2+.25*(1-(y/46)**2)
const out={},aperture={}
for (const n of ['entrance','reception','saloon'])for (const level of ['full','light','collision']){
 const ts=[],floor=[]
 triangles('export/ddeck/ddeck-'+n+'-'+level+'.glb',level==='collision'?/./:/^Entrance_floor|^Gate_threshold|^Floor_behind|^Patterned_lino_floor|^Carpet|^Beam|^Longitudinal|^Ceiling|^Room_beam/i,t=>{
   t=t.map(p=>p.map(a=>a/.3048))
   const [[a,b,h],[c,d,i],[e,f,j]]=t,det=(c-a)*(f-b)-(e-a)*(d-b)
   if(Math.abs(det)<1e-8)return
   if(t.every(([x,y,u])=>Math.abs(u-z(x,y))<.055))floor.push(...t)
   ts.push([Math.min(a,c,e),Math.max(a,c,e),Math.min(b,d,f),Math.max(b,d,f),a,b,h,c-a,d-b,i-h,e-a,f-b,j-h,det])
 })
 const bins=new Map()
 for(const t of ts)for(let x=Math.floor(t[0]);x<=Math.floor(t[1]);x++)for(let y=Math.floor(t[2]);y<=Math.floor(t[3]);y++){
   const k=x*1000+y;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(t)
 }
 const hits=(x,y)=>{const hs=[]
 for(const [x0,x1,y0,y1,a,b,h,c,d,i,e,f,j,det] of bins.get(Math.floor(x)*1000+Math.floor(y))??[]){
 if(x<x0||x>x1||y<y0||y>y1)continue
 const u=((x-a)*f-(y-b)*e)/det,v=((y-b)*c-(x-a)*d)/det
 if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)hs.push(h+u*i+v*j-z(x,y))
 }return hs}
 function test(name,X,Y,func){
   const o=out[n+' '+level+' '+name]={count:0,failed:0,examples:[]}
   for (const x of X)for(const y of Y){o.count++;const h=hits(x,y);if(!func(h)){o.failed++;if(o.examples.length<2)o.examples.push([x,y,h])}}
 }
 const seq=(a,b,s=.5)=>Array.from({length:Math.floor((b-a)/s)+1},(_,i)=>a+s*i)
 const deck=h=>h.some(q=>Math.abs(q)<.055)
 const [a,b]={entrance:[281.1,314.1],reception:[314.1,368.3],saloon:[368.3,482.7]}[n]
 test('shell return',seq(a+.1,b-.05),[-45.9,-45.28,45.28,45.9],deck)
 if(n==='entrance'){
   test('threshold',seq(313.72,314.09,.05),[...seq(-24.85,-20.71,.1),...seq(20.75,24.89,.1)],deck)
   test('well',seq(298.04,306.28,.1),seq(-22.26,-19.02,.1),h=>!deck(h))
   const points=floor.filter(([x,y])=>x>297.95&&x<306.35&&y>-22.35&&y< -18.95)
   aperture[level]=[0,1].flatMap(i=>[Math.min(...points.map(t=>t[i])),Math.max(...points.map(t=>t[i]))])
 }
 if(n==='saloon'){
   test('board', [...seq(388.54,390.5,.1),...seq(453.85,455.89,.1)],seq(-10.52,10.36,.1),deck)
   if(level!=='collision')test('beam', [...seq(368.6,390.5,.2),...seq(453.92,482.69,.2)],[-10.6,10.6],h=>h.some(v=>v>8&&v<8.51))
 }
}
writeFileSync('parts/ddeck/coverage.json',JSON.stringify({out,aperture},null,1))
console.log(aperture);for (const [k,v] of Object.entries(out))if(v.failed)console.log(k,v.failed,v.examples[0])
console.log('probes',Object.values(out).reduce((a,v)=>a+v.count,0))
