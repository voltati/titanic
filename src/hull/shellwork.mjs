// SPDX-License-Identifier: GPL-3.0-or-later
// Work on the shell: side lights and shell doors below B deck, rudder, screws, bossings, bilge keels, mooring pipes in the bow plating, lettering. Feet, x aft of the stem, y to starboard, z above base. Owner: shell.
import { knuckleOffset, KNUCKLE_FORE } from './paint.mjs';
import { S, OP, hullY, whiteBreak, shell, SHELLX, sidelightSides } from './model.mjs'; import { Z, DROP, tube, rod, lathe, beam, fitting, mould, loopOf, obox, slab, move, rail, run, roof, mirror, addv, sub, norm, cross, steps, secOf } from './kit.mjs'; import { Mesh, panel } from '../lib/panel.js';
import { SP, P3, rakeAt, hullP, hullN, face, tools, winches, skylights, cowls, benches, onDeck } from './gearlib.mjs';
import { readFileSync } from 'node:fs'; import { PUB, LANDINGS } from './local.mjs';
// r9: in the public ship the plating is smooth. No seams, butts, straps, discharge openings or bilge keels, and nothing takes their place.
// The strips and rivets round the starboard D deck door are our own reading of the Odell photograph. DOOR_STRIPS=1 brings them back without the file.
const smooth = PUB, survey = smooth ? { src: '', seams: [], butts: [], straps: [], vents: [], bilge: [] } : LANDINGS;
const doorStrips = !smooth || process.env.DOOR_STRIPS === '1';
const plateSource = survey.src + '. Riveting after Shipbuilder 1911 and Odell. Pitch, head profile and lap width inferred.';
const decks = ['C', 'D', 'E', 'F', 'G'];
const deck = (x,z) => decks.find(d => z >= S.deckSide(d,x)) || 'T';
const colour = (x,z) => z < 35 ? 'bottom red' : z < whiteBreak(x)-.875 ? 'shell black' : z < whiteBreak(x) ? 'yellow line' : 'shell white';
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const holes = OP.filter(o=>o.owner==='hull' && o.side && o.width_ft);
const openings = new Map();
for (const o of holes) for(let x=Math.floor(o.x_ft-o.width_ft/2)-2;x<=o.x_ft+o.width_ft/2+2;x++){
  const k=(o.side==='port'?-1:1)*x;
  if (!openings.has(k)) openings.set(k,[]);
  openings.get(k).push(o);
}
// Small ash doors. Read note 5 assigns dashed outlines to port. Use
// local E light heights to convert girths at each station. See ash.csv.
const covers = [
  [141.35,'D',4.5,6.45], [174.1,'E',4.55,6.75],
  [238.48,'E',2.24,5.52,-1,51.373], [319.49,'E',2.24,5.50,1,49.522],
  [409.49,'E',2.24,5.50,-1,48.38], [469.49,'E',2.24,5.50,1,48.436],
  // Plate IV port swing just forward of L. The jamb span is legible.
  // Use the nearby service door height as a D estimate until measured.
  [583.1,'E',2.75,5.5,-1,undefined,'pantry'],
  [663.25,'E',4.15,6.5], [702,'E',4.35,6.65]
].map(([x,d,w,h,s,z,type])=>[x,d,w,h,s,z??S.deckSide(d,x)+1+h/2,type??(s?'ash':'')]);
const coal = [154.66,166.66,181.66,199.66,214.66,229.66,244.66,250.66,277.66,298.66,313.66,340.66,355.66,367.66,391.66,415.66,430.32,457.32,475.32,484.32,502.32];
function meets(x,z,s,dx,dz) {
  return (openings.get(s*Math.floor(x))||[]).some(o=>Math.abs(o.x_ft-x)<o.width_ft/2+dx && Math.abs(o.z_ft-z)<o.height_ft/2+dz);
}
const off = (x,z,s,d) => addv(hullP(x,z,s),hullN(x,z,s),d);
// Cut the relief at each paint boundary. UVs follow the cut continuously.
function coloured(M,Q,uv,prefix){
  let P=Q.map((p,i)=>[...p,...uv[i]]);
  for(const [name,bound] of [['bottom red',()=>35],['shell black',x=>whiteBreak(x)-.875],['yellow line',x=>whiteBreak(x)],['shell white',()=>Infinity]]){
    if(P.length<3)break;
    const low=[],high=[];
    for(let i=0;i<P.length;i++){
      const a=P[i],b=P[(i+1)%P.length],d=a[2]-bound(a[0]),e=b[2]-bound(b[0]);
      if(d<=0)low.push(a);if(d>=0)high.push(a);
      if(d*e<0){const p=mix(a,b,d/(d-e));low.push(p);high.push(p)}
    }
    if(low.length>=3)M.quad(prefix+name,low.map(p=>p.slice(0,3)),low.map(p=>p.slice(3)));
    P=high;
  }
}
function plating(K) {
  const {G,F}=tools(K);
  if(!F)return;
  // Tangent to a transverse section, including the almost horizontal garboard.
  const frame=(x,z,s)=>{
    const h=.006, dy=(hullY(x,z+h)-hullY(x,Math.max(0,z-h)))/(h+Math.min(h,z));
    const u=norm([0,s*dy,1]), n=norm(cross([1,s*(hullY(x+.1,z)-hullY(x-.1,z))*5,0],u)).map(v=>-s*v);
    return [hullP(x,z,s),u,n];
  };
  const raisedBelow=new Set([1,5,6,9,11,12,16,21,27,31,33,37,40,46,56,59]);
  function strip(A,B,s,k,butt=false,strap=false) {
    const [x,z]=mix(A,B,.5);
    if(x<S.stemX(z)+.1 || x>S.sternX(z)-.35 || z>whiteBreak(x)-.01 || z<.005)return;
    if(s>0&&x>=274&&x<316&&(k===59||k===61))return; // Odell measured landing
    if(x>835.4&&x<848.6&&z<24.65&&z>2.65)return;
    if((Math.abs(x-17.5)<3.5&&Math.abs(z-67.3)<4.4)||(x<5&&Math.abs(z-72.5)<3.7))return;
    if([139,140.4,146.4,147.6,148.8].some(X=>Math.abs(X-x)<1.9)&&Math.abs(z-S.deckSide('C',x)-.6)<1.3)return;
    if([35.5,62.6].some(X=>Math.abs(X-x)<2.7)&&Math.abs(z-S.deckSide('C',x)-.35)<1.9)return;
    if(x>713&&x<818&&z>8.5&&z<16.6)return;
    const type=butt||strap?3:z<16?0:z<47?1:2, w=strap?1.32:[.54,.77,1,1.12][type];
    const dir=raisedBelow.has(k)?-1:1;
    const a=butt||strap?-w/2:dir<0?-w:0, b=a+w;
    const dx=Math.abs(A[0]-B[0])/2+(butt?w/2:0), dz=Math.abs(A[1]-B[1])/2+(butt?0:w/2);
    const mid=z+(butt?0:(a+b)/2);
    if(meets(x,mid,s,dx+.075,dz+.075))return;
    if(covers.some(([X,d,W,H,side,Z])=>(!side||s===side)&&Math.abs(X-x)<W/2+dx&&Math.abs(Z-mid)<H/2+dz))return;
    if(z>36&&z<53&&coal.some(X=>(s<0||X!==277.66)&&Math.abs(x-X)<dx+.95&&Math.abs(mid-S.deckSide('F',X)-5.85)<dz+1.3))return;
    const near=mid>49&&mid<76, relief=strap?1/12:butt?.048:near?.066:.032;
    const M=G(x,deck(x,z),strap?'reinforcement':butt?'butts':'laps',strap?'D':'C',
      strap?'Chirnside, Straps and other changes. One inch. Width and exposure inferred.':plateSource,strap?'reinforced landing':butt?'plate butt':'riveted plate lap');
    const end=([X,Z])=>{
      const [o,u,n]=frame(X,Z,s);
      return (v,h)=>{
        if(butt) return off(X+v,Z,s,h);
        return addv(addv(o,u,v),n,h);
      };
    };
    const f=end(A),g=end(B),u0=butt?0:A[0]/4,u1=butt?Math.hypot(...sub(hullP(...A,s),hullP(...B,s)))/4:B[0]/4;
    const bands=strap?[[a,-.012],[a,relief],[b,relief],[b,-.012]]:
      !near?[[a,relief],[b,relief]]:butt?[[a,-.008],[a,relief],[b,relief],[b,-.008]]:
      dir<0?[[a,.012],[b,relief],[b,-.01]]:[[a,-.01],[a,relief],[b,.012]];
    for(let i=1;i<bands.length;i++){
      const [v0,h0]=bands[i-1],[v1,h1]=bands[i], Q=[f(v0,h0),g(v0,h0),g(v1,h1),f(v1,h1)];
      const v=t=>(type+.08+.84*(t-a)/w)/4, uv=[[u0,v(v0)],[u1,v(v0)],[u1,v(v1)],[u0,v(v1)]];

      if((s>0)!==butt){Q.reverse();uv.reverse();}
      coloured(M,Q,uv,v1===v0?'':'lap ');
    }
  }
  for(const s of [-1,1]){
    for (const [k,line] of survey.seams) for(let i=1;i<line.length;i++){
      const A=line[i-1], B=line[i];
      if(B[0]-A[0]>10) continue;
      const n=Math.ceil((B[0]-A[0])/(A[1]>36?2:4));
      for(let j=0;j<n;j++)strip(mix(A,B,j/n),mix(A,B,(j+1)/n),s,k);
    }
    for(const [x,z0,z1,side] of survey.butts){
      if(side&&s!==side)continue;
      const count=Math.ceil(Math.hypot(hullY(x,z1)-hullY(x,z0),z1-z0)/1.45);
      for(let j=0;j<count;j++)strip([x,z0+(z1-z0)*j/count],[x,z0+(z1-z0)*(j+1)/count],s,0,true);
    }
    for(const line of survey.straps)for(let i=1;i<line.length;i++)strip(line[i-1],line[i],s,0,false,true);
  }
}

