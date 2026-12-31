// SPDX-License-Identifier: GPL-3.0-or-later
// Physical routes in the complete snapshot. Each leg starts where the previous one ended.
import {joinedModel} from '../plain/join-model.mjs'
import {World,ship,coords,height} from '../../viewer/physics.ts'
import {makeShip} from '../lib/ship.js'
import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {triangles} from '../../viewer/glb.mjs'
const json=f=>JSON.parse(read(f)),S=makeShip(json('records/datum.json'),json('records/exterior-hull-offsets.json')),ft=.3048,z=(x,y)=>S.deckZ('A',x,y),pos=([x,y])=>ship([x*ft,y*ft,z(x,y)*ft]),world=new World()
process.env.SHIP_OUT='parts/adeck/'+(process.env.ADECK_SNAPSHOT||'snapshot')+'/public'
const {solid,root,zones}=await joinedModel()
world.solids.add(solid)
const reading=zones.some(q=>q.id==='adeck-reading')
const routes=json('src/adeck/places.json').routes
let errors=0
const inReading=(x,y)=>{
 if(!reading||x<=372.15||x>=411.55||y>=9.95)return false
 if(y>=-10.90&&x<=387.65)return false
 if(y>-27.95)return true
 const r=(8.55**2+2.88**2)/5.76
 return x>389.4&&x<406.5&&y>-30.88+r-Math.sqrt(r*r-(x-397.95)**2)+.18
}
for(const [name,r] of Object.entries(routes)){
 if(!reading&&['adeck-reading','reading-bow','reading-fire'].includes(name))continue
 let ticks=0,clear=99,step=0,fail=''
 world.teleport(pos(r[0]))
 for(const pt of [...r.slice(1),...r.slice(0,-1).reverse()]){
  const end=pos(pt);let i=Math.ceil(world.feet.distanceTo(end)*65)+100
  while(i-->0){
   const d=end.clone().sub(world.feet).setY(0)
   if(d.length()<.025) break
   const h=world.clearance(world.feet),a=world.feet.y;clear=Math.min(clear,h)
   world.step(d.clampLength(0,1.5/60),1/60); ticks++;step=Math.max(step,Math.abs(a-world.feet.y))
   if(!world.grounded||h<height){fail='floor/height';break}
  }
  if(i<0) fail='stuck'
  if(fail){console.log(name,fail,coords(world.feet).map(t=>+(t/ft).toFixed(3)),pt);break}
 }
 if(fail)errors++
 console.log(name,fail||'both ways',ticks,'minimum m',clear,'step max m',step)
}
const m=json(root+'/ship-manifest.json')
m.zones=zones.filter(q=>/^(adeck-|stair-A|(?:hull|plain)-S[34]-(A|boat)$)/.test(q.id))
write(root+'/room.json',JSON.stringify(m))
const N=4,ny=260,nx=535,x0=339,y0=-32.5,arr=()=>new Float32Array(nx*ny).fill(100)
const owner=[],cover=arr(),ceiling=arr(),floor=arr(),base=arr(),bad=[]
for(const q of m.zones){
 const room=q.id==='adeck-lounge'||q.id==='adeck-corridor'||q.id==='adeck-reading',plain=q.id.startsWith('plain')
 if(!room&&!plain&&!q.outside)continue
 triangles(root+'/'+q.full,room?/White_ceiling|Carpet|Lino_tile_floor/:/.*/,t=>{
 const [[a,b,c],[d,e,f],[g,h,l]]=t.map(p=>p.map(v=>v/ft))
 if(Math.max(a,d,g)<340||Math.min(a,d,g)>472||Math.max(c,f,l)<82||Math.min(c,f,l)>97)return
 const x=(a+d+g)/3,y=(b+e+h)/3,v=(c+f+l)/3-z(x,y)
 if(plain&&v>.25&&v<(inReading(x,y)?12.24:x<412.2?8.74:11.24)&&(inReading(x,y)||(x>412.65&&x<471.55&&Math.abs(y)<28&&(x<449.6||Math.abs(y)>10.25))||(x>340.6&&x<412.1&&y>10.84&&y<15.98)))bad.push([q.id,x,y,v])
 const det=(d-a)*(h-b)-(e-b)*(g-a)
 if(Math.abs(det)<1e-8)return
 const lo=Math.max(0,Math.floor((Math.min(a,d,g)-x0)*N)),hi=Math.min(nx,Math.ceil((Math.max(a,d,g)-x0)*N))
 const bot=Math.max(0,Math.floor((Math.min(b,e,h)-y0)*N)),top=Math.min(ny,Math.ceil((Math.max(b,e,h)-y0)*N))
 for(let i=lo;i<hi;i++)for(let j=bot;j<top;j++){
  const X=x0+(i+.5)/N,Y=y0+(j+.5)/N,u=((X-a)*(h-b)-(Y-b)*(g-a))/det,w=((Y-b)*(d-a)-(X-a)*(e-b))/det
  if(u<0||w<0||u+w>1)continue
  const H=c+(f-c)*u+(l-c)*w-z(X,Y),k=i*ny+j
  const A=H>5?(room?ceiling:cover):Math.abs(H)<.3?(room?floor:base):null
  if(A&&A[k]>H){A[k]=H;if(A===cover)owner[k]=q.id}
 }
 })
}
console.log('plain interior triangle centres',bad.length,bad.slice(0,4))
for(const [n,inside] of [['corridor',(x,y)=>x<412.2&&y>10.8],...(reading?[['reading',inReading]]:[]),['oval',(x,y)=>((x-438.4)/7.6)**2+(y/3.85)**2<1],['lounge',(x,y)=>x>412.5]]){
 let diff=100,count=0,under=[],fs=[],highest=-100
 ceiling.forEach((v,k)=>{const x=x0+(Math.floor(k/ny)+.5)/N,y=y0+(k%ny+.5)/N;if(!inside(x,y))return
 if(floor[k]<99&&base[k]<99)fs.push((floor[k]-base[k])*304.8)
 if(v>99)return;highest=Math.max(highest,v);count++;diff=Math.min(diff,cover[k]-v);if(cover[k]<v-.01)under.push([x,y,v,cover[k],owner[k]])})
 if(under.length||count===0)errors++
 console.log(n,count,'highest ft',highest,'roof gap min ft',diff,'intrusions',under.length,[...new Set(under.map(p=>p[4]))],under.slice(0,3),'floor mm median',fs.sort((a,b)=>a-b)[fs.length>>1])
}

if(errors||bad.length)process.exitCode=1
