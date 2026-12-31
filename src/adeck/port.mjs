// SPDX-License-Identifier: GPL-3.0-or-later
import {triangles,parse} from '../../viewer/glb.mjs'
import {readFileSync as read} from 'node:fs'
const root='parts/adeck/snapshot/public/'
for(const z of JSON.parse(read(root+'room.json')).zones) {
 const L=[]
 triangles(root+z.collision,/./,tri=>{
 const T=tri.map(p=>p.map(x=>+(x/.3048).toFixed(3)))
 if([[470.9,473],[-13.91,-12.29],[84,88]].every(([a,b],k)=>T.some(p=>p[k]>=a)&&T.some(p=>p[k]<=b)))L.push(T)
 })
 if(L.length)console.log(z.id,L.length,L.slice(0,8))
 if(z.id==='plain-S4-A')for(const o of parse(root+z.full).json.nodes)if(o.extras?.door&&Math.abs(o.translation[0]/.3048-472)<4)console.log(o.name,o.translation.map(x=>x/.3048),o.extras)
}
