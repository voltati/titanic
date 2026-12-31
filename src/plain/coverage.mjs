// SPDX-License-Identifier: GPL-3.0-or-later
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import {rooms,OP} from './rooms.mjs'
const read=f=>JSON.parse(readFileSync(f))
const mast=OP.find(o=>o.id==='foremast-B')
const deckOrder=['BOAT','A','B','C','D','E','F','G','O','T']
const coverage={scope:'Plain rooms only. Walked on loaded plain geometry with doors open and projected bulkheads. Joined results are separate. Stair footprints are excluded from room counts.',decks:{}}
for(const d of deckOrder){
 const base='parts/plain/check/', c=read(base+d+'.json'), join=base+'joined-'+d+'.json'
 const stairs=d==='BOAT'?[]:read(base+'stairs-'+d+'.json')
 const route=base+'joined-stairs-'+d+'.json'
 const joinedStairs=existsSync(route)?read(route):[]
 const spaces=read('parts/plain/zones-'+d+'.json').flatMap(z=>z.spaces)
 const model=rooms(d),byId=new Map(model.sp.map(r=>[r.id,r]))
 const omittedTraceLabels=model.T.names.filter(n=>n.id!=='OUT'&&!spaces.some(s=>s.id===n.id)).map(n=>{
   const r=byId.get(n.id)
   return {id:n.id,kind:n.kind,name:n.name,reason:r?.by||r?.cat||'merged'}
 })
 const roomD=spaces.filter(s=>s.conf==='D'&&byId.get(s.id)?.cat==='room').length
 // check.mjs records both low beams and missing ceilings. JSON encodes infinite clearance as null.
 const summary=r=>{
   const mastProbes=d==='C'?r.lowList.filter(([,x,y,c])=>c===null&&Math.hypot(x-mast.x_ft,y-mast.y_ft)<=mast.radius_ft):[]
   return {rooms:r.spaces,walked:r.walked,failures:r.fails,low:r.low-mastProbes.length,
     ...(mastProbes.length?{foremastOpening: mastProbes}:{}),gaps:r.gaps,throughShell:r.throughShell}
 }
 coverage.decks[d]={...summary(c),...(existsSync(join)?{joined:summary(read(join))}:{}),roomD,stairs,joinedStairs,spaces,omittedTraceLabels}
}
coverage.totals=Object.values(coverage.decks).reduce((a,d)=>{
 a.inferredRooms+=d.roomD
 for(const n of d.omittedTraceLabels)a.omitted[n.reason]=(a.omitted[n.reason]||0)+1
 a.rooms+=d.rooms;a.walked+=d.walked;a.spaceLabels+=d.spaces.length;a.inferredLabels+=d.spaces.filter(s=>s.conf==='D').length
 a.stairs+=d.stairs.length;a.passed+=d.stairs.filter(s=>s.up==='ok'&&s.down==='ok').length
 a.joinedStairs+=d.joinedStairs.length
 a.joinedPassed+=d.joinedStairs.filter(s=>s.up==='ok'&&s.down==='ok').length
 return a
},{omitted:{},inferredRooms:0,rooms:0,walked:0,spaceLabels:0,inferredLabels:0,stairs:0,passed:0,joinedStairs:0,joinedPassed:0})
writeFileSync('records/coverage-plain.json',JSON.stringify(coverage,null,1))
console.log(coverage.totals)
