// SPDX-License-Identifier: GPL-3.0-or-later
// The exterior team owns walls and moving leaves along the house perimeter.
import { LO, HI, LOUNGE } from '../hull/super.mjs'
import { fn } from '../hull/kit.mjs'
export function houseA(sp,segs,pts,doors,portals){
 const sides=[LO.A,HI.A], ring=[...LO.A,...HI.A.slice().reverse(),LO.A[0]]
 const openings=sides.flatMap((side,i)=>[281,506,518].map(x=>[x,fn(side)(x),2.6]).concat([[667.8,i?23:-23,9]]))
 openings.push([484.6,-23.2,2.4],[673.2,-15,2.4],[673.2,15,2.4],[676.8,-1,2.4])
 for(const s of segs){
  if(s.type!=='wall'||![s.l,s.r].some(i=>sp[i].open))continue
  const a=pts[s.p],b=pts[s.q],dx=(b[0]-a[0])/s.len,dy=(b[1]-a[1])/s.len
  const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
  if(!ring.slice(1).some(([u,v],i)=>{
    const [h,k]=ring[i],l=Math.hypot(u-h,v-k)
    if(!l||Math.abs((u-h)*dx+(v-k)*dy)<.75*l)return false
    const t=Math.max(0,Math.min(1,((x-h)*(u-h)+(y-k)*(v-k))/(l*l)))
    return Math.hypot(x-h-t*(u-h),y-k-t*(v-k))<1.6
  }))continue
  s.skin=true
  s.ops=[]
  for(let j=doors.length-1;j>=0;j--)if(doors[j].s===s)doors.splice(j,1)
  for(const [u,v,w] of openings){
   if(Math.abs((u-a[0])*dy-(v-a[1])*dx)>1.65)continue
   const c=(u-a[0])*dx+(v-a[1])*dy
   if(c+w/2>0&&c-w/2<s.len)s.ops.push({t0:Math.max(0,c-w/2),t1:Math.min(s.len,c+w/2),kind:'gap'})
  }
 }
 // PLAN-A, pixels 6053 to 6085. The narrow strips end at the
 // exterior builder's two X 281 doors. The passage use is inferred.
 for(const [id,sign] of [['A-49',-1],['A-50',1]]){
  const r=sp.find(c=>c.id===id)
  r.name='Cross passage to the promenade'
  r.guess=true
  const lines=segs.filter(s=>[s.l,s.r].includes(r.i)||s.skin)
  const hits=[]
  for(const s of lines){
   const a=pts[s.p],b=pts[s.q]
   if((a[0]-281)*(b[0]-281)>=0||a[1]*sign<30)continue
   const t=(281-a[0])/(b[0]-a[0])
   hits.push(a[1]+t*(b[1]-a[1]))
   if(!s.skin)s.ops.push({t0:s.len*t-1.3,t1:s.len*t+1.3,kind:'gap'})
  }
  if(hits.length!==2)throw Error('check A passage '+id)
  portals.push({a:r.i,b:sp.find(c=>c.id==='A-u1').i,r:[279.7,282.3,Math.min(...hits)-.06,Math.max(...hits)+.06],ax:1})
 }
}
// The raised lounge roof occupies Boat Deck. Cut the floor at each change
// in the plan outline. Keep the small curved bays with the hull builder.
export function roofCuts(){
 const xs=[...new Set([...LOUNGE.lo,...LOUNGE.hi].map(p=>p[0]))].sort((a,b)=>a-b)
 const cuts=[]
 for(let i=1;i<xs.length;i++){
  const a=xs[i-1],b=xs[i],x=(a+b)/2
  if(b>a)cuts.push([a,b,fn(LOUNGE.lo)(x),fn(LOUNGE.hi)(x)])
 }
 return cuts
}
