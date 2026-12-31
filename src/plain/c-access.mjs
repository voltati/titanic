// SPDX-License-Identifier: GPL-3.0-or-later
// W1 19871, 19872 and 19908 to 19915. The first class landing and
// third class stairs feed separate searches. Do not start inside cabins.
export const starts={
 forward:[[331.6,-4]],first:[[558.05,0]],
 second:[[656.45,-6.75],[656.45,6.85],[719.15,6.8],[719.15,-6.5]],
 third:[[120.125,19.875],[120.125,-19.875],[790.95,.15],[137.5,16.8],[137.5,-18.2],[768,22.8],[768,-22.8]],
 crew:[[719.15,6.8],[719.15,-6.5],[503.4,5.25],[502.55,-5.85],[102.55,-14.9],[100.85,15.55],[105.9,-5.55],[630.05,30.5],[790.95,.15],[137.5,16.8],[137.5,-18.2],[768,22.8],[768,-22.8]]
}
// Forecastle ladder feet moved from X 133 to 137.5 for hull r9, as in tools/ship.d/routes/stairs.json. Others verified by parts/exterior-ends/row42/access.mjs.
 // Service staff may enter the working ends via third class landings.
const toes={'C-stair1':[768,-22.8],'C-stair2':[768,22.8],'C-stair11':[137.5,16.8]}
export function access(sp,g){
 const {cell,room,ok,dist,W,xy}=g,paths={},report={}
 const group=r=>{
  if(['C-40','C-u82','C-375','C-stair19','C-stair20',...Object.keys(toes)].includes(r.id))return 'third'
  if(['C-281','C-u731','C-u732','C-s424'].includes(r.id))return 'crew'
  if(/steward|crew|steering|capstan|galley|gear|locker|lamp room|store|fan trunk/i.test(r.name))return 'crew'
  return ({1:'first',2:'second',3:'third',c:'crew'})[r.cls]
 }
 const groups=sp.map(group)
 for(const [name,points] of Object.entries(starts)){
  const from=new Int32Array(room.length).fill(-2),q=[],target=new Int32Array(sp.length).fill(-1)
  for(const p of points){
   const i=cell(p)
   if(process.env.DIAG||!ok(i)){
     let nearby=[]
     for(let dx=-12;dx<=12;dx++)for(let dy=-12;dy<=12;dy++){
       const k=i+dx+W*dy
       if(ok(k)&&room[k]===room[i])nearby.push([Math.hypot(dx,dy),xy(k)])
     }
     console.log('landing',name,p,sp[room[i]]?.id,groups[room[i]],nearby.sort((a,b)=>a[0]-b[0])[0])
   }
   if(!ok(i)){console.log('blocked start',name,p,sp[room[i]]?.id,dist[i]);continue}
   from[i]=-1;q.push(i)
  }
  for(let n=0;n<q.length;n++){
   const k=q[n],r=room[k]
   if(target[r]<0||dist[k]>dist[target[r]])target[r]=k
   for(const j of [k-1,k+1,k-W,k+W]){
    if(from[j]!==-2||!ok(j))continue
    const type=groups[room[j]]
    if(name!=='crew'&&type!==(name==='forward'?'first':name))continue
    from[j]=k;q.push(j)
   }
  }
  paths[name]={from,target}
 }
 for(const r of sp.filter(r=>r.cat==='room')){
  let name=groups[r.i]
  if(name==='first'&&(r.bb[0]<341||paths.forward.target[r.i]>=0&&paths.first.target[r.i]<0))name='forward'
  const {from,target}=paths[name],toe=toes[r.id]
  if(toe)target[r.i]=from[cell(toe)]!==-2?cell(toe):-1
  let k=target[r.i],route=[]
  while(k>=0){
    const id=sp[room[k]].id
    if(route.at(-1)!==id)route.push(id)
    if(from[k]<0)break
    k=from[k]
  }
  report[r.id]={name,start:k>=0?xy(k):null,route:route.reverse(),crewOnly:k<0&&paths.crew.target[r.i]>=0}
 }
 return {paths,report}
}