const lightTable = JSON.parse(readFileSync(new URL('../../records/exterior-ports.json',import.meta.url)));
const sizes=new Map();
for(const [row,L] of Object.entries(lightTable.starboard.rows))L.forEach((v,i)=>{
  const key=row==='C'&&v.x_ft>775?'poop':row;
  if(!v.size_source)sizes.set('light-starboard-'+key+'-'+(i+1),v.rim_in);
});
// The room opening is defined in X,Z projection. Follow its rim vertices where the
// liner meets the shell. Preserve the recorded clear diameter at the pane.
function sidelight(K,o,templates) {
  const x=o.x_ft,z=o.z_ft,s=o.side==='port'?-1:1, w=o.width_ft/2,h=o.height_ft/2;
  const outer=sizes.get(o.id),rw=outer&&outer[0]/24>w+.03?outer[0]/24:w+.07,
    rh=outer&&outer[1]/24>h+.03?outer[1]/24:h+.07;
  const sides=sidelightSides(o);
  const src=o.src+'. Brass per TRMA paint. Reveal and unmeasured flange section D. See parts/exterior-shell/measurements.csv.';
  const group={d:o.deck,g:'sidelight',conf:'D',src,label:o.id};
  const paint=colour(x,z)==='shell white'?'white paint':'black paint';
  const base=hullP(x,z,s), straight=[-1,1].every(i=>[-1,1].every(j=>Math.abs(hullY(x+i*rw,z+j*rh)-Math.abs(base[1]))<.0002));
  const dining=o.deck==='D'&&o.above_deck_ft===4.75&&Math.abs(24*w-19.75)<.02;
  const key=[sides,w,h,paint,dining].join('/'), mesh=straight?templates.get(key):null;
  if(mesh){K.put(mesh,base,{...group,rz:s>0?0:Math.PI});return;}
  const M=straight?new Mesh():K.m(x,o.deck,'shaped-rims','D',plateSource+'; curved liners registered to openings. Brass per TRMA. Depth inferred.','sidelights on curved shell');
  // The cut follows the curved shell. The seat and glass lie in a plane.
  // Project axes along the waterline and up its perpendicular. Near the
  // counter use normal depth. A Y setback would leave only 1 mm at C15.
  // At the last port light a quarter foot steps beyond the counter.
  const step=S.sternX(z)-x<.3?.05:.25;
  const p=(hullY(x+step,z)-hullY(x-step,z))/(2*step);
  const q=(hullY(x,z+step)-hullY(x,z-step))/(2*step);
  const f=1/Math.hypot(1,p),r=1/Math.hypot(1,q*f);
  const at=(a,b,t)=>{
    if(straight)return [a,t,b];
    if(t===0){
      const dz=b*(o.rise_ft||o.height_ft)/o.height_ft;
      const X=x+s*a*(o.along_ft||o.width_ft)/o.width_ft+(o.skew||0)*dz;
      return [X,s*hullY(X,z+dz),z+dz];
    }
    const dz=b*r,dx=s*a*f-p*q*f*f*dz;
    const offset=x>850?t/Math.hypot(1,p,q):t;
    return [x+dx-(x>850?p*offset:0),base[1]+s*(p*dx+q*dz+offset),z+dz-(x>850?q*offset:0)];
  };
  const ring=(u,v,t)=>Array.from({length:sides},(_,i)=>{
    const a=2*Math.PI*(i+.5)/sides;return at(u*Math.cos(a),v*Math.sin(a),t);
  });
  // Odell shows a dark cut edge. TRMA names brass, without locating an
  // exposed flange. Keep the seat behind the shell. Its section is inferred.
  const c=dining?19/24/Math.cos(Math.PI/sides):w-.015;
  const e=dining?c:h-.015;
  const steps=[[w,h,0],[w,h,-.104],[c,e,-.115],[c,e,-.14]];
  let last;
  for(let i=0;i<steps.length;i++){
    const row=ring(...steps[i]);
    if(last)for(let j=0;j<sides;j++){const k=(j+1)%sides;
      M.quad(i===2?'brass':paint,[last[j],row[j],row[k],last[k]]);
    }
    last=row;
  }
  M.quad('glass',ring(w,h,-.139).reverse());
  if(straight){templates.set(key,M);K.put(M,base,{...group,rz:s>0?0:Math.PI});}
}

