// SPDX-License-Identifier: GPL-3.0-or-later
// Second class. The decks at the two ends of a run are evaluated at the same lobby X.
// Tread pitch and baluster turnings are reconstructions. The G connection is a separate narrow flight.
const sb='The Shipbuilder, June 1911, pages 95 and 98, figure 112. Turned oak rail, count and dimensions inferred.';
const way='The Shipbuilder, June 1911, page 107. Waygood lift, second class furnishing and gate detail inferred.';
const historic="Bedford Lemere, Olympic, 1914, National Maritime Museum G10776 and The Shipbuilder figure 112. Titanic position and finish inferred.";
function guard(z,deck,x,end,h,mid,hi){
 const src=deck==='B'?historic:sb+' Post and horizontal rail transferred from Olympic G10776.';
 const y=9.685,H=deck==='B'?7.275:hi-h-1.42;
 const q=g(z,'Gallery guard','oak','D',src),m=g(z,'Newel rings','oak_dark','D',src,{lod:'full'});
 const p=[x,y,h],path=[[x,y],[end,y]];
 q.box(x-.22,x+.22,y-.225,y+.225,h-.07,h+1.04);
 q.box(x-.195,x+.195,y-.195,y+.195,h+2.86,h+3.54);
 q.lathe([[.212,1.02],[.224,1.10],[.146,1.22],[.188,1.34],[.195,1.52],[.167,1.6],[.154,2.52],[.183,2.57],[.21,2.72],[.17,2.93],[.166,3.48],[.205,3.58],[.204,3.75],[.158,3.86],[.136,H-.42],[.17,H-.33],[.21,H-.29],[.245,H-.19],[.24,H-.08],[.316,H]],p,12);
 if(deck==='B'){
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   m.lathe([[.017,3.87],[.017,H-.4]],[x+.142*Math.cos(a),y+.142*Math.sin(a),h],5);
  }
  for(let i=0;i<4;i++)m.tube(seq(18,t=>[x+.167*Math.cos(TAU*(t*.35+i/4)),y+.167*Math.sin(TAU*(t*.35+i/4)),h+1.63+t*.87]),.016,4,{normal:[0,0,1]});
 }
 for(const v of [1.08,1.23,1.56,2.61,2.83,3.52,3.76,H-.36,H-.12])m.lathe([[.205,v-.03],[.229,v],[.206,v+.04]],p,12);
 col(z).box(x-.22,x+.22,y-.22,y+.22,h,h+H);
 col(z).band(path,()=>h-.14,()=>h+3.04,.2);
 q.band(path,()=>h-.14,()=>h+.18,.23);
 const rail=[[x,y,h+3.32],[x-.4,y,h+3.31],[x-.56,y,h+3.26],[x-.75,y,h+3.10],[x-.94,y,h+3.01],[x-1.13,y,h+2.995],[end,y,h+2.995]];
 q.sweep(rail,[[-.105,-.121],[.105,-.121],[.132,-.068],[.129,-.034],[.16,.012],[.139,.067],[.082,.109],[-.082,.109],[-.139,.067],[-.16,.012],[-.129,-.034],[-.132,-.068]]);
 for(let i=0;i<10;i++){
  const u=x-.554-i*.643;
  inst(z,'B guard spindle',(q,li)=>{
   q.box(-.085,.085,-.085,.085,0,.4);
   q.lathe(li?[[.07,.4],[.07,2.78]]:[[.073,.4],[.097,.46],[.059,.55],[.051,.72],[.07,.8],[.11,.98],[.077,1.13],[.064,1.26],[.092,1.34],[.054,1.44],[.053,1.65],[.102,1.91],[.102,2.02],[.059,2.21],[.073,2.42],[.06,2.5]], [0,0,0],li?4:7);
   q.box(-.072,.072,-.072,.072,2.48,2.76)
  },'oak','D',src,u,y,h+.155,{label:'Gallery baluster'});
 }
 if(deck!=='B')return;
 const beam=g(z,'Entrance beam','oak','C',historic);
 beam.box(648.5,665.56,y-.176,y+.176,h+H,h+8.41);
 for(const a of [H+.04,H+.15,H+.29,H+.71])m.box(648.51,665.5,y-.23,y+.23,h+a,h+a+.056);
 for(const u of [648.56,665.45])beam.box(u-.14,u+.14,y-.16,y+.16,h,h+H);
 const pane=g(z,'Lift side panels','oak','C',historic);
 for(const u of [648.77,650.97,653.17,655.14]){
  pane.box(u-.038,u+.038,3.834,3.951,h+.35,h+8.15);
 }
 for(const a of [h+.59,h+3.15,h+7.82])pane.box(648.72,655.2,3.83,3.95,a,a+.08);
}
function turned(z,from,to,k){
 const [x,y,a]=from,[u,v,b]=to,L=Math.hypot(u-x,v-y),q=g(z,'Handrail','oak','D',sb);
 const path=[[x,y],[u,v]];
 q.sweep([[x,y,a+2.94],[u,v,b+2.94]],[[-.114,-.088],[.114,-.088],[.114,-.03],[.147,.01],[.13,.084],[.085,.134],[-.085,.134],[-.13,.084],[-.147,.01],[-.114,-.03]]);
 q.band(path,i=>(i?b:a)-.42,i=>(i?b:a)+.31,.2);col(z).band(path,i=>(i?b:a)-.42,i=>(i?b:a)+3,.2);
 for(let i=0;i<k;i++){
  const t=(i+.5)/k;
  inst(z,'turned spindle',(g,li)=>g.lathe(li?[[.07,0],[.07,2.61]]:[[.085,0],[.085,.32],[.062,.37],[.09,.4],[.093,.47],[.055,.5],[.05,.67],[.084,.78],[.104,.92],[.072,1.04],[.043,1.16],[.056,1.71],[.083,1.79],[.083,1.86],[.054,1.91],[.046,2.12],[.08,2.19],[.08,2.61]],[0,0,0],li?4:8),'oak','D',sb,lerp(x,u,t),lerp(y,v,t),lerp(a,b,t)+.28,{label:'Turned baluster'});
 }
}
function runFlight(z,id,x0,x1,y0,y1,h0,h1,n,outer){
 const rise=(h1-h0)/n,T=i=>lerp(x0,x1,i/(n-1)),at=i=>[[T(i),y0],[T(i),y1]],dir=Math.sign(x1-x0);
 const q=g(z,id+' oak','oak','D',sb);
 for(let i=0;i<n-1;i++)step(z,id,at(i+1),at(i),h0+rise*(i+1),rise,'oak',sb);
 both(z,q,b=>b.box(Math.min(x1,x1+.04*dir),Math.max(x1,x1+.04*dir),y0,y1,h1-rise,h1));
 for(const y of [y0+.115,y1-.115]){
  const h=h0+rise*.55;
  if(!outer||Math.abs(y)>8){
   const bview=z==='forward-B'&&y>9;
   turned(z,[x0,y,h],[x1,y,h1-.08],bview?11:2*(n-1));
   if(outer){
    const path=[[x0,y],[x1,y]];
    q.band(path,i=>(i?h1:h)-.68,i=>(i?h1:h)+.42,.235);
    for(const offset of [-.61,-.48,.29,.39])g(z,'String mouldings','oak_dark','D',sb,{lod:'full'}).band(path,i=>(i?h1:h)+offset,i=>(i?h1:h)+offset+.047,.292);
   }
  }
  else q.band([[x0,y],[x1,y]],i=>(i?h1:h)-.52,i=>(i?h1:h)+.26,.19);
 }
}
for(const fwd of [true,false]){
 const key=fwd?'forward':'aft',levels=fwd?['boat','A','B','C','D','E','F']:['B','C','D','E','F'];
 const es=fwd?655.4:720.2,back=fwd?642.3:733.4,land=fwd?648.6:727.2,sg=fwd?1:-1;
 const lo=fwd?[3.9,9.8]:[4,9.6],hi=fwd?[-9.6,-3.9]:[-9.2,-3.8],ml=(lo[0]+lo[1])/2,mh=(hi[0]+hi[1])/2;
 const y0=Math.min(lo[0],hi[0]),y1=Math.max(lo[1],hi[1]),turn=(land+back)/2,out=es+sg*2.35,r=[];
 for(let i=0;i<levels.length-1;i++){
  const top=levels[i],bot=levels[i+1],z=zone(key+'-'+bot,bot);
  const a=zl(bot,es,ml),b=zl(top,es,mh),count=Math.ceil((b-a)/.614),k=Math.ceil(count/2),mid=lerp(a,b,k/count);
  docs[z]={n:count,first:k,height:b-a,going:Math.abs(land-es)/(k-1)};
  const q=g(z,'Half landing','oak','D',sb);
  runFlight(z,'Lower',es,land,...lo,a,mid,k,fwd);runFlight(z,'Upper',land,es,...hi,mid,b,count-k,fwd);
  both(z,q,o=>o.box(Math.min(land,back),Math.max(land,back),y0,y1,mid-.42,mid));
  turned(z,[back+.15*sg,y0,mid],[back+.15*sg,y1,mid],30);
  for(const y of [y0+.11,y1-.11])turned(z,[back+.15*sg,y,mid],[land,y,mid],10);
  if(!fwd){
   turned(z,[land,-3.8,mid],[land,4,mid],13);
   if(i>0)turned(z,[es,-3.8,b],[es,4,b],13);
  }
  for(const y of [y0+.15,y1-.15]){
   for(const [x,h] of [[back+sg*.21,mid],[land,mid],[es,y>0?a:b]]){
    if(fwd&&x===es&&y>0)continue;
    post(z,x,y,.37,h-.21,h+3.19,{plain:true,conf:'D',src:sb});
   }
  }
  if(fwd)guard(z,bot,es,land,a,mid,b);
  if(i===0){
   // No upward continuation at the top. Guard all free edges.
   const a=hi[1],c=lo[0];
   turned(z,[es,lo[0],b],[es,lo[1],b],10);
   if(!fwd)turned(z,[es,a,b],[es,c,b],13);
   for(const y of [y0+.1,y1-.1])turned(z,[back,y,b],[es,y,b],22);
   turned(z,[back,y0,b],[back,y1,b],30);
  }
  if(!i)r.push(foot(top,out,mh));
  r.push(met([turn,mh,mid]),met([turn,ml,mid]),foot(bot,out,ml));
  if(i<levels.length-2)r.push(foot(bot,out,mh));
 }
 if(!fwd){
  const z=zone('aft-G','G'),o=cutOf('plain-well-F-6'),[x1,x0]=o.x_ft,[y0,y1]=o.y_ft,y=(y0+y1)/2;
  const h=zl('G',x0,y),t=zl('F',x1,y);
  runFlight(z,'Port connection',x0,x1,y0,y1,h,t,Math.ceil((t-h)/.61),false);
  for(const y of [y0+.05,y1-.05])turned(z,[x1,y,t],[x0,y,t],16);
  turned(z,[x0,y0,t],[x0,y1,t],7);
  r.push(foot('F',717,y),foot('G',730,y));
 }
 routes[key]=r;
}
const lift=zone('forward-lift','F'),stops=['F','E','D','C','B','boat'],axes=[652,0],lx=655.4,half=1.48;
{
 const z=lift,q=g(z,'Oak lift enclosure','oak','D',way),trim=g(z,'Lift panelling','oak_dark','D',way);
 const levels=['F','E','D','C','B','A','boat'];
 for(const [i,d] of levels.entries()){
  const a=zl(d,lx,0),b=i===6?a+7.86:zl(levels[i+1],lx,0);
  const wall=(...args)=>both(z,q,v=>v.box(...args));
  wall(648.6,648.77,-3.82,3.82,a,b);
  for(const e of [-1,1]){
   const y=e*3.79;
   wall(648.77,655.25,y-.07,y+.07,a,b);
   wall(655.25,lx,Math.min(e*half,y),Math.max(e*half,y),a,b);
   for(const x of [648.84,652,655.17])trim.box(x-.08,x+.08,y-.11,y+.11,a,b);
   for(const h of [a+.39,a+2.71,a+2.84,b-.49])trim.box(648.73,655.22,y-.11,y+.11,h,h+.08);
   for(const v of [half+.1,3.54])trim.box(lx,lx+.08,e*v-.06,e*v+.06,a,b);
   for(const h of [a+.41,a+2.56,a+6.6,b-.44])trim.box(lx,lx+.07,Math.min(e*half,y),Math.max(e*half,y),h,h+.083);
  }
  wall(655.25,lx,-half,half,d==='A'?a:a+6.62,b);
  if(d!=='A')both(z,q,t=>t.box(655.0,lx,-half,half,a-.11,a));
 }
}
