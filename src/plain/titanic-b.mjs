// SPDX-License-Identifier: GPL-3.0-or-later
// BEV reconstruction reproduced in Chirnside, B deck enclosure article p3, 5836 by 1087.
// Coordinates are individual readings in pixels. Straightened, port at top.
// Fit to common transverse walls, not to the Olympic cabin arrangement.
import {trace} from './rect.mjs'
import {writeFileSync} from 'node:fs'
const anchors=[[925,647.9],[1389,602.9],[2006,540.3],[4075,341.6],[3580,390],[5275,222]]
const avg=f=>anchors.reduce((s,p)=>s+f(...p),0)/anchors.length
const u=avg(x=>x),v=avg((x,y)=>y),scale=avg((x,y)=>(x-u)*(y-v))/avg(x=>(x-u)**2)
// The aft face of the fan trunk bounds the stewards' stair in both plans.
// Interpolate its registration correction to zero at the next control on either side.
const fit=x=>v+scale*(x-u)
const X=x=>fit(x)+(501.7-fit(2407))*Math.max(0,Math.min((x-2006)/401,(3580-x)/1173)),Y=y=>(537.5-y)*scale
const residuals=anchors.map(([x,f])=>X(x)-f)
const boxes=[], add=(...a)=>boxes.push(a),pass='passage',solid='casing'
add(36,310,435,640,'Second class after stair','stair')
add((721-v)/scale+u,925,92,983,'Second class promenade',pass)
add(310,435,286,385,'Smoking room bar')
add(310,435,690,787,'Smoking room lavatory')
add(435,740,218,857,'Second class smoking room')
add(740,925,253,822,'Second class forward entrance',pass)
add(925,1389,72,822,'A la Carte Restaurant')
add(925,1794,822,1002,'Cafe Parisien')
add(1389,1512,72,435,'Restaurant pantry')
add(1389,1512,435,640,'Turbine casing',solid)
add(1512,1698,72,665,'Galley')
add(1512,1636,72,163,'Scullery')
add(1636,1698,72,150,"Chef's office")
add(1512,1605,163,260,'Confectionery')
add(1698,1794,72,187,"Butcher's larder")
add(1698,1794,187,250,'Fish store')
add(1389,1698,640,822,'Restaurant service passage',pass)
add(1420,1483,645,750,'Restaurant office')
add(1512,1575,645,758,'Still room')
add(1636,1698,645,758,'Glass pantry')
add(1698,2069,250,825,'Restaurant reception',pass)
add(1794,2069,75,250,'Aft cabin lobby',pass)
add(1794,2069,825,1000,'Aft cabin lobby starboard',pass)
add(2069,5645,75,1000,'First class corridors and entrances',pass)
add(2037,2315,435,640,'Reciprocating engine casing',solid)
add(2407,2884,435,640,'Boiler casing and fan trunks, aft',solid)
add(3593,4073,435,640,'Boiler casing and fan trunks, amidships',solid)
add(4798,5275,435,640,'Boiler casing and fan trunks, forward',solid)
add(4075,4411,75,256,'First class entrance port',pass)
add(4075,4411,819,1000,'First class entrance starboard',pass)

