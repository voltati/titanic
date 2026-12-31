// SPDX-License-Identifier: GPL-3.0-or-later
// Report actual triangle extrema and object origins in the exported GLBs. Numbers in feet.
import {parse,walk,triangles,survey} from '../../viewer/glb.mjs'
import {makeShip} from '../lib/ship.js'
import {readFileSync as read, writeFileSync as write, readdirSync} from 'node:fs'
const json=p=>JSON.parse(read(p)),S=makeShip(json('records/datum.json'),json('records/exterior-hull-offsets.json'))
const dir=process.argv[2]||'export/adeck',out='parts/adeck/',ft=.3048,deck=(x,y)=>S.deckZ('A',x,y),round=v=>+v.toFixed(4)
const sheet=[['object','axis or size','source ft','source with page or pixels','error ft','GLB ft','difference ft','conf','independent reading','notes']]
function row(id,axis,val,source,tol,value,grade,second,note=''){
 const diff=val==null?'':round(value-val)
 if(!Number.isFinite(value))throw Error(id+' '+axis)
 if(val!=null&&Math.abs(diff)>tol&&!note)throw Error('Missing explanation for '+id+' '+diff)
 sheet.push([id,axis,val,source,tol,round(value),diff,grade,second||'no second source',note])
}
const files=readdirSync(dir).filter(p=>/^adeck-lounge-.*\.glb$/.test(p)),points=new Map()
const total={full:0,light:0,collision:0}
for(const f of files){
 const path=dir+'/'+f,mode=f.split('-').at(-1).split('.')[0],g=parse(path),s=survey(g)
 total[mode]+=s.triangles
 if(dir==='export/adeck'&&s.ungraded)throw Error('missing grade '+f)
 if(mode!=='full')continue
 walk(g.json,(n,m,e)=>{
  const idx=n.name?.match(/_(\d+)$/)
  if(n.mesh==null||!idx)return
  const x=m[12]/ft,y=-m[14]/ft,z=m[13]/ft-deck(x,y)
  points.set(+idx[1],[x,y,z])
 })
}
console.log(total,'instance origins',points.size)
function limits(rx,room='lounge'){
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 triangles(dir+'/adeck-'+room+'-full.glb',rx,t=>{for(const p of t){
 const [x,y,z]=p.map(v=>v/ft);[x,y,z-deck(x,y)].forEach((q,i)=>{lo[i]=Math.min(lo[i],q);hi[i]=Math.max(hi[i],q)})}})
 return {lo,hi,size:hi.map((x,i)=>x-lo[i])}
}
const floor=limits(/^Carpet/),ceiling=limits(/^White_ceiling_white/),p='The Shipbuilder June 1911 page with figure 80, left column'
console.log('carpet',floor,'ceiling',ceiling)
row('Lounge','length',59,p,.05,floor.size[0],'B','General arrangement adjusted to column lines, X 412.6 and 471.6')
row('Lounge','width across both bays',63,p,.05,floor.size[1],'B',null,'Inside faces at the broadest part of the room')
row('Lounge','upper ceiling',12.25,p,.05,ceiling.hi[2],'B',null,'Over the oval, relative to local deck')
// Welch, at the forward face of the centre port screen. Glass extends behind the shaped frame.
const glass=[],frame=[]
for(const [rx,list] of [[/^Mirrors_/,glass],[/^Mirror_frames_/,frame]]){
 triangles(dir+'/adeck-lounge-full.glb',rx,t=>{for(const pt of t){
  const [x,y,z]=pt.map(v=>v/ft)
  if(x>441.25&&x<441.46&&y< -19)list.push([x,y,z-deck(x,y)])
 }})
}
const maxY=pts=>Math.max(...pts.map(v=>v[1])),minZ=pts=>Math.min(...pts.map(v=>v[2]))
const screenRef='Welch H1546 on screen X441.45. Pier at pixel 3880 corrects Y by -0.124 ft. '
row('Lounge port mirror','inner frame edge Y',-21.457,screenRef+'4385,1859',.18,maxY(frame),'B',null,'Forward face of the port division')
row('Lounge port mirror','glass bottom',3.73,screenRef+'4658,2023',.25,minZ(glass),'B',null,'Glass continues behind approximately 0.21 ft of the frame')
row('Lounge port mirror','outer shoulder height',4.68,screenRef+'4385,1859',.18,minZ(glass.filter(v=>v[1]>maxY(glass)-.025)),'B',null,'Small return between straight stile and swept foot')
const a=json(out+'lounge-build.json'),r=json('records/rooms-lounge.json'),holes=json('records/openings.json').openings.filter(q=>q.id.startsWith('A-lounge-win-'))
const nearest=(x,y,A)=>A.reduce((b,k)=>Math.hypot(x-k[0],y-k[1])<Math.hypot(x-b[0],y-b[1])?k:b)
for(const [i,[name,x,y,z,rot,conf,src]] of a.places.entries()){
 const v=points.get(i)
 if(!v){console.log('no mesh',i,name);continue}
 const id='Lounge '+name+' '+i
 let pl=[],ref=src,tol=null,note='No direct dimension. Origin only, relative to local deck.',grade='D'
 if(name==='Oak column'){
 pl=nearest(x,y,r.geometry[2].positions_corrected);tol=.3;ref='The Shipbuilder figure 80, four square posts. Corrected plan fit';grade='B';note='Centres of the column shafts'
 }else if(name==='Window curtains'){
 const [u,w,k]=nearest(x,y,holes.map(k=>[k.x_ft,k.y_ft,k]))
 pl=[u,w];ref='The Shipbuilder figures 79 and 80, '+k.id+' at the shell';tol=.45;grade='B';note='Exterior aperture to interior curtain axis, separated by the wall and reveal'
 }else if(/settee|table$|table,|chair/i.test(name)){
 const type=/settee/i.test(name)?'settee':/table/i.test(name)?'table':'armchair'
 const [u,w,k]=nearest(x,y,r.furniture.filter(k=>k.type.includes(type)).map(k=>[k.x_ft_corrected,k.y_ft,k]))
 if(Math.hypot(x-u,y-w)<1.5){
 pl=[u,w];tol=.65;grade='B';ref='The Shipbuilder figure 80, '+k.id+' at '+k.px.join(',')+' px';note='Corrected record centre versus second tracing of the same symbol. The printed plan does not resolve upholstery edges.'
 }
 }
 for(const [j,axis] of ['X','Y','height'].entries()){
 const known=pl[j]!=null
 row(id,axis,pl[j]??null,known?ref:src,known?tol:null,v[j],known?grade:'D',null,known?note:'Origin only. No independent dimension for this axis.')
 }
}
const book=limits(/^Bookcase_frames/),electro=limits(/^Electrolier_/,'lounge-seats-mid-2'),dado=limits(/^Oak_dado_rail/)
console.log({book,electro,dado})
for(const [axis,source,actual] of [['width',9.5,book.size[1]],['sill',2.86,book.lo[2]],['head',8.42,book.hi[2]]])
 row('Lounge bookcase',axis,source,'Welch H1546, x 1593 to 2476 y 1446 to 2280 on the five canted planes',.35,actual,'B',null,'Excludes cresting and cupboard base')