// Closed service and coal plates. The inner sheet stays intact. The dark
// centres of the discharge mouths stop against that sheet as well.
function closures(K){
 const {G,F}=tools(K);
 if(!F)return;
 const outline=(w,h,r)=>Array.from({length:20},(_,i)=>{
   const q=Math.floor(i/5),a=(q+i%5/4)*Math.PI/2;
   return [(q===0||q===3?1:-1)*(w/2-r)+r*Math.cos(a),(q<2?1:-1)*(h/2-r)+r*Math.sin(a)];
 });
 for(const s of [-1,1]){
  const close=(x,z,w,h,kind,type='')=>{
    const ash=type==='ash',pantry=type==='pantry';
    if(meets(x,z,s,w/2+.05,h/2+.05))return;
    const outlet=kind==='odell-outlet',vent=kind==='discharge'||outlet,fuel=kind==='coal',paint=vent&&!outlet?red:black;
    const M=G(x,deck(x,z),kind,'D',pantry?'Plate IV p319.png 3742 to 3774 by bulkhead L and Giacobbe port 1981,274. See e581.log. Height and function unknown.':ash?'Read rev 9 note 5 and Plate IV E deck ash places. See ash.csv. Rim section and vertical registration inferred.':outlet?'Odell pixel 671,290. Inverse projection on starboard side. Lip profile inferred.':survey.src+'. Dimensions and stations from the shell development. Lip sections, opposite side and vertical registration uncertain.',pantry?'closed service door forward of L':ash?'ash door':kind+' cover');
    const N=hullN(x,z,s),scale=Math.hypot(N[1],N[2])||1;
    const at=(a,b,t)=>off(x-s*a,z+b*Math.abs(N[1])/scale,s,t);
    const corner=vent?h*.47:fuel?.36:ash?.25:.52;
    let last;
    for(const [d,t] of [[.06,-.018],[.06,.08],[0,.124],[-.086,.124],[-.096,vent?.048:.065]]){
     const R=outline(w+2*d,h+2*d,corner+d).map(([a,b])=>at(a,b,t));
     if(last)for(let i=0;i<R.length;i++){
      const j=(i+1)%R.length;
      M.quad(paint,[last[i],last[j],R[j],R[i]]);
     }
     last=R;
    }
    const mid=at(0,0,vent?.048:.065);
    for(let i=0;i<last.length;i++)M.quad(vent?'black paint':paint,[mid,last[i],last[(i+1)%last.length]]);
    if(fuel)rod(M,paint,mid,at(0,0,.142),.25,12,1);
  };
  for(const [x,d,w,h,side,z,type]of covers)if(!side||side===s)close(x,z,w,h,'doors',type);
  for(const x of coal)if(x!==277.66||s<0)close(x,S.deckSide('F',x)+5.85,1.85,2.45,'coal');
  if(s>0)close(286.55,57.66,1,.79,'odell-outlet');
  for(const [x,z,w,h]of survey.vents)close(x,z,w,h,'discharge');
 }
}
function closeDetails(K){
 if(!K.full)return;
 for(const o of holes){
  if(o.kind!=='sidelight'||!['F','G'].includes(o.deck)||o.x_ft<104||o.x_ft>127)continue;
  const s=o.side==='port'?-1:1, x=o.x_ft,z=o.z_ft, f=face(x,z,s);
  const M=K.m(x,o.deck,'guards','D','TRMA port and starboard sidelight legends. Horizontal axis, diameter and clearance inferred.','guard rods');
  for(const h of o.deck==='F'?[0]:[-.13,.13]){
   const half=Math.sqrt(.414**2-h**2);
   rod(M,'black paint',f([-half,h,-.048]),f([half,h,-.048]),.024,8,1);
  }
 }
 if(!doorStrips)return;
 // Odell, starboard only. Reuse a single rounded rivet head along each return.
 const cap=new Mesh();
 lathe(cap,'black paint',[[.064,-.008],[.064,.014],[.048,.038],[0,.05]],8,([a,b,c])=>[a,c,b]);
 // On the rectified D side the lower row occupies v254 to 284, with
 // ten to eleven spaces per four feet. Use four staggered rows in the
 // existing atlas. Keep both seams clear of the door rebates.
 const joint=K.m(295,'D','odell-strakes','D','Odell D side, measure/rivet-grid.png. Edge registration about 0.3 ft. Stagger and relief inferred.','landings and butt straps');
 const plate=(x0,x1,h0,h1,vertical=false)=>{
   const n=vertical?2:Math.ceil((x1-x0)/1.5);
   const at=(x,h,d)=>off(x,S.deckSide('D',x)+h,1,d);
   const uv=(x,h,a,b)=>vertical?[h/3.65,(2+.08+.84*(x-a)/(b-a))/4]:[x/3.65,(2+.08+.84*(h-h0)/(h1-h0))/4];
   const band=(x,y)=>[[x,h0],[x,h1],[y,h1],[y,h0]];
   const d=vertical?.091:.055;
   for(let i=0;i<n;i++){
     const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n,P=band(a,b);
     joint.quad('lap shell black',P.map(([x,h])=>at(x,h,vertical&&x===x1?.008:d)),P.map(([x,h])=>uv(x,h,a,b)));
     for(let k=0;k<4;k++){
       if((k===0&&i!==0)||(k===2&&i!==n-1))continue;
       const l=P[k],r=P[(k+1)%4];
       joint.quad(black,[at(...l,-.006),at(...r,-.006),at(...r,vertical&&r[0]===x1?.008:d),at(...l,vertical&&l[0]===x1?.008:d)]);
     }
   }
 };
 for(const [a,b] of [[274,291.5],[296.2,303.55],[308.25,316]])plate(a,b,3.04,4.02);
 plate(274,316,8.06,9.04);
 plate(274,316,9.08,10.03);
 // One exposed edge, two contiguous four-column repeats. The return fades into the plate.
 for(const x of [278.94,311.96]){
   plate(x,x+2.68,3.05,10.04,true);
 }
 const head=(x,h)=>{
  const z=S.deckSide('D',x)+h;
  if(meets(x,z,1,.1,.1))return;
  K.put(cap,hullP(x,z,1),{d:'D',g:'odell-rivet',conf:'D',src:'Odell, pixels 330 to 773. Row axes from measure/odell.mjs. Pitch and head size inferred.',label:'door return rivet'});
 };
 for(const [x,a,b] of [[288.4,4.26,7.38],[291.07,4.1,6.51],[296.85,3.31,6.25],[300.44,3.56,5.78],[303.55,3.78,6.7],[308.57,3.56,6.33],[312,3.56,7.3]]){
  const n=Math.round((b-a)/.45);
  for(let j=0;j<=n;j++)head(x,a+(b-a)*j/n);
 }
 for(const x of [293.85,305.9])for(const h of [7.65,7.96]){
  for(let j=-5;j<=5;j++)head(x+j*.415,h);
 }
}
function draught(K){
 if(!K.full)return;
 // Stroke paths in tenths of a foot. Only the span readable in Welch.
 const forms=['01 10 20 31 38 29 19 08 01','02 10 19 09 29','01 10 20 31 33 08 09 39','00 30 15 25 36 38 29 09','29 20 06 36','30 00 04 24 35 38 29 09','30 10 01 08 19 29 38 35 24 04','00 30 19','11 20 31 33 04 08 19 29 38 35 03 01 11','09 29 38 31 20 10 01 03 14 34'];
 const M=K.m(850.35,'T','draught','D','Welch H1513, port side. Arabic figures 23 to 42, six inches. Typeface, opposite face and Titanic applicability uncertain.','after draught scale');
 for(const s of [-1,1])for(let n=23;n<=42;n++){
  for(const [i,d]of [...String(n)].entries()){
   const p=forms[+d].split(' ').map(([a,b])=>[.075*a+.29*i-.26,n+.476-.05*b]);
   for(let j=1;j<p.length;j++){
    const [u,v]=p[j-1],[a,b]=p[j],r=.023/Math.hypot(a-u,b-v),dx=r*(v-b),dz=r*(a-u);
    M.quad('white paint',[[u-dx,v-dz],[a-dx,b-dz],[a+dx,b+dz],[u+dx,v+dz]].map(([x,z])=>off(850.35-s*x,z,s,.085)));
   }
  }
 }
}