for(const s of [0,1]){
 const room=(x,b,y,d,n,k)=>add(x,b,s?1075-d:y,s?1075-y:d,typeof n==='number'?'B'+(n-s):n,k)
 room(1794,1883,75,250,98)
 room(1883,1975,75,205,96)
 room(1975,2069,75,213,94)
 for(const [a,b,n,c] of [[2069,2191,90,2161],[2345,2469,84,2438],[2592,2716,78,2685],[2839,2961,72,2932],[3085,3208,66,3178],[3332,3455,60,3425]]){
  room(a,b,75,256,n);room(a,c,256,291,'Wardrobe');room(a,c,291,386,n+2)
 }
 for(const [a,b,n,c,e,rev] of [[2191,2311,88,2285,2253,0],[2469,2592,82,2563,2499,1],[2716,2839,76,2809,2778,0],[2961,3085,70,3056,3023,0],[3208,3332,64,3303,3270,0],[3455,3580,58,3548,3486,1]]){
  room(a,b,75,256,n);room(a,c,256,291,'Wardrobe')
  room(a,c,291,335,'Cabin lobby',pass)
  room(a,e,rev?335:318,386,rev?'WC':'Bath')
  room(e,c,rev?318:335,386,rev?'Bath':'WC')
 }
 room(3580,4075,75,219,'Private promenade')
 room(3580,3702,219,386,56)
 room(3702,3795,219,386,'Suite lobby',pass)
 room(3702,3748,219,263,'Wardrobe');room(3748,3795,219,263,'Wardrobe')
 room(3702,3765,294,386,'Private bath');room(3765,3795,317,386,'WC')
 room(3795,3918,219,386,54);room(3918,4075,219,386,'Sitting room B'+(52-s))
 room(4411,4504,75,212,s?50:48);room(4411,4504,212,344,s?48:46)
 room(4536,4628,75,212,s?46:44);room(4536,4659,212,344,s?44:42)
 room(4597,4659,344,387,'Wardrobe')
 for(const [a,b,c,n] of [[4692,4721,4813,40],[4844,4844,4936,34],[4967,4998,5090,28],[5121,5121,5214,22],[5244,5275,5395,16]]){
  room(b,c,75,214,n)
  room(a,b===5275?5368:c,214,302,n-2);room(a,b===5275?5368:c,302,387,n-4)
 }
 room(5395,5491,221,308,10);room(5395,5522,308,387,8)
 room(5522,5645,221,317,6);room(5553,5645,317,387,4)
 room(5522,5645,435,537.5,2)
 room(3030,3124,435,537.5,'Bath')
 room(3124,3240,435,537.5,100);room(3271,3387,435,537.5,102)
 room(3387,3456,435,537.5,s?'Linen':'Bath')
 room(3487,3593,435,537.5,s?'Pantry':'Stewardesses')
 room(4597,4661,435,501,'Bath');room(4597,4661,501,537.5,'Bath')
 room(4690,4798,435,506,s?40:50);room(4690,4798,506,537.5,'Dressing room')
 room(5430,5491,435,502,'Bath');room(5430,5491,502,537.5,'Bath')
 room(2884,3024,435,537.5,s?'Ladies lavatory':'Gentlemen lavatory')
 room(5275,5398,435,537.5,s?'Ladies lavatory':'Gentlemen lavatory')
}
// The deck outside the set-back forward front is open to the ladders.
// Stop the cabin floor at the house line instead of extending it over their feet.
for(const [a,b] of [[75,221],[854,1000]])add(5395,5645,a,b,'Outside forward house','exterior')
const t=trace('B',boxes,X,Y)
// Opening centres read on the port side, reflected locations on starboard remain D.
function mark(x,y,axis,side){
 const p=[X(x),Y(y)]
 const arc=t.arcs.findIndex(a=>{const [m,n]=a.i.map(i=>t.pts[i]);return Math.abs(m[axis]-p[axis])<.01&&m[axis]===n[axis]&&m[1-axis]<p[1-axis]&&n[1-axis]>p[1-axis]})
 if(arc<0)throw Error([x,y])
 const a=t.arcs[arc],[m,n]=a.i.map(i=>t.pts[i])
 t.doors.push({arc,seg:0,t:(p[1-axis]-m[1-axis])/(n[1-axis]-m[1-axis]),w:2,hinge:0,into:t.names[a[side]].id})
}
for(const [x,y] of [[391,690],[391,385],[5380,214],[1925,250],[1962,205],[2053,213],[3689,386],[3894,386],[3966,386],[3994,219]])mark(x,y,1,'r')
for(const [x,y] of [[740,416],[740,659],[5395,280],[5395,353],[5522,300],[5553,357]])mark(x,y,0,'r')
for(const x of [2345,2592,2839,3085,3332,3455])mark(x,199,0,'r')
for(const x of [2438,2685,2932,3178,3425])mark(x,354,0,'l')
for(const x of [4504,4536,4813,4844,5090,5121])for(const y of [177,299])mark(x,y,0,[4504,4813,5090].includes(x)?'l':'r')
t.calibration={anchors,scale,u,v,residuals,error:Math.max(...residuals.map(Math.abs))+.3}
writeFileSync('parts/plain/trace-B.json',JSON.stringify(t))
console.log(t.calibration)
