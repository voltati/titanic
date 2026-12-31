// SPDX-License-Identifier: GPL-3.0-or-later
import {Mesh} from '../lib/panel.js'
import {move,rod,lathe,tube,obox} from '../hull/kit.mjs'
const pi=Math.PI
const source='The Shipbuilder, 1911, Fig 119 and Olympic G10783. Teak. Size, stain, spacing and placement estimated.'
export function furnish({add,full,coll,F,V,side}){
 const library=new Map()
 function item(key,x,y,angle,fn,src=source){
  if(!library.has(key)){
   const M=new Mesh()
   fn(M)
   library.set(key,M)
  }
  add(key+' '+angle.toFixed(3)+' at '+x.toFixed(2)+', '+y.toFixed(2),src,library.get(key),V(x,y),angle)
 }
 function bench(x,y,len,angle=0){
  item('Slatted settee '+len,x,y,angle,M=>{
   const a=len/2-.022
   if(coll){M.box('teak',-a,a,.16,2.1,0,3.18);return}
   // Seat and back are one continuous curved run. Separate spars show daylight.
   const path=[[.17,3.18],[.22,3.03],[.27,2.88],[.31,2.73],[.34,2.58],[.37,2.43],[.38,2.28],[.39,2.13],[.4,1.98],[.42,1.83],[.46,1.68],[.54,1.55],[.66,1.46],[.81,1.425],[.96,1.41],[1.11,1.407],[1.26,1.41],[1.41,1.42],[1.56,1.44],[1.71,1.47],[1.86,1.49],[2.01,1.49],[2.1,1.42]]
   if(full)for(const [i,[v,z]] of path.entries())rod(M,i===0||i===path.length-1?'edge':'teak',[-a,v,z],[a,v,z],i===0?.092:.069,6,1)
   else for(const [i,j] of [[0,10],[10,14],[14,22]]){
    const [u,h]=path[i],[v,k]=path[j]
    M.quad('teak',[[-a,v,k],[a,v,k],[a,u,h],[-a,u,h]])
   }
   M.box('trim',-a,a,1.92,2.12,1.19,1.38)
   M.box('trim',-a,a,.25,.48,1.08,1.45)
   for(const u of [-a+.115,0,a-.115]){
    M.box('teak',u-.085,u+.085,.26,2.04,1.125,1.34)
    if(!full){for(const v of [.34,1.99])rod(M,'teak',[u,v,-.084],[u,v,1.22],.074,4);continue}
    for(const v of [.34,1.99])lathe(M,'teak',[[.045,-.084],[.061,.12],[.052,.4],[.093,.71],[.068,.92],[.115,1.02],[.102,1.22]],7,move([u,v,0]))
    tube(M,'trim',[[u,.15,3.19],[u,.25,2.77],[u,.28,1.89],[u,.37,1.49],[u,.6,1.29],[u,1.99,1.28]],.096,6,1)
    tube(M,'edge',[[u,.27,2.57],[u,.45,2.41],[u,.69,2.3],[u,1.41,2.28],[u,1.91,2.31],[u,2,2.26]],.073,7,1)
    lathe(M,'teak',[[.11,1.49],[.054,1.63],[.088,1.82],[.052,2.11],[.107,2.21],[.069,2.28]],7,move([u,1.93,0]))
   }
  })
 }
 // r9, G10783: the wall seats of the smoking room run without a break, arms at every station, a dark board under them.
 // Stations are [x, y at the wall, unit normal into the room].
 function wallSeat(name,st){
  const M=new Mesh(),path=[[.17,3.18],[.22,3.03],[.27,2.88],[.31,2.73],[.34,2.58],[.37,2.43],[.38,2.28],[.39,2.13],[.4,1.98],[.42,1.83],[.46,1.68],[.54,1.55],[.66,1.46],[.81,1.425],[.96,1.41],[1.11,1.407],[1.26,1.41],[1.41,1.42],[1.56,1.44],[1.71,1.47],[1.86,1.49],[2.01,1.49],[2.1,1.42]]
  const at=([x,y,a,b],v,h,u=0)=>{const X=x+a*v+b*u,Y=y+b*v-a*u;return [X,Y,F(X,Y)+h]}
  for(let i=1;i<st.length;i++){
   const p=st[i-1],q=st[i]
   if(coll){
    const A=[at(p,.1,0),at(p,2.1,0),at(p,2.1,3.18),at(p,.1,3.18)],B=[at(q,.1,0),at(q,2.1,0),at(q,2.1,3.18),at(q,.1,3.18)]
    for(const k of [1,2])M.quad('teak',[A[k],A[(k+1)%4],B[(k+1)%4],B[k]])
    if(i===1)M.quad('teak',A.slice().reverse());if(i===st.length-1)M.quad('teak',B)
    continue
   }
   if(full)for(const [k,[v,h]] of path.entries())rod(M,k===0||k===path.length-1?'edge':'teak',at(p,v,h),at(q,v,h),k===0?.092:.069,5,i===1||i===st.length-1?1:0)
   else for(const [k,j] of [[0,10],[10,14],[14,22]])M.quad('teak',[at(p,...path[k]),at(p,...path[j]),at(q,...path[j]),at(q,...path[k])])
   // board under the seat, against the wall
   M.quad('dark',[at(p,.42,1.4),at(p,.42,-.02),at(q,.42,-.02),at(q,.42,1.4)])
  }
  if(!coll)for(const s of st){
   const P=(u,v,h)=>at(s,v,h,u)
   if(!full){rod(M,'teak',P(0,1.99,-.04),P(0,1.99,1.4),.074,4);continue}
   const bx=(m,v0,v1,h0,h1,w)=>{const q=(v,h)=>[P(-w,v,h),P(w,v,h)],[a,b]=q(v0,h0),[c,d]=q(v1,h0),[e,f]=q(v1,h1),[g,k]=q(v0,h1)
    M.quad(m,[c,d,f,e]);M.quad(m,[a,b,d,c].reverse());M.quad(m,[a,c,e,g]);M.quad(m,[b,k,f,d]);M.quad(m,[g,e,f,k])}
   bx('teak',.26,2.04,1.125,1.34,.085)
   for(const v of [1.99])lathe(M,'teak',[[.045,-.05],[.061,.12],[.052,.4],[.093,.71],[.068,.92],[.115,1.02],[.102,1.22]],7,move(P(0,v,0)))
   tube(M,'trim',[P(0,.15,3.19),P(0,.25,2.77),P(0,.28,1.89),P(0,.37,1.49),P(0,.6,1.29),P(0,1.99,1.28)],.096,6,1)
   tube(M,'edge',[P(0,.27,2.57),P(0,.45,2.41),P(0,.69,2.3),P(0,1.41,2.28),P(0,1.91,2.31),P(0,2,2.26)],.073,7,1)
   lathe(M,'teak',[[.11,1.49],[.054,1.63],[.088,1.82],[.052,2.11],[.107,2.21],[.069,2.28]],7,move(P(0,1.93,0)))
  }
  add(name,'Olympic G10783. Seats without a break along the after wall and the side read. Arm spacing 3.3 ft and hidden parts estimated.',M,undefined,0,{},'C')
 }
 // G10783. The long seats run the full length under a girder. The columns
 // pass through the table between the two backs. Single seats line the walls.
 function island(x0,x1,y,bays){
  const len=x1-x0,x=(x0+x1)/2,dx=len/2+.24
  const M=new Mesh()
  if(coll)M.box('teak',-dx,dx,-2.14,2.14,0,3.2)
  else {
   const path=[[.29,3.14],[.35,3.01],[.4,2.875],[.44,2.74],[.47,2.605],[.5,2.47],[.52,2.335],[.54,2.2],[.56,2.065],[.58,1.93],[.60,1.795],[.64,1.665],[.71,1.55],[.815,1.47],[.945,1.425],[1.08,1.41],[1.215,1.405],[1.35,1.405],[1.485,1.42],[1.62,1.435],[1.755,1.45],[1.89,1.47],[2.025,1.475],[2.14,1.42]]
   // Solid shaped cheeks, sawn to the seat curves. Join the two halves
   // under the flat cap. The post centre is 0.24 ft inside the end.
   for(const end of [-1,1])for(const side of [-1,1]){
    const at=(d,v,h)=>[end*(dx-d),side*v,h]
    const profile=[[0,3.2],[.28,3.2],[.37,3.12],[.47,2.83],[.57,2.35],[.64,1.9],[.7,1.68],[.79,1.55],[.95,1.49],[1.25,1.46],[1.65,1.49],[1.97,1.53],[2.12,1.51],[2.21,1.43],[2.21,1.33]]
    for(let i=1;i<profile.length;i++){
     const [a,b]=profile[i-1],[v,h]=profile[i]
     for(const d of [0,.126]){
      const q=[at(d,a,1.095),at(d,v,1.095),at(d,v,h),at(d,a,b)]
      M.quad('teak',end*side*(d?-1:1)>0?q:q.reverse())
     }
     const q=[at(0,a,b),at(0,v,h),at(.126,v,h),at(.126,a,b)]
     M.quad('edge',end*side>0?q:q.reverse())
    }
    const q=[at(0,0,1.095),at(.126,0,1.095),at(.126,2.21,1.095),at(0,2.21,1.095)]
    M.quad('trim',end*side>0?q:q.reverse())
    const r=[at(0,2.21,1.095),at(.126,2.21,1.095),at(.126,2.21,1.33),at(0,2.21,1.33)]
    M.quad('trim',end*side>0?r:r.reverse())
   }
   for(const sg of [-1,1]){
    if(full)for(const [v,h]of path)rod(M,'teak',[-dx+.10,sg*v,h],[dx-.10,sg*v,h],.059,7)
    else for(const [i,j] of [[0,10],[10,14],[14,23]]){
     const [u,h]=path[i],[v,k]=path[j],q=[[-dx,u*sg,h],[-dx,v*sg,k],[dx,v*sg,k],[dx,u*sg,h]]
     M.quad('teak',sg<0?q:q.reverse())
    }
    rod(M,'edge',[-dx+.11,sg*2.12,1.33],[dx-.11,sg*2.12,1.33],.14,full?10:4)
    for(let i=0;i<=2*bays;i++){
     const u=-len/2+i*len/(2*bays)
     const P=(d,v,h)=>[u+d,v*sg,h]
     if(!full){rod(M,'teak',P(0,2,-.02),P(0,2,1.38),.09,4);continue}
     M.box('trim',u-.08,u+.08,...[sg*.38,sg*2.14].sort((a,b)=>a-b),1.16,1.36)
     lathe(M,'teak',[[.06,-.024],[.072,.09],[.052,.4],[.093,.71],[.068,.92],[.115,1.02],[.102,1.22]],8,move(P(0,2.02,0)))
     tube(M,'trim',[P(0,.27,3.14),P(0,.39,2.64),P(0,.47,1.76),P(0,.55,1.41),P(0,1.1,1.29)],.083,6)
     const arm=[[.48,2.58],[.59,2.45],[.8,2.32],[1.08,2.25],[1.42,2.24],[1.89,2.27],[2.03,2.24],[2.075,2.18]]
     for(let j=1;j<arm.length;j++){
      const section=([v,h])=>[P(-.102,v,h-.072),P(.102,v,h-.072),P(.102,v,h+.072),P(-.102,v,h+.072)]
      const a=section(arm[j-1]),b=section(arm[j])
      for(let k=0;k<4;k++){
       const q=[a[k],b[k],b[(k+1)%4],a[(k+1)%4]]
       M.quad('edge',sg>0?q:q.reverse())
      }
     }
     rod(M,'edge',P(-.106,1.99,2.19),P(.106,1.99,2.19),.092,8,1)
     lathe(M,'teak',[[.108,1.45],[.054,1.63],[.088,1.82],[.052,2.07],[.107,2.19]],7,move(P(0,1.97,0)))
    }
   }
   // The two cap strips leave a bore about each stanchion.
   for(const k of [-1,1])M.box('edge',-dx+.124,dx-.124,...[k*.113,k*.293].sort((a,b)=>a-b),3.094,3.2)
   for(let j=0;j<bays;j++){
    const u=-len/2+j*len/bays
    M.box('edge',u+.113,u+len/bays-.113,-.113,.113,3.094,3.2)
   }
  }
  for(const p of Object.values(M.parts))for(let j=0;j<p.pos.length;j+=3)p.pos[j+2]+=F(x+p.pos[j],y+p.pos[j+1])-F(x,y)
  add('Double settee '+len.toFixed(3)+' at '+x.toFixed(2)+', '+y.toFixed(2),source,M,V(x,y))
 }
 island(796.31,806.697,17.745,2)
 island(797.342,820.361,-22.222,3)
 island(805.015,820.361,-5.862,2)
 for(const [x,y,a,l] of [[826.9,11.24,pi/2,6.6],[826.7,17.84,pi/2,6.6],[826.5,24.44,pi/2,6.6],[826.4,31.04,pi/2,6.0]])bench(x,y,l,a)
  {const n=9,a=-33.9,b=-2.85;wallSeat('Wall seat along the after wall',Array.from({length:n+1},(_,i)=>[827.99,a+(b-a)*i/n,-1,0]))
  const xs=Array.from({length:11},(_,i)=>793.5+3.27*i-(i===10?.5:0)),y=x=>-(side(x,F(x,36))-.33)
  wallSeat('Wall seat along the port side',xs.map(x=>{const t=(y(x+.5)-y(x-.5)),l=Math.hypot(1,t);return [x,y(x),-t/l,1/l]}))}
 for(const sg of [1])for(const x of [797,803.6,810.2,816.8,822.06]){
  const y=sg*(side(x,F(x,36))-.33)
  bench(x,y,x>820?3.9:6.6,(sg>0?pi:0)-sg*.128)
 }
 function chair(x,y,a){
  item('Teak armchair',x,y,a,M=>{
   if(coll){M.box('teak',-.85,.85,-.83,.82,0,2.77);return}
   // G10783. A broad dished seat and square splayed legs. Each section
   // of the low continuous bow has a flat inner face and a rounded edge.
   lathe(M,'teak',[[0,1.255],[.77,1.225],[.825,1.265],[.85,1.36],[.84,1.47],[.805,1.51],[.61,1.49],[.36,1.443],[0,1.426]],full?12:8,p=>p,.97)
   function stick(a,b,w,d,mat='teak'){
    const end=([x,y,z])=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+u,y+v,z])
    const A=end(a),B=end(b)
    for(let i=0;i<4;i++)M.quad(mat,[A[i],A[(i+1)%4],B[(i+1)%4],B[i]])
   }
   for(const i of [-1,1])for(const j of [-1,1]){
    // r9: square legs that sweep out to the foot, a crossed stretcher with a turned knob
    if(!full)stick([.7*i,.7*j,-.027],[.48*i,.46*j,1.32],.063,.059)
    else{
     const leg=[[.72,-.027],[.62,.22],[.55,.55],[.51,.95],[.49,1.32]]
     for(let q=1;q<leg.length;q++)stick([leg[q-1][0]*i,leg[q-1][0]*j,leg[q-1][1]],[leg[q][0]*i,leg[q][0]*j,leg[q][1]],.068,.064)
     rod(M,'trim',[.575*i,.575*j,.43],[0,0,.43],.052,5)
    }
   }
   if(!full){M.box('trim',-.64,.64,-.77,-.65,1.39,2.73);return}
   lathe(M,'edge',[[.05,.36],[.1,.41],[.1,.47],[.045,.52],[.075,.58],[.045,.64],[0,.66]],8)
   const curve=[]
   for(let i=0;i<=10;i++){
    const t=pi*i/10,ct=Math.cos(t),st=Math.sin(t)
    curve.push([-.837*ct,-.827*st,2.3+.1*st**3,-ct,-st])
   }
   for(const sg of [-1,1]){
    const bend=[[.838,.72,2.295,1,0],[.838,.54,2.302,1,0],[.84,.23,2.32,1,0]].map(([u,v,h])=>[sg*u,v,h,sg,0])
    if(sg<0)curve.unshift(...bend)
    else curve.push(...bend.reverse())
    rod(M,'edge',[sg*.745,.712,2.238],[sg*.93,.712,2.238],.099,8,1)
    // r9: S shaped arm support
    const S=[[.62,.42,1.45],[.72,.33,1.62],[.78,.3,1.8],[.8,.36,1.98],[.82,.47,2.12],[.84,.52,2.28]]
    for(let q=1;q<S.length;q++)stick([sg*S[q-1][0],S[q-1][1],S[q-1][2]],[sg*S[q][0],S[q][1],S[q][2]],.058,.1)
   }
   const section=([x,y,z,c,s])=>[[-.077,-.07],[.077,-.07],[.091,.033],[.066,.084],[-.066,.084],[-.091,.033]].map(([r,h])=>[x+r*c,y+r*s,z+h])
   for(let i=1;i<curve.length;i++){
    const p=section(curve[i-1]),q=section(curve[i])
    for(let j=0;j<p.length;j++)M.quad('edge',[p[j],q[j],q[(j+1)%6],p[(j+1)%6]])
   }
   // r9: deep solid crest over the back, leaning out, with a rolled top edge and scrolls at its two ends
   const crest=[]
   for(let i=0;i<=8;i++){
    const t=pi*(3+i*1.25)/16,c=-Math.cos(t),s=-Math.sin(t),h=2.36+.1*Math.sin(t)**3,k=i%8===0?.24:i===1||i===7?.34:.38
    crest.push({lo:[.8*c,.79*s,h],hi:[.88*c,.87*s,h+k],lo2:[.87*c,.86*s,h],hi2:[.94*c,.93*s,h+k]})
   }
   for(let i=1;i<crest.length;i++){
    const a=crest[i-1],b=crest[i]
    M.quad('edge',[a.lo2,b.lo2,b.hi2,a.hi2]);M.quad('edge',[b.lo,a.lo,a.hi,b.hi]);M.quad('edge',[a.hi2,b.hi2,b.hi,a.hi])
   }
   for(const [e,f] of [[crest[0],0],[crest.at(-1),1]]){
    const q=[e.lo,e.lo2,e.hi2,e.hi];M.quad('edge',f?q.reverse():q)
    rod(M,'edge',e.lo.map((v,i)=>v+(e.hi[i]-v)*.55),e.lo2.map((v,i)=>v+(e.hi2[i]-v)*.55),.11,8,1)
   }
   tube(M,'edge',crest.map(e=>e.hi2.map((v,i)=>i<2?v*1.01:v-.02)),.055,5,1)
   for(let i=2;i<=14;i+=2){
    const t=pi*i/16,c=-Math.cos(t),s=-Math.sin(t),h=2.3+.1*Math.sin(t)**3
    const base=move([0,0,0],Math.atan2(s,c)),w=i===2||i===14?.098:.058
    const A=(r,z)=>[[-.036,-w],[.036,-w],[.036,w],[-.036,w]].map(([u,v])=>base([r+u,v,z]))
    const a=A(.688,1.42),b=A(.835,h-.045)
    for(let j=0;j<4;j++)M.quad('trim',[a[j],a[(j+1)%4],b[(j+1)%4],b[j]])
   }
  })
 }
 function table(x,y,angles,water=false){
  item('Square table',x,y,0,M=>{
   if(coll){M.box('teak',-1.42,1.42,-1.34,1.34,0,2.54);return}
   // r9: thick top with a bevelled under edge, an apron, a turned pedestal and four small curved feet
   M.box('teak',-1.42,1.42,-1.34,1.34,2.43,2.545,'b')
   {const o=[[-1.42,-1.34],[1.42,-1.34],[1.42,1.34],[-1.42,1.34]]
    for(let i=0;i<4;i++){const j=(i+1)%4,q=([x,y],k,z)=>[x*k,y*k,z];M.quad('edge',[q(o[i],.93,2.34),q(o[j],.93,2.34),q(o[j],1,2.43),q(o[i],1,2.43)])}
    M.quad('edge',o.map(([x,y])=>[x*.93,y*.93,2.34]).reverse())}
   M.box('teak',-1.1,1.1,-1.02,1.02,2.06,2.345,'t')
   if(!full){rod(M,'trim',[0,0,-.013],[0,0,2.4],.16,6);return}
   lathe(M,'trim',[[0,.2],[.2,.22],[.25,.32],[.2,.44],[.12,.52],[.17,.66],[.2,.85],[.15,1.15],[.105,1.45],[.16,1.55],[.105,1.65],[.17,1.88],[.28,2.06]],8)
   for(const a of [0,pi/2,pi,3*pi/2]){
    const at=move([0,0,0],a),foot=[[.12,.36,.09],[.4,.36,.085],[.62,.25,.08],[.8,.08,.075],[.92,.045,.075]]
    for(let i=1;i<foot.length;i++){
     const c=([x,z,h])=>[[x,-.07,z-h],[x,.07,z-h],[x,.07,z+h*.8],[x,-.07,z+h*.8]].map(at),A=c(foot[i-1]),B=c(foot[i])
     for(let k=0;k<4;k++)M.quad('teak',[A[k],B[k],B[(k+1)%4],A[(k+1)%4]].reverse())
     if(i===foot.length-1)M.quad('teak',B)
    }
   }
  })
  for(const a of angles){const r=a===2.10?2.78:2.42;chair(x+r*Math.cos(a),y+r*Math.sin(a),a+pi/2)}
  if(water&&full)item('Water service',x,y,0,M=>{
   lathe(M,'clearInterior',[[.19,2.55],[.21,2.63],[.19,3],[.071,3.17],[.082,3.32],[.125,3.35]],10)
   for(const v of [-.57,.57])lathe(M,'clearInterior',[[.1,2.55],[.14,2.91],[.127,2.91]],8,move([0,v,0]))
  },'Olympic G10783. Carafes and tumblers visible. Placement aboard Titanic unconfirmed.')
 }
 table(802.81,-32.66,[2.10,0],true)
 table(810.94,-32.38,[pi,pi/2],true)
 table(817.06,-31.03,[pi/2,0],true)
 table(806.26,-26.62,[0,pi],true)
 table(805.45,-18.2,[pi,0],true)
 table(808.61,-12.47,[pi,0],true)
 table(817.9,-15.86,[pi,0])
 table(802.4,23.05,[0,pi])
 table(812.2,22.9,[0,pi,pi/2,-pi/2])
 table(812.2,32.1,[pi,0,-pi/2])
 table(820.9,14.4,[pi,pi/2,-pi/2])
 item('Upright piano',791.49,19.05,0,M=>{
  M.box('dark',0,1.1,-2.45,2.45,0,4.35)
  M.box('teak',1.09,2.05,-2.45,2.45,2.19,2.45)
  if(!full)return
  M.box('trim',-.04,1.18,-2.5,2.5,4.31,4.4)
  M.box('teak',1.1,1.17,-2.3,2.3,2.73,4.11)
  M.box('pine',1.36,2.01,-2.2,2.2,2.45,2.54)
  for(const y of [-2.32,2.32])M.box('dark',1.68,1.98,y-.105,y+.105,-.039,2.24)
 },'Rebekah Maxner, Third Class piano, 2012. Forward wall. Dimensions and case unknown.')
}