// F17. Welch: a light raised line on the knuckle, from the outline of the counter to about X 783, where the
// plate edge goes on without it. Cherbourg: the same line on the port side. Olympic, April 1911: rounded bar.
function knuckleBar(K){
  if(K.coll)return;
  const M=K.m(830,'D','counter-knuckle','C','Welch H1721 and Titanic on her way to Cherbourg for place and run, Olympic stern of April 1911 for the round form. Section 0.4 by 0.2 ft and the forward end (+-4 ft) are inferred, D. See parts/exterior-shell/r8-frozen/measurements.md','raised bar on the counter knuckle');
  const n=K.full?44:16, k=K.full?6:3, H=.2, level=x=>S.deckSide('C',x)+knuckleOffset(x);
  // Follow two waterlines, each to its own end on the centre line.
  const line=e=>{
    let end=870;for(let i=0;i<40;i++)end=(end+S.sternX(level(end)+e))/2;
    return Array.from({length:n+1},(_,i)=>{const u=i/n,x=KNUCKLE_FORE+(end-KNUCKLE_FORE)*(1-(1-u)**1.8),z=level(x)+e;return [x,i===n?0:hullY(x,z),z]});
  };
  const lo=line(-H), hi=line(H);
  const rows=lo.map((a,i)=>{
    const b=hi[i], p=lo[Math.max(0,i-1)], q=lo[Math.min(n,i+1)];
    const t=i===n?[0,-1,0]:norm(sub(q,p)), up=sub(b,a), out=norm(cross(up,t)).map(v=>v), s=out[1]+out[0]<0?-1:1;
    const d=.2*Math.min(1,(a[0]-KNUCKLE_FORE)/1.5);
    return Array.from({length:k+1},(_,j)=>{const w=Math.PI*j/k,c=(1-Math.cos(w))/2,h=-.02+(d+.02)*Math.sin(w);return a.map((v,m)=>v+up[m]*c+out[m]*s*h)});
  });
  for(const s of [1,-1])for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    const Q=[rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]].map(([x,y,z])=>[x,s*y,z]);
    M.quad(black,s>0?Q.reverse():Q);
  }
}

