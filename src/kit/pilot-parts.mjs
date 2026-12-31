// SPDX-License-Identifier: GPL-3.0-or-later
// Private C pilot. The parts are shared by identifier. No vertex scaling at placement.
import {P,S} from './registry.mjs'
import {Part,rect,cr,rrect,swap,arc} from './core.mjs'
import {drape,soft,URN,hook} from './hard.mjs'
import {dressing,chair,lamp} from './first.mjs'
import {bell} from './fit.mjs'
import {MATS} from './materials.mjs'
const W='mahogany',pic=S.f111,plan=S.f106
MATS.silk.emissive=[.045,.031,.013]
MATS.mahogany.rough=.52
const def=(k,label,src,col,f,extra={})=>{
 P[k]={label,src,conf:'B',col,f,...extra}
}
function bed(p,L,B){
 const light=p.li,h=3.49,r=.074
 for(const [x,z] of [[r,h],[L-r,2.52]]){
  for(const y of [r,B-r]){
   p.box(W,x-r,x+r,y-r,y+r,.015,z,.005)
   if(!light)p.turn(W,URN,x,y,z,12)
  }
  const bar=(a,b)=>p.box(W,x-.04,x+.04,2*r,B-2*r,a,b,0)
  if(light){bar(1.38,z-.08);continue}
  bar(z-.30,z-.23);bar(z-.78,z-.71);bar(1.37,1.52)
  for(let i=1;i<8;i++){
   const y=2*r+(B-4*r)*i/8
   p.box(W,x-.02,x+.02,y-.021,y+.021,1.5,z-.74,0)
  }
  for(let i=0;i<3;i++){
   const a=2*r+(B-4*r)*i/3,b=a+(B-4*r)/3
   if(i)p.box(W,x-.025,x+.025,a-.026,a+.026,z-.74,z-.27,0)
   for(const s of [-1,1])p.tube(W,[[x,a,z-.505-.21*s],[x,b,z-.505+.21*s]],.02,7,{normal:[1,0,0]})
   p.plate(W,arc((a+b)/2,z-.505,.096,0,337.5,15,.058),-.034,.034,swap.yz(x),0)
  }
 }
 for(const y of [.04,B-.115]){
  const rail=[[.148,1.41],[L-.148,1.41],[L-.148,2.02],...cr([[2.31,2.02],[1.84,2.06],[1.55,2.16],[1.38,2.39],[1.21,2.56],[.97,2.61],[.148,2.61]],light?1:4)]
  p.plate(W,rail,0,.074,swap.xz(y),.009)
 }
 p.box('ticking',.15,L-.15,.09,B-.09,1.41,1.92,0)
 if(light){
  p.box('cream',.17,L-.17,.13,B-.13,1.92,2.04,0)
  p.box('white',.18,1.55,.21,B-.21,2.04,2.52,0)
  p.box('cork',.15,L-.15,B-.09,B-.08,.09,1.44,0)
  return
 }

 soft(p,'white',.16,1.59,.18,B-.18,1.98,2.61,{n:12,k:28,e:.5,v:.7,sag:.21,rip:.009})
 soft(p,'cream',.14,L-.14,.10,B-.10,1.82,2.1,{n:10,k:32,e:.23,v:.4,sag:.08,rip:.004})
 soft(p,'white',1.45,2.1,.105,B-.105,2.05,2.15,{n:6,k:24,e:.36,v:.6,sag:.18})
 drape(p,'cork',[[.16,B-.09],[L-.16,B-.09]],1.44,.08,{seed:.3,wave:.29,amp:.067,rows:4,flip:true})
}
for(const [id,L] of [['inner',6.25],['outer',6.50]]){
 const k='cot-'+id, B=2.60
 def(k,'Lattice bed and linen',pic+'. Length from the bed symbol in Fig 106. Width uncertain. Colour unknown.',
  [[0,L,0,B,0,2.06],[0,.15,0,B,2.06,3.72],[L-.15,L,0,B,2.06,2.79],[.14,1.6,0,B,2.06,2.62]],p=>bed(p,L,B))
 P[k+'-m']={...P[k],mirror:k,col:P[k].col.map(([a,b,...rest])=>[-b,-a,...rest])}
}
def('pilot-pullman','Folded upper berth',plan+'. '+S.f109,[[0,6.25,0,.6,5.15,7.50]],p=>{
 p.box(W,0,6.25,0,.53,5.15,7.36)
 for(let i=0;i<3;i++)p.frame(W,rect(.16+2*i,2+2*i,.16,2.05),[[0,0],[.025,.04],[.06,0]],(a,b,c)=>[a,.53+c,b+5.15],[0,1,0])
})
def('pilot-wardrobe','Wardrobe',plan+'. Crown and end panel in '+pic,[[ -1.02,1.02,0,2.08,0,6.8]],p=>{
 p.box(W,-.91,.91,0,1.96,.14,6.54)
 p.box(W,-.94,.94,0,1.99,0,.23)
 p.box(W,-.86,.86,1.96,2.005,.34,6.47)
 const profile=[[0,0],[.008,.025],[.025,.033],[.04,0]]
 for(const side of [-1,1])p.frame(W,rect(.17,1.76,.69,6.18),profile,swap.yz(.91*side,side),[side,0,0])
 p.frame(W,rect(-.65,.65,.78,6.16),profile,swap.xz(2.005),[0,1,0])
 const section=p.li?[[.91,6.53],[1.02,6.8]]:[[.91,6.53],[.94,6.56],[.955,6.63],[1,6.7],[1.02,6.72],[1.02,6.8]]
 p.skin(W,section.map(([x,h])=>[[-x,0,h],[x,0,h],[x,1.06+x,h],[-x,1.06+x,h]]),{closeJ:true,caps:1})
})
def('pilot-dresser','Dressing table and mirror',pic,[[-1.35,1.35,0,1.55,0,3.42],[-1.04,1.04,0,.33,3.42,6.06]],p=>{
 if(!p.li){
  // The measured table has a shorter straight section in its legs.
  // Lower the drawer cases with it and extend the mirror stiles to the same top.
  p.at(([x,y,z])=>[x,y,z-.175*Math.max(0,Math.min(1,(z-.15)/.9,(5.5-z)/1.4))],()=>dressing(p))
  return
 }
 for(const x of [-1.17,1.17])for(const y of [.1,1.39])p.box(W,x-.07,x+.07,y-.07,y+.07,0,2.285)
 p.box(W,-1.34,1.34,0,1.53,1.765,2.325)
 p.box(W,-1.19,1.19,0,.63,2.325,3.235)
 p.box(W,-.92,.92,.05,.17,3.235,6.06)
 p.box('mirror',-.62,.62,.17,.18,3.56,5.8)
})
def('pilot-chair','Cane chair with crossed back',pic,P['chair-lattice'].col,p=>chair(p))
def('pilot-lamp','Table lamp with pleated shade',pic,[],p=>{
 if(!p.li){lamp(p);return}
 p.box('cream',-.17,.17,-.17,.17,0,.07)
 p.turn('cream',[[.11,.07],[.055,.3],[.045,1.05]],0,0,0,12)
 p.turn('silk',[[.32,1],[.22,1.24],[.085,1.38]],0,0,0,26,{open:true})
},{light:[0,0,1.15,5]})
def('pilot-wash','Closed washstand',plan+'. WB on the aft wall. The closed form and finish are uncertain.',[[-1.24,1.24,0,.83,0,3.62]],p=>{
 p.box(W,-1.22,1.22,0,.78,0,3.55)
 p.box(W,-1.24,1.24,0,.83,3.55,3.62)
 p.box(W,-1.15,1.15,.78,.81,1.54,3.4)
},{conf:'D'})
export function relief(p,X,Y){
 const profile=[[0,0],[.014,.016],[.036,.016],[.058,0]]
 const plane=(u,h,t)=>[X+.004+t,u,h]
 const band=(l,r,b,t)=>p.frame('enamel',rrect(l,r,b,t,.065,3),profile,plane,[1,0,0])
 if(!p.li){
  for(const [a,b] of [[32.24,33.60],[33.83,34.86],[35.33,36.57],[36.79,37.78],[38.01,38.8],[41.55,42.59]]){
   band(a,b,1.1,7.02);band(a,b,.44,.94)
  }
  band(Y+.18,Y+2.07,6.71,7.36)
  p.at(([a,b,c])=>[X+.008+b,34.30+a,4.31+c],()=>bell(p))
  p.at(([a,b,c])=>[X+.008+b,38.2+a,5.55+c],()=>hook(p,'nickel','triple'))
 }
 p.mould('enamel',[X+.008,44.02,7.38],[X+.008,32.04,7.38],[[0,0],[.035,.015],[.04,.045],[.07,.08],[.10,.09],[.12,.17],[.17,.23],[.18,.27],[.21,.28],[.22,.31],[0,.31],[0,0]])
}