row('Lounge electrolier','diameter',6.5,'Welch H1546 x 539 to 1495, y 686 to 1250',.5,electro.size[0],'B',null,'Maximum span over the shades. The ribs are inside that span.')
row('Lounge electrolier','drop',3,'Welch H1546 x 539 to 1495, y 686 to 1250',.4,electro.size[2],'B',null,'Extension below the central oval')
row('Lounge dado','top',3.166,'Welch H1546 y 2112, 1975, 1966 at two screens and the casing',.241,dado.hi[2],'B',null,'Upper lip of profile')
if(dir==='export/adeck'){
 const wall=limits(/^Wall_panelling/,'corridor'),win=[]
 const plan='1911 general arrangement A deck, X340.5 to 412.2, Y10.8 to 16.0'
 for(const [i,n] of ['length','width','height'].entries())
 row('Corridor',n,[71.7,5.2,null][i],plan,i<2?.5:null,wall.size[i],i<2?'B':'D',null,'Inside wall faces. Height is an estimate below the Boat Deck.')
 triangles(dir+'/adeck-corridor-full.glb',/^Window_reveals/,t=>{for(const p of t)win.push(p[0]/ft)})
 const groups=[]
 for(const x of win.sort((a,b)=>a-b)){
 if(!groups.length||x-groups.at(-1).at(-1)>3.6)groups.push([])
 groups.at(-1).push(x)
 }
 if(groups.length!==7)throw Error('window count '+groups.length)
 groups.forEach((g,i)=>row('Corridor window '+(i+1),'X',[347,354.5,364.5,375,383.5,393,401.5][i],'General arrangement A deck, starboard promenade, hull reference centres',.5,(g[0]+g.at(-1))/2,'B'))
 walk(parse(dir+'/adeck-corridor-full.glb').json,(n,m)=>{
 if(!n.name?.startsWith('Ceiling_light_glass_'))return
 const x=m[12]/ft,y=-m[14]/ft
 for(const [i,v] of [x,y,m[13]/ft-deck(x,y)].entries())row(n.name,['X','Y','height'][i],null,'No corridor elevation found in The Shipbuilder',null,v,'D')
 })
}
import {readingLedger} from './measure-reading.mjs'
readingLedger({dir,deck,row,json,limits,nearest})
const quote=s=>'"'+String(s??'').replaceAll('"','""')+'"'
write(out+(dir==='export/adeck'?'measurements':'trial-measurements')+'.csv',sheet.map(r=>r.map(quote).join(',')).join('\n')+'\n')
console.log('rows',sheet.length-1)
