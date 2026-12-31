// SPDX-License-Identifier: GPL-3.0-or-later
// Port reading room wall sections, through the last joined ship, X in feet.
import {triangles} from '../../viewer/glb.mjs'
import {readFileSync as read} from 'node:fs'
import {makeShip} from '../lib/ship.js'
const json=p=>JSON.parse(read(p)),S=makeShip(json('records/datum.json'),json('records/exterior-hull-offsets.json'))
const root='parts/adeck/snapshot/public/',zones=json(root+'room.json').zones
const X=Array.from({length:69},(_,i)=>389.45+i*.25),result=[]
for(const q of zones.filter(q=>/^hull-S[34]-A$|^adeck-reading$|^plain-S[34]-A$/.test(q.id))){
 const h=q.id.startsWith('hull')?'outer':q.id.startsWith('plain')?'plain':'inner'
 triangles(root+q.full,/.*/,t=>{
 const [[a,b,c],[d,e,f],[g,j,k]]=t.map(p=>{const [x,y,z]=p.map(v=>v/.3048);return [x,y,z-S.deckZ('A',x,y)]})
 if(Math.max(a,d,g)<389||Math.min(a,d,g)>407||Math.min(b,e,j)>-27.5||Math.max(b,e,j)<-32.3)return
 const det=(d-a)*(k-c)-(f-c)*(g-a)
 if(Math.abs(det)<.000001)return
 for(const x of X){
 if(x<Math.min(a,d,g)||x>Math.max(a,d,g))continue
 for(const z of [1.75,5.75,8.5,9.7,11.45]){
 const u=((x-a)*(k-c)-(z-c)*(g-a))/det,w=((z-c)*(d-a)-(x-a)*(f-c))/det
 if(u<0||w<0||u+w>1)continue
 const y=b+(e-b)*u+(j-b)*w
 if(y< -32.3||y> -27.5)continue
 const r=result[x]??={},p=r[z]??={}
 p[h]=Math.max(p[h]??-100,y)
 }} })
}
const keys=['outer','inner','plain']
console.log('X\tliner at design\theight\t'+keys.join('\t'))
for(const x of X){
 const R=(8.55**2+2.88**2)/5.76,Y=-30.88+R-Math.sqrt(R**2-(x-397.95)**2)
 for(const [z,r] of Object.entries(result[x]||{}))
 console.log([x,Y.toFixed(3),z,...keys.map(k=>r[k]?.toFixed(3)??'')].join('\t'))
}
