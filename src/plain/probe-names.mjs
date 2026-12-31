// SPDX-License-Identifier: GPL-3.0-or-later
// Reviewed samples on the 172-zone join. Never suppress a different point,
// a missing floor, an unexpected height, or any failure on a walking route.
import {readFileSync} from 'node:fs'
import {ROOT} from './rooms.mjs'
import {edgeY,PLATES,deckHoles} from '../hull/model.mjs'
const key=(kind,id,x,y)=>[kind,id,x,y].join(',')
const known=new Map()
for(const line of readFileSync(ROOT+'src/plain/C-probes-reviewed.csv','utf8').trim().split('\n').slice(1)){
 const [kind,id,X,Y,z,zone,node,h]=line.split(','),x=+X,y=Math.abs(+Y)
 if(!h||kind==='sky')continue
 let part
 if(zone==='stair-BC')part='Grand Staircase treads and rails'
 if(zone==='hull-S3-C'&&kind==='floor'&&Math.abs(+h+.0305)<.002)part='Bare plate at the stair landing'
 if(zone==='hull-S1-C')part=x<133?'Forward well ladder':y<7?'Forward electric winches':Y<0?'Fore ladder at X177':'Forward crane base'
 if(zone==='hull-S6-C')part=x<740?'Angled well ladder':'After electric winch'
 if(zone==='hull-S7-C')part=x>870?null:y>31?'After mooring bitts':'Poop ladder'
 if(zone==='hull-S1-B')part='Foremast'
 if(part)known.set(key(kind,id,x,+Y),{part,zone,h:+h})
}
export function reviewed(id,x,y,kind,h){
 if(!Number.isFinite(h))return null
 // Counter samples hit the shell outside the structural deck edge.
 if(kind==='low'&&id==='C-u252'&&x>870&&Math.abs(y)>edgeY('C',x)&&h<.04)
   return {part:'Stern shell beyond C plate',zone:'hull-S7-C'}
 const old=known.get(key(kind,id,x,y))
 return old&&Math.abs(old.h-h)<.003?old:null
}
const holes=Object.fromEntries(['A','B','C','D','E','F','G','orlop','boat'].map(d=>[d,deckHoles(d)]))
export function opening(d,x,y){
 if(!d)return
 if(!PLATES[d].some(([a,b])=>x>=a&&x<=b)||Math.abs(y)>edgeY(d,x))return 'Open deck beyond '+d+' plating'
 return holes[d].find(h=>x>h.x0&&x<h.x1&&y>(h.f0?h.f0(x):h.b0)&&y<(h.f1?h.f1(x):h.b1))?.id
}