const red='bottom red', black='shell black';
const shaft=(M,m,x0,x1,y,z,r,n)=>rod(M,m,[x0,y,z],[x1,y,z],r,n,1);
function propeller(K,x,y,z,R,hub,pitch,area,hand,phase){
  const wing=y!==0, full=K.full, nr=full?24:7,nc=full?12:4;
  const M=K.m(x,'T',wing?'wing-screws':'centre-screw','D',
    'H&W dimensions via Chirnside and Goncalves. See inventory.md for the two centre accounts. Section, phase and rake inferred from Olympic.',
    wing?'wing screw':'centre screw');
  const material=wing?'steel':'bronze',N=full?32:12;
  const lat=(m,profile)=>lathe(M,m,profile,N,p=>[x+p[2],y+p[0],z+p[1]]);
  lat(material,[[0,-1.92],[hub*.84,-1.92],[hub,-1.46],[hub,1.24],[hub*.9,1.69],[hub*.76,1.89],[0,1.89]]);
  lat('bronze',[[0,1.86],[hub*.78,1.86],[hub*.71,2.25],[hub*.29,3.04],[0,3.34]]);
  // Developed chord integral over three blades. The pitch is the axial
  // advance of one full revolution. Close the section round its entire edge.
  const stations=Array.from({length:nr+1},(_,i)=>{
    const t=Math.sin(i/nr*Math.PI/2),r=hub*.96+(R-hub*.96)*t;
    return {t,r,shape:Math.sqrt(Math.max(.00025,1-t**4))*(.44+.85*t)};
  });
  let integral=0;
  for(let i=1;i<=nr;i++)integral+=(stations[i].shape+stations[i-1].shape)*.5*(stations[i].r-stations[i-1].r);
  for(let b=0;b<3;b++){
    const start=b*Math.PI*2/3+phase,ring=[];
    for(const {t,r,shape} of stations){
      const theta=Math.atan2(pitch,2*Math.PI*r),length=area*shape/(3*integral),line=[];
      for(let j=0;j<2*nc;j++){
        const a=j*Math.PI/nc,q=-.5*length*Math.cos(a),th=start+hand*q*Math.cos(theta)/r;
        const thick=(.022+.34*(1-t)**1.65)*Math.sin(a)*(1+.22*Math.cos(a));
        line.push([x+q*Math.sin(theta)+t*.48+thick,y+r*Math.sin(th),z+r*Math.cos(th)]);
      }
      ring.push(line);
    }
    // Average face normals only along the developed blade. The end caps
    // and bolted root retain a sharp edge.
    const normal=ring.map(row=>row.map(()=>[0,0,0])),tris=[];
    const triangle=(a,b,c)=>{
      const ids=hand>0?[a,b,c]:[a,c,b], [p,q,r]=ids.map(([i,j])=>ring[i][j]);
      if(!full){M.quad('bronze',[p,q,r]);return;}
      const n=cross(sub(q,p),sub(r,p));
      for(const [i,j] of ids)normal[i][j]=addv(normal[i][j],n,1);
      tris.push(ids);
    };
    for(let i=0;i<nr;i++)for(let j=0;j<2*nc;j++){
      const k=(j+1)%(2*nc);
      triangle([i,j],[i,k],[i+1,k]);triangle([i,j],[i+1,k],[i+1,j]);
    }
    const index=full&&ring.map((row,i)=>row.map((p,j)=>M.vert('bronze',p,norm(normal[i][j]),[i/nr,j/(2*nc)])));
    for(const ids of tris)M.tri('bronze',...ids.map(([i,j])=>index[i][j]));
    M.quad('bronze',hand<0?ring.at(-1).reverse():ring.at(-1));
    M.quad('bronze',hand<0?ring[0]:ring[0].reverse());
    if(full&&wing){
      const at=r=>[x,y+r*Math.sin(start),z+r*Math.cos(start)];
      rod(M,'bronze',at(hub-.5),at(hub+.14),1.52,24,1);
      // Olympic shows bolt heads on either side of the blade foot.
      // The exact count and angular spacing on Titanic remain unknown.
      const tangent=[0,Math.cos(start),-Math.sin(start)];
      for(const side of [-1,1])for(const angle of [-.65,-.22,.22,.65]){
        const a=angle+hand*Math.atan2(2*Math.PI*hub,pitch);
        const point=r=>addv(addv(at(r),tangent,side*1.25*Math.cos(a)),[1,0,0],-side*1.25*Math.sin(a));
        rod(M,'steel',point(hub+.125),point(hub+.285),.14,6,1);
      }
    }
  }
}
function sternGear(K){
 const {F,C,G,n}=tools(K);
 if(C){G(855,'T','rudder','C',P3,'rudder').quad('w',[[851,0,3],[866,0,26],[851.9,0,60],[851,0,60]]);return}
 propeller(K,840.6,0,13.6,8.5,1.5,14.5,120,1,.4);
 const B=G(840,'T','stern-frame','D',SP+' and Plate III. Cast aperture reveals from model.mjs, external boss after Welch.','stern frame');
 shaft(B,red,832,839,0,13.6,1.14,n(24,10));
 lathe(B,red,[[.9,-4],[2.25,-2],[2.32,-1],[1.84,.5],[1.72,.7],[1.1,.7]],n(24,10),p=>[836+p[2],p[0],13.6+p[1]]);
 for(const s of [-1,1]){
  propeller(K,818.8,19.5*s,12.6,11.75,2.15,35,160,s,-.105*s);
  const M=G(800,'T','bossings','D',P3+' and Welch H1513. Fairing sections inferred.','wing shaft bossing'),N=n(26,9),J=n(18,8);
  let prev;
  for(let i=0;i<=N;i++){
   const t=i/N,x=736+79.65*t,r=2.2+(58/24-2.2)*t,Z=12.6,ring=[];
   // Rounded outside of the shaft housing returns to the shell on both
   // faces of the supporting web. End flush with the thrust collar.
   const root=(sign)=>{
     const h=sign>0?5.8:1.55, z=Z+sign*(r+h*(1-t*.54));
     const y=hullY(x,z)-.25, v=[];
     for(let j=0;j<5;j++){
       const a=j/5;
       v.push([x,s*(y+(19.5-y)*a),Z+sign*(r+Math.abs(z-Z-sign*r)*(1-a)**2)]);
     }
     return v;
   };
   ring.push(...root(1));
   for(let j=0;j<=J;j++){const a=j*Math.PI/J;ring.push([x,s*(19.5+r*Math.sin(a)),Z+r*Math.cos(a)])}
   ring.push(...root(-1).reverse());
   if(prev)for(let j=1;j<ring.length;j++){
    const Q=[prev[j-1],ring[j-1],ring[j],prev[j]];
    M.quad(red,s>0?Q:Q.reverse());
   }
   prev=ring;
  }
  // The terminal face is concave at the return into the hull.
  for(let j=1;j<prev.length;j++){
    const Q=[[815.65,19.5*s,12.6],prev[j-1],prev[j]];
    M.quad(red,s>0?Q.reverse():Q);
  }
  shaft(M,red,815.6,816.05,19.5*s,12.6,58/24,n(24,12));
  shaft(M,'steel',816,817.1,19.5*s,12.6,1.55,n(24,10));
  let last;
  for(const [x,z] of survey.bilge){
   const b=G(x,'T','bilge-keels','D','Shipbuilder Fig 14, 25 in. Read bilge ends. Edge and taper inferred.','bilge keel');
   const h=Math.min(1,(x-284)/22,(574-x)/22),N=hullN(x,z,s),T=norm([0,-N[2],N[1]]);
   const root=hullP(x,z,s),tip=addv(root,N,Math.max(.05,h*25/12));
   const R=[addv(root,T,-.122),addv(tip,T,-.039),addv(tip,T,.039),addv(root,T,.122)];
   if(last)for(let j=0;j<4;j++){let k=(j+1)%4;b.quad(red,[last[j],R[j],R[k],last[k]])}
   if(x===284||x===574)b.quad(red,x===284?R.slice().reverse():R);last=R;
  }
 }
 const M=G(855,'T','rudder','D','Shipbuilder Fig 17 and Welch H1513. Stock 23.5 in, pintles 11 in. Width 15 ft 3 in. Exposed contour and rib stations estimated.','rudder blade and bearings');
 // Welch edge sampled every foot in measure/rudder.mjs. Interpolate each
 // interval with a cubic Hermite curve. Flat tangents at width extrema.
 const trace=JSON.parse(readFileSync(new URL('../../parts/exterior-shell/rudder.json',import.meta.url)));
 const slope=i=>(trace[i+1][1]-trace[i][1])/(trace[i+1][0]-trace[i][0]);
 const tangent=i=>{
   if(!i)return slope(0);
   if(i===trace.length-1)return slope(i-1);
   const a=slope(i-1),b=slope(i);
   return a*b<=0?0:2*a*b/(a+b);
 };
 const contour=z=>{
   const i=Math.max(0,trace.findIndex(p=>p[0]>=z)-1);
   const [lo,a]=trace[i],[hi,b]=trace[i+1],h=hi-lo,t=(z-lo)/h;
   return a+(b-a)*t*t*(3-2*t)+h*t*(1-t)*((1-t)*tangent(i)-t*tangent(i+1));
 };
 const pins=[3.4,11.2,18.9,26.1,33.4,40.5,47.4],axis=852.03;
 const levels=new Set([1.6,12.2,20.2,27.7,34.4,35,41.8,59.7]);
 // Relief in the moving blade clears each fixed sternpost gudgeon.
 for(const z of pins)for(const d of [-1.6,-1.49,-.09,.025])levels.add(z+d);
 for(let z=2;z<59.7;z+=F?.25:1)levels.add(z);
 const aft=[...levels].sort((a,b)=>a-b).map(z=>[z,contour(z)]);
 // The Shipbuilder specifies five castings. Fig. 17 shows five
 // projecting arms. Assign the topmost to the stock connection (D).
 const joints=[1.6,12.2,20.2,27.7,34.4,59.7];
 const section=(z,x)=>{
   const rebate=pins.some(p=>z>=p-1.49&&z<=p-.09);
   const front=rebate?axis+1.04:851.28;
   const start=rebate?front+.075:851.95,corner=rebate?front+.025:851.42;
   const half=.57-(start-851.95)*.435/(x-851.95);
   return [[start,-half,z],[x,-.135,z],[x,.135,z],[start,half,z],[corner,half*.7,z],[front,0,z],[corner,-half*.7,z]];
 };
 for(let i=1;i<joints.length;i++){
   const casting=F?G(855,'T','rudder-section-'+i,'D','Shipbuilder sb-217 and Fig 17. Five separate castings. Joint registration D.','rudder casting '+i):M;
   let prev;
   for(const [z,x] of aft){
     if(z<joints[i-1]||z>joints[i])continue;
     const mat=z<=35?red:black,ring=section(z,x);
     if(prev)for(let j=0;j<ring.length;j++){let k=(j+1)%ring.length;casting.quad(mat,[prev[j],prev[k],ring[k],ring[j]])}
     if(F||i===1)if(!prev)casting.quad(mat,ring.slice().reverse());
     prev=ring;
   }
   if(F||i===5)casting.quad(joints[i]<=35?red:black,prev);
 }
 if(F){
  // Head centres in the Fig 17 detail, parts/exterior-shell/measure/bolts.jpg.
  // Read along the visible port run. Perspective and hidden face are uncertain.
  const runs=[
   [12.2,[168,191,211,231,251,273,295,316,337,358,378,399,420]],
   [20.2,[165,185,206,227,248,269,290,313,335,357,377,398,419,441,461,481]],
   [27.7,[152,174,195,216,236,256,277,299,320,341,362,384,404,420,439,460]],
   [34.4,[159,178,199,222,241,263,285,308,330,350,371,393]],
   [41.8,[151,173,193,215,236,258]]
  ];
  const bolts=G(855,'T','rudder-bolts','D','Shipbuilder sb-217, bolts 2 to 3.5 inches. Fig 17 head spacing approximate, hidden face mirrored.','rudder flange bolts');
  for(const [z,marks] of runs){
   const mat=z<=35?red:black,x=contour(z);
   for(const s of [-1,1]){
    const f=(a,b,t)=>[a,s*(.57-(a-851.95)*.435/(x-851.95)+t),z+b];
    const arm=a=>[f(a,-.52,-.04),f(a,-.39,.31),f(a,.36,.31),f(a,.49,-.04)];
    const L=arm(852.14),R=arm(x-.16);
    for(let j=0;j<3;j++)M.quad(mat,[L[j],R[j],R[j+1],L[j+1]]);
    M.quad(mat,L);M.quad(mat,R.reverse());
    for(const mark of marks){
      const t=(mark-marks[0])/(marks.at(-1)-marks[0]),a=852.52+(x-.51-852.52)*t;
      const r=(3.5-1.5*t)/24;
      rod(bolts,mat,f(a,-.58,.16),f(a,.59,.16),r,12,1);
      for(const end of [-1,1])rod(bolts,mat,f(a,end*.43,.16),f(a,end*.565,.16),r*1.35,6,1);
    }
   }
  }
 }
 rod(M,black,[axis,0,47.43],[axis,0,60.15],23.5/24,n(28,10),1);
 for(const z of pins){
  const m=z<35?red:black;
  rod(M,'steel',[axis,0,z-1.6],[axis,0,z+2.01],11/24,n(16,6),1);
  if(F)rod(M,'steel',[axis,0,z+1.6],[axis,0,z+2.06],.69,6,1);
  for(const j of [-1,1]){
   const piece=j<0?B:M,lo=z+(j<0?-1.47:.11),hi=z+(j<0?-.11:1.63);
   piece.box(m,j<0?850.83:852.15,j<0?axis:853.94,-.79,.79,lo,hi);
   rod(piece,m,[axis,0,lo],[axis,0,hi],1.01,n(20,8),1);
  }
 }
 if(F){
  // Welch lower flange strip on the port face. The opposite face is hidden.
  // Leave the short lengths obscured by the casting arms unassigned.
  const strip=G(855,'T','flange','D','Welch, port side. Pixels 1030 to 1046, V1328 to 1730. Bolt heads resolved at intervals only.','rudder flange');
  for(const [lo,hi] of [[6.2,11.57],[12.84,19.5],[20.92,23.9]]){
   const faceY=z=>-.57+.435*1.63/(contour(z)-851.95);
   const edge=z=>[[-.22,.025],[.22,.025],[.22,-.088],[-.22,-.088]].map(([a,b])=>[853.58+a,faceY(z)+b,z]);
   const a=edge(lo),b=edge(hi);
   for(let j=0;j<4;j++)strip.quad(red,[a[j],a[(j+1)%4],b[(j+1)%4],b[j]]);
   strip.quad(red,a.slice().reverse());strip.quad(red,b);
   for(const z of [6.36,7.77,9.12,10.43,13.16,14.45,15.82,17.13,18.55,21.12,22.47,23.65]){
     if(z<lo||z>hi)continue;
     rod(strip,red,[853.58,faceY(z)-.085,z],[853.58,faceY(z)-.155,z],.086,6,1);
   }
  }
  const bar=G(430,'T','keel-bar','D','Shipbuilder 1911 keel description. Bar length uncertain. Keep datum at underside.','flat keel bar');
  bar.box(red,76,814,-19.5/24,19.5/24,0,.25,'b');
 }
}

