// SPDX-License-Identifier: GPL-3.0-or-later
// Test the final files, including repeated instances, in metres.
import {triangles,parse,survey} from '../../viewer/glb.mjs'
import {readdirSync} from 'node:fs'
const root=process.argv[3]||'export/adeck/',room=process.argv[2]||'lounge'
let total=0,bad=0,ungraded=0
for(const f of readdirSync(root).filter(f=>f.startsWith('adeck-'+room+'-')&&f.endsWith('.glb'))){
 let count=0,fail=0
 triangles(root+f,/.*/,([a,b,c])=>{
   const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i])
   const A=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)
   if(!Number.isFinite(A)||A<=2e-10)fail++
   count++
 })
 const s=survey(parse(root+f))
 if(count!==s.triangles)throw Error('count differs '+f)
 console.log(f,count,'bad',fail,'ungraded',s.ungraded)
 total+=count;bad+=fail;ungraded+=s.ungraded
}
console.log('all including collision',total,'bad',bad,'ungraded',ungraded)
if(!total||bad||ungraded)process.exitCode=1
