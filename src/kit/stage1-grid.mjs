// SPDX-License-Identifier: GPL-3.0-or-later
// Project the room grid on both halves of the archived match at its review scale.
// No solver or render. The fitted planes belong to the sample, not the ship.
import {S} from '../../parts/release/work/20261231-021511/src/hull/model.mjs'
import fs from 'node:fs'
const root='parts/kit/',dir=root+'stage1/',cam=JSON.parse(fs.readFileSync(root+'view/cam-fig111.json'))
const rad=Math.PI/180,W=994,H=739,eye=cam.position.map(v=>v/.3048)
const unit=a=>a.map(v=>v/Math.hypot(...a)),f=unit(cam.target.map((v,i)=>v-cam.position[i])),right=unit([f[1],-f[0],0]),up=[right[1]*f[2],-right[0]*f[2],right[0]*f[1]-right[1]*f[0]]
const roll=cam.roll*rad,l=H/2/Math.tan(cam.fovY*rad/2)
function proj(x,y,h){
 const d=[x,y,S.deckZ('C',x,y)+h].map((v,i)=>v-eye[i]),dot=a=>a.reduce((s,v,i)=>s+d[i]*v,0)
 const a=l*dot(right)/dot(f),b=-l*dot(up)/dot(f)
 return [(W/2+W*cam.shift[0]+a*Math.cos(roll)-b*Math.sin(roll)),(H/2+H*cam.shift[1]+a*Math.sin(roll)+b*Math.cos(roll))]
}
let grid=''
function line(a,b,color){
 const pts=Array.from({length:13},(_,i)=>proj(...a.map((v,k)=>v+(b[k]-v)*i/12)).map(x=>x.toFixed(2)).join(',')).join(' ')
 grid+='<polyline stroke="'+color+'" points="'+pts+'"/>'
}
const x=206.9
for(let y=32;y<=44;y++){
 line([x,y,0],[x,y,7.72],'#00aafa');line([x,y,0],[211,y,0],'#00aafa')
 const [a,b]=proj(x,y,5.9);grid+='<text x="'+a+'" y="'+b+'" fill="#0072bd">Y'+y+'</text>'
}
for(let h=0;h<=7;h++){
 line([x,32,h],[x,44,h],'#f40')
 const [a,b]=proj(x,35,h);grid+='<text x="'+a+'" y="'+b+'" fill="#c40">h'+h+'</text>'
}
for(let z=207;z<=211;z++)line([z,32,0],[z,44,0],'#fb0')
const img=fs.readFileSync(dir+'111-pair.png').toString('base64')
fs.writeFileSync(dir+'111-grid.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${2*H}"><image width="${W}" height="${2*H}" href="data:image/png;base64,${img}"/><defs><clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath><g id="g" fill="none" stroke-width=".75" font-family="sans-serif" font-size="12" opacity=".8" clip-path="url(#frame)">${grid}</g></defs><use href="#g"/><use href="#g" y="${H}"/></svg>`)
for(const [name,X,Y,h,u,v] of [['lintel L',x,39.15,6.3,1145,292],['lintel R',x,41.32,6.3,1424,297],['sill R',x,41.32,0,1427,1255],['table L',x+1.55,35.2,2.5,443,1016],['table R',x+1.55,37.9,2.5,970,1006]]){
 const [a,b]=proj(X,Y,h),[c,e]=proj(X,Y,h+1)
 console.log(name,[a,b,a-u*W/1989,b-v*H/1479,Math.hypot(c-a,e-b)].map(v=>v.toFixed(2)))
}
