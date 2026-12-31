// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the project root. Private by default. Dimensions in ship feet.
import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs'
import {crc32,deflateSync} from 'node:zlib'
import {Mesh,panel,circle} from '../lib/panel.js'
import {glb} from '../lib/glb.js'
import {Z,rod,tube,lathe,obox,beam,move} from '../hull/kit.mjs'
import {S,hullY} from '../hull/model.mjs'
import {furnish} from './furniture.mjs'
const data=f=>JSON.parse(read(f)), base=process.env.POOP_DATA||'parts/ends-rooms/r9/data/',out=process.argv[2]
if(!out)throw Error('Give the output folder')
mkdirSync(out,{recursive:true})
const {walls,spaces}=data(process.env.POOP_LAYOUT||base+'layout.json'), reg=data(process.env.POOP_OPENINGS||'records/openings.json').openings
const doors=data(base+'ends-rooms-doors.json').openings.map(d=>reg.find(r=>r.id===d.id)??d)
const well=reg.find(o=>o.id==='plain-well-C-8')
const [X0,X1]=well.x_ft,[Y0,Y1]=well.y_ft,zone='poop-S7-C'
const G='C-391',P='C-392',L='C-388',T='C-stair0',F=(x,y)=>Z('C',x,y),V=(x,y,h=0)=>[x,y,F(x,y)+h]
const side=(x,z)=>S.hb(x,z)-.35, H=8.71
// Nothing may pass the plating: 0.1 ft under the analytic line, which the faceted plates cross by 0.07 ft.
const skin=(x,y,z)=>{const m=hullY(x,z)-.1;return m>20&&Math.abs(y)>m?Math.sign(y)*m:y}
const sb='The Shipbuilder 1911, Plate IV and Fig 119',sm='Olympic G10783',en='Olympic G10784'
const m=(color,rough=.58,metal=0)=>({color,rough,metal})
// r9b: the leaf in the poop front carries the paint of the hull, same values as src/hull/ext.mjs
const mats={frontWhite:m([.78,.77,.73],.5),frontBrown:m([.25,.12,.055],.6),pine:m([.81,.785,.686]),white:m([.88,.863,.79]),steel:m([.53,.55,.53]),oak:m([.238,.133,.067]),trim:m([.193,.077,.028]),teak:m([.156,.067,.028],.39),edge:m([.24,.11,.041],.4),dark:m([.049,.021,.012]),dado:m([.275,.183,.111]),brass:m([.61,.327,.072],.32,.56),iron:m([.044,.045,.04]),clearInterior:{...m([.54,.66,.68],.16),alpha:.19,double:true},bulb:{...m([1,.86,.61]),emissive:[.97,.78,.47]},floor:{...m([1,1,1],.71),tex:'pattern.png'},red:{...m([1,1,1],.71),tex:'red.png'},coll:{...m([1,0,1]),double:true}}
function tile(red){
 const be=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
 const chunk=(s,d)=>{let b=Buffer.concat([Buffer.from(s),d]);return Buffer.concat([be(d.length),b,be(crc32(b))])}
 const size=128,raw=[]
 for(let i=0;i<size;i++){
  raw.push(0)
  for(let j=0;j<size;j++){
   const a=Math.abs(i-63.5),b=Math.abs(j-63.5),v=Math.max(a,b),u=Math.min(a,b)
   const dark=red?[142,99,81]:[130,116,100],pale=red?[181,155,130]:[174,159,139]
   const motif=v<32&&(u<8||v>21&&u<14)||Math.hypot(a-22,b-22)<6
   raw.push(...(v>62?dark:v>48||motif?pale:dark))
  }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([be(size),be(size),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(Buffer.from(raw))),chunk('IEND',Buffer.alloc(0))])
}
// r9, G10783: squares of .755 ft without joint lines. Every second square swaps light and dark. A border of .15 of the side
// round a field with a square motif: a round bite in each side, a nick in each corner, a dot in the centre. One repeat holds two by two squares.
function pattern(){
 const be=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
 const chunk=(s,d)=>{let b=Buffer.concat([Buffer.from(s),d]);return Buffer.concat([be(d.length),b,be(crc32(b))])}
 const size=256,half=size/2,raw=[],dark=[130,116,100],pale=[174,159,139]
 for(let i=0;i<size;i++){
  raw.push(0)
  for(let j=0;j<size;j++){
   const x=((j%half)+.5)/half*2-1,y=((i%half)+.5)/half*2-1,odd=(i<half)===(j<half)
   const a=Math.abs(x),b=Math.abs(y),m=Math.max(a,b),k=Math.min(a,b)
   // motif: a square with a round bite in each side, its neck open to the edge, and a nick in each corner
   const motif=m<.5&&Math.hypot(m-.3,k)>.125&&!(m>.36&&k<.05+(m-.36)*.55)&&Math.hypot(a-.52,b-.52)>.1
   const dot=Math.hypot(x,y)<.085
   raw.push(...((Math.max(a,b)>.7||motif&&!dot)===odd?dark:pale))
  }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([be(size),be(size),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(Buffer.from(raw))),chunk('IEND',Buffer.alloc(0))])
}
const tex={'pattern.png':pattern(),'red.png':tile(true)},lights=[]
const ids=new Set(spaces.map(s=>s.id))
const stats={}
for(const tier of ['full','light','collision']){
 const full=tier==='full',coll=tier==='collision',nodes=[]
 function add(label,src,mesh=new Mesh(),at,rotZ=0,extra={},conf='D'){
  nodes.push({name:label,mesh,at,rotZ,extras:{label,src,conf,...extra}})
  return mesh
 }
 // Scan the four plan polygons on common transverse cuts. The well
 // continues behind the drawn screen to meet the flight's clearance cut.
 function floor(r,top){
  const A=add(r.id+(top?' overhead':' floor'),sb+' and '+sm+'. Pattern, colour and lining thickness estimated.')
  const edges=r.rings.flatMap(q=>q.map((p,i)=>[p,q[(i+1)%q.length]]))
  const xs=[...new Set([...r.rings.flat().map(p=>p[0]),X0,X1,...Array.from({length:27},(_,i)=>776+2*i)])].sort((a,b)=>a-b)
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1],b=xs[i],x=(a+b)/2
   const cuts=edges.filter(([p,q])=>(p[0]>x)!==(q[0]>x)).map(([p,q])=>u=>{
    const y=p[1]+(u-p[0])*(q[1]-p[1])/(q[0]-p[0])
    return Math.abs(y)>33&&Math.abs(q[1]-p[1])<5?Math.sign(y)*(side(u,F(u,y)+(top?H:0))+.09):y
   }).sort((f,g)=>f(x)-g(x))
   for(let j=0;j<cuts.length;j+=2){
    let lo=cuts[j],hi=cuts[j+1]
    const intervals=!top&&x>X0&&x<X1?[[lo,t=>Math.min(hi(t),Y0)],[t=>Math.max(lo(t),Y1),hi]]:[[lo,hi]]
    for(const [low,high] of intervals){
     const n=Math.ceil((high(x)-low(x))/4)
     for(let k=0;k<n;k++){
      const v=(t,j)=>V(t,low(t)+(high(t)-low(t))*j/n,top?H:0)
      const q=[v(a,k),v(b,k),v(b,k+1),v(a,k+1)].filter((p,i,Q)=>Math.hypot(p[0]-Q[(i+1)%4][0],p[1]-Q[(i+1)%4][1])>.0001)
      if(top)q.reverse()
      if(q.length>=3)A.quad(top?'white':full?(r.id===G?'red':'floor'):'dado',q,q.map(([x,y])=>[(x-y)/((r.id===G?.78:1.51)*Math.SQRT2),(x+y)/((r.id===G?.78:1.51)*Math.SQRT2)]))
     }
    }
   }
  }
 }
 for(const r of spaces){floor(r,false);floor(r,true)}
 const face=id=>id===P?'oak':id===G?'pine':'white'
 function wall({l,r,a,b,ops=[],screen=false}){
  if(l===P&&r===G)b=[X1+.14,.1]
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(angle),s=Math.sin(angle)
  const len=Math.hypot(b[1]-a[1],b[0]-a[0])
  const p=(u,v,h)=>{
   const x=a[0]+u*c-v*s,y=a[1]+u*s+v*c
   let z=F(x,y)+h
   const end=Math.abs(a[1])>33&&u<.001&&Math.abs(s)>.8||Math.abs(b[1])>33&&u>len-.001&&Math.abs(s)>.8
   // On a wall that runs into the side, no vertex may pass the end line, or faces next to the end fold over.
   const lim=side(x,z)-.03,out=Math.abs(s)>.8&&Math.max(Math.abs(a[1]),Math.abs(b[1]))>33&&Math.abs(y)>lim
   return [x,skin(x,end||out?Math.sign(y)*lim:y,z),z]
  }
  const M=add(l+' / '+r+' partition',sb+' and '+en+'. Section, stile positions and heights estimated.')
  const cuts=ops.map(o=>[o.t0,o.t1,0,o.h??6.5])
  if(screen)for(const y of [-6.25,3.38])cuts.push([y-a[1]-.8,y-a[1]+.8,3.94,6.35])
  if(l==='C-375'&&r===G)for(const y of [23.51,27.35,30.26])cuts.push([y-a[1]-.59,y-a[1]+.59,4.1,6.64])
  cuts.sort((i,j)=>i[0]-j[0])
  const strip=(u,t,lo,hi,mat,sg,d=.125)=>{
   if(t-u<.001||hi-lo<.001)return
   const q=[p(u,d*sg,lo),p(t,d*sg,lo),p(t,d*sg,hi),p(u,d*sg,hi)]
   M.quad(mat,sg>0?q.reverse():q)
  }
  const deco=(u,t,lo,hi,mat,sg,d=.07)=>{
   if(t-u<.001||hi-lo<.001)return
   const h=sg*.124,k=sg*(.125+d)
   const f=(i,j,z)=>p(i,j,z)
   const Q=(...q)=>M.quad(mat,sg>0?q:q.reverse())
   strip(u,t,lo,hi,mat,sg,.125+d)
   Q(f(u,h,hi),f(t,h,hi),f(t,k,hi),f(u,k,hi))
   Q(f(u,k,lo),f(t,k,lo),f(t,h,lo),f(u,h,lo))
   Q(f(u,h,lo),f(u,h,hi),f(u,k,hi),f(u,k,lo))
   Q(f(t,k,lo),f(t,k,hi),f(t,h,hi),f(t,h,lo))
  }
  for(const [id,sg] of [[l,1],[r,-1]]){
   const mat=face(id),bord=id===P?'trim':'white',room=id===P||id===G
   let start=0
   for(const [u,t,h,z] of [...cuts,[len,len,0,H]]){
    const lower=id===G?'dado':mat
    strip(start,u,-.01,2.95,lower,sg);strip(start,u,2.95,H+.02,mat,sg)
    if(h){strip(u,t,0,2.95,lower,sg);strip(u,t,2.95,h,mat,sg)}strip(u,t,z,H+.02,mat,sg)
    if(full&&ids.has(id)){
     deco(start,u,0,.29,'dark',sg)
     if(h){deco(u,t,0,.29,'dark',sg);if(room)deco(u,t,2.86,3.02,bord,sg)}
     if(room){
      deco(start,u,3.035,3.094,bord,sg,.11)
      deco(start,u,7.77,7.85,bord,sg,.105)
      deco(start,u,2.86,3.02,bord,sg)
      deco(start,u,7.88,8.03,bord,sg)
      // Split the uninterrupted runs between openings, never across a door.
      const n=Math.max(1,Math.round((u-start)/2.95))
      for(let j=0;j<n;j++){
       const v=start+(u-start)*j/n,w=start+(u-start)*(j+1)/n
       if(w-v<.65)continue
       deco(v+.07,v+.18,3.02,7.88,bord,sg)
       deco(w-.133,w-.077,3.22,7.66,bord,sg,.053)
       deco(v+.188,v+.238,3.22,7.66,bord,sg,.053)
       for(const y of [3.18,7.63])deco(v+.18,w-.07,y,y+.07,bord,sg,.044)
      }
     }
     if(u!==t){
      if(!h){
       // A rebate behind the closed leaf prevents a direct view through its joint.
       deco(u,u+.053,0,z,mat,sg,-.049)
       deco(t-.053,t,0,z,mat,sg,-.049)
       deco(u+.053,t-.053,z-.083,z,mat,sg,-.049)
      }
      const k=h?'dark':bord
      deco(u-.13,u,h,z,k,sg);deco(t,t+.13,h,z,k,sg);deco(u-.13,t+.13,z,z+.13,k,sg)
      if(h)deco(u-.13,t+.13,h-.13,h,k,sg,.12)
      else if(id===L&&(l===P||r===P||l===G||r===G))deco(u+.65,t-.65,z+.24,z+.38,'trim',sg)
     }
    }
    start=t
   }
  }
  // Close the visible returns at intersections, including the two recess corners.
  for(const [i,d] of [[.002,-1],[len-.002,1]]){
   const q=[p(i,-.125,0),p(i,.125,0),p(i,.125,H),p(i,-.125,H)]
   M.quad(face(l),d>0?q:q.reverse())
  }
  for(const [u,t,h,z] of cuts){
   if(full&&h){
    const R=(t-u)/2,mid=u+R
    for(const sg of [-1,1]){
     const arc=Array.from({length:13},(_,i)=>p(mid+R*Math.cos(Math.PI*i/12),sg*.173,z-.21+.21*Math.sin(Math.PI*i/12)))
     tube(M,'dark',arc,.046,6)
     for(let i=0;i<12;i++){
      const top=k=>p(mid+R*Math.cos(Math.PI*k/12),sg*.173,z+.01)
      const q=[arc[i+1],arc[i],top(i),top(i+1)]
      M.quad('dark',sg>0?q.reverse():q)
     }
    }
   }
   for(const [i,d] of [[u,1],[t,-1]]){
    const q=[p(i,-.125,h),p(i,.125,h),p(i,.125,z),p(i,-.125,z)]
    M.quad('pine',d===1?q:q.reverse())
   }
   for(const j of h?[h,z]:[z]){
    const q=[p(u,-.125,j),p(t,-.125,j),p(t,.125,j),p(u,.125,j)]
    M.quad('pine',j===z?q.reverse():q)
   }
   if(h)M.quad('clearInterior',[p(u,0,h),p(t,0,h),p(t,0,z),p(u,0,z)])
  }
 }
 for(const w of walls)if(w.type==='wall')wall(w)
 const aft=X1+.17
 wall({l:L,r:'rooms',a:[aft,-8.97],b:[aft,9.33],screen:true})
 wall({l:L,r:P,a:[799.346,-8.97],b:[aft,-8.97]})
 wall({l:G,r:L,a:[799.346,9.33],b:[aft,9.33]})
 if(!coll)for(const d of doors){
  if(d.id==='poop-C-375-C-388-s-776')continue // r9b: this leaf is in hull-S7-C, src/hull/ends.mjs
  const [x,y]=d.hinge_ft,w=d.width_ft,mat=d.joins.includes(P)?'oak':'pine'
  const M=add(d.id,d.src,new Mesh(),V(x,y),d.angle,{door:'hinge',swing:d.swing,width:d.width_m})
  const well=x<777,service=x>825
  M.box(well?'frontBrown':mat,.009,w-.009,-.065,.065,.002,well?3:6.48)
  if(well)M.box('frontWhite',.009,w-.009,-.065,.065,3,6.48,'b')
  if(!full)continue
  for(const sg of [-1,1]){
   if(service){
    for(const z of [.16,2.96,3.10,6.28])M.box('trim',.03,w-.03,sg*.091-.024,sg*.091+.024,z,z+.08)
   }
   for(const [z,t] of (service?[[3.28,6.22]]:well?[[.42,2.62],[3.38,6.11]]:[[.42,2.7],[3.83,6.11]])){
    const v=sg*.081,col=well?(z<3?'frontBrown':'frontWhite'):mat
    for(const u of [.22,w-.29])M.box(col,u,u+.07,v-.022,v+.022,z,t)
    for(const h of [z,t-.07])M.box(col,.29,w-.29,v-.022,v+.022,h,h+.07)
   }
   rod(M,'brass',[w-.24,sg*.055,3.2],[w-.24,sg*.235,3.2],.068,8,1)
  }
  for(const z of [.48,3.08,5.78])rod(M,'brass',[.026,0,z],[.026,0,z+.31],.036,8,1)
 }
 for(const sg of [-1,1]){
  const lo=sg>0?790.7:791.92,hi=sg>0?827.295:828.248
  const ports=reg.filter(o=>o.kind==='sidelight'&&o.deck==='C'&&o.x_ft>lo&&o.x_ft<hi&&o.y_ft*sg>0)
  if(ports.length!==7)throw Error('Check C sides before building')
  const map=(x,z,d=0)=>[x,skin(x,sg*(side(x,z)-d),z),z]
  const M=add(sg>0?'Starboard lining':'Port lining',sb+' and '+sm+'. Internal setback inferred.')
  const holes=ports.map(({x_ft:x,z_ft:z,width_ft:w})=>{
   const r=w/2+.033
   return {x0:x-r-.08,x1:x+r+.08,b0:z-r-.08,b1:z+r+.08,loop:circle(x,z,r,full?24:12)}
  })
  // r9: above the sill the lining of the port side is a pale recess, G10783. Sills and knees are in portSide.
  const fail=panel(M,{cuts:[lo,...Array.from({length:17},(_,i)=>lo+2*(i+1)),hi],lo:x=>F(x,37)-.08,hi:x=>F(x,37)+H+.07,rows:sg<0?[x=>F(x,37)+2.96,x=>F(x,36)+5.4]:[x=>F(x,37)+2.96,x=>F(x,37)+7.07],holes,map:(x,z)=>map(x,z),flip:sg<0,mat:(x,z)=>sg<0?(z-F(x,36)>5.4?'white':'oak'):z-F(x,37)<2.95?'dado':'pine'})
  if(fail.length)throw Error('Port conflict '+JSON.stringify(fail))
  if(!coll)for(const [i,o] of ports.entries()){
   const N=add(o.id,o.src+' Inside reveal depth and trim estimated.')
   const A=holes[i].loop
   for(let j=0;j<A.length;j++){
    const a=A[j],b=A[(j+1)%A.length]
    const q=[map(...a,.035),map(...b,.035),map(...b,-.33),map(...a,-.33)]
    N.quad('iron',sg>0?q.reverse():q)
   }
   if(!full)continue
   const x=o.x_ft,z=o.z_ft,mat=sg>0?'pine':'trim'
   // At the first port the forward partition forms the jamb.
   const corner=x-.982<lo+.125
   if(sg<0){tube(N,'dark',[...A,A[0]].map(p=>map(...p,.075)),.05,7);continue}
   tube(N,'dark',[...A,A[0]].map(p=>map(...p,.034)),corner?.034:.06,7)
   for(const a of [-1,1]){
    if(a<0&&corner)continue
    const u=x+a*.92
    beam(N,mat,map(u-.062,z-2.37,.06),map(u+.062,z-2.37,.06),.14,4.87)
   }
   for(const h of [-2.4,-1.2,2.4])beam(N,mat,map(corner?lo+.12:x-.9,z+h,.06),map(x+.9,z+h,.06),.14,.11)
   const xk=x+1.35
   if(xk<hi-.2){
    // G10783. A broad return moulding follows the curved web into the jamb.
    const curve=[[.13,5.86],[.142,6.12],[.19,6.42],[.30,6.76],[.46,7.06],[.69,7.35],[.98,7.60],[1.31,7.80],[1.68,7.96],[2.12,8.07],[2.51,8.13]]
    const p=(j,u,d=0)=>{
     const [a,h]=curve[j]
     return map(xk+u,F(xk,36)+h,a+d)
    }
    const Q=q=>N.quad(mat,sg>0?q:q.reverse())
    for(let j=1;j<curve.length;j++){
     const w=.265
     Q([p(j-1,-w),p(j-1,w),p(j,w),p(j,-w)])
     for(const u of [-w,w]){
      const up=v=>map(xk+u,F(xk,36)+8.53,curve[v][0])
      const f=[p(j-1,u),p(j,u),up(j),up(j-1)]
      Q(u<0?f.reverse():f)
     }
    }
    for(const u of [-.265,.265])tube(N,sg<0?'edge':'white',curve.map((_,j)=>p(j,u,.018)),.041,5)
    const v=j=>map(xk+j,F(xk,36)+2.96,.14)
    Q([v(-.265),v(.265),p(0,.265),p(0,-.265)])
   }
  }
 }
 if(full){
  const sg=-1,lo=791.92,hi=828.248,ports=reg.filter(o=>o.kind==='sidelight'&&o.deck==='C'&&o.x_ft>lo&&o.x_ft<hi&&o.y_ft<0).sort((a,b)=>a.x_ft-b.x_ft)
  portSide(ports,lo,hi)
 }
 // r9, row p6. Knees, bays, coat rail on the port side of the smoking room.
 function portSide(ports,lo,hi){
  const map=(x,h,d=0)=>{const z=F(x,36)+h;return [x,skin(x,-(side(x,z)-d),z),z]}
  const knees=[]
  for(const [i,{x_ft:x}] of ports.entries()){
   const next=ports[i+1]?.x_ft
   if(!next)knees.push(x+2.25)
   else if(next-x>6)knees.push(x+2.5,next-2.5)
   else knees.push((x+next)/2)
  }
  const N=add('Knees of the port side',sm+'. Column 1.5 ft wide, springing 6.3 ft and tip 8.1 ft over the floor read with the solved camera. Set midway between the lights of Titanic.',undefined,undefined,0,{},'C')
  const B=add('Window bays of the port side',sm+'. Flat sill, pale recess and framed panel read at three bays. Whether the pale field is a recess or a pane is not known.',undefined,undefined,0,{},'C')
  const face=(M,mat,q)=>M.quad(mat,q.slice().reverse())
  // raised strip on the lining, d thick
  const slab=(M,mat,x0,x1,h0,h1,d)=>{
   const c=[[x0,h0],[x1,h0],[x1,h1],[x0,h1]],f=c.map(p=>map(...p,d)),b=c.map(p=>map(...p,-.01))
   face(M,mat,f)
   for(let i=0;i<4;i++){const j=(i+1)%4;face(M,mat,[b[i],b[j],f[j],f[i]])}
  }
  // [depth, height] of the soffit
  const curve=[[.16,2.96],[.16,5.86],[.17,6.12],[.21,6.42],[.31,6.76],[.46,7.06],[.69,7.35],[.98,7.60],[1.31,7.80],[1.68,7.96],[2.12,8.07],[2.51,8.13]]
  const w=.75,top=8.53
  for(const k of knees){
   for(let j=1;j<curve.length;j++){
    const [a,g]=curve[j-1],[b,h]=curve[j]
    face(N,'oak',[map(k-w,g,a),map(k+w,g,a),map(k+w,h,b),map(k-w,h,b)])
    // web sides
    for(const s of [-1,1]){
     const q=j===1?[map(k+s*w,g,0),map(k+s*w,g,a),map(k+s*w,h,b),map(k+s*w,h,0)]:[map(k+s*w,g,a),map(k+s*w,h,b),map(k+s*w,top,b),map(k+s*w,top,a)]
     N.quad(j===1?'oak':'white',s*(j===1?1:-1)>0?q:q.reverse())
    }
   }
   for(const s of [-1,1]){
    const q=[map(k+s*w,5.86,0),map(k+s*w,5.86,.16),map(k+s*w,top,.16),map(k+s*w,top,0)]
    N.quad('white',s>0?q:q.reverse())
    tube(N,'edge',curve.map(([a,h])=>map(k+s*(w-.03),h,a+.012)),.045,4)
   }
   // joints of the boards on the soffit
   for(const u of [-.375,0,.375])tube(N,'dark',curve.map(([a,h])=>map(k+u,h,a+.002)),.016,3)
   const tip=[map(k-w,8.13,2.51),map(k+w,8.13,2.51),map(k+w,top,2.51),map(k-w,top,2.51)]
   face(N,'oak',tip)
  }
  const ends=[lo+.125,...knees.flatMap(k=>[k-w,k+w]),hi-.125]
  for(let i=0;i<ends.length;i+=2){
   const a=ends[i],b=ends[i+1]
   if(b-a<.3)continue
   const o=ports.find(p=>p.x_ft>a&&p.x_ft<b),c=(a+b)/2
   // The sill of the photograph is at 5.7 ft. It gives way where the light of Titanic reaches lower.
   const sill=Math.min(5.7,o?o.z_ft-o.width_ft/2-.09-F(c,36):5.7)
   slab(B,'trim',a,b,sill-.1,sill,.3)
   slab(B,'trim',a,b,2.98,3.15,.09)
   if(b-a>.6){
    slab(B,'trim',a,a+.13,3.15,sill-.1,.07);slab(B,'trim',b-.13,b,3.15,sill-.1,.07)
    slab(B,'trim',a+.13,b-.13,3.15,3.27,.07);slab(B,'trim',a+.13,b-.13,sill-.24,sill-.1,.07)
    if(b-a>1.4)slab(B,'oak',a+.27,b-.27,3.4,sill-.38,.045)
   }
  }
  // R43. Thin rail with clips along the knee tips, hooks under it.
  const C=add('Rail and hooks on the knees',sm+'. Rail at Y 33.7 to 34.9, 8 ft over the floor. Diameter, clips and hook shape estimated.',undefined,undefined,0,{},'C')
  const at=(x,h=0)=>map(x,7.95+h,2.6)
  tube(C,'iron',[knees[0]-.9,...knees,knees.at(-1)+.9].map(x=>at(x)),.032,6,1)
  for(const k of knees)for(const u of [-.55,.55])obox(C,'iron',move(at(k+u)),-.05,.05,-.12,.05,-.05,.08)
  for(let i=1;i<knees.length;i++)for(const t of [.36,.64]){
   const x=knees[i-1]+(knees[i]-knees[i-1])*t,p=at(x)
   tube(C,'iron',[[0,.0],[0,-.16],[.05,-.22],[.11,-.2],[.13,-.13]].map(([y,z])=>[p[0],p[1]+y,p[2]+z]),.02,5)
  }
 }
 const col=add('Stair and room pillars',sb+', '+en+' and '+sm+'. See the solved heads and their residuals.')
 function row(x0,x1,y,h,points,mat){
  const n=full?12:6
  if(!coll){
   beam(col,mat,V(x0,y,h),V(x1,y,h),.37,.31)
   beam(col,'white',V(x0,y,h+.304),V(x1,y,h+.304),.126,8.55-h-.304)
     // The girder ends under a flange like the beams'. Both stop 0.16 ft short
     // of the deckhead, out of reach of the sunlight that passes the shadow map.
     col.quad('steel',[V(x0,y-.2025,8.55),V(x1,y-.2025,8.55),V(x1,y+.2025,8.55),V(x0,y+.2025,8.55)].reverse())
   if(full&&y<0){
    // r9, G10783: several mouldings on the girder, and over it a white casing with a stepped cornice against the beams.
    for(const s of [-1,1])for(const [z,q] of [[.075,.04],[.16,.026],[.205,.026]])rod(col,'edge',V(x0,y+s*.187,h+z),V(x1,y+s*.187,h+z),q,6)
    for(const [z,w,t] of [[h+.32,.36,8.31-h-.32],[8.31,.46,.075],[8.385,.56,.07],[8.455,.68,.075]])beam(col,'white',V(x0,y,z),V(x1,y,z),w,t)
   }
   if(full)for(const z of [0,.09,.23,.283])beam(col,mat,V(x0,y,h+z),V(x1,y,h+z),z===.09?.41:.49,.035)
  }
  for(const x of points){
   const M=add('Pillar '+x+' '+y,sm+', '+sb+' and '+en+'. Position and diameter estimated from head.')
   rod(M,mat,V(x,y,-.012),V(x,y,h),.111,n)
   if(full)for(const [z,r] of [[-.008,.155],[h-.13,.15],[h-.07,.182]])rod(M,mat,V(x,y,z),V(x,y,z+.065),r,n,1)
  }
 }
 row(791,827.45,17.745,7.737,[796.31,801.505,806.697],'white')
 row(790.93,827.4,28.201,7.737,[791.45,796.31,801.505,806.697],'white')
 row(791.92,828.2,-22.222,7.794,[797.342,805.015,812.688,820.361],'trim')
 row(aft,828.2,-5.862,7.794,[805.015,812.688,820.361],'trim')
 row(775.65,aft,.15,7.47,[784.52,791.87],'white')
 if(full){
  // G10783, 780..800 px across at the foot of the girder.
  const pier=add('After pilaster',sm+'. Framed return on the after wall. Fluting estimated.')
  const base=F(828.12,-22.222)
  pier.box('oak',827.91,828.13,-22.56,-21.884,base+2.96,base+7.82)
  for(const v of [-.26,-.13,0,.13,.26])pier.box('trim',827.857,827.919,-22.25+v,-22.194+v,base+3.16,base+7.26)
  for(const [z,w,d] of [[3.06,.38,.31],[7.25,.36,.33],[7.34,.40,.37],[7.71,.416,.54]]){
   pier.box('trim',828.12-d,828.13,-22.222-w,-22.222+w,base+z,base+z+.085)
  }
  for(const y of [-22.42,-22.22,-22.02])
   tube(pier,'trim',[[827.9,y,base+7.4],[827.832,y,base+7.56],[827.67,y,base+7.71]],.066,6)
  const frames=add('Recessed frames and picture mounts',sm+'. Blank mounts. Subjects unreadable.')
  for(const [y,z,w,h] of [[-9.49,5.655,2.76,2.27],[-16.345,5.615,1.99,1.23],[-26.78,5.59,2.69,2.21]]){
   const x=828.248,c=F(x,y)+z
   frames.box('dark',x-.321,x-.184,y-w/2,y+w/2,c-h/2,c+h/2)
   if(y<-25){
    frames.box('trim',x-.49,x-.18,y-w/2-.08,y+w/2+.08,c-h/2-.06,c-h/2+.03)
    for(const s of [-1,1])frames.box('edge',x-.37,x-.31,y+s*w/2-.045,y+s*w/2+.045,c-h/2,c+h/2)
    frames.quad('clearInterior',[[x-.35,y+w/2,c-h/2],[x-.35,y-w/2,c-h/2],[x-.35,y-w/2,c+h/2],[x-.35,y+w/2,c+h/2]])
   }
   frames.box(y<-25?'steel':'dado',x-.332,x-.32,y-w/2+.088,y+w/2-.088,c-h/2+.09,c+h/2-.09)
  }
  // r9, G10783: round object over the second frame, and the right end of a picture on the centre bulkhead.
  {const c=F(828.12,-16.3)+6.98
   rod(frames,'steel',[828.13,-16.3,c],[828.02,-16.3,c],.485,20,1)
   const g=F(807.7,.1)+5.72
   const hang=add('Picture on the centre bulkhead',sm+'. Height 4.78 to 6.67 ft and after end X 808.9 read, the forward end is outside the photograph. Width estimated, blank mount.')
   hang.box('dark',806.5,808.92,-.13,-.02,g-.945,g+.945);hang.box('dado',806.62,808.8,-.139,-.128,g-.825,g+.825)}
  // r9, G10783: flat board under the ends of the long seats, from the floor to the cheek, and a panel along the middle behind it.
  for(const [a,b,y] of [[796.31+1.032,820.361,-22.222],[805.015,820.361,-5.862]]){
   const B=add('Boards under the long seat '+y,sm+'. Y -21.80 to -22.41 at the forward end. The after end is taken alike.',undefined,undefined,0,{},'C')
   const x0=a-.225,x1=b+.225
   for(const [p,q] of [[x0,x0+.09],[x1-.09,x1]])obox(B,'dark',move([0,0,F((p+q)/2,y)]),p,q,y-.305,y+.305,-.03,1.09)
   const n=6
   for(let i=0;i<n;i++){const u=x0+.09+(x1-x0-.18)*i/n,v=x0+.09+(x1-x0-.18)*(i+1)/n;beam(B,'dark',V(u,y,-.02),V(v,y,-.02),.07,1.09)}
  }
  const M=add('Exposed deck beams and straps',en+' and '+sm+'. Frame rhythm and rivet runs estimated.')
  const xs=[777.6,780.1,782.6,785.1,787.6,790.1,792.6,795.1,797.6,800.1,802.6,805.1,807.6,810.1,812.6,815.1,817.6,820.1,822.6,825.1,827.1]
  for(const x of xs){
   for(const sg of [-1,1]){
    const end=x<792?(sg>0?13.81:14):side(x,F(x,36)+8.15)
    const half=sg*end*.5
    for(const [a,b] of [[0,half],[half,sg*end]]){
     beam(M,'white',V(x,a,8.134),V(x,b,8.134),.065,.416)
     beam(M,'pine',V(x,a,8.10),V(x,b,8.10),.265,.034)
     // The deck flange is its underside only. Side faces 0.058 ft tall, just
     // under the deckhead, showed as dashed white lines where sunlight got
     // past the shadow map.
     const lo=Math.min(a,b),hi=Math.max(a,b)
     M.quad('steel',[V(x-.2025,lo,8.55),V(x-.2025,hi,8.55),V(x+.2025,hi,8.55),V(x+.2025,lo,8.55)])
    }
    // G10783, 12 intervals along the nearest row span about 4.34 ft.
    // Follow the two straight halves of the strap so the heads touch it.
    if(x<800||sg<0&&x<811)for(let y=.19;y<end-.08;y+=.36){
     const a=y<end/2?0:half,b=a+half
     const z=8.55+F(x,a)+(F(x,b)-F(x,a))*(sg*y-a)/half
     for(const u of sg<0&&x>791?[x-.136,x+.136]:[x-.136]){const v=y*sg
     const crown=M.vert('steel',[u,v,z-.042],[0,0,-1],[0,0])
     const ring=Array.from({length:4},(_,i)=>{
      const t=i*Math.PI/2,dx=Math.cos(t),dy=Math.sin(t)
      return M.vert('steel',[u+.051*dx,v+.051*dy,z+.006],[.8*dx,.8*dy,-.6],[0,0])
     })
     for(let i=0;i<4;i++)M.tri('steel',crown,ring[(i+1)%4],ring[i])
     }
    }
   }
  }
 }
 if(full){
  // R20, G10783: a plate lap runs fore and aft at Y -27.27, with four bolts beside it at each beam.
  const L=add('Deckhead plate lap',sm+'. Line read at three points, Y -27.25 to -27.28. Repeated bolts estimated.',undefined,undefined,0,{},'C')
  for(let x=792.6;x<826;x+=2.5){
   const a=x+.21,b=Math.min(x+2.29,827)
   L.quad('white',[V(a,-27.27,8.69),V(a,-26.9,8.69),V(b,-26.9,8.69),V(b,-27.27,8.69)])
   for(const [u,v] of [[.14,.1],[.14,.27],[.34,.1],[.34,.27]]){
    const [X,Y,z]=V(b-u,-27.27+v,8.69),q=[[-.045,-.045],[-.045,.045],[.045,.045],[.045,-.045]].map(([i,j])=>[X+i,Y+j,z]),c=[X,Y,z-.045]
    for(let k=0;k<4;k++){const g=q[k],h=q[(k+1)%4],e=[0,1,2].map(i=>h[i]-g[i]),f=[0,1,2].map(i=>c[i]-g[i]),w=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...w)
     L.tri('steel',...[g,h,c].map(p=>L.vert('steel',p,w.map(v=>v/l),[0,0])))}
   }
  }
 }
 if(!coll){
  // G10784 pixels 382, 612, 797, 940 and 1045 in the 1280 px plate.
  // Plain keeps the paired outer slope rails, steps and collision at the edge.
  const A=add('Stair divisions',en+'. Five sloping rails. Three interior positions inferred at the top tread.')
  const bottom=Z('D',802.6,.15),rise=(F(792,.15)-bottom)/Math.ceil((F(792,.15)-bottom)/.72-.02)
  function post(x,y,base,h,foot,levels){
   rod(A,'white',[x,y,base-foot],[x,y,base+h],.045,full?8:4)
   if(full)for(const z of levels)lathe(A,'white',[[.046,z-.102],[.073,z-.058],[.082,z],[.073,z+.055],[.046,z+.094]],7,move([x,y,base]))
  }
  for(const y of [-4.25,.15,4.55]){
   const h=x=>F(792,.15)-(x-792)*(F(792,.15)-bottom)/10.6
   for(const x of [792.26,795.53,799.06,802.56])post(x,y,h(x),3.12,rise,[.58,1.66,2.96])
   rod(A,'dark',[792.20,y,h(792.20)+3.12],[802.56,y,h(802.56)+3.12],.095,full?10:4,1)
   if(full)rod(A,'iron',[792.26,y,h(792.26)+1.66],[802.56,y,h(802.56)+1.66],.028,6)
  }
  for(const y of [Y0,Y1]){
   const levels=[.46,.985,1.51,2.035,2.56]
   for(const x of [X0,X0+3.12,X0+6.24,X1-.13])post(x,y,F(x,y),3.11,.065,[...levels,2.975])
   for(const h of full?levels:[1.51])rod(A,'steel',V(X0,y,h),V(X1,y,h),.025,full?6:4)
   rod(A,'dark',V(X0-.048,y,3.10),V(X1,y,3.10),.095,full?10:4,1)
  }
  // Inclined apron below the screen. The projecting edge clears the bottom flight.
  const q=(x,y,h)=>V(x,y,h)
  for(const [a,b] of [[Y0,.15],[.15,Y1]]){
   A.quad('pine',[q(X1-.59,a,.21),q(X1,a,.88),q(X1,b,.88),q(X1-.59,b,.21)])
   A.quad('white',[q(X1-.59,a,-.12),q(X1-.59,a,.21),q(X1-.59,b,.21),q(X1-.59,b,-.12)])
   A.quad('steel',[q(X1,a,-.12),q(X1-.59,a,-.12),q(X1-.59,b,-.12),q(X1,b,-.12)])
  }
  for(const y of [Y0,Y1]){
   const v=[q(X1-.59,y,-.12),q(X1,y,-.12),q(X1,y,.88),q(X1-.59,y,.21)]
   A.quad('white',y===Y0?v:v.reverse())
  }
  if(full)for(const [x,y] of [[787.14,6.09],[794.88,-12.44],[800.88,21],[810.78,24.8],[820.9,14.4],[799.72,-19.86],[802.21,-12.14],[820.9,-27]]){
   const B=add('Electric lamp '+x,en+'. Only the entrance bulb is distinct. Two bulbs of the smoking room are read in G10783, clear glass, .32 ft across. Other positions and intensity estimated.')
   lathe(B,'steel',[[.048,x===799.72?8.31:x===802.21?8.38:8.56],[.09,8.59],[.115,8.66],[.115,8.71]],10,move(V(x,y)))
   lathe(B,'bulb',x===799.72||x===802.21?[[0,8.25],[.1,8.29],[.155,8.4],[.12,8.5],[.05,8.57]].map(([r,h])=>[r,h-(x<800?.25:.18)]):[[0,8.36],[.066,8.39],[.093,8.452],[.056,8.524],[.04,8.569]],10,move(V(x,y)))
   lights.push([...V(x,y,7.8).map(i=>i*.3048),97])
  }
 }
 if(coll)for(const y of [-4.25,.15,4.55]){
  const z=Z('D',802.6,.15)
  col.quad('coll',[V(792,y),[802.6,y,z],[802.6,y,z+2.9],V(792,y,2.9)])
 }
 furnish({add,full,coll,F,V,side})
 if(coll)for(const {mesh} of nodes)for(const p of Object.values(mesh.parts))p.uv.fill(0)
 const file=zone+'-'+tier+'.glb'
 stats[tier]=glb(out+'/'+file,nodes,mats,full?tex:{})
 console.log(tier,stats[tier].tris,stats[tier].bytes)
 if(full&&stats[tier].tris>120000)throw Error('Over the 120000 triangle budget')
}
const mm=q=>q.map(v=>+(v*.3048).toFixed(4))
const z={id:zone,deck:'C',name:'Third class rooms under the poop',detail:'detailed',bounds:[mm([775,-40.7,58]),mm([828.5,40.7,77.5])],neighbours:['plain-S7-C','plain-S7-D','hull-S7-C','hull-S7-B'],full:zone+'-full.glb',light:zone+'-light.glb',collision:zone+'-collision.glb',spaces:spaces.map(({id,bb:[x,w,y,t]})=>{
 const [name,u,v]={[G]:['Third class general room',810,11],[P]:['Third class smoking room',810,-10],[L]:['Third class entrance',784,7],[T]:['After third class stair',791,2]}[id]
 return {id,name,conf:'B',src:sb,reachable:true,box:[mm([x,y,67]),mm([w,t,77.4])],foot:mm(V(u,v))}
})}
write(out+'/poop-manifest.json',JSON.stringify({zones:[z],lights,places:z.spaces.slice(0,3).map(s=>['C',s.name,...s.foot,0]),links:[]},null,1))
