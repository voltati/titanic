// SPDX-License-Identifier: GPL-3.0-or-later
// PLAN-D, fittings only. The shared plain rooms supply every architectural surface.
import {J,mat,zone,TAU,sin,cos} from './ddeck/common.js';
await ba.session.reset({width:1400,height:960,fps:24});
const Z=zone('ddeck-galley'),plan=J('parts/ddeck/galley/fittings.json');
const GA='The Shipbuilder, June 1911, D deck general arrangement of Olympic and Titanic';
const SB='The Shipbuilder, June 1911, account of the kitchens of Olympic and Titanic, pages 103 and 104';
const est='. Form, material and position estimated. No Wilson outfit drawing found';
for(const [id,rgb,metal,rough] of [
 ['iron',[64,64,61],.64,.52],['sheet',[163,161,151],.56,.43],['grate',[42,41,38],.32,.68],
 ['silver',[202,202,198],.8,.31],['board',[187,144,92],0,.69],['paint',[219,215,198],0,.59]
])mat(id,rgb,rough,{metal,conf:'D',src:SB+est});
const sym=[-1,1];
function fitting(t,light){
 const {kind:k,count,L,W,H}=t,a=L/2,b=W/2,parts=[];
 const mesh=(m,build)=>parts.push([m,build]);
 const pot=(q,x,y,r,h,z=0)=>{
  const n=light?12:32;
  q.lathe(light?[[.82*r,z],[r,z+h*.22],[r,z+h]]:[[.78*r,z],[.88*r,z+.04],[.97*r,z+.17],[r,z+.36],[r,z+h-.11],[r+.04,z+h-.1],[r+.04,z+h-.04],[r,z+h],[r*.86,z+h+.035],[.15,z+h+.11]],[x,y,0],n);
  for(const [rad,ht,sg]of [[r*.78,z,-1],[light?r:.15,z+h+(light?0:.11),1]]){
   const f=q.fs.length;q.poly(Array.from({length:n},(_,i)=>[x+rad*cos(i*TAU/n),y+rad*sin(i*TAU/n),ht]));q.face_to(f,[0,0,sg]);
  }
  if(!light)q.tube([[x-.22,y,z+h+.085],[x-.22,y,z+h+.215],[x+.22,y,z+h+.215],[x+.22,y,z+h+.085]],.038,10,{normal:[0,1,0]});
 };
 const feet=(q,top,w=.15)=>{
  for(const u of sym)for(const v of sym){
   const x=(a-.22)*u,y=(b-.22)*v;
   q.box(x-w/2,x+w/2,y-w/2,y+w/2,.006,top);
   if(!light)q.box(x-w*.74,x+w*.74,y-w*.74,y+w*.74,.001,.085);
  }
 };
 const pan=(q,x0,x1,y0,y1,z,depth)=>{
  const r=.055;
  q.box(x0,x1,y0,y1,z-depth,z-depth+r);
  for(const y of [y0,y1-r])q.box(x0,x1,y,y+r,z-depth+r,z);
  for(const x of [x0,x1-r])q.box(x,x+r,y0+r,y1-r,z-depth+r,z);
 };
 // A separate front and pull for each oven. Count the fronts in the exported GLB.
 const doors=(q,side,n,z0,z1)=>{
  const pitch=(L-.36)/n;
  for(let i=0;i<n;i++){
   const x=-a+.18+pitch*(i+.5),w=pitch*.5-.1;
   const box=(x0,x1,d0,d1,lo,hi)=>q.box(x0,x1,side*b+(side>0?d0:-d1),side*b+(side>0?d1:-d0),lo,hi);
   box(x-w,x+w,-.17,-.095,z0,z1);
   if(light)continue;
   box(x-w+.09,x+w-.09,-.095,-.074,z0+.1,z1-.1);
   for(const z of [z0+.19,z1-.25])box(x-w-.05,x-w+.21,-.095,-.03,z,z+.09);
   const y=side*(b-.088),z=z1-.26,r=Math.min(.57,w*.56);
   q.tube([[x-r,y,z],[x-r,side*b,z],[x+r,side*b,z],[x+r,y,z]],.035,10,{normal:[0,0,1]});
  }
 };
 const table=(q,h,thick=.16)=>{
  feet(q,h-thick);q.box(-a,a,-b,b,h-thick,h);
  if(!light)for(const v of sym)q.box(-a+.2,a-.2,v*(b-.2)-.05,v*(b-.2)+.05,h-thick-.25,h-thick);
 };
 if(k==='range'){
  mesh('iron',q=>{
   q.box(-a+.06,a-.06,-b+.17,b-.17,.13,H-.16);
   q.box(-a+.16,a-.16,-b+.2,b-.2,0,.13);
   if(!light)for(const s of sym)q.box(-a,a,s*(b-.13)-.04,s*(b-.13)+.04,H-.33,H-.23);
  });
  mesh('sheet',q=>{doors(q,-1,5,.43,H-.46);doors(q,1,count-5,.43,H-.46);});
  mesh('grate',q=>q.box(-a,a,-b,b,H-.16,H));
 }else if(['water tube oven','hot closet','steam oven','roaster','cupboard'].includes(k)){
  const oven=k.includes('oven')||k==='roaster';
  mesh(oven?'iron':'paint',q=>{q.box(-a,a,-b,b-.17,.12,H-.14);q.box(-a+.13,a-.13,-b+.13,b-.25,0,.12);q.box(-a,a,-b,b,H-.14,H);});
  mesh(oven?'sheet':'iron',q=>doors(q,1,oven?1:Math.max(1,Math.round(L/2.5)),.31,H-.3));
 }else if(k==='silver grill'){
  mesh('iron',q=>{feet(q,H-.6);q.box(-a,a,-b,b,H-.6,H-.16);});
  mesh('silver',q=>{
   for(const y of [-b,b-.09])q.box(-a,a,y,y+.09,H-.16,H-.07);
   const n=light?6:23;
   for(let i=0;i<n;i++){const x=-a+(i+.5)*L/n;q.box(x-.034,x+.034,-b,b,H-.07,H);}
  });
 }else if(k==='stockpot'){
  mesh('iron',q=>q.box(-1.06,1.06,-1.06,1.06,0,.48));
  mesh('sheet',q=>pot(q,0,0,1.22,H-.72,.48));
 }else if(k==='water bath'||k==='sink'){
  mesh('iron',q=>{feet(q,H-.18);for(const y of [-b,b-.13])q.box(-a,a,y,y+.13,H-.33,H-.18);});
  mesh('sheet',q=>{
   const n=k==='water bath'?Math.max(2,Math.round(L/2)):1;
   const end=k==='sink'?.08*a:a;
   for(let i=0;i<n;i++)pan(q,-a+i*(a+end)/n+.012,-a+(i+1)*(a+end)/n-.012,-b,b,H,k==='sink'?1.1:.71);
   if(k==='sink'){
    q.box(end,a,-b,b,H-.14,H);
    if(!light){
     for(let i=1;i<=7;i++){const y=-b+i*W/8;q.box(end+.05,a-.06,y-.02,y+.02,H,H+.036);}
     const x=-a*.5;
     q.tube([[x,-b+.025,H-.04],[x,-b+.025,H+.71],[x,-b+.6,H+.71],[x,-b+.6,H+.54]],.055,12,{normal:[1,0,0]});
    }
   }
  });
 }else if(k==='work table'||k==='butcher block'||k==='bar counter'){
  mesh('board',q=>{table(q,H,k==='butcher block'?.6:.18);if(k==='bar counter')q.box(-a+.12,a-.12,-b+.1,-b+.24,.13,H-.18);});
 }else if(k==='rack'){
  mesh('paint',q=>{feet(q,H-.12);for(const h of [.3,H*.33,H*.65,H-.12])q.box(-a,a,-b,b,h,h+.12);});
 }else if(k.endsWith('bin')){
  mesh('iron',q=>pan(q,-a,a,-b,b,H,H));
 }else{
  mesh('iron',q=>{q.box(-a+.1,a-.1,-b+.12,b-.12,0,.15);q.box(-a*.55,a*.55,-b*.61,b*.61,.15,H*.4);});
  mesh('sheet',q=>{
   if(['dough mixer','whisk','peeler','freezer','triturator'].includes(k))pot(q,0,0,a*.75,H*.6-.24,H*.4);
   else{q.box(-a+.14,a-.14,-b+.2,b-.2,H*.4,H-.4);q.box(-a*.58,a*.58,-b*.64,b*.64,H-.4,H);}
  });
 }
 return parts;
}
for(const t of plan){
 const {kind,x,y,bb,rot,H,L,W,count,room}=t;
 const key=[kind,L,W,H,count].join(' ');
 const ref=(['rack','cupboard','coal bin','coke bin','bar counter','sink','work table','butcher block'].includes(kind)?GA:SB)+est;
 Z.inst(key,li=>fitting(t,li),x,y,0,{rot,conf:'D',label:kind==='range'?'Cooking range with '+count+' ovens':kind[0].toUpperCase()+kind.slice(1),src:ref});
 Z.col.box(...bb,0,H);
}
return await Z.finish('parts/ddeck/galley.blend');