export function build(K) {
  const templates=new Map();
  plating(K);
  closures(K);
  closeDetails(K);
  draught(K);
  knuckleBar(K);
  const { F, L, C, n, G, zb, wire } = tools(K);
  // ==== glass and frames of the side lights, windows and shell doors
  if (!C) for (const o of OP) { if (o.owner !== 'hull' || !o.side || !o.width_ft || o.deck === 'B') continue; if(o.kind==='sidelight' && hullY(o.x_ft,o.z_ft)<=0)continue; if(F && o.kind==='sidelight'){sidelight(K,o,templates); continue;} const s = o.side === 'port' ? -1 : 1, x = o.x_ft, z = o.z_ft, w = o.width_ft, h = o.height_ft, M = G(x, o.deck, 'lights', 'C', 'records/exterior-ports.json for the places; frame form after the photographs', 'side lights and windows'), nn = hullN(x, z, s), at = (a, b, d = 0) => { const p = hullP(a, b, s); return [p[0] - nn[0] * d, p[1] - nn[1] * d, p[2] - nn[2] * d]; }, rect = o.shape === 'rect', door = o.kind === 'shell door';
    if (L) { const k = 8, P = rect ? [[x - w / 2, z - h / 2], [x + w / 2, z - h / 2], [x + w / 2, z + h / 2], [x - w / 2, z + h / 2]] : Array.from({ length: k }, (_, i) => { const a = (i + .5) / k * 2 * Math.PI, dz = (o.rise_ft||h) / 2 * Math.sin(a); return [x + (o.along_ft||w) / 2 * Math.cos(a) + (o.skew||0)*dz, z + dz]; }); const Q = (s > 0 ? P.reverse() : P).map(p => at(...p, -.1));
      if (door) coloured(M,Q,Q.map(([X,Y,Z]) => [X,Z]),'');
      else M.quad('dark glass',Q);
      continue;
    }
    const loop = loopOf({ s: x, w, b0: z - h / 2, b1: z + h / 2, kind: rect ? 'win' : 'port' }); if (s > 0) loop.reverse(); const wall = o.deck === 'B' ? 'white paint' : z > whiteBreak(x) ? 'white paint' : 'black paint';
    if (door && o.deck === 'D') { // flush leaf with round corners, two tall windows, strap hinges and corner knobs (Odell photograph)
      const at2 = (t, b, d = 0) => at(x + (s > 0 ? -t : t), z + b, d), hw = 2.2, hh = 3.25, R = .55, cr = t => { const e = Math.max(0, Math.abs(t) - (hw - R)); return R - Math.sqrt(Math.max(0, R * R - e * e)); }, cuts = [-hw, ...[.75, .4, .15].map(e => -hw + e * R), -hw + R, 0, hw - R, ...[.15, .4, .75].map(e => hw - e * R), hw], leaf = -.045, wn = [-.58, .58].map(t => ({ s: t, w: .9, b0: 0, b1: 2.05, kind: 'win' }));
      panel(M, { cuts, lo: t => -hh + cr(t), hi: t => hh - cr(t), holes: wn.map(e => ({ x0: e.s - e.w / 2 - .04, x1: e.s + e.w / 2 + .04, b0: e.b0 - .05, b1: e.b1 + .05, loop: loopOf(e), id: 'win' })), map: (t, b) => at2(t, b, leaf), mat: wall, uv: (t, b) => [t * .3, b * .3] });
      for (let i = 0; i + 1 < cuts.length; i++) { const [a, b] = [cuts[i], cuts[i + 1]]; for (const g of [1, -1]) { const q = [at2(a, g * (hh - cr(a)), 0), at2(b, g * (hh - cr(b)), 0), at2(b, g * (hh - cr(b)), leaf), at2(a, g * (hh - cr(a)), leaf)]; M.quad(wall, g < 0 ? q.reverse() : q); } } for (const g of [1, -1]) { const q = [at2(g * hw, -hh + R, 0), at2(g * hw, hh - R, 0), at2(g * hw, hh - R, leaf), at2(g * hw, -hh + R, leaf)]; M.quad(wall, g > 0 ? q.reverse() : q); }
      // Rebate behind the rounded corners of the leaf and the square cutout.
      for(let i=1;i<cuts.length;i++)for(const g of [-1,1]){
        const a=cuts[i-1],b=cuts[i];
        if(!cr(a)&&!cr(b))continue;
        const Q=[[a,hh-cr(a)-.05],[b,hh-cr(b)-.05],[b,hh+.01],[a,hh+.01]].map(([t,h])=>at2(t,h*g,.006));
        M.quad(wall,g>0?Q:Q.reverse());
      }
      // A single continuous rebate. The generic window has a third wall
      // return at the sash which would share four edges with the frame.
      for(const e of wn){
        const map=(t,b,d)=>at2(t,b,d+leaf), loop=loopOf(e);
        mould(M,wall,map,loop,[[-.1,0],[-.1,-.035],[-.075,-.055],[0,-.055],[0,.1],[.04,.1],[.07,.13],[.07,.19]]);
        M.quad('dark glass',loop.map(([t,b])=>map(e.s+(t-e.s)*(.9-.14)/.9,b<1?.07:1.98,.17)));
      }
      const g = (o.hinge === 'forward' ? 1 : -1) * s; for (const b of [1.65, -2, -2.75]) { const [p, q] = [g * (hw - .45), g * (hw + 1.2)].sort((a, b) => a - b); slab(M, wall, at2, p, q, b - .11, b + .11, -.16, leaf); rod(M,wall,at2(g*hw,b-.25,-.17),at2(g*hw,b+.25,-.17),.135,12,1); } for (const [t, b] of [[-g * (hw + .3), -3.2], [g * hw * .1, hh + .3]]) slab(M, wall, at2, t - .16, t + .16, b - .16, b + .16, -.22, 0); continue; }
    if (door) {
      // A white reveal below the stripe showed as a bright rectangle
      // at a grazing angle. Continue each paint band around the jamb.
      const pieces=loop.map(p=>at(...p,.12));
      for(let j=0;j<loop.length;j++){
        const k=(j+1)%loop.length;
        const Q=[at(...loop[j]),at(...loop[k]),pieces[k],pieces[j]];
        coloured(M,Q,Q.map(([X,Y,Z])=>[X,Z]),'');
      }
      coloured(M,pieces,pieces.map(([X,Y,Z])=>[X,Z]),'');
      continue;
    }
    fitting(M, at, loop, { wall, frame: rect ? (w > 2.5 ? 'white paint' : 'dark frame') : 'brass', fw: rect ? .14 : .1, bars: rect ? [2, 1] : [1, 1], set: rect ? .1 : .16 }); }
  // ==== rudder, stern post gear, screws, bossings, bilge keels
  sternGear(K);
  // The cut crosses C deck. Both levels share the registered polygon.
  if (!C) for (const o of OP) {
    if (o.kind !== 'mooring pipe') continue;
    const s = o.side === 'port' ? -1 : 1;
    const f = face(o.x_ft, o.z_ft, s), k = o.xyz_ft.length;
    const M = G(o.x_ft, 'C', 'mooring-pipes', o.conf, o.src, 'mooring pipe');
    const E = (i, q, d) => {
      const a = i * 2 * Math.PI / k;
      return f([(o.axes_ft[0] + q) * Math.cos(a), (o.axes_ft[1] + q) * Math.sin(a), d]);
    };
    // Embed the outer return into the curved plate. Run the liner through
    // the registered edge and keep the inboard mouth open.
    const profile = [[.22, -.04], [.22, .03], [.1, .2], [0, .1], [0, 0], [0, -.38]];
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k;
      for (let r = 1; r < profile.length; r++) {
        const a = profile[r - 1], b = profile[r];
        M.quad(r < 4 ? 'shell black' : 'black paint',
          [E(i, ...a), E(j, ...a), E(j, ...b), E(i, ...b)]);
      }
    }
  }
  if(!C)paintNames(K);
}

