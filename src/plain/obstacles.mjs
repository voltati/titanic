// SPDX-License-Identifier: GPL-3.0-or-later
// Take horizontal sections of the other builders' actual collision mesh.
// Preserve every original floor probe, even inside a new obstacle.
export function obstacles(geometry,zf,near,level=false){
 const p=geometry.attributes.position,index=geometry.index,ft=.3048
 const vertex=i=>{
   const j=index?index.getX(i):i,x=p.getX(j)/ft,y=-p.getZ(j)/ft
   return [x,y,p.getY(j)/ft-(level?0:zf(x,y))]
 }
 for(let i=0;i<(index?.count??p.count);i+=3){
   const t=[vertex(i),vertex(i+1),vertex(i+2)]
   // The tank top changes level at a vertical edge. Interpolating two
   // reference heights across a flat face creates an imaginary obstruction.
   if(level){
     // Round GLB float32 coordinates to 0.001 ft at vertical edges.
     const ref=zf(Math.round(t.reduce((sum,v)=>sum+v[0],0)/3*1000)/1000,0)
     for(const v of t)v[2]-=ref
   }
   for(const z of [1,3,5.1]){
     const cuts=[]
     for(let k=0;k<3;k++){
       const a=t[k],b=t[(k+1)%3]
       if((a[2]<z)===(b[2]<z))continue
       const f=(z-a[2])/(b[2]-a[2])
       cuts.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])])
     }
     if(cuts.length===2)near(...cuts,.01)
   }
 }
}
