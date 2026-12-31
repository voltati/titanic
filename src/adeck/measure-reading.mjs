// SPDX-License-Identifier: GPL-3.0-or-later
// Take measurements only from the indexed GLB and the transforms that the viewer uses.
import {parse,walk} from '../../viewer/glb.mjs'
import {existsSync} from 'node:fs'
export function readingLedger({dir,deck,row,json,limits,nearest}){
 const path=dir+'/adeck-reading-full.glb',ft=.3048
 if(!existsSync(path))return
 const ref='The Shipbuilder 1911, left column beside figure 80',photo='Olympic, The Shipbuilder figure 81',plan='The Shipbuilder figure 80'
 const bounds=limits(/^White_ceiling/,'reading')
 for(const [i,axis] of ['fore and aft','athwartships','ceiling above floor'].entries())
 row('Reading room',axis,[41,41,12.25][i],ref,.05,i===2?bounds.hi[i]:bounds.size[i],'B',null,[
  'Clear faces at 372.1 and 411.6. Outer faces near 371 and 412.2 give 41.2. The printed length does not name its end planes.',
  'Lining to the centre of the bow. The inner sash must clear the glazing at Y -31.19.',
  'Difference includes deck curvature between mesh vertices.'][i])
 const hearth=limits(/^Basket_fender/,'reading'),shelf=limits(/^White_mantelpiece/,'reading')
 row('Reading room hearth','projection',1.89,plan+', reading-plan-src.png. Lining at pixel 70 and hearth front at 128.',.18,bounds.hi[0]-hearth.lo[0],'B',null,'The fender surrounds the projecting hearth.')
 row('Reading room shelf','return',.70,photo+', left return at 96 to 145 pixels around row 722.',.2,shelf.size[0],'B',null,'Both corners lie on the near end. Absolute position in the image remains uncertain.')
 const points=new Map()
 walk(parse(path).json,(n,m)=>{
 const i=n.name.match(/_(\d+)$/)
 if(!i||n.mesh==null)return
 const x=m[12]/ft,y=-m[14]/ft
 points.set(+i[1],[x,y,m[13]/ft-deck(x,y)])
 })
 const holes=json('records/openings.json').openings.filter(q=>q.id.startsWith('A-reading-win-')).map(q=>[q.x_ft,q.y_ft,q.id])
 const scan=json('src/adeck/reading-plan.json')
 const {u,v:vv,x:xx,y:yy}=scan.control
 const interpolate=(q,src,dst)=>dst[0]+(q-src[0])/(src[1]-src[0])*(dst[1]-dst[0])
 const marks=new Map(Object.entries(scan.items).map(([k,arr])=>[k,arr.map(([i,j])=>[interpolate(i,u,xx),interpolate(j,vv,yy),i,j])]))
 const a=json('parts/adeck/reading-build.json')
 for(const [i,[name,x,y,z,rot,conf,src]] of a.places.entries()){
 const v=points.get(i)
 if(!v)throw Error('Missing reading room mesh '+name+' '+i)
 let target=[],text=src,tol=null,note='Origin from the exported model. No independent dimension.',grade='D'
 if(name==='Fluted Ionic column'){
 target=[399.3,-9.4];text=photo+', shaft at pixel 857 on centre beam';tol=1;grade='B';note='Position from beam plane and shaft image. The furnished plan omits this shaft.'
 }else if(name.startsWith('Window curtains')){
 const [a,b,id]=nearest(x,y,holes)
 target=[a,b];text=plan+', '+id;tol=.5;grade='B';note='Centre of curtain pair at the lining. Exterior plane lies beyond the frame and reveal.'
 }else if(name==='Door to the corridor'){
 target=[392.4,10];text=plan+', opening nearer the bow than the door in the general arrangement';tol=.5;grade='B';note='Hinge origin in the thickness of the wall. The leaf is D.'
 }else if(src.includes('reading room crop, pixel ')){
 const [,u,w]=src.match(/reading room crop, pixel (\d+), (\d+)/)
 target=[+(413.4-u*.0285).toFixed(4),+(-33.31+w*.0293).toFixed(4)];text=plan+', 3.5 times reading room crop, pixel '+u+', '+w
 tol=.5;grade=conf;note=x<385.3&&y>-13?'Moved the starboard desk group 0.45 ft to clear the revised wall.':'Calibrated inside the room. The original whole plate fit overlaps the lounge partition.'
 }
 const xy=marks.get(name)
 if(xy){
 const p=nearest(x,y,xy)
 xy.splice(xy.indexOf(p),1)
 for(let k=0;k<2;k++)row('Reading room '+name+' '+i+' second tracing',['X','Y'][k],+p[k].toFixed(4),scan.plate+' pixel '+p[2]+', '+p[3],.5,v[k],'B',null,'Same figure as the first tracing. The recess wall moves the adjacent desk group 0.45 ft to port. The other centres use the larger crop.')
 }
 for(let k=0;k<3;k++)row('Reading room '+name+' '+i,['X','Y','height'][k],target[k]??null,text,k<2?tol:null,v[k],k<2?grade:'D',null,k<2?note:'Instance origin relative to A deck. The raised recess is approximately 0.8 ft higher.')
 }
 for(const [name,pts] of marks)if(pts.length)throw Error('Unmatched furniture '+name+' '+pts.length)
}
