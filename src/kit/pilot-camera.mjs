// SPDX-License-Identifier: GPL-3.0-or-later
// Fixed architectural points only. Units on the cropped Fig 111 scan are pixels.
import fs from 'node:fs'
import {solve} from './solve.mjs'
import {ship} from './room.mjs'
const out='parts/kit/pilot/',X=206.925,Y=39.2002192
function fit(w=2.0,high=6.43,x=215.26,pick=0){
 const pts=[
  ['opening head L',[X,Y,high],[669,169]],['opening head R',[X,Y+w,high],[834,174]],
  ['threshold R',[X,Y+w,0],[835,736]],['threshold centre',[X,Y+w/2,0],[null,741],.7],
  ['skirting bottom',[X,35.65,0],[null,775+pick],.5],
  ['cornice near frame',s=>[X,33,s.cornice],[null,49+pick],.7],
  ['cornice over left jamb',s=>[X,Y,s.cornice],[null,79],.5],
  ['cornice outboard',s=>[X,Y+w,s.cornice],[null,86],.5]
 ].map(([n,p,px,w])=>({n,p,px,w}))
 return solve(pts,[1160,864],{x,y:37.2,h:4.15,yaw:171,f:.86},{x,cornice:7.45},'C',{x:.30,cornice:.25,u:.025,v:.05})
}
function sample(r){
 const b=(u,v,x)=>r.back([u,v],0,X+x),v=(a,c,k)=>+(a[k]-c[k]).toFixed(3)
 const L=b(218,414,.10),R=b(989,430,2.1),T=b(990,79,2),A=b(256,592,1.58),B=b(567,589,1.58),M=b(421,185,.16)
 const crown=b(855,143,0)
 const furniture={bedInnerWidth:L[1]-32.025+.09,bedOuterWidth:44.16-R[1]+.09,crownDepth:44.16-T[1],crownHeight:T[2],dresserWidth:B[1]-A[1],dresserHeight:(A[2]+B[2])/2,mirrorHeight:M[2]}
 return {L,R,T,A,B,M,crown,furniture,leftWidth:v(L,[0,32.025],1)+.09,rightWidth:v([0,44.16],R,1)+.09,desk:v(B,A,1)}
}
const r=fit()
const trials=[[2,6.43,215.26,0],[1.84,6.25,215,7],[2.20,6.65,215.49,-7],[2.12,6.5],[2.0,6.4,214.8]].map(args=>{
 const f=fit(...args)
 return {args,solution:f.s,err:f.err,readings:sample(f).furniture}
})
const ranges={}
for(const key of Object.keys(trials[0].readings)){
 const a=trials.map(t=>t.readings[key])
 ranges[key]=[a[0],Math.min(...a),Math.max(...a)].map(n=>+n.toFixed(3))
}
console.log(ranges)
fs.writeFileSync(out+'camera.json',JSON.stringify({camera:r.cam,solution:r.s,err:r.err,readings:sample(r),ranges,trials},null,2))
