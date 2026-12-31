// SPDX-License-Identifier: GPL-3.0-or-later
// Ship feet. See parts/exterior-rigging/inventory-rigging.md for sources and competing readings.
import { panel, circle } from '../lib/panel.js';
import { edgeY, hullY } from './model.mjs';
import { Z, tube, rod, lathe, beam, obox, move, addv, sub, norm, cross } from './kit.mjs';
import { V, PUB } from './local.mjs';
const $flags = V.flags?.v, $halyard = V.halyard?.v, $leadIn = V.leadIn?.v, $pennant = V.pennant?.v;
const TR='TRMA rigdiagram.gif (2005), rigsizes.html and April 1912 photographs',
  SB='The Shipbuilder, June 1911, Plate III, pp 66 and 121',
  W='Welch H1721, 2 April 1912', S='Stuart, rms-titanic-3, 10 April 1912',
  RF='Bob Read, Titanic’s Funnels, figs 3 to 8, 12 and 13', D=' See parts/exterior-rigging/unconfirmed.md.',
  dark='black paint', white='white paint', grey='grey paint', brown='mast brown', sides=[-1,1],
  pi=Math.PI, slope=Math.hypot(1,1/6), mix=(a,b,t)=>addv(a,sub(b,a),t),
  xyz=(p,x=0,y=0,z=0)=>addv(p,[x,y,z]), circ=inches=>inches/(24*pi);