// Use the actual triangles, including the two deck sheets at the sheer.
// Clip in lettering coordinates. Intersections retain the shell triangle's
// plane and UV transform. The .005 ft bias is only for depth precision.
function paintNames(K){
 for(const aft of [false,true])for(const side of ['port','starboard']){
   const s=side==='port'?-1:1,base=new Mesh(),sx=aft?7:0;
   for(const t of ['C','D'])for(const xr of SHELLX[t]||[null])shell(base,t,sx,side,K.lod,xr);
   const M=K.m(aft?875:48,'C','letters',aft?'D':'C',aft?
    SP+'. Welch and earlier film notes. Separation and width inferred.':
    'Stuart 10 April, bowfit.mjs, camera RMS 1.02 ft. Height 18 inches.',aft?'name and registry':'bow name');
   const top=S.deckSide('C',874)+2.9;
   for(const [zc,width,v0] of aft?[[top-1.1,9,.25],[top-2.8,11,0]]:[[0,15.3,.5]]){
    const map=([x,y,z])=>aft?[x,y,z,y/width+.5,z-zc+.5]:
      [x,y,z,s>0?(56.3-x)/width:(x-41)/width,(z-S.deckSide('C',x)+.1)/1.5];
    const faces=[base.parts['shell black']];
    // Continue the same strokes over raised laps and their returns. A
    // shell-only decal loses a quarter of the bow strokes behind the laps.
    if(K.full)for(const {name,mesh} of K.map.values()){
      if(!name.match(/^hull-S[07]-[CD]-(laps|butts)-/)||!name.startsWith('hull-S'+sx+'-'))continue;
      for(const mat of ['shell black','lap shell black'])if(mesh.parts[mat])faces.push(mesh.parts[mat]);
    }
    for(const {pos,idx} of faces)for(let i=0;i<idx.length;i+=3){
      const ids=[idx[i],idx[i+1],idx[i+2]];
      if(ids.some(k=>pos[k*3+1]*s<0))continue;
      if(aft?ids.every(k=>pos[k*3]<867):ids.every(k=>pos[k*3]<41)||ids.every(k=>pos[k*3]>56.3))continue;
      let P=ids.map(k=>map(pos.slice(k*3,k*3+3)));
      for(const k of [3,4])for(const boundary of [0,1]){
        const out=[];
        for(let j=0;j<P.length;j++){
          const a=P[j],b=P[(j+1)%P.length],u=a[k]-boundary,v=b[k]-boundary;
          if(boundary?u<=0:u>=0)out.push(a);
          if(u*v<0)out.push(mix(a,b,u/(u-v)));
        }
        P=out;
      }
      if(P.length<3)continue;
      M.quad('yellow letters',P.map(([x,y,z])=>aft?[x+.005,y,z]:[x,y+s*.005,z]),
        P.map(([,,,u,v])=>[u,v0+(.05+.9*v)*(aft?.25:.5)]));
    }
   }
 }
}
