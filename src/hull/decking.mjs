// SPDX-License-Identifier: GPL-3.0-or-later
// Exposed planks. Split the already cut deck triangles, so mast bores,
// pipe notches, deck camber and the exact boundary survive the trim.
import {Mesh} from '../lib/panel.js'
import {area} from './kit.mjs'

const pitch=5/12, margin=.78, run=26.667
const finish='TRMA wooddecks.txt lines 19 to 49 and paint.txt lines 383 to 392. Finish C. Pitch 5 inches, margins, nibs and butt locations D.'
const hatches={B:[[75.2,87,-7,7]],C:[[126.7,143.4,-9.8,10.2],[152.8,164.1,-9.8,10],[734.9,746.8,-9,9.2],[765.7,775.25,-9,9.4]]}

// Split along a linear function of the interpolated attributes.
function split(poly,dist){
  if(!poly.length)return [[],[]]
  let a=poly.at(-1), da=dist(a)
  const low=[],high=[]
  for(const b of poly){
    const db=dist(b)
    if(da*db<0){
      const t=da/(da-db),v=a.map((x,i)=>x+t*(b[i]-x))
      low.push(v);high.push(v)
    }
    if(db<=0)low.push(b)
    if(db>0||db===0)high.push(b)
    a=b; da=db
  }
  return [low,high]
}
function emit(m,mat,poly,uv){
  if(poly.length<3)return
  const p=poly[0]
  for(let i=1;i+1<poly.length;i++){
    const q=poly[i],r=poly[i+1]
    if((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])<1e-8)continue
    m.quad(mat,[p.slice(0,3),q.slice(0,3),r.slice(0,3)],[uv(p),uv(q),uv(r)])
  }
}
function ends(m,mat,poly,side){
  const k=side<0?3:4
  const [band,inside]=split(poly,p=>p[k]-margin)
  if(band.length>2){
    const yy=band.map(p=>side*p[1])
    const first=Math.floor(Math.min(...yy)/pitch),last=Math.floor(Math.max(...yy)/pitch)
    let rest=band
    for(let i=first;i<=last&&rest.length>2;i++){
      const [row,next]=split(rest,p=>side*p[1]-(i+1)*pitch)
      rest=next
      // The last two inches of a tapered end meets a square shoulder.
      const [heel,tip]=split(row,p=>side*p[1]-(i+.6)*pitch)
      for(const [part,offset] of [[heel,()=>0],[tip,p=>side*p[1]-(i+.6)*pitch]]){
        const [rim,board]=split(part,p=>p[k]+offset(p)-margin)
        emit(m,mat,rim,p=>[p[0]/run,(5+(margin-p[k]-offset(p))/margin*.97)/16])
        emit(m,mat,board,p=>[p[0]/run,p[1]/(pitch*16)])
      }
    }
  }
  return inside
}
function trim(m,mat,poly,d){
  // Partition each triangle into disjoint pieces. Only the two headers
  // have transverse grain. Leave the planking beneath the hatch intact.
  let field=[poly]
  for(const [a,b,y0,y1] of hatches[d]){
    if(poly.every(p=>p[0]<a-margin)||poly.every(p=>p[0]>b+margin)
      ||poly.every(p=>p[1]<y0-margin)||poly.every(p=>p[1]>y1+margin))continue
    for(const [x0,x1,l,h,cross] of [
      [a-margin,a,y0-margin,y1+margin,true],[b,b+margin,y0-margin,y1+margin,true],
      [a,b,y0-margin,y0,false],[a,b,y1,y1+margin,false]]){
      const next=[]
      for(let piece of field){
        if(piece.every(p=>p[0]<=x0)||piece.every(p=>p[0]>=x1)
          ||piece.every(p=>p[1]<=l)||piece.every(p=>p[1]>=h)){
          next.push(piece);continue
        }
        for(const dist of [p=>x0-p[0],p=>p[0]-x1,p=>l-p[1],p=>p[1]-h]){
          const [inner,outer]=split(piece,dist)
          if(outer.length>2)next.push(outer)
          piece=inner
          if(piece.length<3)break
        }
        emit(m,mat,piece,p=>cross?[p[1]/run,(7+(p[0]-x0)/margin*.98)/16]
          :[p[0]/run,(7+(p[1]-l)/margin*.98)/16])
      }
      field=next
    }
  }
  for(const piece of field)longitudinal(m,mat,piece)
}
function longitudinal(m,mat,poly){
  for(const s of [-1,1])if(poly.length>2)poly=ends(m,mat,poly,s)
  emit(m,mat,poly,p=>[p[0]/run,p[1]/(pitch*16)])
}
export function boarding(K,d,o){
  const opt={...o,conf:'D',src:finish,label:'deck planking, inferred board pitch and layout'}
  if(!K.full||o.mat!=='pitch pine')return area(K,d,opt)
  const sections=new Map()
  area({full:true,m(x){const t=new Mesh();sections.set(t,x);return t}},d,o)
  for(const [src,x] of sections){
    const q=src.parts[o.mat]
    if(!q)continue
    const m=K.m(x,d,'planking','D',finish,opt.label)
    for(let i=0;i<q.idx.length;i+=3){
      const tri=q.idx.slice(i,i+3).map(j=>{
        const [x,y,z]=q.pos.slice(3*j,3*j+3)
        return [x,y,z,y-o.lo(x),o.hi(x)-y]
      })
      trim(m,o.mat,tri,d)
    }
  }
}