const env=globalThis.process?.env;
const voyage=env?.RIG_STATE??(env?.BOAT1==='sailing'?'departure':'cobh');
const mail=['departure','cherbourg','arrival'].includes(voyage);
const arc=(a,b,sag,n)=>Array.from({length:n+1},(_,i)=>{
  const t=i/n;return xyz(mix(a,b,t),0,0,-4*sag*t*(1-t));
});
const deck=(d,x,y,h=.12)=>[x,y,Z(d,x,y)+h];
function eye(M,c,a,b,r=.04,m=dark) {
  const P=Array.from({length:11},(_,i)=>addv(addv(c,a,Math.cos(pi*i/5)),b,Math.sin(pi*i/5)));
  tube(M,m,P,r,5);
}
function block(M,c,r=.2) {
  rod(M,grey,xyz(c,0,-r*.52),xyz(c,0,r*.52),r,8,1);
  for(const s of sides)rod(M,dark,xyz(c,0,s*r*.56,-r*.65),xyz(c,0,s*r*.56,r*.65),r*.48,5,1);
  eye(M,xyz(c,0,0,r*1.35),[r*.45,0,0],[0,0,r*.55],r*.14);
}
// In the light export only line tubes use the viewer's wire materials.
function line(K,x,d,name,P,r,m='steel',src=TR) {
  const M=K.m(x,d,'RW-'+name,'D',src+D,name.replaceAll('-',' '));
  // Preserve nominal diameter across opposite flats. The light viewer
  // rebuilds its lines from the original three-sided guide tubes.
  tube(M,m,P,K.full?r/Math.cos(pi/8):r,K.full?8:3);
}
function screw(M,a,b) {
  rod(M,dark,xyz(a,0,0,-.23),a,.096,6);
  const u=norm(sub(b,a)), v=norm(cross(u,[0,0,1])), at=(t,w=0)=>addv(addv(a,u,t),v,w);
  rod(M,dark,at(-.12),at(.68),.086,6);
  for(const s of sides)rod(M,dark,at(.56,.127*s),at(2.1,.127*s),.052,5);
  for(const z of [.57,2.1])rod(M,dark,at(z-.095),at(z+.095),.18,7,1);
  rod(M,dark,at(2.1),at(2.64),.082,6);
  eye(M,at(2.8),u.map(e=>e*.22),v.map(e=>e*.15),.049);
}
function standing(K,x,d,name,a,b,size,M,served=false,sleeve=8) {
  line(K,x,d,name,[a,b],circ(size));
  if(!K.full)return;
  screw(M,a,b);
  if(served) {
    const P=mix(a,b,sleeve/(b[2]-a[2])), t=norm(sub(a,b)), v=norm(cross(t,[0,0,1]));
    rod(M,dark,mix(a,b,2.9/Math.hypot(...sub(a,b))),P,.074,6);
    rod(M,dark,b,addv(b,t,2.65),.082,6);
    eye(M,addv(b,t,.27),t.map(e=>e*.26),v.map(e=>e*.15),.058);
  }
}
// TR profile. Feet of the twelve shrouds on each funnel, forward to aft.
// Browne, 11 April, gym.mjs. At X358 to 385 the feet are outboard in the boat gap.
// PS gives y near 39 at the after end. The inset plan gives directions only.
const feet=[
 [[205,35],[229.5,38.8],[240.7,38.8],[256.6,37.5],[275.6,37.5],[287.4,37.5]],
 [[318.4,37.5],[345.6,37.5],[358.3,45.11],[367.3,45.35],[385.4,45.33],[410.4,36.8]],
 [[445,36.8],[464,36.8],[477.8,36.8],[493.5,36.8],[505.4,36.8],[526,36.8]],
 [[534,37.5],[557.6,37.5],[596,37.5],[607,37.5],[628,38.8],[651,38.8]]
];
// Read, Titanic's Funnels, figs 12 and 13. Dimensions in the raked
// elevation. Stuart and Odell show the ledge below the whistle seat.
function whistleBrackets(M,f,col,full) {
  function plate(map,t,x0,x1,lo,hi,bores) {
    const holes=bores.map(([x,y,r])=>{
      const n=full?16:8, a=r/Math.cos(pi/n), b=a+.012;
      return {x0:x-b,x1:x+b,b0:y-b,b1:y+b,loop:circle(x,y,a,n)};
    });
    for(const z of [0,t]){
      const skip=panel(M,{cuts:[x0,x1],lo,hi,holes,mat:dark,map:(x,y)=>map(x,y,z),flip:z===0});
      if(skip.length)throw Error('Missing opening on whistle bracket');
    }
    function edge(path) {
      path.forEach(([x,y],j)=>{
        const [u,v]=path[(j+1)%path.length];
        M.quad(dark,[map(x,y,0),map(u,v,0),map(u,v,t),map(x,y,t)]);
      });
    }
    edge([[x0,lo(x0)],[x1,lo(x1)],[x1,hi(x1)],[x0,hi(x0)]]);
    for(const h of holes)edge(h.loop.slice().reverse());
  }
  // The feed ends at the whistle flange. The two pipe collars lie
  // immediately above the lower shelf. Clear the rungs on the outer edge.
  const pipes=[[-13.85,0,.73],[-15.85,0,.225]];
  for(const [z,t] of [[-.075,.105],[-3.40,.18]]){
    plate((x,y,d)=>f([x,y,col+z+d]),t,-17.39,-12.25,()=>-2.05,()=>2.05,pipes);
  }
  if(full)for(const s of sides) {
    const y=s*1.42;
    plate((x,z,d)=>f([x,y+.035-d,col+z]),.07,-15.58,-12.08,
      x=>-.82-.35*(x+15.58),()=>-.075,[[-13.11,-.97,.48],[-14.5,-.62,.24]]);
    rod(M,dark,f([-12.08,y,col-7.27]),f([-15.86,y,col-3.39]),.055,6);
  }
}
function funnelGear(K,i,x,f,A,B) {
  const h=((f.rimZ??165)-Z('boat',x))*slope, col=h-18.5, full=K.full,
    H=K.m(x,'boat','rig-eyes-'+i,'D',RF+', '+TR+D,'Shroud eyes, screws and links, funnel '+(i+1));
  for(const s of sides)feet[i].forEach(([xb,offset],j)=>{
    // Odell on 11 April. The last two port stays cross the sky ahead of F3.
    // See eye3/sensitivity.csv. This view does not constrain starboard.
    const port=i===1&&s===-1&&j>=4, yb=port?[43.88,44.20][j-4]:offset,
      a=(port?[134.45,156][j-4]:[38,63,90,114,132,150][j])*pi/180,
      at=(r,t,z)=>f([-(A+r)*Math.cos(a)+t*Math.sin(a),s*((B+r)*Math.sin(a)+t*Math.cos(a)),z]),
      b=at(.32,0,col-.26),base=deck('boat',xb,s*yb);
    if(K.coll){
      if(port)lowStay(H,base,b,8/(b[2]-base[2]),.089,j===4?.16:0);
      return;
    }
    // titanic-outdoor-gym shows one stay close by, starboard X 385.4: the dark serving
    // ends 6.6 ft over the deck there, 1.4 ft lower than TR draws it.
    const sleeve=i===1&&s===1&&j===4?6.6:8;
    standing(K,x,'boat','funnel-'+(i+1),base,b,4,H,true,sleeve);
    if(full&&port&&j===5){
      const node=K.map.get(K.id(x,'boat')+'|RW-funnel-2|D');
      node.extras.evidence={portAftPair:{conf:'C',runs:[5,6],feet:[[385.4,-43.88],[410.4,-44.2]],
        src:'Odell, Titanic 11 April 1912. TRMA stations. See parts/exterior-rigging/odell/report.md for camera uncertainty.'}};
    }
    if(!full)return;
    for(const t of [-.095,.095])rod(H,dark,at(.035,t,col+.08),at(.32,t,col-.26),.072,5);
    rod(H,dark,at(.32,-.2,col-.26),at(.32,.2,col-.26),.058,6,1);
    if(i===0&&(j===2||j===3)) {
      const p=mix(base,b,.4);rod(H,dark,p,mix(base,b,.45),.126,6);
      eye(H,xyz(p,0,-s*.16,.5),[0,.15,0],[0,0,.24],.05);
    }
    if(!((i===0?[2,5]:[1,4]).includes(j)))return;
    const angle=(i===0?(j===2?90:30):(j===1?120:60))*pi/180;
    // The rope bends over the rim of the sheave, whose axle is tangential.
    const pulley=t=>f([(A+.32+.246*Math.cos(t))*Math.cos(angle),
      s*(B+.32+.246*Math.cos(t))*Math.sin(angle),h-1.1+.246*Math.sin(t)]);
    const end=mix(base,b,(sleeve-.1)/(b[2]-base[2])), lower=mix(base,b,(sleeve+1.6)/(b[2]-base[2]));
    for(const t of sides){
      const path=Array.from({length:6},(_,l)=>pulley(pi/2+t*l*pi/10));
      // r9c: titanic-outdoor-gym shows the painter straight along the upper edge of the stay
      // for the last 1.6 ft, then in the top of the serving. No turn is visible. The second
      // part beside the first is inferred.
      const dir=norm(sub(b,base)),v=norm(cross(dir,[0,0,1])),u=cross(dir,v);
      // -u is the upper side of the stay.
      for(const [q,r,w] of [[lower,.084,.036],[mix(lower,end,.9),.084,.036],[end,.025,.012]])
        path.push(addv(addv(q,u,-r),v,t*w));
      line(K,x,'boat','painters-'+(i+1),path,13/384,'dark rope');
    }
  });
  if(K.coll)return;
  const G=K.m(x,'boat','rig-platform-'+i,'D',RF+', '+S+D,'Whistle platform'),
    M=K.m(x,'boat','rig-whistles-'+i,'B',SB+', Fig 71. '+RF,'Chime whistles '+(i+1)+(i<2?' (working)':' (silent)')),
    centre=-15.85, base=col+.03, local=(y,z)=>f([centre,y,base+z]);
  whistleBrackets(G,f,col,full);
  // Fig 71, 50.5 in from flange to nut, 42 in overall, unequal domes.
  const k=full?16:6;
  lathe(M,'brass',[[.36,0],[.36,.14],[.24,.15],[.24,.92],[.38,.95],[.38,1.05]],k,p=>f([centre+p[0],p[1],base+p[2]]));
  for(const [y,r,H] of [[1.375,9/24,2.96],[0,15/24,50.5/12],[-1.25,12/24,3.63]]) {
    if(y)tube(M,'brass',[local(0,.43),local(y*.84,.43),local(y,.56),local(y,.99)],.138,k);
    const bottom=1.48+(r-.375)*.86;
    lathe(M,'brass',[[.17,.92],[.21,1.04],[r*.89,1.19],[r,1.31],[.14,1.31],[.11,bottom],[r,bottom],[r,H-.26],[r*.91,H-.19],[.137,H-.135],[.137,H-.05],[.085,H-.05],[.085,H],[0,H]],k,p=>f([centre+p[0],y+p[1],base+p[2]]));
  }
}
// The British report, Masts and Rigging, puts the lower entrance on C.
// Plate IV constrains the approach to the narrow passage forward of the pole.
const sole=119.55;
function foreTube(K,M,at,radius,base){
  const n=K.full?32:16,front=n/4,wall=.036;
  const levels=[base-.13,base,base+6.25,80.1,110,sole,sole+6.25,162.7,193.5];
  function ring(z,j,inset=0){
    const R=radius(z),r=R-inset,shift=z<80?.25:0,gateRadius=radius(Math.min(z,sole+6.25)),
      a=pi-Math.asin((1.125+shift)/gateRadius),b=pi+Math.asin((1.125-shift)/gateRadius),
      theta=j<=front?a+(b-a)*j/front:b+(2*pi+a-b)*(j-front)/(n-front);
    return xyz(at(z),r*Math.cos(theta),r*Math.sin(theta));
  }
  for(let i=1;i<levels.length;i++){
    const a=levels[i-1],b=levels[i],open=a===base||a===sole;
    if(K.coll&&a>=sole+6.25)break;
    for(let j=0;j<n;j++){
      if(open&&j<front)continue;
      const corners=[[a,j],[a,j+1],[b,j+1],[b,j]];
      M.quad(K.coll?'w':brown,corners.map(([z,k])=>ring(z,k)));
      if(K.full&&a<sole+6.25)M.quad(grey,corners.reverse().map(([z,k])=>ring(z,k,wall)));
    }
    if(K.full&&open){
      for(const j of [0,front]){
        M.quad(brown,[ring(a,j),ring(b,j),ring(b,j,wall),ring(a,j,wall)]);
        rod(M,brown,ring(a,j),ring(b,j),.029,6);
      }
      for(const z of [a,b])for(let j=0;j<front;j++){
        M.quad(brown,[ring(z,j),ring(z,j+1),ring(z,j+1,wall),ring(z,j,wall)]);
      }
    }
  }
  if(!K.full)return;
  const L=K.m(114,'B','rig-ladder','D','British inquiry, struct.txt 36. Plate IV, B and C. Iron ladder inside pole.'+D,'Foremast internal ladder');
  const foot=(z,y)=>xyz(at(z),1.18,y);
  const N=46;
  for(const s of sides){
    rod(L,dark,foot(base,.54*s),foot(sole+.12,.54*s),.052,7);
    for(let i=0;i<=N;i+=4){
      const z=base+.25+i*(sole-base-.5)/N;
      rod(L,dark,foot(z,.54*s),xyz(at(z),Math.sqrt(radius(z)**2-.54**2)-.015,.54*s),.047,6);
    }
  }
  for(let i=1;i<=N;i++){
    const z=base+(sole-base)*i/N;
    rod(L,grey,foot(z,-.54),foot(z,.54),.043,7);
  }
}
function mast(K,fore) {
  const x=fore?116.5:713.9,d=fore?'B':'A', z0=Z(d,x),xt=fore?142:740.5,
    k=1/6, name=fore?'fore':'main',at=z=>[xt-(239.5-z)*k,0,z],
    M=K.m(x,d,'rig-'+name+'mast','D',SB+', '+(fore?S:W)+D,name+'mast'),
    H=K.m(x,d,'rig-'+name+'-hardware','D',TR+D,name+'mast collars and rigging screws');
  if(K.coll&&!fore){lathe(M,'w',[[1.6,0],[1.6,12]],8,move(at(z0)));return {at};}
  const n=K.full?24:8;
  const radius=z=>z<=110?1.64-(z-82)*.004:z<=162.7?1.528-(z-110)*.008:1.1064-(z-162.7)*.0103;
  const skin=(z,r,a)=>xyz(at(z),r*Math.cos(a),r*Math.sin(a));
  let base=Z('C',114);
  for(let i=0;i<5;i++)base=Z('C',at(base)[0]);
  if(fore)foreTube(K,M,at,radius,base);
  if(K.coll)return {at};
  const ranges=fore?[]:[z0,110,162.7,193.5];
  for(let i=1;i<ranges.length;i++){
    const a=ranges[i-1],b=ranges[i];
    for(let j=0;j<n;j++){
      const u=j*2*pi/n,v=(j+1)*2*pi/n;
      M.quad(brown,[skin(a,radius(a),u),skin(a,radius(a),v),skin(b,radius(b),v),skin(b,radius(b),u)]);
    }
  }
  tube(M,'teak',[at(193.25),at(223),at(239)],[.77,.45,.24],K.full?14:6);
  lathe(M,brown,[[.25,0],[.5,.1],[.5,.38],[.32,.5],[0,.5]],n,p=>xyz(at(239+p[2]),p[0],p[1]));
  for(const z of [162.7,193.5,223]){
    const r=z>200?.48:radius(z);
    lathe(H,dark,[[r,-.22],[r+.18,-.16],[r+.18,.15],[r,.23]],n,move(at(z)));
  }
  if(K.full) {
    for(const z of fore?[125.75,157.2]:[126.8,132.5])lathe(H,brown,[[radius(z)+.15,-.14],[radius(z)+.15,.16]],n,move(at(z)));
    for(const s of sides)rod(H,dark,xyz(at(239.24),0,s*.32),xyz(at(239.24),0,s*.51),.18,7,1);
  }
  return {x,d,name,at,H,z0};
}
function lookout(K,{at,z0}) {
  const M=K.m(118,'B','rig-nest','D',S+', rms-titanic-4 and British report, Masts and Rigging'+D,"Crow's nest"),
    c=xyz(at(sole),-1.6),n=K.full?28:16;
  // Trim the aft edge where the drum meets the pole.
  const p=(a,r,z)=>{
    const y=r*Math.sin(a),limit=.15+Math.min(.95,Math.max(0,Math.abs(3.23*Math.sin(a))-1.125)*.8)+Math.min(0,r-3.23);
    return xyz(c,Math.min(limit,r*Math.cos(a)),y,z);
  };
  for(let i=0;i<n;i++){
    const u=i*2*pi/n,v=(i+1)*2*pi/n;
    if(K.coll){
      M.quad('w',[p(u,3.23,0),p(v,3.23,0),xyz(c,-1)]);
      if(Math.abs(Math.sin((u+v)/2))>=.4||Math.cos(u)<0)
        M.quad('w',[p(u,3.23,0),p(v,3.23,0),p(v,3.23,5.92),p(u,3.23,5.92)]);
      continue;
    }
    M.quad(dark,[p(v,3.28,-.35),p(u,3.28,-.35),xyz(c,-1,0,-.35)]);
    M.quad('planking',[p(u,3.23,0),p(v,3.23,0),xyz(c,-1)]);
    for(const [z,t,m] of [[-.35,0,dark],[0,5.75,white],[5.75,5.92,grey]]){
      if(z>=0&&Math.abs(Math.sin((u+v)/2))<.4&&Math.cos(u)>0)continue;
      const r=z<0?3.28:3.23;
      M.quad(m,[p(u,r,z),p(v,r,z),p(v,r,t),p(u,r,t)]);
      if(K.full&&z>=0){
        M.quad(m,[p(v,r-.075,z),p(u,r-.075,z),p(u,r-.075,t),p(v,r-.075,t)]);
        if(t>5.8)M.quad(grey,[p(u,r,t),p(v,r,t),p(v,r-.075,t),p(u,r-.075,t)]);
      }
    }
  }
  if(!K.full)return;
  for(const s of sides)rod(M,dark,xyz(at(116.75),-1,s*.84),xyz(c,-1.7,s*1.6,-.32),.092,6);
  const G=K.m(118,'B','rig-lookout','D',SB+', British inquiry, bell signals and electric telephones'+D,'Look-out bell, telephone and iron ladders');
  const bell=xyz(at(126.75),-2.5);
  beam(G,dark,xyz(at(128.15),-1),xyz(bell,0,0,1.4),.15,.14);
  lathe(G,'brass',[[.59,.07],[.68,0],[.7,.09],[.56,.19],[.44,.52],[.39,.94],[.27,1.08],[.1,1.1],[.1,1.45]],16,move(bell));
  rod(G,dark,xyz(bell,0,0,.81),xyz(bell,0,0,-.14),.044,5);
  rod(G,'rope',xyz(bell,0,0,-.1),xyz(bell,0,-1.7,-2.46),.026,4);
  obox(G,'teak',move(at(123.75)), -1.56,-.88,1.04,1.8,-.55,.65);
  rod(G,dark,xyz(at(123.75),-1.62,1.4,-.25),xyz(at(123.75),-1.62,1.4,.42),.095,7,1);
  for(const [a,b,o,count] of [[162.7,184.72,-1.42,20]]){
    const base=(z,y)=>xyz(at(z),o,y);
    for(const s of sides){
      rod(G,dark,base(a,.54*s),base(b,.54*s),.052,5);
      // D. Tie both rails back to the tapering pole.
      for(let j=0;j<=count;j+=5){
        const z=a+(b-a)*j/count;
        rod(G,dark,base(z,.54*s),xyz(at(z),-.64,.54*s),.041,5);
      }
    }
    for(let i=1;i<=count;i++){const z=a+(b-a)*i/count;rod(G,dark,base(z,-.54),base(z,.54),.043,5)}
  }
  const lamp=xyz(at(184.72),-1.97);
  beam(G,dark,xyz(at(184.72),-.62),xyz(lamp,-.6),1.2,.12);
  lathe(G,'brass',[[.5,.12],[.5,.27],[.39,.33],[.4,1.19],[.49,1.22],[.49,1.35],[.17,1.55],[0,1.56]],12,move(lamp));
  lathe(G,'lamp glass',[[.426,.32],[.426,1.19]],12,move(lamp));
  for(const y of [-.38,.38])rod(G,dark,xyz(lamp,-.22,y,.23),xyz(lamp,-.22,y,1.33),.03,4);
}
function derrick(K,{at}) {
  const M=K.m(118,'B','rig-derrick','D',S+', TRMA rigderrick.gif, 64 ft stowed, tackle based on Olympic'+D,'Six-ton motor car derrick'),
    heel=xyz(at(88.8),2.45),t=norm(sub(at(152),at(88.8))),head=addv(heel,t,64);
  tube(M,brown,[heel,mix(heel,head,.38),head],[.44,.56,.37],K.full?12:5);
  if(!K.full)return;
  for(const z of [88.8,151.6])beam(M,dark,xyz(at(z),z<100?1.58:1.13),xyz(at(z),2.55),.46,.38);
  for(const p of [heel,head])rod(M,dark,addv(p,t,-.2),addv(p,t,.2),.49,10,1);
  rod(M,dark,xyz(heel,0,-.64),xyz(heel,0,.64),.16,8,1);
  // TRMA derrick sheet, topping lift only. Stowage and hardware offsets D.
  const runner=xyz(head,.36,0,-.25),fixed=xyz(at(157.2),1.83);
  block(M,runner,.28);block(M,fixed,.28);
  rod(M,dark,xyz(at(157.2),1),fixed,.083,6);
  for(const s of [-1.5,-.5,.5,1.5]){
    line(K,118,'B','derrick-purchase',[xyz(fixed,s*.135),xyz(runner,s*.135)],circ(2.5));
  }
  line(K,118,'B','derrick-fall',[xyz(fixed,0,.19),xyz(head,.49,.43),deck('B',121.27,3.94,3.85)],circ(2.5));
}
// r9: fore shrouds with ratlines. Browne, titanic-starboard-bow-by-father-browne (camera r8) gives the lines, 5 April
// titanic-s-forecastle prefers feet further forward. The bulkhead at X 125 is the limit. out: feet outboard of the C deck
// edge where the line would meet deck level. They end 1.25 ft up on the side plating, which slopes outward there.
const FORE=[{x:125.6,out:.90},{x:127.6,out:.66}],FOOT=1.25;
const foreFoot=({x,out},s)=>[x,s*(edgeY('C',x)+out-.39*FOOT),Z('C',x)+FOOT];
function shrouds(K,{x,d,name,at,H},fore) {
  const edge=(tier,x,s)=>deck(tier,x,s*(edgeY(tier,x)-.85));
  for(const s of sides) {
    const points=fore?FORE:[724.9,728.8];
    const sh=points.map((a,j)=>{
      const p=fore?foreFoot(a,s):edge('C',a,s),q=xyz(at(162.7),j?.56:-.56,s*1.23);
      if(fore){
        // Dark, .20 ft across up to 20 ft over the deck, as far as Browne shows them: 12 to 16 px at 69 px per ft, blur 3 px.
        // Read as a covering over the 4.25 inch wire (.113 ft). Bare wire above that, not seen close up.
        const k=mix(p,q,19/(q[2]-p[2])),src='Browne, titanic-starboard-bow-by-father-browne, 10 April 1912, camera r8, line and thickness within 9 px. Place along the ship X 125.4 to 130, covering and mirrored port side inferred.';
        line(K,x,d,name+'-shroud',[p,k],.10,dark,src);line(K,x,d,name+'-shroud',[k,q],circ(4.25),dark,src);
        if(K.full){
          screw(H,p,q);
          const side=s*(hullY(a.x,p[2]-.35)-.03);
          beam(H,dark,xyz(p,0,0,-.2),[a.x,side,p[2]-.55],.32,.12);
        }
      }else standing(K,x,d,name+'-shroud',p,q,4.25,H);
      if(K.full)rod(H,dark,xyz(at(162.7),0,s*.9),q,.12,6);
      return [p,q];
    });
    if(K.full){
      const N=fore?69:71;
      for(let j=0;j<N;j++){
        const [p,q]=sh.map(([a,b])=>mix(a,b,.038+.952*j/(N-1)));
        rod(H,fore?white:grey,p,q,.047,4);
      }
    }
    const p=edge('B',fore?122.7:709.1,s),z=fore?125.75:126.8;
    standing(K,x,d,name+'-lower-shroud',p,xyz(at(z),0,s*1.45),4.25,H);
    for(const [xf,z,r] of fore?[[175.3,193.5,4.25],[176.1,223,3]]:[[734.8,193.5,4.25],[736,223,3]]) {
      const q=xyz(at(z),.18,s*(z>200?.52:.87));
      standing(K,x,d,name+'-backstay',edge('C',xf,s),q,r,H);
    }
    const top=xyz(at(239.24),0,s*.42);
    for(const dx of [-.12,.12]){
      const bottom=mix(...sh[fore?0:1],.095);
      const P=arc(xyz(top,dx),xyz(bottom,dx,0,.2),1.1,8);
      // The tails meet the shroud at the crown of the first coil. D belay.
      P.push(xyz(bottom,Math.sign(dx)*.18*Math.cos(2*pi/5),s*.04,.5*Math.sin(2*pi/5)-.49));
      if(s===1&&dx>0&&voyage!=='sea'&&!PUB){
        const h=fore?$halyard[0]/$halyard[1]:$halyard[2];
        P.splice(1,0,xyz(at($halyard[3]),$halyard[4],$halyard[5]),xyz(at($halyard[3]-h),$halyard[4]+$halyard[6]*h,$halyard[5]+$halyard[7]*h));
      }
      if(!fore&&mail&&!PUB&&s===-1&&dx>0)mailPennant(K,P);
      line(K,x,d,name+'-flag-halyard',P,circ(1),'rope');
    }
    if(K.full)for(let i=0;i<5;i++)eye(H,xyz(mix(...sh[fore?0:1],.095),0,s*(.04+i*.035),-.49),[.18,0,0],[0,0,.5],.018,'rope');
  }
}
function preventer(A,s){
  return [deck('boat',659,1.14*s,8.94),xyz(A.at(162.7),-1.05,s*.62)];
}
// Keep the collision tube in the walked zone. Use the same line and
// section as the detailed stay, cut off above standing height.
function lowStay(M,a,b,t,r,wrap=0){
  const u=norm(sub(b,a)),end=mix(a,b,t);
  rod(M,'w',a,addv(a,u,3.08),.21,8);
  if(!wrap)rod(M,'w',addv(a,u,3.08),end,r/Math.cos(pi/8),8);
  if(wrap)rod(M,'w',addv(a,u,3.08),end,wrap,6);
}
function stays(K,F,A,funnel) {
  // The travelling lines run next to the stays. Each lamp purchase has its own block.
  function traveller(m,lower,upper,t,belay,kind,reeved=true){
    if(!K.full)return;
    const c=xyz(mix(lower,upper,t),0,0,-.27),track=m.name+'-'+kind;
    block(m.H,c,.21);
    if(!reeved)return;
    const end=xyz(upper,m===F?-.16:.16,.12,-.57);
    block(m.H,end,.19);
    const side=m===A?-1:1;
    // r9: beside the forward shroud foot, wherever that stands
    const belaying=m===F?xyz(foreFoot(FORE[0],side),0,0,.56):deck('C',724.9,side*(edgeY('C',724.9)-.85),.68);
    line(K,m.x,m.d,track+'-traveler',[xyz(lower,0,.12),c,end],5/384,'rope');
    line(K,m.x,m.d,track+'-downhaul',[xyz(end,0,.08*side),belaying],5/384,'rope');
    for(const dy of kind==='oil'?[-.28,-.09,.09,.28]:[-.09,.09]){
      line(K,m.x,m.d,track+'-halyard',arc(xyz(c,0,dy*.54),xyz(belay,0,dy),3.7,14),circ(1),'rope');
    }
    const eyeAt=xyz(belay,0,0,-.12);
    eye(m.H,eyeAt,[0,.36,0],[0,0,.15],.046);
    rod(m.H,dark,eyeAt,xyz(belay,0,0,-.35),.086,6);
  }
  const stem=deck('B',2,0,3.42);
  if(K.full)for(const x of [3.3,5.3])for(const side of sides){
    const y=side*(x===3.3?.33:.85);
    rod(F.H,dark,stem,deck('B',x,y,3.38),.092,6);
  }
  const bow=deck('B',3.3,.33,3.38),q=xyz(F.at(193.5),-.88);
  standing(K,F.x,'B','topmast-forestay',deck('B',3.3,-.33,3.38),xyz(F.at(223),-.58),3,F.H);
  standing(K,F.x,'B','forestay',bow,q,5.5,F.H);
  for(const s of sides) {
    standing(K,F.x,'B','fore-preventer',deck('B',5.3,s*.85,3.38),xyz(F.at(162.7),-1.05,s*.62),4.25,F.H);
    const [foot,head]=preventer(A,s);
    standing(K,A.x,'A','main-preventer',foot,head,4.25,A.H);
  }
  traveller(F,deck('B',3.3,-.33,3.38),xyz(F.at(223),-.58),.46,
    deck('B',95.4,-(edgeY('B',95.4)-3.35),.56),'oil');
  traveller(F,bow,q,.49,deck('B',58,-25.35,.49),'arc');
  const p=xyz(F.at(193.5),.88),r=funnel([-12.25,0,((funnel.rimZ??165)-Z('boat',245.6))*slope-1]);
  line(K,180,'boat','signal-stay',[p,r],circ(1.5));
  if(K.full)for(const t of [.43,.56]){
    const c=xyz(mix(p,r,t),0,0,-.22);block(F.H,c,.19);
    const cleat=deck('boat',207,t<.5?-6:6,8.75);
    rod(F.H,dark,xyz(cleat,0,0,-.36),cleat,.064,6);
    rod(F.H,dark,xyz(cleat,0,-.33),xyz(cleat,0,.33),.055,6);
    for(const dy of [-.1,.1])line(K,182,'boat','signal',arc(xyz(c,0,dy),xyz(cleat,0,dy),1,9),circ(1),'rope');
  }
  for(const [x,z,r] of [[620,193.5,5.5],[628,223,3]])
    standing(K,A.x,'A','main-forestay',deck('boat',x,0,2.52),xyz(A.at(z),z>200?-.58:-.88),r,A.H);
  const a=deck('B',838,0),b=xyz(A.at(223),.56);
  standing(K,A.x,'A','after-stay',a,b,3,A.H);
  traveller(A,a,b,.325,deck('B',776,19.5,3.62),'arc');
  // TR explicitly labels the second block as not reeved.
  traveller(A,a,b,.285,null,'arc',false);
  if(K.full){
    const p=mix(a,b,.285),q=mix(a,b,.325);
    line(K,A.x,A.d,'after-block-link',[xyz(p,0,0,-.3),xyz(q,0,0,-.3)],5/384,'rope');
  }
}
// Only the single fore well span is in the departure photograph. TR marks the bow span removed.
function departure(K,F){
  const upper=xyz(F.at(161.8),1.14,-.38),lower=deck('boat',221.5,-4,8.71);
  const M=K.m(142,'C','rig-departure','D',TR+', rigging.txt 126 and 127'+D,'Southampton cargo span and two runners');
  const bend=deck('C',140.5,-.87,37.9);
  line(K,142,'C','cargo-span',[upper,bend,lower],circ(3));
  if(!K.full)return;
  rod(M,dark,lower,xyz(lower,0,0,-.45),.09,6);
  for(const j of [0,1]){
    const center=mix(bend,j?lower:upper,.018);
    block(M,xyz(center,0,0,-.5),.44);
    const head=xyz(center,0,0,-.56);
    const foot=[138+j*2,-6.5,Z('C',135.05,.2)+3.16];
    eye(M,xyz(foot,0,0,.07),[.16,0,0],[0,0,.095],.04);
    line(K,142,'C','cargo-runner',[head,foot],1/24,'rope');
    line(K,142,'C','cargo-return',[head,deck('B',121.27,j?-3.94:-7.22,3.85)],1/24,'rope');
  }
}
function wireless(K,F,A) {
  const H=K.m(420,'boat','rig-wireless','D',TR+', '+W+', TRMA marconi2.txt line 12. Ash spreaders, finish unknown.'+D,'Marconi spreaders, blocks and insulators'),
    ys=[-10,-4,4,10], ends=[[151,0,223.5],[706.7,0,219.4]];
  for(const [i,{at}] of [F,A].entries()){
    const s=i?-1:1,centre=ends[i],knot=xyz(centre,-(i?12.5:8.7)*s,0,1.8),peak=xyz(at(227),s*.46),
      point=xyz(centre,0,10);
    rod(H,K.full?'ash':'teak',xyz(centre,0,-10),point,.108,K.full?8:4,1);
    line(K,420,'boat',i?'aerial-halyard':'aerial-strop',[peak,knot],circ(2.5));
    if(K.full)block(H,peak,.21);
    for(const y of ys)line(K,420,'boat','bridle',[knot,xyz(centre,0,y)],circ(2.5));
    for(const y of [-10,10]){
      const x=i?728.8:132.5,anchor=deck('C',x,Math.sign(y)*(edgeY('C',x)-.85),.42);
      line(K,420,'boat','aerial-stay',[anchor,xyz(centre,0,y)],.5/24);
    }
  }
  for(const [i,y] of ys.entries()){
    const x=Math.abs(y)>5?353:349,ins=596+i*3,
      marks=[...Array.from({length:41},(_,j)=>151+j*(706.7-151)/40),x,ins].sort((a,b)=>a-b),
      at=X=>{const t=(X-151)/555.7;return [X,y,223.5-4.1*t-4*(Math.abs(y)>5?33:31.5)*t*(1-t)]},
      start=marks.indexOf(ins);
    line(K,420,'boat','antenna',marks.slice(0,start+1).map(at),.5/24,
      K.full?'bronze':'steel',TR+', TRMA antenna B and marconi2.txt line 11, silicon bronze');
    line(K,420,'boat','suspension',marks.slice(start).map(at),1.25/24,'rope');
    let land,tap;
    if(!PUB){
    land=deck('boat',$leadIn[0],-$leadIn[1]+y*$leadIn[2],$leadIn[3]);
    tap=xyz(land,$leadIn[4],0,$leadIn[5]);
    const lead=arc(at(x),tap,$leadIn[6],$leadIn[7]);
    lead.push(land);
    line(K,$leadIn[8],'boat','lead-in',lead,$leadIn[9]/$leadIn[10]);
    }
    if(K.full) {
      if(i===0&&!PUB){
        const roof=deck('boat',$leadIn[0],-$leadIn[1],$leadIn[11]),pillar=xyz(roof,0,0,$leadIn[1]);
        rod(H,grey,roof,pillar,$leadIn[12],$leadIn[7],1);
        for(const sign of sides){
          const c=xyz(pillar,0,$leadIn[13]*sign);
          rod(H,dark,pillar,c,$leadIn[14],$leadIn[1]);
          rod(H,white,c,xyz(c,0,0,$leadIn[15]),$leadIn[16],$leadIn[17],1);
          line(K,$leadIn[8],'boat','pillar-tap',[xyz(c,0,0,$leadIn[15]),xyz(tap,0,$leadIn[13]+$leadIn[18]*sign)],$leadIn[9]/$leadIn[10]);
        }
        rod(H,white,xyz(roof,0,0,$leadIn[19]),xyz(roof,0,0,$leadIn[20]),$leadIn[21],$leadIn[7],1);
      }
      rod(H,white,at(151.3),at(152.9),.164,7,1);
      rod(H,white,at(ins-.9),at(ins+.9),.164,7,1);
      if(!PUB)rod(H,white,land,xyz(land,0,0,-$leadIn[22]),$leadIn[16],$leadIn[23],1);
    }
  }
}
// Flags and mail pennant, only in the local ship. Sizes and layout come from local-values.json.
function mailPennant(K,P){
  const M=K.m($pennant[0],'A','rig-mail','D','TRMA Flags, p 5. Olympic photos, TR departure diagram.'+D,'Royal Mail pennant');
  const at=z=>{
    const j=P.findIndex(p=>p[2]<z);
    return mix(P[j-1],P[j],(z-P[j-1][2])/(P[j][2]-P[j-1][2]));
  };
  const top=at($pennant[1]),bottom=at($pennant[2]),tip=xyz(mix(top,bottom,$pennant[3]),$pennant[4],-$pennant[5],-$pennant[6]);
  M.quad(white,[top,tip,bottom]);
  if(!K.full)return;
  
  const mark=(x,z,s)=>xyz(mix(mix(top,bottom,$pennant[3]-z/$pennant[7]),tip,x/$pennant[8]),0,$pennant[9]*s);
  for(const s of sides){
    const c=(x,z)=>mark(x,z,s);
    for(const points of [[[$pennant[10],$pennant[11]],[$pennant[12],$pennant[13]],[$pennant[14],$pennant[15]],[$pennant[16],$pennant[17]],[$pennant[18],$pennant[15]],[$pennant[19],$pennant[13]],[$pennant[20],$pennant[11]]],
      [[$pennant[21],-$pennant[22]],[$pennant[23],-$pennant[24]],[$pennant[25],-$pennant[26]],[$pennant[27],-$pennant[28]],[$pennant[23],-$pennant[29]]]]){
      const path=points.map(([x,z])=>c(x,z));
      for(let j=1;j<path.length;j++)rod(M,'red paint',path[j-1],path[j],$pennant[30],$pennant[31]);
    }
  }
}
// Queenstown, daylight in harbour. FL plates 3 and 4. Cloth pose is uncertain.
function flags(K,m,fore) {
  const M=K.m(m.x,m.d,'rig-flag','D','TRMA Flags of RMS Olympic and RMS Titanic, 2005, plates 3 and 4'+D,fore?(voyage==='cherbourg'?'French ensign':'American flag, 46 stars'):'White Star house flag'),
    red='red paint',blue='ensign blue',h=fore?$flags[0]/$flags[1]:$flags[2];
  const wave=u=>$flags[3]*Math.sin(Math.floor(u/$flags[4])*$flags[4]*$flags[5])*(1-u/$flags[4]%1)+$flags[3]*Math.sin((Math.floor(u/$flags[4])+1)*$flags[4]*$flags[5])*(u/$flags[4]%1);
  const face=(u,v,off=0)=>xyz(m.at($flags[6]-v),$flags[7]+$flags[8]*u+$flags[9]*v,$flags[10]+$flags[11]*v+(fore?wave(u):$flags[12]*u)+off,-u*$flags[13]);
  const rect=(c,x,X,y,Y)=>M.quad(c,[face(x,y),face(X,y),face(X,Y),face(x,Y)]);
  function star(x,y,r){
    for(const side of sides){
    const p=(j,o)=>face(x+Math.sin(j*pi/$flags[14])*o,y-Math.cos(j*pi/$flags[14])*o,side*$flags[15]);
    for(let i=0;i<$flags[16];i++)M.quad(white,[face(x,y,side*$flags[15]),p(i,i%2?r*$flags[17]:r),p(i+1,i%2?r:r*$flags[17])]);
    }
  }
  if(fore&&voyage==='cherbourg'){
    for(const [m,a,b] of [[blue,0,$flags[18]],[white,$flags[18],$flags[19]],[red,$flags[19],$flags[20]]]){
      const cuts=[a,...[$flags[4],$flags[21],$flags[22],$flags[23],$flags[2],$flags[24],$flags[25]].filter(u=>u>a&&u<b),b];
      for(let j=1;j<cuts.length;j++)rect(m,cuts[j-1],cuts[j],0,h);
    }
  }else if(fore){
    for(let i=0;i<$flags[26];i++)for(let j=i<$flags[20]?$flags[27]:0;j<$flags[16];j++)rect(i%2?white:red,j*$flags[4],(j+1)*$flags[4],h*i/$flags[26],h*(i+1)/$flags[26]);
    for(let j=0;j<$flags[27];j++)rect(blue,j*$flags[4],(j+1)*$flags[4],0,h*$flags[20]/$flags[26]);
    if(K.full)V.flags.starRows.forEach((n,j)=>{for(let i=0;i<n;i++)star($flags[29]*(i+($flags[30]-n)/2),h*$flags[20]/$flags[31]*(j+$flags[32]),$flags[33])});
  }else{
    for(let j=0;j<$flags[34];j++)rect(red,j,j+1,0,h);
    M.quad(red,[face($flags[34],0),face($flags[30],0),face($flags[34],h/2)]);
    M.quad(red,[face($flags[34],h/2),face($flags[30],h),face($flags[34],h)]);
    star($flags[35],h/2,$flags[36]);
  }
}
export function rigging(K,FUNNELS,funnelF,A,B){
  const F=mast(K,true),M=mast(K,false);
  if(K.coll){
    lookout(K,F);
    const roof=K.m(659,'boat','rig-main-preventers','D',TR+D,'Lower preventers above the roof');
    for(const s of sides){
      const [a,b]=preventer(M,s);
      lowStay(roof,a,b,(666.1-a[0])/(b[0]-a[0]),circ(4.25));
    }
    funnelGear(K,1,FUNNELS[1],funnelF(1),A,B);
    return;
  }
  FUNNELS.forEach((x,i)=>funnelGear(K,i,x,funnelF(i),A,B));
  lookout(K,F);derrick(K,F);shrouds(K,F,true);shrouds(K,M,false);
  stays(K,F,M,funnelF(0));wireless(K,F,M);
  if(voyage==='departure')departure(K,F);
  if(voyage!=='sea'&&!PUB){flags(K,F,true);flags(K,M,false)}
}
