// SPDX-License-Identifier: GPL-3.0-or-later
import {build} from './gen.mjs'
import {plan,draw} from './stairs.mjs'
import {grid} from './grid.mjs'
import {joinedModel} from './join-model.mjs'
import {obstacles} from './obstacles.mjs'
const p=plan(),b=build('C',p); draw('C',b,p)
const {sp,pts,segs}=b.R
const solid=process.env.JOINED?(await joinedModel()).solid:null
const extra=solid?near=>obstacles(solid.geometry,b.zf,near):null
const g=grid(b,p,'C',extra)
const id=(x,y)=>Math.floor((y-g.Y0)/g.st)*g.W+Math.floor((x-g.X0)/g.st)
for(const r of sp.filter(r=>/^C-(381|356|14[8]|138|132|5[0-7]|130|u44|40)$/.test(r.id))){
 const path=[]
 let k=g.target[r.i]
 for(;k>=0;k=g.from[k]){
 const n=sp[g.room[k]].id
 if(path.at(-1)?.[0]!==n)path.push([n,...g.xy(k)])
 }
 console.log(r.id,JSON.stringify(path))
}
for(const y of [-21,21])for(let x=282;x<=301;x+=.5){let k=id(x,y);console.log(x,y,sp[g.room[k]]?.id,g.dist[k].toFixed(2),g.from[k])}
for(let s of segs)if([s.l,s.r].some(i=>sp[i].id==='C-40')&&s.ops.length)console.log('well',s.p,s.q,sp[s.l].id,sp[s.r].id)
const {access}=await import('./c-access.mjs')
const {paths}=access(sp,g)
for(const s of segs)if([s.l,s.r].some(i=>sp[i].id==='C-356')&&s.ops.length){
 const a=pts[s.p],b=pts[s.q],o=s.ops[0],t=(o.t0+o.t1)/2/s.len
 const x=a[0]+t*(b[0]-a[0]),y=a[1]+t*(b[1]-a[1])
 console.log('exit',sp[s.l].id,sp[s.r].id,x,y)
 for(let dy=-2;dy<=2;dy+=.25){
 let line=''
 for(let dx=-3;dx<=3;dx+=.25){
 const i=id(x+dx,y+dy)
 line+=g.room[i]<0?' ':!g.ok(i)?'#':paths.second.from[i]!==-2?'s':paths.crew.from[i]!==-2?'c':'.'
 }
 console.log(line)
 }
}
