// SPDX-License-Identifier: GPL-3.0-or-later
// Open decks at the two ends. Feet, X aft, Y starboard. Evidence and camera residuals in parts/exterior-ends/inventory.md.
import { S, OP, hullY, edgeY, railZ } from './model.mjs';
import { Z, DROP, tube, rod, lathe, beam, obox, move, rail, run, roof, addv, steps } from './kit.mjs';
import { Mesh } from '../lib/panel.js';
import { V, PUB } from './local.mjs';
const $ensign = V.ensign?.v;
import { SP, P3, hullP, hullN, face, tools, benches } from './gearlib.mjs';
const W = 'white paint', B = 'black paint', R = 'mast brown', G = 'grey paint', sides = [-1,1], pi = Math.PI;
const SB = 'The Shipbuilder, June 1911 pp 113, 114, 125, 126', T = 'Barker, Titanic at Queenstown, 11 April 1912 (poop-deck-from-boat-deck)',
  BW = 'Browne, titanic-starboard-bow-by-father-browne, 10 April 1912, camera r8',
  BK = 'Barker, poop-deck-from-boat-deck, 11 April 1912, camera r8b (4.1 px in 1708)',
  RA = 'Rau, Olympic foredeck, June 1911', BR = 'Browne, starboard bow 10 April 1912', S3 = 'Stuart, rms-titanic-3, 10 April 1912';
const FC='titanic-s-forecastle, 5 April 1912, camera forecastle-ends-5 (1.9 px in 1176 at the bridge)',
  B9='Barker, poop-deck-from-boat-deck, 11 April 1912, camera poop-ends-2 (7.5 px in 1708)';
const circle = (k,f) => Array.from({length:k+1},(_,i)=>f(2*pi*i/k));
const wheel = (M,mat,x,y,z,r,thick,spokes=0) => {
  tube(M,mat,circle(20,a=>[x+r*Math.cos(a),y,z+r*Math.sin(a)]),thick,6);
  for(let i=0;i<spokes;i++){
    const a=2*pi*i/spokes;
    rod(M,mat,[x,y,z],[x+r*Math.cos(a),y,z+r*Math.sin(a)],thick*.7,5);
  }
};
const place = (K,mesh,d,x,y,label,conf,src,rz=0,dz=0) =>
  K.put(mesh,[x,y,Z(d,x,y)+dz],{d,g:'end-fittings',label,conf,src,rz});
const deck = (x,y=0,h=0) => [x,y,Z('B',x,y)+h];
const edge = x => edgeY('B',x);
function anchors(K) {
  const {F,C,n,G:group,zb}=tools(K);
  // ==== hawse pipes, anchors, cables
  if(!C)for(const s of sides){
    const x=17.5,z=67.3,f=face(x,z,s),id=s>0?'hawse-starboard':'hawse-port';
    const M=group(x,'D','anchors','D',SP+', '+S3+' and PB. Hall type. Size and throat depth D.','side anchor and hawse pipe');
    const k=n(28,10), E=(a,r,o)=>f([r*Math.cos(a),1.47*r*Math.sin(a),o]);
    const profile=[[3.12,.025],[2.97,.38],[2.75,.56],[2.54,.6],[2.22,.54],[1.96,.29],[1.91,-.26],[1.83,-1.37]];
    for(let i=0;i<k;i++){
      const a=i/k*2*pi,b=(i+1)/k*2*pi;
      for(let j=1;j<profile.length;j++){
        const p=profile[j-1],q=profile[j];
        const pts=[E(a,...p),E(b,...p),E(b,...q),E(a,...q)];
        M.quad('shell black',s>0?pts:pts.reverse());
      }
    }
    if(!OP.some(o=>o.id===id))M.quad('dark glass',circle(k,a=>E(a,1.96,.084)).slice(1));
    else if(F){
      // Unknown internal bend. The structural cut and its liner use
      // identical ellipse samples at C and B. Keep the centre unobstructed.
      const bore=group(x,'D','anchors-bore','D',SB+' and deck troughs. Internal transition estimated.','side hawse lining');
      const rings=[circle(k,t=>E(t,1.83,-1.37))];
      // Turn away from the shell before rising. In one straight loft
      // the crown doubled back across the last section of the mouth.
      rings.push(circle(k,t=>[18.21-1.53*Math.cos(t),s*(3.82+.81*Math.sin(t)),69.55+1.25*Math.sin(t)]));
      for(const [u,v,rx,ry,d] of [[18.55,4.52,1.32,1.04,null],[19.2,5.75,1.10,.96,'C'],[20.3,7.0226,.95,.83,'B']]){
        rings.push(circle(k,t=>{
          const x=u-rx*Math.cos(t),y=s*(v+ry*Math.sin(t));
          return [x,y,d?Z(d,x,y)-DROP:71.6+.34*Math.sin(t)];
        }));
      }
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1],b=rings[j];
        for(let i=1;i<a.length;i++){
          const q=[a[i-1],a[i],b[i],b[i-1]];
          if(s<0)q.reverse();
          bore.quad('shell black',[q[0],q[1],q[2]]);
          bore.quad('shell black',[q[0],q[2],q[3]]);
        }
      }
    }
    if(s===1){
      const o=group(1,'D','anchors-stem','D',SB+' p125, Stuart, port bow and Read centre anchor figs 13 and 14. Open mouth. Section estimated.','stem hawse casting');
      // Sweep the casting out of both shell plates, round the lip and
      // return through hawse-centre. No cap spans the bore.
      // Port and Stuart outline sections. At the two tips of the
      // lens the casting runs back to the stem. The outer skirt follows
      // the plate and the hollow cheek turns into the pipe at the lip.
      // Half breadth, half height, axial offset at tips, fraction of
      // plate depth, extra sweep at mid-height, taper toward both tips.
      const contour=[
        [1.32,2.77,.035,1,0,0],[1.23,2.70,-.012,.98,-.05,.08],
        [1.12,2.61,-.028,.87,-.21,.17],[1.01,2.50,-.044,.63,-.39,.26],
        [.90,2.42,-.063,.35,-.34,.40],[.79,2.27,-.080,.17,-.28,.48],
        [.69,2.11,-.095,.08,-.215,.54],[.625,1.96,-.107,.023,-.145,.55],
        [.56,1.82,-.112,0,-.118,.54],[.50,1.64,-.10,0,-.125,.51],
        [.45,1.46,-.064,0,-.116,.46],[.425,1.30,.025,0,-.10,.42],
        [.43,1.20,.24,0,-.06,.31],[.49,1.16,.85,0,0,.12],
        [.58,1.15,3.55,0,0,0]];
      const rings=contour.map(([ry,rz,offset,follow,sweep,taper])=>circle(n(56,16),t=>{
        const c=Math.cos(t),v=Math.sin(t),y=ry*c*(1-taper*v*v),z=75.4+rz*v,stem=S.stemX(z);
        let lo=stem,hi=8;
        if(follow)for(let i=0;i<24;i++){
          const x=(lo+hi)/2;
          if(hullY(x,z)<Math.abs(y))lo=x;else hi=x;
        }
        return [stem+follow*(hi-stem)+offset+sweep*c*c,y,z];
      }));
      if(F&&OP.some(o=>o.id==='hawse-centre')){
        // Rise toward the hawser reel on C. The last ring clears the deck.
        for(const [x,z,r,dx,dz] of [[4.56,75.72,.54,.27,.68],[5.6,77.3,.46,.34,.33]])
          rings.push(circle(56,t=>[x-dx*Math.sin(t),r*Math.cos(t),z+dz*Math.sin(t)]));
      }
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1],b=rings[j];
        for(let i=1;i<a.length;i++){
          o.quad('shell black',[a[i-1],b[i-1],b[i]]);
          o.quad('shell black',[a[i-1],b[i],a[i]]);
        }
      }
    }
    if(s===1&&process.env.TITANIC_ANCHOR_STATE==='stuart'){
      const m=group(x,'D','anchor-paid','D',S3+' deployed on 10 April, bar from SB. Last link crosses the waterline.','paid starboard cable');
      const p=f([0,0,1.32]);
      for(let i=0;i<16;i++){
        const at=(u,v)=>[p[0]+(i%2?u:0),p[1]+(i%2?0:u),p[2]-i*2.303+v];
        tube(m,B,circle(20,a=>at(.58*Math.sin(a),1.31*Math.cos(a))),.140625,n(12,4));
        rod(m,B,at(-.57,0),at(.57,0),.114,n(7,4));
      }
      continue;
    }
    // Housed form. A shoulder and transverse crown carry two tapered flukes.
    beam(M,B,f([0,-4.32,.68]),f([0,.44,.28]),.83,.76);
    rod(M,B,f([-2.47,-4.21,.89]),f([2.47,-4.21,.89]),.63,n(16,6),1);
    rod(M,B,f([-2.73,-4.21,.89]),f([2.73,-4.21,.89]),.31,n(12,5),1);
    for(const v of sides){
      const P=[[1.03,-4.26,.62],[1.71,-4.07,1.05],[2.88,-3.36,1.16],[2.62,-1.75,.95],[2.23,-.58,.33],[1.54,-1.9,.45]];
      const ring=P.map(([u,t,d])=>f([u*v,t,d])),ridge=f([2.05*v,-2.61,1.63]);
      for(let j=0;j<P.length;j++){
        const a=ring[j],b=ring[(j+1)%P.length];
        M.quad(B,s*v<0?[ridge,a,b]:[ridge,b,a]);
        M.quad(B,s*v>0?[f([1.98*v,-2.53,.32]),a,b]:[f([1.98*v,-2.53,.32]),b,a]);
      }
    }
  }
  // Two adjoining openings, one uninterrupted lining. Taper the bottom back from the shell.
  const [a,b]=OP.filter(o=>o.kind==='anchor well' && o.deck==='B').sort((a,b)=>a.x_ft[0]-b.x_ft[0]);
  const rim=[...a.poly_ft.slice(0,4),...b.poly_ft,...a.poly_ft.slice(4)];
  const M=group(14,'B','anchor-well','D',P3+' and ANC, well depth and margins inferred','centre anchor well');
  const z=Z('B',17)-2.15, base=rim.map(([x,y])=>[Math.max(x,3.2),y*.94,z]);
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length, p=deck(...rim[i]),q=deck(...rim[j]);
    M.quad(C?'w':G,[p,q,base[j],base[i]]);
    if(F)rod(M,W,p,q,.085,6);
  }
  for(const [i,j] of [[0,1],[1,2],[2,3],[4,5]])M.quad(C?'w':G,[base[i],base[j],base.at(-1-j),base.at(-1-i)]);
  const A=group(14,'B','centre-anchor','B',SB+' and J Smith, Hingley anchors. 18 ft 6 by 10 ft 9. Stowage after Plate IV.','Hall centre anchor');
  {
    // The shackle rises through the forward lip. The broad head lies aft.
    beam(A,B,[2.8,0,Z('B',2)+.04],[16.4,0,z+.55],1.12,1.05);
    tube(A,B,[[3.4,-.54,Z('B',2)+.58],[2.25,-.54,Z('B',2)+.58],[1.53,0,Z('B',2)+.58],[2.25,.54,Z('B',2)+.58],[3.4,.54,Z('B',2)+.58]],.18,n(10,4));
    rod(A,B,[3,-.87,Z('B',2)+.56],[3,.87,Z('B',2)+.56],.22,n(12,5),1);
    // Polygonal change of section at the throat, shank and crown.
    for(const s of sides){
      const sections=[[9.95,2.1,2.34,1.14,1.42],[11,1.75,3.05,.8,1.76],[14,1.42,4.32,.16,2.05],[15.2,.38,5.375,0,2.3],[16.95,.36,5.375,.1,2.17],[17.52,.38,4.4,.43,1.74],[18.35,.2,1.65,.62,1.63],[19.85,.18,.83,.76,1.45]].map(([x,u,v,l,h])=>[[x,u*s,z+l],[x,v*s,z+l],[x,v*s,z+h],[x,u*s,z+h]]);
      for(let i=1;i<sections.length;i++)for(let j=0;j<4;j++){
        const p=sections[i-1],q=sections[i],k=(j+1)%4,v=[p[j],p[k],q[k],q[j]];
        A.quad(B,s>0?v:v.reverse());
      }
      A.quad(B,sections.at(-1)); A.quad(B,sections[0].reverse());
    }
    rod(A,B,[16,-2,z+1.12],[16,2,z+1.12],.67,n(14,6),1);
  }
  if(F){
    // Read, Securing Clamps for Titanic's Center Anchor, figs 1 and 5.
    // The asymmetric third clamp crosses only the starboard arm.
    const clamp=group(12,'B','anchor-clamps','D','Read anchor clamps figs 1 and 5. Seats, height and strap sections estimated.','three anchor clamps');
    for(const [x,y,half,h] of [[5.85,0,.75,Z('B',2)+.64],[15.2,0,.61,z+2.26],[11.3,2.47,.94,z+1.79]]){
      clamp.box(G,x-.19,x+.19,y-half-.095,y+half+.095,h,h+.145);
      for(const v of [y-half,y+half])rod(clamp,G,[x,v,z],[x,v,h+.19],.086,8,1);
    }
  }
  const Cn=group(22,'B','anchor-crane','D',P3+', '+S3+' and '+RA+', Read centre anchor p. 4. Guy and sheave shape estimated','centre anchor crane');
  // Read gives 16 ft 6 in reach and 21 ft 6 in overall. The crown
  // of the estimated one foot sheave defines the high point.
  const h=Z('B',22),head=h+21;
  lathe(Cn,C?'w':W,[[1.37,-.12],[1.37,.35],[1.02,.52],[.79,1.15],[.58,13.87],[.69,14.06],[.69,14.32],[.42,14.46],[0,14.46]],n(18,6),move([22,0,h]));
  if(C)return;
  for(const s of sides) {
    beam(Cn,W,[22.5,s*.51,h+.97],[26.5,s*.47,h+1.15],.21,.36);
    beam(Cn,W,[26.5,s*.47,h+1.15],[38.5,s*.25,head-.12],.132,.23);
    rod(Cn,'steel',[22,s*.48,h+14.2],[38.5,s*.24,head+.16],.054,5);
  }
  rod(Cn,B,[38.5,-.38,head],[38.5,.38,head],.5,n(16,6),1);
  // r9: port bow (rms-titanic-4) and Stuart show the stay to X 79.0, Y -2.9, Z 85.9 and thick from X 68.7. Its foot is hidden.
  // A straight line on to the deck would cross hatch 1, so it ends at the after edge of the cover, about 2.3 ft over the seen end.
  {const a=[38.5,0,head+.16],b=[87.18,-3.5,Z('B',81.1,0)+3.17],at=t=>a.map((v,i)=>v+(b[i]-v)*t),k=(68.7-38.5)/(87.18-38.5);
    rod(Cn,'steel',a,at(k),.071,5);rod(Cn,B,at(k),b,.13,n(8,4),1);
    if(F){rod(Cn,B,at(k-.012),at(k+.035),.22,8,1);rod(Cn,B,[b[0],b[1]-.2,b[2]],[b[0],b[1]+.2,b[2]],.16,8,1);}}
  rod(Cn,'steel',[22,0,h+14.2],deck(2,0,3.42),.064,5);
  rod(Cn,W,deck(2,0),deck(2,0,3.52),.142,8,1);
  if(F){
    for(const s of sides){
      beam(Cn,W,[37.58,s*.33,head-.76],[38.89,s*.33,head+.02],.103,.44);
      rod(Cn,B,[38.5,-.54*s,head],[38.5,-.35*s,head],.159,9,1);
    }
    rod(Cn,'steel',[38.85,0,head+.03],[37.06,0,head-1.22],.05,5);
    lathe(Cn,B,[[0,0],[.18,.1],[.21,.49],[0,.65]],10,move([37.06,0,head-1.83]));
    for(let i=0;i<8;i++){const u=i/8;rod(Cn,W,[26.5+12*u,.47-.22*u,h+1.26+(head-.12-h-1.15)*u],[26.5+12*u,-.47+.22*u,h+1.26+(head-.12-h-1.15)*u],.075,5);}
  }
}

function mooring(K){
  const {F,C,n}=tools(K);
  const turned=(r,h,white=false)=>{
    const m=new Mesh();
    lathe(m,C?'w':B,F?[[r*1.24,-.18],[r*1.24,.15],[r*1.16,.22],[r*1.16,.34],[r,.39],[r,.59],[r*.83,.61],[r*.7,h*.46],[r*.7,h*.62],[r*.78,h-.38],[r,h-.19],[r,h],[0,h]]:[[r,-.15],[r,h],[0,h]],n(24,7));
    if(F)for(const d of [0,45,90,135,180,225,270,315]){
      const f=(t,z)=>[r*t*Math.cos(d*pi/180),r*t*Math.sin(d*pi/180),z];
      tube(m,B,[f(.88,.52),f(.74,h*.42),f(.74,h*.63),f(.81,h-.36)],.082,6);
    }
    if(white&&!C)lathe(m,W,[[r*.99,h-.02],[r*.99,h+.07],[r*.3,h+.11],[0,h+.11]],n(24,10));
    else if(F)lathe(m,'bronze' ,[[r*.98,h],[r*.96,h+.06],[r*.5,h+.13],[0,h+.14]],24);
    return m;
  };
  const small=turned(1.95,3.1,true), largeFore=turned(2.23,3.6,true), large=turned(2.23,3.6), bitt=new Mesh();
  const wellBitt=new Mesh();
  for(const m of [bitt,wellBitt])m.box(C?'w':B,-3.6,3.6,-1.27,1.27,-.23,C?2.75:.32,'b');
  if(!C) for(const x of [-2.25,2.25]){
    // r9: the forward well posts have a flat pale lid with one ring, no dome.
    lathe(wellBitt,B,F?[[1.11,.32],[1.11,.47],[.94,.58],[.94,2.51],[1.07,2.56],[1.12,2.66],[1.12,2.78]]:[[1,.32],[1,2.8]],n(18,7),move([x,0,0]));
    lathe(wellBitt,G,[[F?1.12:1,2.78],[F?1.06:.96,2.84],[0,2.88]],n(18,7),move([x,0,0]));
    if(F)tube(wellBitt,B,circle(18,a=>[x+.75*Math.cos(a),.75*Math.sin(a),2.865]),.022,4);
    lathe(bitt,B,F?[[1.11,.32],[1.11,.47],[.94,.58],[.94,2.51],[1.07,2.56],[1.12,2.66],[1.12,2.78],[1,2.83],[.58,2.83],[.56,2.99],[.42,3.08],[0,3.14]]:[[1,.32],[1,2.84],[0,2.88]],n(18,7),move([x,0,0]));

  }
  // r9b: the after well pair has flat lids too, dark, and the same smaller size (sole plate .84 of the big pair in Barker).
  const aftBitt=new Mesh();
  aftBitt.box(C?'w':B,-3.6,3.6,-1.27,1.27,-.23,C?2.75:.32,'b');
  if(!C)for(const x of [-2.25,2.25]){
    lathe(aftBitt,B,F?[[1.11,.32],[1.11,.47],[.94,.58],[.94,2.51],[1.07,2.56],[1.12,2.66],[1.12,2.78],[1.06,2.84],[0,2.88]]:[[1,.32],[1,2.8],[.96,2.84],[0,2.88]],n(18,7),move([x,0,0]));
  }
  // r8: the forward well pair is smaller. Plinth 6.2 ft, posts 3.9 ft apart in Browne.
  for(const b of [wellBitt,aftBitt])for(const k in b.parts){const q=b.parts[k];q.pos=Array.from(q.pos,(v,i)=>i%3<2?v*.865:v);}
  const leads=[1,2,3].map(count=>{
    const m=new Mesh(),w=(count-1)*1.58+1.12;
    m.box(C?'w':B,-w,w,-.94,.94,-.16,C?1.58:.22,'b');
    if(!C)for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*3.16;
      // r9: Browne shows the single roller with a flat white top. The groups of two and three are not seen.
      if(count===1){lathe(m,B,[[.94,.22],[.87,.42],[.7,.58],[.7,1.16],[.92,1.29],[.93,1.52],[0,1.52]],n(16,6),move([x,0,0]));lathe(m,W,[[.92,1.51],[.92,1.57],[0,1.6]],n(16,6),move([x,0,0]));}
      else lathe(m,B,[[.94,.22],[.87,.42],[.7,.58],[.7,1.16],[.92,1.29],[.93,1.52],[.45,1.52],[.41,1.63],[0,1.63]],n(16,6),move([x,0,0]));
    }
    return m;
  });
  for(const s of sides){
    for(const [x,y,m] of [[40.5,8.4,small],[68,12.7,largeFore],[832.5,22,large],[860,14,large]])
      place(K,m,'B',x,s*y,'warping capstan','D',SB+', '+P3+' and Fig 33. '+(x<100?'White top '+BW+', seen on the starboard capstan at X 68, the others follow it.':'Cover per TRMA paint guide.'));
    place(K,bitt,'B',51.6,s*12.23,'inboard bitts','D',RA+' visible at x 375 and 420 in rau1. Starboard mirrored.',.09*s);
    // r8: Browne puts the starboard pairs at 67.6 and 95.4 and the single roller at 109.6. Port follows by symmetry.
    for(const x of [44.6,67.6,95.4,848,866,27,58,109.6,857]){
      const lead=({27:3,58:2,109.6:1,857:2})[x],y=x===27?12.9:x===58?25.35:x===67.6?edge(x)-4.25:edge(x)-(lead?1.55:3.35);
      const seen=s>0&&[67.6,95.4,109.6].includes(x);
      place(K,lead?leads[lead-1]:bitt,'B',x,s*y,lead?'fairlead rollers':'paired mooring bitts',seen?'A':'D',
        seen?BW+'. Position along the ship within 0.8 ft; shape and size as before, estimated':(x<776?BR+', '+RA+', '+S3:T+', '+SB+' Fig 129')+'; positions and spacing estimated',s*Math.atan((edge(x+3)-edge(x-3))/6));
    }
    if(s>0&&!C){
      // r9, item 6: grey sole plate under the after bitts, seen inboard with five bolt heads. Outer part hidden.
      const rz=Math.atan((edge(98.4)-edge(92.4))/6),f=move([95.4,edge(95.4)-3.35,Z('B',95.4,edge(95.4)-3.35)],rz);
      const P=K.m(95.4,'B','bitt-plate','A',BW+'. Inboard edge and bolts within 0.3 ft of the plinth. Forward end hidden by the post, thickness estimated','bitt sole plate');
      obox(P,G,f,-2.3,4.9,-1.72,-1.1,-.1,.05);
      if(F)for(const [u,v] of [[-1.88,-1.55],[-.38,-1.55],[1.13,-1.55],[2.68,-1.55],[4.43,-1.55]])rod(P,B,f([u,v,.04]),f([u,v,.1]),.09,7,1);
      // r9, item 5: pale housing with rounded top on a dark base, abaft the single roller. Purpose unknown.
      const H=K.m(111,'B','roller-housing','C',BW+'. Width 1.2 ft and height 1.55 ft read, length along the ship hidden and estimated. Purpose unknown','pale housing by the roller');
      const z=Z('B',111.6,37.7);
      H.box(B,111,112.2,37.02,38.3,z-.1,z+.58,'b');
      const arc=[[37.2,.58],[37.2,1.3],[37.28,1.47],[37.45,1.55],[38.0,1.55],[38.15,1.47],[38.22,1.3],[38.22,.58]].map(([y,h])=>[y,z+h]);
      for(let i=1;i<arc.length;i++){const [a,b]=[arc[i-1],arc[i]];H.quad(G,[[111.08,...a],[112.1,...a],[112.1,...b],[111.08,...b]]);}
      H.quad(G,arc.map(p=>[112.1,...p]));H.quad(G,arc.slice().reverse().map(p=>[111.08,...p]));
    }
    place(K,aftBitt,'C',772.7,35.1*s,'well deck bitts',s>0?'C':'D',s>0?B9+'. Flat lids, size and place read on one photograph, form of the posts estimated':B9+' shows starboard only; port mirrored',pi/2);
    // r8: in Browne a second pair lies across the forward well, one post under the seated man.
    place(K,wellBitt,'C',128.6,32.6*s,'well deck bitts',s>0?'A':'D',s>0?BW+'. Position within 0.7 ft; length 6.2 ft and posts 3.9 ft apart read on the photograph, width and form from the other bitts':BW+' shows starboard only; port mirrored',pi/2);

    const m=K.m(48,'B','chain-run','D',SB+', Fig 33 and '+RA+'; link pitch inferred','anchor cable and trough');
    const at=(x,dy=0,h=0)=>deck(x,s*(7.04-(x-20)*.058+dy),h);
    if(!C) {
      beam(m,G,at(21.33,0,-.08),at(54,0,-.08),2.13,.18);
      for(const dy of [-1,1])beam(m,B,at(19.2,dy),at(54,dy),.1,.36);
      lathe(m,B,[[1.57,-.14],[1.57,.35],[1.28,.56],[.98,.54],[.87,.24],[.95,-DROP]],n(28,8),move(at(20.3)),.83/.95);
      if(F){
        // Alternating oval links with transverse studs. 3 3/8 inch stock.
        for(let i=0;i<16;i++){
          const x=20.25+i*2.15, flat=i%2===0;
          const p=(u,v)=>at(x+u,flat?v:0,.817+(flat?-.125:v));
          tube(m,B,circle(20,a=>p(1.31*Math.cos(a),.58*Math.sin(a))),.140625,12);
          rod(m,B,p(0,-.57),p(0,.57),.114,7);
        }
      } else rod(m,B,at(20,0,.8),at(54,0,.8),.54,5);
    }
    const a=K.m(55,'B','holders','D',P3+', Fig 33 and '+RA+'. Napier cable holders. Handwheel assignment D.','cable holder and brake');
    const y=4.8*s,z=Z('B',55.5,y),f=move([55.5,y,z]);
    a.box(C?'w':B,50.9,57.65,y-3.5,y+3.5,z-.32,z+(C?3.5:.53),'b');
    if(C)continue;
    a.box(B,51.08,57.51,y-3.34,y+3.34,z+.53,z+.7,'b');
    lathe(a,B,[[2.6,.7],[2.65,.91],[2.16,1.05],[1.96,1.27],[1.91,2.38],[2.36,2.54],[2.49,2.79],[2.49,3],[2.22,3.09],[2.13,3.29],[0,3.29]],n(24,8),f);
    if(F){
      lathe(a,'steel',[[1.92,3.28],[1.92,3.44],[1.72,3.44],[1.72,3.28]],24,f);
      lathe(a,B,[[.68,3.28],[.64,3.59],[.38,3.68],[0,3.68]],16,f);
      for(const deg of [0,45,90,135,180,225,270,315]){
        const u=Math.cos(deg*pi/180),v=Math.sin(deg*pi/180);
        beam(a,B,f([.5*u,.5*v,3.28]),f([1.83*u,1.83*v,3.28]),.17,.142);
        // Read, Windlass article p. 4, four cable stops per holder.
        if(deg%90===0)rod(a,B,f([1.91*u,1.91*v,1.04]),f([1.91*u,1.91*v,2.6]),.205,7);
      }
      // Four hand wheels seen as ellipses, in two pairs aft of the holders.
      for(const [x,v,rad] of (s<0?[[60.1,3.9,.94],[62.4,2.1,1.03]]:[[62.5,7.2,.94],[63.4,9.7,1.03]])){
        const h=Z('B',x,v)+2.23,p=[x,s*v,h];
        rod(a,B,deck(x,s*v,-.11),p,.17,9,1);
        rod(a,B,deck(x,s*v,.34),f([1.65,0,.81]),.121,7);
        tube(a,B,circle(20,b=>[x+rad*Math.cos(b),v*s+rad*Math.sin(b),h]),.072,6);
        for(const b of [0,pi/2,pi,1.5*pi])rod(a,B,p,[x+rad*Math.cos(b),s*v+rad*Math.sin(b),h],.052,5);
      }
      const k=K.m(36,'B','fore-gear','D',RA+' and Fig 33. Shape estimated.','cable stopper');
      for(const v of [-.84,.84]){
        beam(k,B,at(31.7,v,-.07),at(36.84,v,-.07),.28,.94);
        beam(k,B,at(33,v,.87),at(34.15,v,1.61),.27,.23);
      }
      rod(k,B,at(34.15,-1.15,1.66),at(34.15,1.15,1.66),.156,10,1);
    }
  }
  // r9: a slim dark post stands by the foremast in rms-titanic-4 (port bow) and on Olympic. Not built: Stuart, 10 April, shows clear sky at
  // X 115.35, Y -2.6, so it must be hidden behind the mast there, and that place (X 117.2 to 119.6, Y -2.1 to -.7) is inside the port winch, grade D.
  const m=K.m(37,'B','fore-gear-box','D',RA+' upright pale box. Function uncertain.','forecastle plate box');
  const z=Z('B',37);
  m.box(C?'w':W,35.6,38.2,-1.99,1.99,z-.16,z+3.71);
  if(F)m.box(W,35.5,38.3,-2.07,2.07,z+3.71,z+3.83);
}

function hatches(K) {
  const {F,C}=tools(K);
  function hatch(d,id,x0,x1,y0,y1,h){
    const x=(x0+x1)/2,y=(y0+y1)/2, z=Z(d,x,y)+h, m=K.m(x,d,'hatch-'+id,'D',P3+' and '+(id===1?RA:T)+'; height and cover seams estimated','No. '+id+' hatch');
    const e=id===4?.07:.18, a=x0-e,b=x1+e,c=y0-e,t=y1+e;
    if(C){m.box('w',a,b,c,t,z-h-.55,z,'b');return;}
    const r=F?.58:.19,outline=[];
    for(const [u,v,o] of [[b-r,t-r,0],[a+r,t-r,1],[a+r,c+r,2],[b-r,c+r,3]])
      for(let j=0;j<=(F?4:1);j++){
        const w=(o+j/(F?4:1))*pi/2;outline.push([u+r*Math.cos(w),v+r*Math.sin(w)]);
      }
    const top=outline.map(([u,v])=>[u,v,z]),mat=d==='C'?R:W;
    for(let i=0;i<top.length;i++){
      const p=top[i],q=top[(i+1)%top.length],foot=([u,v])=>[u,v,Z(d,u,v)-DROP];
      m.quad(mat,[foot(p),foot(q),q,p]);
      if(F){rod(m,mat,p,q,.092,6);rod(m,mat,foot(p),foot(q),.13,6);}
    }
    if(id===1){
      // A low cambered cover with end plates and a tie-down rail.
      for(const s of sides){
        const x=s>0?b:a;
        m.quad(W,[[x,c+r,z],[x,t-r,z],[x,0,z+.59]]);
        rod(m,W,[x,c+r,z],[x,0,z+.59],.093,7);rod(m,W,[x,t-r,z],[x,0,z+.59],.093,7);
        m.quad('canvas',[[a,0,z+.59],[b,0,z+.59],[b-r,s*t,z],[a+r,s*t,z]]);
        for(const u of [a,b])m.quad('canvas',[[u,0,z+.59],[u,s*(t-r),z],[u===a?a+r:b-r,s*t,z]]);
        if(F)for(const u of [76.3,78.55,80.98,83.45,85.77]){
          rod(m,G,[u,s*t,z-.07],[u,s*(t+.13),z-.61],.046,6);
          rod(m,G,[u-.17,s*(t+.1),z-.26],[u+.17,s*(t+.1),z-.26],.052,6);
        }
      }
      return;
    }
    m.quad('canvas',top);
    if(F)for(let u=a+1.6;u<b-.6;u+=2.6){
      beam(m,'canvas',[u,c,z],[u,t,z],.085,.045);
      for(const v of [c,t])m.box(mat,u-.14,u+.14,v-.074,v+.074,z-.52,z-.22);
    }
  }
  hatch('B',1,75.2,87,-7,7,2.65);
  hatch('C',2,126.7,143.4,-9.8,10.2,3.1);
  hatch('C',3,152.8,164.1,-9.8,10,1.65);
  for(const s of sides)hatch('B',4,695.2,703.9,s*28.5-3.1,s*28.5+3.1,3.2);
  hatch('C',5,734.9,746.8,-9,9.2,2.5);
  hatch('C',6,765.7,775.25,-9,9.4,3);
}

// Harland and Wolff cargo gear. White Star's Napier windlass is a separate
// pair of vertical cable holders near X55. The engines for those are below.
function steam(K){
  const {C,F,n}=tools(K),m=new Mesh(),hw='Bob Read, Winches fig 1; '+P3+'; '+RA+' original x 2010..2760 y 1860..2150, X121 plane';
  const base=(a,b,c,d,z,h)=>m.box(C?'w':B,a,b,c,d,z,h);
  base(-3.48,3.55,-4.06,4.06,-.24,C?4.1:.25);
  if(!C){
    for(const y of [-3.65,-.22,3.67]){
      base(-3.45,3.52,y-.16,y+.16,.24,.52);
      for(const x of [-1.76,1.27]){
        const z=x<0?1.39:2.72;
        base(x-.36,x+.36,y-.12,y+.12,.5,z);
        rod(m,B,[x,y-.24,z],[x,y+.24,z],.41,n(12,5),1);
        for(const s of sides)beam(m,B,[x+s*1.23,y,.48],[x+s*.21,y,z-.12],.19,.18);
      }
    }
    const shaft=(x,z,a,b,r)=>rod(m,B,[x,a,z],[x,b,z],r,n(20,7),1);
    shaft(-1.76,1.39,-3.96,3.96,.21);
    shaft(1.27,2.72,-5.24,5.24,.235);
    // Two flared warping ends, two cast wheels and a divided middle drum.
    for(const s of sides){
      lathe(m,B,[[.22,0],[1.27,0],[1.29,.17],[1.02,.37],[.94,.72],[.99,1.13],[1.26,1.46],[1.3,1.62],[1.13,1.65],[.89,1.26],[.32,1.02],[.2,1.02]],n(24,8),([a,b,c])=>[1.27+a,s*(3.6+c),2.72+b]);
      const y=s*1.64;
      shaft(1.27,2.72,y-.95,y+.95,1.05);
      for(const v of [-.95,.95])shaft(1.27,2.72,y+v-.08,y+v+.08,1.42);
      shaft(-1.76,1.39,y-1.08,y+1.08,.82);
      if(!F)continue;
      for(const j of [-1.06,1.06])shaft(-1.76,1.39,y+j-.1,y+j+.1,.93);
      for(const j of [-.69,-.38,-.07,.24,.55])shaft(1.27,2.72,y+j,y+j+.046,1.084);
      rod(m,B,[-1.76,y,1.6],[1.27,y,1.85],.17,8,1);
      const hand=s*3.94;
      rod(m,B,[-.93,hand,.17],[-1.19,hand,3.12],.079,6);
      if(s>0)wheel(m,B,-1.19,hand,3.12,.62,.074,5);
    }
    for(const [y,r,w] of [[-2.99,2.16,.68],[.29,1.8,.56]]){
      const offset=([a,b,c])=>[a+1.27,y+c,b+2.72];
      lathe(m,B,[[r-.28,-w/2],[r,-w/2],[r,w/2],[r-.28,w/2],[r-.28,-w/2]],n(30,8),offset);
      shaft(1.27,2.72,y-w*.62,y+w*.62,.5);
      if(F){
        for(const a of [0,1.05,2.1,3.14,4.19,5.24]){
          const u=Math.cos(a),v=Math.sin(a);
          rod(m,B,offset([.37*u,.37*v,0]),offset([(r-.13)*u,(r-.13)*v,0]),.156,7);
        }
        rod(m,B,[-1.76,y,1.39],[-1.76,y,.45],.36,8);
      }else shaft(1.27,2.72,y-.08,y+.08,r-.2);
    }
  }
  for(const [x,y,a] of [[120,-5.58,0],[120,5.58,0],[92.5,0,pi]])
    place(K,m,'B',x,y,'Harland and Wolff steam cargo winch','D',hw+'; individual shaft profiles and obscured supports D',a);
}

function machinery(K){
  const {F,C,n}=tools(K);
  // Fig 130. The spoked ends share the axle of a closed gear case.
  const winch = (electric,half) => {
    const m=new Mesh(), mat=electric?'green paint':B;
    m.box(C?'w':B,-3.18,3.18,-half+.45,half-.45,-.22,C?3.5:.45,'b');
    if(C)return m;
    const axle=(x,z,r,a,b,paint=B)=>rod(m,paint,[x,a,z],[x,b,z],r,n(18,6),1);
    axle(-1.5,2.1,1.31,-half+1.23,half-1.23); // PNT: drums black on electric winches too
    axle(-1.5,2.1,.24,-half,half);
    if(electric){
      m.box(mat,.4,3,-1.3,1.3,.44,2.87);
      axle(1.7,2.83,1.29,-1.3,1.3,mat);
    }
    for(const s of sides){
      const y=s*(half-1.23);
      m.box(mat,-2.5,-.51,y-.13,y+.13,.45,2.02);
      if(!electric)rod(m,B,[.1,s*1.45,1.46],[2.98,s*1.45,1.14],.65,n(14,6),1);
      lathe(m,B,[[.92,0],[.94,.13],[.61,.3],[.58,.78],[.88,1.08],[.9,1.2],[.72,1.2],[.46,.63],[.21,.6]],n(18,7),([a,b,c])=>[-1.5+a,y+s*c,2.1+b]);
      if(!F)continue;
      for(const v of [-1,1])rod(m,B,[-1.5-.43,y+.81*s,2.1-.43*v],[-1.5+.43,y+.81*s,2.1+.43*v],.065,5);
      if(electric){
        rod(m,B,[.3,s*1.59,.41],[.3,s*1.59,2.64],.095,7);
        for(let j=0;j<9;j++)rod(m,mat,[.3,1.59*s,.82+.12*j],[.3,s*1.59,.9+.12*j],.23,8);
        rod(m,B,[.3,s*1.59,.68],[2.8,s*1.59,.74],.09,6);
        m.box(B,2.44,2.97,1.59*s-.25,1.59*s+.25,.6,.81);
      }
    }
    return m;
  };
  const electric=winch(true,3.1);
  steam(K);
  for(const s of sides){
    place(K,electric,'C',169.6,s*3.86,'3 ton electric winch','D',P3+', '+SB+' Fig 130');
  }
  place(K,electric,'C',751.3,0,'3 ton electric winch','D',P3+', '+SB+' Fig 130',pi);
  place(K,electric,'B',780.1,0,'3 ton electric winch','D',P3+', '+T+' and Fig 130');
  if(F){
    const m=K.m(103,'B','reels','D',RA+' and '+BR+'; exact winding and stand inferred','rope reels');
    for(const [x,y] of [[99,-3],[99,3]]){
      const z=Z('B',x,y);
      rod(m,'rope',[x,y-1.4,z+1.35],[x,y+1.4,z+1.35],.83,14);
      rod(m,B,[x,y-1.84,z+1.35],[x,y+1.84,z+1.35],.14,8,1);
      for(const s of sides){
        wheel(m,B,x,y+s*1.38,z+1.35,1.1,.064,6);
        for(const t of sides)rod(m,B,deck(x+t,y+s*1.63,-.04),[x,y+s*1.63,z+1.35],.088,6);
      }
    }
  }
}

function breakwater(K){
  const {F,C}=tools(K);
  for(const s of sides){
    const end=edge(115)-3.92;
    const p=(u,off=0,h=0)=>deck(87.16+27.84*u+off,s*(7+(end-7)*u),h);
    // r8: the plan line is kept. Browne gives the top edge where it cuts that
    // line: 2.4 ft inboard falling to 1.3 ft at the outer end near X 118.8.
    const slope=(end-7)/27.84, l=Math.hypot(1,slope), TOP=[[87.16,2.4],[97,2.35],[102.8,2.25],[108.3,2],[111.9,1.88],[113.9,1.75],[116.5,1.51],[118.8,1.27]];
    const at=(x,h,off=0)=>deck(x+off*slope/l,s*(7+(x-87.16)*slope-off/l),h);
    const topAt=x=>{const i=Math.max(1,TOP.findIndex(t=>t[0]>=x)),[a,b]=[TOP[i-1],TOP[i]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);};
    const m=K.m(101,'B','breakwater',s>0?'A':'D',(s>0?BW+' for the top edge, outer end, stays and notice, within 0.15 ft in height and 0.7 ft along the ship; line from ':'Port mirrored from '+BW+'; line from ')+P3+'; thickness estimated, inner end not seen; notice lettering unreadable','breakwater');
    for(let i=1;i<TOP.length;i++){
      const [[x0,h0],[x1,h1]]=[TOP[i-1],TOP[i]], t=.07;
      const c=[[x0,-.08,t],[x1,-.08,t],[x1,h1,t],[x0,h0,t],[x0,-.08,-t],[x1,-.08,-t],[x1,h1,-t],[x0,h0,-t]].map(([x,h,o])=>at(x,h,o));
      const face=(...k)=>m.quad(C?'w':W,(s>0?k:k.reverse()).map(j=>c[j]));
      face(0,1,2,3); face(5,4,7,6); face(3,2,6,7);
      if(i===1)face(4,0,3,7);
      if(i===TOP.length-1)face(1,5,6,2);
      if(F)rod(m,W,at(x0,h0),at(x1,h1),.1,8);
    }
    if(F){
      // Stay stations read one by one. Feet 1.4 ft out, square to the plate.
      for(const x of [90,94.1,98.2,102.7,106.8,110.7,114.2])rod(m,B,at(x,-.05,1.4),at(x,topAt(x)-.3,.05),.08,6);
      const board=(x0,x1,z0,z1,off,mat)=>{
        const c=[[x0,z0,off],[x1,z0,off],[x1,z1,off],[x0,z1,off],[x0,z0,.06],[x1,z0,.06],[x1,z1,.06],[x0,z1,.06]].map(([x,h,o])=>at(x,h,o));
        for(const k of [[0,1,2,3],[3,2,6,7],[1,0,4,5],[0,3,7,4],[2,1,5,6]])m.quad(mat,(s>0?k:k.reverse()).map(j=>c[j]));
      };
      board(99.6,101.1,.47,1.72,.15,G);
      // Four dark lines, drawn as strokes. The words cannot be read. Nothing shows the port face.
      if(s>0)for(const [f,w] of [[.17,.5],[.41,.8],[.62,.64],[.8,.89]])board(100.35-.75*w,100.35+.75*w,1.72-1.25*f-.04,1.72-1.25*f+.04,.165,B);
      const rope=K.m(104,'B','hawsers','D',BR+' and '+RA+'; exact run and voyage stowage uncertain','coiled hawser');
      // The bight lies flat against the after side of the breakwater in
      // Browne. Wind one line outward, keeping both eyes open at the ends.
      // Rau deck projection in tools/coil.py, kept aft of the stays.
      // r9, starboard: Browne shows the line along the whole plate out to about Y 35. The inboard end keeps its place.
      const centre=s<0?p(.417,5.53):p(.566,5.53),angle=Math.atan2(s*(end-7),27.84);
      const ca=Math.cos(angle),sa=Math.sin(angle),line=[];
      const point=(u,t)=>deck(centre[0]+u*ca-t*sa,centre[1]+u*sa+t*ca,.108);
      const half=s<0?4.89:13.66,steps=14,cuts=s<0?8:16;
      for(let i=0;i<14;i++){
        const side=i%2?-1:1;
        const radius=.47+.1175*i;
        // A straight run between semicircles gains half a pitch in radius.
        for(let j=0;j<=steps;j++){
          const a=j*pi/steps-pi/2;
          line.push(point(side*(half+radius*Math.cos(a)),side*radius*Math.sin(a)));
        }
        if(i<13)for(let j=1;j<cuts;j++){
          const t=j/cuts;
          line.push(point(side*half*(1-2*t),side*(radius+.1175*t)));
        }
      }
      tube(rope,'rope',line,.11,7);
      for(const i of [0,line.length-1]){
        const j=i?i-1:1;
        rod(rope,'rope',line[i],addv(line[i],line[j].map((v,k)=>v-line[i][k]),.045),.111,7,1);
      }
    }
  }
}

function hatchHood(K,x,y,r){
  const m=K.m(x,'B','hoods','D',RA+'; hood outline and location estimated','vent hood');
  const z=Z('B',x,y);
  m.box(K.coll?'w':W,x-r,x+r,y-r,y+r,z-.17,z+2);
  if(K.coll)return;
  const arc=Array.from({length:13},(_,i)=>[x+r*Math.cos(i*pi/12),z+2+r*Math.sin(i*pi/12)]);
  const at=([u,h],s)=>[u,y+s*r,h];
  for(const s of sides)m.quad(s>0?W:G,arc.map(p=>at(p,s)));
  for(let i=1;i<arc.length;i++)m.quad(W,[at(arc[i-1],-1),at(arc[i-1],1),at(arc[i],1),at(arc[i],-1)]);
}

// A plate with its outline in x and z. rows: [z, front x, back x], bottom to top.
function extrude(M,mat,rows,y0,y1){
  const q=(x,y,z)=>[x,y,z];
  for(let i=1;i<rows.length;i++){
    const [a,f0,b0]=rows[i-1],[c,f1,b1]=rows[i];
    M.quad(mat,[q(f0,y1,a),q(f1,y1,c),q(b1,y1,c),q(b0,y1,a)]);
    M.quad(mat,[q(b0,y0,a),q(b1,y0,c),q(f1,y0,c),q(f0,y0,a)]);
    M.quad(mat,[q(f0,y1,a),q(f0,y0,a),q(f1,y0,c),q(f1,y1,c)]);
    M.quad(mat,[q(b0,y1,a),q(b1,y1,c),q(b1,y0,c),q(b0,y0,a)]);
  }
  const [a,f0,b0]=rows[0],[c,f1,b1]=rows.at(-1);
  M.quad(mat,[q(f1,y0,c),q(b1,y0,c),q(b1,y1,c),q(f1,y1,c)]);
  M.quad(mat,[q(f0,y1,a),q(b0,y1,a),q(b0,y0,a),q(f0,y0,a)]);
}

function cranes(K){
  const {F,L,C,n,G:group,zb}=tools(K),CR={g:'cranes',label:'Stothert and Pitt No. 3'};
  // forward cranes, read on the photograph: thick post with a domed top, jib laid across the ship at 35 ft, heads near the centre line
  // r9: post top 18.3 ft (was 16.3). Against the B deck rail behind it Stuart reads 2.3 ft and titanic-s-forecastle 1.7 ft over the old top.
  // Width kept: Stuart reads 2.9 ft, the other 1.1 ft, ours 1.9 ft.
  const cF = (() => { const M = new Mesh(), w = 'white paint', k = n(24, 8), top = 18.3, D0 = 7.35, U = D0-2.4, a = [-1.2, 0, 8.4], t = [-27, 0, 29]; if (C) { lathe(M, 'w', [[5.85, -.27], [5.85, D0], [1.7, D0], [1.7, top]], 8); return M; }
    lathe(M, R, [[5.85, -.27], [5.85, 1.2]], k); lathe(M, w, [[5.85, 1.2], [5.85, D0-.1], [5.77, D0]], k); lathe(M, 'deck plate', [[5.77, D0], [1.2, D0+.05]], k); lathe(M, w, [[1.5, D0], [1.5, D0+.5], [.94, D0+.6], [.94, top - .5], [.85, top - .15], [.48, top], [.01, top + .03]], k); 
    const J=(u,v,z=0)=>[a[0]+(t[0]-a[0])*u,v*(1.55-1.11*u),a[2]+(t[2]-a[2])*u+z*(.41+.38*Math.sin(pi*u))];
    if(L)beam(M,w,J(0,0),J(1,0),1.85,.78);
    else {
      // Stuart shows continuous pale side webs. The lower face in
      // titanic-s-forecastle, u490..575 v540..721, shows X bracing.
      // Stations read along the straightened jib (parts/exterior-ends/r7/jib.mjs):
      // end plates at both ends, a diaphragm near .42, eight X panels.
      const bays=[0,.07,.21,.325,.4,.435,.54,.645,.74,.83,.905,1];
      for(let i=1;i<bays.length;i++){
        const p=bays[i-1],q=bays[i];
        for(const v of sides){
          const edge=(u,h,dy)=>addv(J(u,v,h),[0,dy,0]);
          for(const z of sides){
            beam(M,w,J(p,v,z),J(q,v,z),.22,.079);
            const face=[edge(p,-1,z*.044),edge(p,1,z*.044),edge(q,1,z*.044),edge(q,-1,z*.044)];
            M.quad(w,z<0?face:face.reverse());
          }
          if(i===1||i===5||i===11){
            beam(M,w,J(p,0,v),J(q,0,v),2*(1.55-1.11*(p+q)/2),.061);
          }else{
            beam(M,w,J(p,v,-.72),J(q,-v,-.72),.138,.061);
          }
        }
        rod(M,w,J(q,-1,-.77),J(q,1,-.77),.068,6);
      }
      for(const v of sides){
        for(const h of [3.99+U,5.46+U])tube(M,w,Array.from({length:11},(_,i)=>[5.22*Math.cos(i*.244),v*5.22*Math.sin(i*.244),h]),.063,6);
        for(const j of [0,2,4,6,8,10])if(v>0||j){
          const p=h=>[5.22*Math.cos(j*.244),v*5.22*Math.sin(j*.244),h];
          rod(M,w,p(2.35+U),p(5.47+U),.069,6);
        }
        rod(M,B,[2.46,v*1.83,2.38+U],[2.12,v*1.83,5.21+U],.081,7,1);
        rod(M,B,[2.12,v*1.83,5.21+U],[1.84,v*1.83,5.21+U],.105,7,1);
      }
      // foot brackets on the post, head sheave, blocks, hook weight, falls to the box at the post top
      for (const y of [-1, 1]) M.box(w, -2, 0, y * 1.35 - .12, y * 1.35 + .12, 7.36, 9.2); const disc = (r, hw, c, m) => lathe(M, m, [[.01, -hw], [r, -hw], [r * .82, 0], [r, hw], [.01, hw]], 16, p => [c[0] + p[0], c[1] + p[1], c[2] + p[2]].map((v, i) => i === 1 ? c[1] + p[2] : i === 2 ? c[2] + p[1] : v)); disc(.8, .22, t, 'black paint'); disc(.45, .3, [t[0] - .9, 0, t[2] - .3], 'black paint'); for (const y of [-.5, .5]) M.box(w, t[0] - 1.2, t[0] + .9, y - .05, y + .05, t[2] - .75, t[2] + .85);
      const hx = t[0] - .82; rod(M, 'steel', [hx, 0, t[2]], [hx, 0, t[2] - 3.4], .06, 5); lathe(M, 'black paint', [[.01, 0], [.26, .1], [.37, .7], [.37, 2.7], [.25, 3.3], [.16, 3.7], [.01, 3.72]], 14, move([hx, 0, t[2] - 7])); tube(M, 'steel', [[hx, 0, t[2] - 7], [hx, 0, t[2] - 7.4], [hx - .3, 0, t[2] - 7.75], [hx - .05, 0, t[2] - 8.05], [hx + .3, 0, t[2] - 7.8]], .1, 6);
      M.box(w, -2.7, -.5, -.85, .85, 13.3, 15.7); M.box('black paint', -2.74, -2.71, -.6, .6, 13.6, 15.4, ''); for (const y of [-.35, .35]) rod(M, 'steel', [-2.7, y, 14.7], [t[0] + .3, y * .6, t[2] + .75], .06, 5); rod(M, 'steel', [t[0] + .7, .1, t[2]], [-1.8, .5, 3.4], .05, 4);
      M.box('green paint', 1.4, 3.4, -1.1, 1.1, 2.45+U, 5.4+U); for (const y of [-1.5, 1.5]) lathe(M, 'black paint', [[.01, -.25], [.8, -.25], [.8, .25], [.01, .25]], 12, p => [2.2 + p[0], y + p[1], 3.6 + U + p[2]]);  } return M; })(), CF = { ...CR, conf: "D", src: SB + ", " + P3 + ' (place) and photographs rms-titanic-3 (post, jib position) and titanic-s-forecastle (cross braces, head, hook weight; r9b: drum radius 5.9 to 6.3 ft and top 7.3 ft over C read on the platform edge, built 5.85 to clear the cross wall at X 176.9, same as the poop drums), Stuart (solid sides, flat plate over the bulwark)' };
  // Preserve the pivot to pulley length in the lowered pose. SB p113 gives
  // the working radius and working height, not the height in Barker's view.
  function lowered(r,h,post,radius,height,head){
    const m=new Mesh(), k=n(32,10), foot=1.35, pin=h+1.55,
      span=foot+Math.sqrt((radius-foot)**2+(height-pin)**2-(head-pin)**2);
    if(C){lathe(m,'w',[[r,-.32],[r,h],[1.7,h],[1.7,post],[0,post]],12);return m;}
    const band=h===9.6?4:0;
    if(band)lathe(m,R,[[r,-.32],[r,band]],k);
    lathe(m,W,[[r,band||-.32],[r,h-.15],[r+.07,h-.12],[r+.07,h]],k);
    lathe(m,'deck plate',[[r+.07,h],[0,h]],k); // r9b: dark tops on three drums in Barker and on 5 April
    lathe(m,W,[[2.6,h],[2.6,h+.36],[r*.78,h+.48],[r*.78,h+.7],[0,h+.7]],k);
    // Rounded crown and forward cheeks of the sheave guard.
    if(h===9.6){
      // poop-deck-from-boat-deck, No. 5: flat riveted side plates with a flange
      // edge. The front nose curves back into the narrower body below it.
      const z0=h+.7, c=post-1.42;
      const rows=[[z0,-1.47,1.47],[c-1,-1.47,1.47],[c-.55,-1.6,1.47],[c-.3,-1.87,1.47],[c,-2.05,1.47],[c+.4,-2.05,1.47],
        [c+.55,-1.98,1.28],[c+.95,-1.72,1.14],[c+1.25,-1.3,.82],[c+1.47,-.7,.3]];
      extrude(m,W,rows,-1.04,1.04);
      if(F)for(const y of [-1.06,1.06]){
        const edge=[...rows.map(r=>[r[1],r[0]]),...rows.slice().reverse().map(r=>[r[2],r[0]])];
        const rivet=(x,z)=>rod(m,W,[x,y,z],[x,y+Math.sign(y)*.035,z],.045,5,1);
        for(let i=0;i<edge.length;i++){ const a=edge[i],b=edge[(i+1)%edge.length];
          if(i<edge.length-1)rod(m,W,[a[0],y,a[1]],[b[0],y,b[1]],.05,5); }
        for(let z=z0+.2;z<c+.5;z+=.36){ rivet(1.27,z); rivet(.05,z); rivet(z<c-.55?-1.27:-1.45,z); }
        for(const r of rows.slice(6)){ rivet(r[1]+.25,r[0]-.16); rivet(r[2]-.2,r[0]-.16); }
        for(let x=-1.2;x<1.3;x+=.36){ rivet(x,z0+2.2); rivet(x*.55-.2,c+1.3); }
        rod(m,W,[-1.47,y,z0+2.05],[1.47,y,z0+2.05],.03,5);
        // boss on the nose with its four bolts
        rod(m,W,[-1.6,y,c+.15],[-1.6,y*1.12,c+.15],.25,10,1);
        rod(m,B,[-1.6,y*1.12,c+.15],[-1.6,y*1.17,c+.15],.09,8,1);
        for(const [u,v] of [[-.17,0],[.17,0],[0,-.17],[0,.17]])rod(m,G,[-1.6+u,y*1.12,c+.15+v],[-1.6+u,y*1.14,c+.15+v],.035,5,1);
      }
    }else{
      m.box(W,-1.47,1.47,-1.04,1.04,h+.7,post-1.42);
      rod(m,W,[0,-1.04,post-1.42],[0,1.04,post-1.42],1.47,k,1);
    }
    const sheave=(x,z,r,w)=>rod(m,B,[x,-w,z],[x,w,z],r,n(16,6),1);
    if(h!==9.6)sheave(-1.85,post-1.47,.96,.8);
    // Barker a06 gives about 64 px web depth and a 165 px exposed wheel
    // on the near, smaller A-deck crane. See tools/coil.py for the web fit.
    const small=h<6, depth=small?.46:1.04;
    if(!F)sheave(-span,head,small?.46:.65,.42);
    const jib=(t,s,dz=0)=>[-foot-(span-foot)*t,s*(1.15-.63*t),pin+(head-pin)*t+dz];
    if(L){beam(m,W,jib(0,0,-depth/2),jib(1,0,-depth/2),1.35,depth);return m;}
    for(const s of sides){
      const y=s*.97;
      rod(m,W,[-1.85,y-.07,post-1.47],[-1.85,y+.07,post-1.47],1.04,18,1);
      m.box(W,-1.86,.2,y-.07,y+.07,post-2.51,post-.43);
      rod(m,B,[-1.85,y-.14,post-1.47],[-1.85,y+.14,post-1.47],.18,10,1);
      // The low poop jibs in Barker have a short steep line to a saddle.
      // The working arrangement in Shipbuilder fig. 129 reaches the tip.
      if(h!==7.45)rod(m,'steel',[-2.25,s*.51,post-.73],jib(.985,s,depth/2),small?.026:.05,5);
      beam(m,W,jib(0,s,-depth/2),jib(1,s,-depth/2),.12,depth);
      for(const z of [-depth/2-.025,depth/2-.025])beam(m,W,jib(0,s,z),jib(1,s,z),small?.22:.31,.055);
      rod(m,W,jib(.01,s,-depth*.4),[0,1.46*s,h+.63],.16,7);
      rod(m,W,[0,s*1.04,pin],[0,s*1.53,pin],.37,12,1);
      // Barker, a06. The wheel projects above the tapered beam ends.
      // The visible fasteners follow the web. Pitch and depth are estimates.
      if(small&&s===1)for(const t of [.837,.848,.858,.883,.897,.911,.926,.935,.952]){
        const [u,v,w]=jib(t,s);
        rod(m,G,[u,v+s*.05,w],[u,v+s*.094,w],.033,6,1);
      }
      if(h>6){
        // Fixed steps are on the drum. The open working platform turns with the jib.
        if(h!==9.6)for(const z of [h+.67,h+2.06,h+3.46])rod(m,W,[2.4,s*1.72,z],[5.29,s*1.72,z],.05,6);
        if(h!==9.6)for(const x of [2.4,5.29])rod(m,W,[x,s*1.72,h+.55],[x,s*1.72,h+3.48],.062,6);
        for(const z of [pin-1.42,pin+1.35,post-2.94])rod(m,W,[-1.45,s*1.046,z],[1.45,s*1.046,z],.052,6);
        rod(m,W,[.68,s*1.046,h+.68],[.68,s*1.046,post-.22],.066,6);
      }
    }
    for(const t of [.017,.3,.53,.74,.98])rod(m,W,jib(t,-1),jib(t,1),.115,7);
    { // Jib head, read on the lowered Nos. 4 and 5 in poop-deck-from-boat-deck.
      const hm=m.head=new Mesh(), r=small?.5:.85, x=-span, z=head;
      const disc=(mat,a,b,rr,xx=x,zz=z)=>rod(hm,mat,[xx,a,zz],[xx,b,zz],rr,16,1);
      disc(G,-.2,-.12,r); disc(G,.12,.2,r); disc(B,-.12,.12,r*.76);
      disc('steel',-.27,.27,r*.24);
      for(let i=0;i<6;i++){
        const a=i*pi/3+.3;
        for(const y of [-.215,.215])rod(hm,'steel',[x,y,z],[x+r*.86*Math.cos(a),y,z+r*.86*Math.sin(a)],.035,5);
      }
      // flat cheek plates, rounded past the pin, lapped on the web ends
      const d=Math.max(depth/2,.3), back=jib(.9,0)[0], bz=jib(.9,0)[2];
      const flat=(y0,y1)=>{
        const P=[[back,bz-d],[x+.1,z-r*.55],[x-r*.4,z-r*.3],[x-r*.4,z+r*.3],[x+.1,z+r*.55],[back,bz+d]];
        const quad=(a,b,c,e)=>{
          hm.quad(W,[a,b,c,e].map(([u,v])=>[u,y1,v]));
          hm.quad(W,[e,c,b,a].map(([u,v])=>[u,y0,v]));
        };
        quad(P[0],P[5],P[4],P[1]); quad(P[1],P[4],P[3],P[2]);
        for(let i=0;i<6;i++){
          const a=P[i],b=P[(i+1)%6];
          hm.quad(W,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]]);
        }
      };
      flat(.43,.5); flat(-.5,-.43);
      // cross pin with a hexagon nut and washer at each end
      rod(hm,'steel',[x,-.74,z],[x,.74,z],.09,8,1);
      for(const v of sides){ disc('steel',v*.5,v*.54,.2); rod(hm,G,[x,v*.54,z],[x,v*.7,z],.15,6,1); }
      // tie plate over both webs, with its bolts
      const t=jib(.88,1), w=t[1]+.14, top=t[2]+depth/2+.06;
      hm.box(W,t[0]-.32,t[0]+.32,-w,w,top,top+.08);
      for(const u of [-.2,.2])for(const v of sides)rod(hm,'steel',[t[0]+u,v*(w-.14),top+.08],[t[0]+u,v*(w-.14),top+.16],.06,6,1);
      // guide sheave on a block, and the flat lever back from the pin
      hm.box(W,t[0]-.22,t[0]+.22,-.25,.25,top+.08,top+.24);
      rod(hm,'steel',[t[0],0,top+.24],[t[0],0,top+.34],.3,14,1);
      rod(hm,'steel',[t[0],0,top+.34],[t[0],0,top+.46],.07,8,1);
      beam(hm,W,[x,.66,z-.04],[t[0],.3,top+.22],.07,.13);
      rod(hm,'steel',[t[0],.2,top+.28],[t[0],.42,top+.28],.07,8,1);
    }
    if(h===7.45){
      const shoe=jib(.44,0,.68);
      rod(m,'steel',[-2.36,0,post-.68],shoe,.046,6);
      rod(m,B,jib(.44,-1,.68),jib(.44,1,.68),.139,9,1);
      for(const sign of sides)rod(m,W,jib(.433,sign,.46),jib(.44,sign,.73),.087,6);
      // The port crane in Barker shows two cases and a cross-braced
      // operator's frame. Only the external profiles are distinguishable.
      const side=-1.24;
      for(const [a,b] of [[h+4.05,h+6.05],[h+6.27,h+8.28]]){
        m.box(G,.24,1.99,side-.22,-.96,a-.09,b+.09);
        m.box(W,.33,1.92,side-.29,side-.21,a,b);
      }
      // Read, Electric cargo cranes fig. 2. Fuse boxes and their switch.
      // The motors sit inside the drum. Local -Y is left facing the jib.
      rod(m,G,[1.91,side-.16,h+6.84],[2.12,side-.16,h+6.84],.104,7,1);
      rod(m,B,[2.12,side-.16,h+6.84],[2.12,side-.16,h+7.31],.064,7,1);
      for(const x of [.25,2.0]){
        rod(m,G,[x,side,h+.58],[x,side,h+4.05],.083,7);
        rod(m,G,[x,side,h+.72],[2.25-x,side,h+3.99],.064,7);
      }
      // Slew pedestal, brake, clutch and foot pedal.
      rod(m,W,[4.67,-1.28,h+.67],[4.67,-1.28,h+3.38],.16,9,1);
      rod(m,B,[4.67,-1.28,h+3.38],[4.02,-1.28,h+3.38],.077,7,1);
      for(const x of [3.47,3.91]){
        rod(m,G,[x,-1.29,h+.67],[x-.12,-1.29,h+3.41],.052,7);
        rod(m,B,[x-.12,-1.29,h+3.41],[x-.14,-1.29,h+3.68],.083,7,1);
      }
      beam(m,G,[3.17,-.86,h+.68],[2.79,-.86,h+1.18],.17,.09);
      m.box(B,2.66,2.91,-1.04,-.68,h+1.15,h+1.23);
      rod(m,G,[.23,side,h+3.92],[2.58,side,h+3.92],.114,7);
    }
    if(h>6){
      m.box(G,1.05,5.5,-1.84,1.84,h+.47,h+.68);
      if(h!==9.6)for(const z of [h+2.06,h+3.46])rod(m,W,[5.29,-1.72,z],[5.29,1.72,z],.053,6);
      else{
        // r9b, Barker: one bent dark pipe round the operator, six points read 2.3 to 6.2 ft behind the pivot, on a dark round floor.
        const q=[[2.3,-2.35],[3.4,-2.5],...Array.from({length:9},(_,i)=>[3.75+2.45*Math.cos((i-4)*pi/9),2.45*Math.sin((i-4)*pi/9)]),[3.4,2.5],[2.3,2.35]];
        tube(m,B,[[2.3,-2.35,h+.68],...q.map(([a,b])=>[a,b,h+3.4]),[2.3,2.35,h+.68]],.07,n(7,4));
        rod(m,B,[3.4,0,h+.46],[3.4,0,h+.69],2.62,n(24,10),1);
        // Pale pillar with a cranked lever at the end of the pipe.
        rod(m,W,[2.55,-2.2,h+.68],[2.55,-2.2,h+3.3],.23,n(12,6),1);
        rod(m,B,[2.55,-2.2,h+3.3],[2.55,-2.2,h+3.45],.16,8,1);rod(m,B,[2.55,-2.2,h+3.45],[3.6,-2.6,h+3.5],.07,6,1);rod(m,B,[3.6,-2.6,h+3.5],[3.6,-2.6,h+4],.07,6,1);
      }
      m.box(W,1.44,2.48,-1.02,1.02,h+.68,h+3.22);
      rod(m,B,[2.5,0,h+2.8],[3.23,0,h+3.56],.089,7,1);
      for(const y of [-.67,.67])rod(m,'steel',jib(.13,y,-.55),jib(.91,y,-1.31),.045,5);
      rod(m,B,jib(.91,-1,-1.3),jib(.91,1,-1.3),.15,8,1);
      for(const v of sides)rod(m,G,jib(.91,v,-1.3),jib(.925,v,-.43),.075,6);
    }
    return m;
  }
  // The ladder belongs to the lower cylinder and faces forward in Barker.
  function drumGear(x,y,d,r,h){
    if(!F)return;
    if(h===7.45){
      // r9b: read on both drums. The ladder stands 63 (port) and 64 degrees (starboard) from forward, toward the centre line,
      // square to the drum. Fittings at 0 to 1 and 13 to 16 degrees, about 1 ft under the rim.
      const s=Math.sign(y),z=Z(d,x,y),m=K.m(x,d,'drum-details','A',B9+'. Angles within 3 degrees on both drums, width 1.1 to 1.4 ft; rung pitch, depth and thickness estimated','drum ladder and lights');
      const at=(deg,t,out,k)=>{const a=deg*pi/180;return [x-(r+out)*Math.cos(a)+t*Math.sin(a),y-s*((r+out)*Math.sin(a)+t*Math.cos(a)),z+k];};
      for(const t of [-.55,.55]){
        rod(m,B,at(63.5,t,.6,.51),at(63.5,t,.6,h+.11),.06,6);
        for(const k of [.52,h-.13])rod(m,B,at(63.5,t,.6,k),at(63.5,t,-.1,k),.054,6);
      }
      for(const k of [.6,1.54,2.44,3.35,4.24,5.15,6.05,6.97])rod(m,B,at(63.5,-.55,.6,k),at(63.5,.55,.6,k),.058,6);
      if(s>0)tube(m,G,[at(0,-.36,-.06,h-.75),at(0,-.36,.12,h-1.2),at(0,-.2,.12,h-1.48),at(0,.2,.12,h-1.48),at(0,.36,.12,h-1.2),at(0,.36,-.06,h-.75)],.07,6);
      else{rod(m,G,at(.7,0,-.04,h-1.05),at(.7,0,.16,h-1.05),.38,14,1);rod(m,'lamp glass',at(.7,0,.16,h-1.05),at(.7,0,.21,h-1.05),.28,14,1);}
      rod(m,G,at(14.5,0,-.04,h-1.05),at(14.5,0,.14,h-1.05),.2,10,1);
      return;
    }
    const m=K.m(x,d,'drum-details','D',T+' and SB fig 129. Ladder side and door edges estimated','drum ladder and access');
    const z=Z(d,x,y),v=-Math.sign(y)*r*.69;
    const front=(b,a=0)=>x-Math.sqrt(r*r-b*b)-a;
    const f=front(v,.79);
    for(const u of [v-.62,v+.62]){
      rod(m,B,[f,y+u,z+.51],[f,y+u,z+h+.11],.06,6);
      for(const k of [.52,h-.13])rod(m,B,[f,y+u,z+k],[front(u,-.19),y+u,z+k],.054,6);
    }
    for(const k of [.6,1.54,2.44,3.35,4.24,5.15,6.05,6.97,7.88,8.79])if(k<h)
      rod(m,B,[f,y+v-.62,z+k],[f,y+v+.62,z+k],.058,6);
    // Fig. 129 shows a drum door. The seams in p01 and p02 run
    // through the upper band. Do not frame the two little lights as a door.
    for(const u of [-1.23,1.23])rod(m,G,[front(u,.03),y+u,z+.22],[front(u,.03),y+u,z+h-1.04],.045,6);
    for(const k of [.23,h-1.04])tube(m,G,Array.from({length:11},(_,i)=>{const u=(i-5)*.246;return [front(u,.042),y+u,z+k]}),.045,6);
    for(const u of [v*.26,v*.52]){
      rod(m,G,[front(u,-.04),y+u,z+h-.82],[front(u,.16),y+u,z+h-.82],.216,10,1);
      rod(m,'lamp glass',[front(u,.16),y+u,z+h-.82],[front(u,.22),y+u,z+h-.82],.14,10,1);
    }
  }
  const poop=lowered(5.8,7.45,17.7,29,26,8.75),
    after=lowered(5.4,9.6,17.8,28,27,9.7), small=lowered(4,2.4,12,21,20,10),
    // poop-deck-from-boat-deck: the No. 5 post top reads 17.8 ft above C
    // (drum top hidden), and the starboard No. 4 jib head 7.1 ft above A.
    rested=lowered(4,2.4,12,21,20,7.1);
  for(const s of sides){
    // The earlier photograph constrains only the starboard arm.
    const trial=globalThis.process?.env?.TITANIC_CRANE_STATE==='april5'&&s===1;
    K.put(cF,[171,s*23,zb('C',171,23)],{...CF,d:'C',rz:trial?.24:s*(s===1?1.31:1.47)});
    drumGear(787.6,s*24.4,'B',5.8,7.45);
    drumGear(726.5,s*25,'C',5.4,9.6);
    place(K,poop,'B',787.6,s*24.4,'Stothert and Pitt No. 6','D',SB+', Fig 129, Read Electric cargo cranes figs 1 and 2, '+T,s*pi/2+.16);
    place(K,after,'C',726.5,s*25,'Stothert and Pitt No. 5','D',SB+', '+P3+' and '+T,s*(pi-.61));
    if(K.full)for(const [c,d,x,y,no,conf,rz] of [
      [poop,'B',787.6,24.4,6,'C',s*pi/2+.16],[after,'C',726.5,25,5,'B',s*(pi-.61)],
      [s>0?rested:small,'A',681,38,4,'B',s*(pi-(s>0?.8:.88))]])
      place(K,c.head,d,x,s*y,'Stothert and Pitt No. '+no+' jib head',conf,'poop-deck-from-boat-deck; head of the plate web jib, sizes estimated',rz);
    place(K,s>0?rested:small,'A',681,s*38,'Stothert and Pitt No. 4','D',SB+', '+P3+' and '+T+(s>0?', poop-deck-from-boat-deck':''),s*(pi-(s>0?.8:.88)));
  }
  // poop-deck-from-boat-deck: the lowered starboard No. 5 jib rests near its
  // head on a two legged trestle. Feet hidden by the A deck rail. Grade C.
  if(!C){
    const m=K.m(747.9,'C','cranes','C','poop-deck-from-boat-deck; feet and leg spread estimated','No. 5 jib rest');
    const x=747.9, top=zb('C',726.5,25)+9.47, at=(y,z)=>[x,y,z], foot=y=>at(y,zb('C',x,y)-.03);
    for(const [a,b] of [[8,9.45],[12,10.55]]) rod(m,W,foot(a),at(b,top-.06),.1,K.full?8:4,1);
    rod(m,W,at(9.25,top-.06),at(10.75,top-.06),.09,K.full?8:4,1);
    if(K.full){
      const z=zb('C',x,10)+4.4, u=(z-zb('C',x,10))/(top-zb('C',x,10));
      rod(m,W,at(8+1.45*u,z),at(12-1.45*u,z),.055,6);
    }
  }
  if(!C){
    const U=4.95,base=zb('C',171,23),z=base+2.64+U,zt=base+15.22;
    const M=group(169,'C','bent-pipe','D',S3+'. Flange lands on the tapered drum cap. Foot hidden.','bent vent pipe');
    const xy=[168.6,22.4],foot=move([...xy,base]);
    tube(M,W,[[...xy,z],[...xy,zt-.5],[168.5,22.4,zt+.2],[168.2,21.9,zt+.7],
      [167.8,21.4,zt+.7],[167.5,21,zt+.3],[167.35,20.85,zt-.1]],.39,n(12,6));
    // Match the polygonal cap between radii 1.2 and 5.77 at each point.
    const k=n(24,8),u=2*pi/k;
    const seat=([x,y,h])=>{
      const a=Math.atan2(y-.6,x-2.4)-(globalThis.process?.env?.TITANIC_CRANE_STATE==='april5'?.24:1.31),r=Math.hypot(x-2.4,y-.6)*Math.cos(a-(Math.floor(a/u)+.5)*u)/Math.cos(u/2);
      return foot([x,y,(h||2.4005-.05*(r-1.2)/4.57+.05)+U]);
    };
    const flange=circle(n(24,8),t=>[.7*Math.cos(t),.7*Math.sin(t)]);
    for(let i=1;i<flange.length;i++){
      const a=flange[i-1],b=flange[i];
      M.quad(W,[seat(a),seat(b),foot([...b,2.53]),foot([...a,2.53])]);
    }
    lathe(M,W,[[.7,2.53],[.46,2.64],[0,2.64]],n(24,8),foot);
  }
  // freeing slots below the bulwark of the forward well
  if(!C)for(const s of sides)for(const [i,x] of [139,140.4,146.4,147.6,148.8].entries()){
    const id='freeing-'+(s<0?'port':'starboard')+'-'+(i+1);
    const z=S.deckSide('C',x)+.6,m=group(x,'C','scuppers','D',S3+' light slots. Port reflected. Depth inferred.','freeing slot');
    const rim=t=>[[-.22,-.5],[.22,-.5],[.22,.5],[-.22,.5]].map(([u,v])=>{
      const a=x-u*s;
      return addv(hullP(a,z+v,s),hullN(a,z+v,s),t);
    });
    const q=rim(.052),r=rim(-.23);
    if(!OP.some(o=>o.id===id))m.quad(G,rim(.018));
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      m.quad(W,[q[j],q[k],r[k],r[j]]);
      if(F)rod(m,W,q[j],q[k],.038,6);
    }
  }
}

// A rail path is a survey of post positions. The far side and hidden runs
// use the near side as a proxy. Keep those estimates out of A and B.
function rails(K){
  const post=new Mesh(), src=RA+', '+BR+', '+T+'; hidden spans and post locations D';
  if(K.full)lathe(post,W,[[.17,-.12],[.17,.09],[.09,.21],[.064,.54],[.064,3.34],[.1,3.39],[.08,3.49],[0,3.5]],8);
  const used=new Set();let bare=false;
  function line(P){
    const aft=P.every(([x])=>x===124.7),fore=P[0][0]<126;
    if(K.full&&!bare)for(const [x,y] of P){
      const key=x.toFixed(3)+','+y.toFixed(3);
      if(used.has(key))continue;
      used.add(key);
      place(K,post,'B',x,y,'end rail stanchion','D',src);
    }
    for(let i=1;i<P.length;i++){
      const a=P[i-1],b=P[i],m=K.m(a[0],'B','end-rails','D',src,aft?'six bar guard':'five bar guard');
      if(K.coll){m.quad('w',[deck(...a),deck(...b),deck(...b,3.5),deck(...a,3.5)]);continue;}
      if(fore)beam(m,W,deck(...a,-.06),deck(...b,-.06),.068,aft?.08:.685);
      for(const h of aft?[.39,.96,1.58,2.19,2.79,3.41]:[.82,1.47,2.12,2.77,3.41]){
        if(K.full)rod(m,W,deck(...a,h),deck(...b,h),h>3?.084:.046,6);
        else m.quad(W,[deck(...a,h-.06),deck(...b,h-.06),deck(...b,h+.06),deck(...a,h+.06)]);
      }
      if(K.light&&!bare)rod(m,W,deck(...a),deck(...a,3.5),.082,3);
    }
  }
  for(const s of sides){
    const runSide=xs=>line(xs.map(x=>[x,s*(edge(x)-(x>=880?1.12:.35))]));
    // The post stations of the local ship come from local-values.json.
    // PUBLIC: bars only. The stations are even steps along our own deck edge, no post stands on them.
    if(PUB){bare=true;runSide(Array.from({length:30},(_,i)=>2.4+(124.7-2.4)*i/29));bare=false;}
    else runSide(V.foreRail.u.map(u=>(V.foreRail.stem-u)/V.foreRail.scale));
    runSide([776,781,786,791.3,796.4,801.7,807,812,817.3,822.5,827.6,832.7,837.6,842.1,846.5,851,855.6,860,864.3,868.6,872.4,875.6,878.2,880,881]);
  }
  for(const Y of [[-edge(124.7)+.35,-35,-30,-25,-20.1],[-16.3,-11.2,-6.1,-.9,4.4,9.6,14.9],[18.15,22.4,26.85,31.2,35.6,edge(124.7)-.35]])line(Y.map(y=>[124.7,y]));
  for(const Y of [[-edge(776)+.35,-35.6,-30.3,-24.5],[-21.1,-15.4,-10.3,-5.1,0,5.1,10.3,15.4,21.1],[24.5,30.3,35.6,edge(776)-.35]])line(Y.map(y=>[776,y]));
  // titanic-s-forecastle shows a chain at the starboard ladder opening. Built
  // unhooked, hanging from the outer post, so the walk stays open. Grade C.
  if(!K.coll){
    const m=K.m(124.7,'B','end-rails','C','titanic-s-forecastle; stowed position assumed','ladder opening chain');
    const at=(y,h)=>deck(124.6,y,h), P=[[18.11,3.38],[17.95,2.9],[17.97,2.2],[18.01,1.5],[17.99,.95],[17.85,.8]];
    for(let i=1;i<P.length;i++)rod(m,'steel',at(...P[i-1]),at(...P[i]),.045,K.full?6:3);
  }
  // r8: two white struts inside the starboard side rail in Browne. Foot read on
  // the deck, head square out to the rail. The near head falls 1 px from the photograph.
  if(!K.coll)for(const s of sides)for(const [x,inset] of [[86.6,1.62],[63.4,.76]]){
    const m=K.m(x,'B','rail-struts',s>0?'A':'D',s>0?BW+'. Foot within 0.6 ft; bend simplified, thickness estimated':BW+' shows starboard only; port mirrored','side rail strut');
    const q=(i,h)=>deck(x,s*(edge(x)-i),h),i=inset-.35;
    for(const [a,b] of [[q(inset,-.06),q(.35+i*.3,2.75)],[q(.35+i*.3,2.75),q(.35+i*.12,3.2)],[q(.35+i*.12,3.2),q(.35,3.41)]])rod(m,W,a,b,.07,K.full?6:3);
  }
  const half=edge(881)-1.12;
  line([-half,-half*.5,0,half*.5,half].map(y=>[881,y]));
}

export function endStructure(K){
  
  for(const f of [true,false]){
    const x=f?125:775.34, dx=f?-1:1, back=f?121.70:780, outer=f?19:35.9;
    // r9b: starboard corner at Y 14.0, measured in Barker (14.1, +-.2). Port not seen, stays as PLAN-C draws it.
    const innerAt=s=>f?8.5:s>0?14:14.5, dado=3, seenFront=BK+', camera r9b (parts/exterior-shell/poopfront): five references miss .2 ft';
    const src=P3+', '+(f?RA:T)+'; passage depths, doors and returns estimated';
    const wall=(p,ops=[],band=true,front=0)=>{
      const o={conf:'D',src,g:f?'forecastle-end':'poop-front',label:'well bulkhead',h:9-DROP};
      if(!f)p.reverse();
      // 3.0 ft at both ends. Forecastle: Browne, 2.8 to 3.2. Poop: Barker, 2.9 to 3.5. The recess and the port side follow, D.
      if(band)for(const q of front&&p[0][1]*p.at(-1)[1]<0?[[p[0],[p[0][0],0]],[[p[0][0],0],p.at(-1)]]:[p]){
        const seen=front&&q[0][1]+q.at(-1)[1]>0;
        run(K,'C',q,{...o,...(seen?{conf:'B',src:seenFront+'. Height of the paint line 2.9 to 3.5 ft'}:{}),lo:-DROP,h:dado,mat:R});
      }
      run(K,'C',p,{...o,lo:band?dado:-DROP,mat:W,ops});
    };
    // PLAN-C shows a doorway on each side of the entrance under the
    // poop. Barker's white panel sits over the starboard door. Plain
    // owns the swinging leaves, including those under the forecastle.
    const passage=(points,y0,y1,s,band)=>{
      const [a,b]=points, [u]=a, inner=innerAt(s);
      const segment=(lo,hi)=>s>0?[[u,lo],[u,hi]]:[[u,-hi],[u,-lo]];
      wall(segment(a[1],y0),[],band,!f);
      wall(segment(y1,b[1]),[],band,!f);
      const head=segment(y0,y1);
      if(!f)head.reverse();
      const g=f?'forecastle-end':'poop-front';
      run(K,'C',head,{conf:!f&&s>0?'B':'D',src:!f&&s>0?seenFront+'. Sides at Y 9.5 and 12.3, +-.2. Head height estimated':src,g,label:'entrance head',lo:6.5,h:9-DROP,mat:W});
      if(!K.full)return;
      const m=K.m(u,'C',g,'D',src,'well bulkhead');
      const depth=f?(s>0?.25:.20):(s>0?.155:.49);
      const p=(y,z,r=0)=>[u+dx*r,y*s,Z('C',u,y*s)+z];
      for(const v of [y0,y1]){
        const face=(mat,lo,hi)=>{
          const q=[p(v,lo),p(v,hi),p(v,hi,depth),p(v,lo,depth)];
          m.quad(mat,dx*s*(v===y0?1:-1)>0?q:q.reverse());
        };
        if(band)face(R,-DROP,dado);
        face(W,band?dado:-DROP,6.5);
      }
      const top=[p(y0,6.5),p(y1,6.5),p(y1,6.5,depth),p(y0,6.5,depth)];
      m.quad(W,dx*s>0?top:top.reverse());
    };
    wall([[x,f?-7.6:-8.5],[x,f?7.6:8.5]],sides.map(s=>({at:[x,s*(f?4.3:4)],w:1.32,b0:f?5.03:4.64,b1:f?6.35:5.96,kind:'port',frame:'brass',fw:.086,bars:f?[0,0]:[3,0]})),true,!f);
    for(const s of sides){
      const inner=innerAt(s);
      const path=[[x,inner-.9],[x+.07*dx,inner-.56],[x+.26*dx,inner-.26],[x+.56*dx,inner-.07],[x+.9*dx,inner],[back,inner]];
      const part=(points,...opts)=>{const a=points.map(([u,v])=>[u,v*s]);wall(s<0?a.reverse():a,...opts);};
      if(f){
        part(path);
        const c=s>0?10.366:10.399;passage([[back,inner],[back,outer]],c-1.15,c+1.15,s,false);
      }else{
        passage([[x,8.5],[x,inner-.9]],s>0?9.5:10.35,s>0?12.3:12.65,s,true);
        part(path,[],true,1);
        part([[back,inner],[back,outer]],[],false);
        // r8b: a white plate 1.5 ft deep runs over both openings to the hull side.
        const plate=[[x,s*inner],[x,s*outer]];if(s>0)plate.reverse();
        run(K,'C',plate,{conf:s>0?'A':'D',src:BK+(s>0?'. Lower edge 1.4 to 1.6 ft under the deck':'. Port not seen, mirrored'),g:'poop-front',label:'plate over the opening',lo:7.5,h:9-DROP,mat:W});
        if(!K.coll){
          // The white paint ends in a round lower corner beside the opening. Radius 0.7 ft, range 0.5 to 0.8.
          const m=K.m(x,'C','poop-front-corner',s>0?'A':'D',BK+(s>0?'. Radius 0.5 to 0.8 ft':'. Port not seen, mirrored'),'round paint corner');
          // Dark round light with three white upright bars, in front of the glass.
          const hz=Z('C',x,4*s)+5.3;rod(m,'dark glass',[x+.03,4*s,hz],[x+.05,4*s,hz],.65,K.full?20:10,1);
          for(const v of [-.32,0,.32])rod(m,W,[x+.01,4*s+v,hz-Math.sqrt(.4225-v*v)],[x+.01,4*s+v,hz+Math.sqrt(.4225-v*v)],.03,K.full?6:4);
          const e=path.slice(0,5).reverse(),r=.7;let d=0;
          for(let i=1;i<e.length&&d<r;i++){
            const [a,b]=[e[i-1],e[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.min(1,(r-d)/L),c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
            const up=v=>r-Math.sqrt(Math.max(0,r*r-(r-v)**2)),q=(p,h)=>[p[0]-.02,(p[1]+.012)*s,Z('C',p[0],p[1]*s)+dado+h];
            const Q=[q(a,-.01),q(c,-.01),q(c,up(d+L*t)),q(a,up(d))];m.quad(R,s>0?Q.reverse():Q);d+=L*t;
          }
        }
      }
      if(!f&&s>0&&!K.coll){
        // r9b: the flush door, painted like the wall. It turns on its outer face and stops at 60 degrees, .02 ft clear of the hatch corner.
        // The leaf is here and not with the room, so that it gets the light of the deck. The room keeps the opening, .2 ft smaller all round.
        const M=new Mesh(), h=[x-.01,9.53], b=(mat,y0,y1,x0,x1,z0,z1)=>M.box(mat,x0,x1,y0,y1,z0,z1);
        b(R,.009,2.751,0,.13,.002,dado);b(W,.009,2.751,0,.13,dado,6.48);
        if(K.full){
          for(const [z0,z1] of [[.42,2.62],[3.38,6.11]]){
            const mat=z0<dado?R:W;
            for(const u of [.22,2.47])b(mat,u,u+.07,.125,.168,z0,z1);
            for(const z of [z0,z1-.07])b(mat,.29,2.47,.125,.168,z,z+.07);
          }
          rod(M,'brass',[.01,2.14,5.1],[-.17,2.14,5.1],.068,8,1);rod(M,'brass',[.12,2.14,5.1],[.3,2.14,5.1],.068,8,1);
          for(const z of [.48,2.7,4.85])rod(M,'brass',[0,0,z],[0,0,z+.31],.028,8,1);
        }
        K.inst.push({id:K.id(x,'C'),name:'poop-C-375-C-388-s-776',at:[...h,Z('C',...h)],mesh:M,extras:{door:'hinge',swing:60,width:.8412,conf:'B',label:'door in the poop front',
          src:seenFront+'. Leaf Y 9.5 to 12.3, closed, flush, painted like the front; a mark 5.1 ft up at Y 11.7 and a fitting 5 ft up on the inner edge. Hinge side also PLAN-C. Swing, thickness, inner face, height and shape of the fittings estimated (D)'}});
      }
      if(!f&&!K.coll){
        const m=K.m(x,'C','poop-recess','D',T+' split in shadow. Circular fitting and cased upright, purpose unknown','after well recess fittings');
        const z=Z('C',778,32);
        m.box('dark glass',back-.11,back-.045,s>0?inner:-outer,s>0?outer:-inner,z-.08,z+8.37);
        if(s>0){
          // r9b: slim white upright in front of the recess, with a dark gap. Barker gives its line of sight; the depth assumes it stands on the deck.
          const u=K.m(777,'C','poop-recess-upright','C',BK+' shows the post (A). X 776 to 778 and Y 14.3 if it stands on the deck. Gap .4 to .5 ft long. Purpose unknown','white upright'),k=K.full?10:5;
          const h=v=>[777,14.3,Z('C',777,14.3)+v];
          rod(u,W,h(-.03),h(2.85),.1,k,1);rod(u,B,h(2.85),h(3.3),.07,k);rod(u,W,h(3.3),h(6.2),.1,k,1);
        }
        lathe(m,W,[[1.54,-.22],[1.54,1.85],[1.42,1.96],[1.42,5.19],[1.26,5.36],[0,5.36]],K.full?18:7,move([778,s*33.85,z]));
        if(K.full){
          const y=19.41*s,x0=back-.52;
          const h=3.9; // r8b: 3.4 to 4.1 ft, dial 1.7 ft across
          rod(m,G,[x0,y,z+h],[back-.08,y,z+h],.84,18,1);
          tube(m,W,circle(20,a=>[x0-.05,y+.81*Math.cos(a),z+h+.81*Math.sin(a)]),.093,7);
          for(const j of sides)rod(m,W,[x0,y+j*.74,z+2.67],[x0,y+j*.74,z+3.62],.079,6);
          rod(m,W,[x0,y-.82,z+2.67],[x0,y+.82,z+2.67],.069,6);
        }
      }
      if(f&&!K.coll){
        const m=K.m(x,'C','forecastle-end-trim','D',src+' folded leaves and deck girder, hardware estimated','folded white doors and girder');
        const z=Z('C',back,12.5),h=Z('B',x,12.5)-DROP;
        for(const v of [14.75,15.04]){
          const y=s*v;
          m.box(W,back+.07,back+2.91,y-.099,y+.099,z+.11,z+6.79);
          if(K.full)for(const dz of [1.01,3.33,5.63]){
            rod(m,G,[back+.15,y-.1*s,z+dz],[back+2.68,y-.1*s,z+dz],.054,6);
            for(const u of [.29,1.55,2.54])rod(m,G,[back+u,y-.157*s,z+dz],[back+u,y-.24*s,z+dz],.079,6,1);
          }
        }
        m.box(W,x-.19,x+.09,s>0?0:-19,s>0?19:0,h-.68,h);
        m.box(W,x-.26,x+.23,s>0?0:-19,s>0?19:0,h-.76,h-.68);
        if(K.full)for(const v of [8.44,14.95,18.86]){
          beam(m,W,[x-1.6,v*s,h-2.03],[x,v*s,h-.77],.12,.28);
          tube(m,G,[[x+.1,v*s,h-.37],[x+.34,v*s,h-.65],[x+.53,v*s,h-.56]],.046,6);
        }
      }
      if(f&&s<0){
        // C-36/C-37. Both colours of the wall stop at the same opening.
        const m=K.m(x,'C','lamp-room','D','accomo line 23, below-crew C-36 C-37. Door station and swing inferred.','lamp room door');
        const z=Z('C',x,-27.5);
        part([[back,outer],[x,outer],[x,26]]);
        part([[x,29],[x,edgeY('C',x)-.04]]);
        m.box(K.coll?'w':W,x-.11,x+.01,-29,-26,z+6.6,z+9-DROP);
        m.box(K.coll?'w':W,x-2.95,x,-29.03,-28.86,z-.01,z+6.53);
        if(K.full)for(const dz of [.8,3.2,5.77])rod(m,G,[x-.12,-28.8,z+dz],[x-.12,-28.8,z+dz+.24],.068,7,1);
      }else part([[back,outer],[x,outer],[x,edgeY('C',x)-.04]]);
      {
        // r8b: the poop front does the same. Barker shows it white out to the plating.
        // r8: the bulkhead follows the shell out from its C deck edge. It stopped plumb at Y 36.95 and
        // left a wedge up to 3.4 ft wide. Browne shows the plate and its seam running out to Y 39.2.
        const m=K.m(x,'C',f?'forecastle-end-wing':'poop-front-wing',s>0?'A':'D',s>0?(f?BW:BK)+'. Outer edge from the shell lines':(f?BW:BK)+' shows starboard only; port mirrored, outer edge from the shell lines','well bulkhead');
        const y0=edgeY('C',x)-.04,z0=Z('C',x,y0),top=Z('B',x,y0)-DROP;
        const at=[-DROP,1.5,dado,4.5,6,7.5].map(v=>z0+v).concat(top);
        const w=z=>Math.max(y0+.002,hullY(x,z)-.04);
        for(let i=1;i<at.length;i++){
          const [a,b]=[at[i-1],at[i]],mat=K.coll?'w':a<z0+dado-.01?R:W;
          const q=[[x,s*y0,a],[x,s*w(a),a],[x,s*w(b),b],[x,s*y0,b]];
          if((s>0)!==f)q.reverse();
          m.quad(mat,q);
          // back face, 0.08 ft behind, seen from under the deck
          if(K.full)m.quad(W,q.slice().reverse().map(([,y,z])=>[x+.08*dx,y,z]));
        }
      }
      if(f&&s>0&&!K.coll){
        // r8: plate seam with a round corner, and the pipe beside the ladder. Starboard only, port not seen.
        const m=K.m(x,'C','forecastle-bulkhead-fittings','A',BW+'. Y within 0.5 ft, height within 0.1 ft. Seam below C+6 and pipe diameter estimated','bulkhead seam and pipe');
        const q=(y,h)=>[x+.012,y,Z('C',x,y)+h];
        const seam=[[21.5,7.47],[30,7.53],[38.6,7.6],[38.95,7.55],[39.17,7.4],[39.24,7.15],[39.2,6]];
        for(let i=1;i<seam.length;i++)rod(m,G,q(...seam[i-1]),q(...seam[i]),.022,4);
        rod(m,W,[x+.1,22.5,Z('C',x,22.5)+3],[x+.1,22.5,Z('C',x,22.5)+6.18],.13,K.full?10:5);
        rod(m,R,[x+.1,22.5,Z('C',x,22.5)-.08],[x+.1,22.5,Z('C',x,22.5)+3],.13,K.full?10:5);
        if(K.full){
          // r9: two small hook shaped fittings inboard of the pipe. Placed by their distance from the pipe. Purpose unknown.
          const h=K.m(x,'C','forecastle-bulkhead-hooks','C',BW+'. Height within 0.1 ft, distance from the pipe within 0.1 ft. Depth and section estimated, purpose unknown','bulkhead hooks');
          const k=(y,v,o)=>[x+o,y,Z('C',x,22)+v];
          tube(h,W,[k(22.02,5.75,.02),k(22.02,5.7,.12),k(22.02,5.0,.12),k(22.06,4.88,.14),k(22.17,4.84,.16),k(22.26,4.92,.16)],.04,6,1);
          rod(h,G,k(21.94,4.15,-.01),k(21.94,4.15,.1),.12,9,1);tube(h,G,[k(21.94,4.15,.08),k(21.82,4.24,.12),k(21.68,4.33,.12)],.035,6,1);
        }
        if(K.full)rod(m,W,[x+.1,22.5,Z('C',x,22.5)+4.88],[x+.1,22.5,Z('C',x,22.5)+5.42],.19,10,1);
      }
    }
  }
  rails(K);cornerGear(K);
  wellBulwarks(K);
  for(const s of sides){
    const y=s>0?16.5:-18.2; // r9b: starboard opening Y 15.0 to 18.1, handrails 14.7 and 18.1, titanic-s-forecastle
    const ladder=(a,b,w,src,conf='D')=>ladderSteps(K,'C',[...a,Z('C',...a)],deck(...b),w,{conf,src:P3+', '+src+'; run and width estimated'});
    // r9: Olympic, June 1911 only, no view of Titanic shows them. 14 treads, foot X 134.3 to 135.5 there, camera good to 2 ft.
    ladder([135,y],[125,y],3,'wrau-olympic-foredeck, OLYMPIC, June 1911, for 14 treads and the foot; no Titanic view','C');
    ladder([766,22.8*s],[775.5,22.8*s],2.8,T+'. '+BK+', 3.0 ft over the strings. Foot at X 766 (763.2 to 766.1) and 14 treads; Olympic after deck 1911 (olympic-1911-after-deck) gives 764.6 to 767.4. PLAN-B and PLAN-C draw about 6 ft of run');
    ladder([735.88,21.95*s],[732.02,15.98*s],2.55,T);
    if(K.full)for(const [x,w] of [[141,11],[162,11],[742,11],[763,11]]){
      const m=K.m(x,'C','well-gates','D',P3+', '+S3+' and '+T+'; plate joints approximate','bulwark gate');
      for(const u of [x-w/2,x+w/2]){
        const v=s*(edgeY('C',u)-.22),z=Z('C',u,v);
        rod(m,W,[u,v,z-.07],[u,v,z+3.4],.09,7,1);
        // r9: the stays are dark in Browne and Barker. Those at X 135.5 and 768.5 give way to the ones read there, below.
        if(u!==768.5&&u!==135.5)rod(m,B,[u,v,z+2.9],[u,v-s*1.65,Z('C',u,v-s*1.65)],.073,6);
      }
    }
    // r9: dark bulwark stays, x and foot inboard of the deck edge. Barker, three cameras: X 767.2 to 767.9, 1.1 to 1.6 in, and X 761.8 to 762.6,
    // 1.7 to 2.2 in. Browne: X 134.6, .9 in and X 137.1, 1.1 in. The plate stands 1.3 ft outboard of the deck edge there, so all four
    // reach it 2.9 to 6 ft up, near the rail. Third Browne bar: foot hidden, X 140.2 to 141.7.
    if(K.full)for(const [x,i,seen] of [[134.6,.9,1],[137.1,1.1,1],[140.9,1,0],[762.2,2,1],[767.6,1.4,1]]){
      const p=x<150?BW:'poop-deck-from-boat-deck', m=K.m(x,'C','bulwark-stays',s>0&&seen?'C':'D',s<0?p+' shows starboard only; port mirrored':seen?p+'; foot within .8 ft along the ship and .5 ft across, head height and thickness estimated':p+' shows the bar, its foot is hidden, X 140.2 to 141.7','bulwark stay');
      const f=s*(edgeY('C',x)-i),z=S.deckSide('C',x)+3.7;
      rod(m,B,[x,f,Z('C',x,f)-.03],[x,s*(hullY(x,z)-.09),z],.1,8,1);
    }
  }
}

// r9b: dark paint on the inside of the well bulwarks, and the light boards over the gutter beside them.
const WELLS=[[125.02,177],[719.02,775.3]];
const GUIDE='TRMA paint guide, Masts and Waterways';
export const PAINT_GAP=.07, BOARD=[.1,1.2], BOARD_T=.06;
const joints=(a,b,step,extra=[])=>{ const n=Math.max(1,Math.ceil((b-a)/step)); return [...new Set([...Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),...extra.filter(x=>x>a+.01&&x<b-.01)])].sort((p,q)=>p-q); };
export function wellBulwarks(K){
  if(K.coll)return;
  // Freeing slots: 0.44 ft wide, 1 ft high, .6 ft up. The paint stays clear of their rims.
  const slots=OP.filter(o=>o.kind==='freeing port').map(o=>({...o,width_ft:o.axes_ft[0],height_ft:o.axes_ft[1]}));
  for(const [a,b] of WELLS)for(const s of sides){
    const fore=a<150, conf=fore?(s>0?'D':'C'):(s>0?'C':'D');
    const m=x=>K.m(x,'C','bulwark-inside-paint',conf,(fore?(s<0?'wrau-olympic-foredeck, OLYMPIC, June 1911, dark at the forecastle corner':'no view, taken from the port side'):(s>0?BK+', dark up to the rail':'no view, taken from starboard'))+'. '+GUIDE+': the mast colour is a belief there, not a record. Shade estimated','bulwark inside paint');
    const mine=slots.filter(o=>o.x_ft>a&&o.x_ft<b&&(o.side==='port'?-1:1)===s).map(o=>({x0:o.x_ft-o.width_ft/2-.05,x1:o.x_ft+o.width_ft/2+.05,z0:o.z_ft-o.height_ft/2-.05,z1:o.z_ft+o.height_ft/2+.05}));
    const p=(x,z)=>[x,s*(hullY(x,z)-PAINT_GAP),z], foot=x=>S.deckSide('C',x)-DROP, X=joints(a,b,K.full?2:6,[...mine.flatMap(o=>[o.x0,o.x1]),150,750,...[.3,.7,1.2,2,3,4.5].flatMap(d=>[a+d,b-d])]);
    for(let i=1;i<X.length;i++){
      const [u,v]=[X[i-1],X[i]], c=(u+v)/2, hole=mine.find(o=>c>o.x0&&c<o.x1), rows=K.full?6:3;
      const strip=(lo,hi,n)=>{ for(let j=0;j<n;j++){
        const z=(x,t)=>lo(x)+(hi(x)-lo(x))*t/n, q=[p(u,z(u,j)),p(v,z(v,j)),p(v,z(v,j+1)),p(u,z(u,j+1))];
        m(c).quad(R,s>0?q:q.reverse());
      } };
      const rail=x=>railZ('C',x)-.02;
      if(hole){strip(foot,()=>hole.z0,1);strip(()=>hole.z1,rail,rows);}else strip(foot,rail,rows);
    }
  }
  // The boards. Notches at the gate posts, at the feet of the stays and at the shroud and backstay eyes of both masts.
  const posts=[135.5,146.5,156.5,167.5,736.5,747.5,757.5,768.5], stays=[[134.6,.9],[137.1,1.1],[140.9,1]], eyes=[175.32,176.11,724.9,728.8,734.8,736];
  for(const [a,b] of WELLS)for(const s of sides){
    const seen=a<150?[127.7,140.5]:[760.5,769.3], cuts=[...posts.map(x=>[x-.16,x+.16,.1,.4]),...stays.map(([x,i])=>[x-.16,x+.16,i-.25,1.2]),...eyes.map(x=>[x-.15,x+.15,.6,1.2])].filter(c=>c[0]>a&&c[1]<b);
    const X=joints(a,b,K.full?4:12,[150,750,...seen,...(K.full?cuts.flatMap(c=>c.slice(0,2)):[])]);
    const at=(x,i,h)=>{const y=s*(edgeY('C',x)-i);return [x,y,Z('C',x,y)+h];};
    for(let i=1;i<X.length;i++){
      const [u,v]=[X[i-1],X[i]], c=(u+v)/2, conf=s<0?'D':c>seen[0]&&c<seen[1]?'B':'C';
      const m=K.m(c,'C','gutter-boards',conf,(s<0?'no view, taken from starboard':(a<150?BW+', X 127.7 to 140.5':BK+', X 760.5 to 769.3')+(conf==='B'?'':', continued along the bulwark'))+'. '+GUIDE+': limber boards, off-white like canvas. Width .7 to 1.3 ft, thickness estimated','light boards over the gutter');
      let [lo,hi]=BOARD; const cut=K.full&&cuts.find(k=>c>k[0]&&c<k[1]);
      if(cut){if(cut[2]<=lo)lo=cut[3];else hi=cut[2];}
      const face=(...q)=>m.quad('canvas',s>0?q:q.reverse()), T=BOARD_T, D=-DROP;
      face(at(u,hi,T),at(v,hi,T),at(v,lo,T),at(u,lo,T));
      face(at(u,hi,D),at(v,hi,D),at(v,hi,T),at(u,hi,T));
      face(at(v,lo,D),at(u,lo,D),at(u,lo,T),at(v,lo,T));
      if(K.full){
        const end=x=>i===1&&x===u||i===X.length-1&&x===v||cuts.some(k=>Math.abs(x-k[0])<.001||Math.abs(x-k[1])<.001);
        if(end(u))face(at(u,lo,D),at(u,hi,D),at(u,hi,T),at(u,lo,T));
        if(end(v))face(at(v,hi,D),at(v,lo,D),at(v,lo,T),at(v,hi,T));
      }
    }
  }
}

// A steep open ladder cannot use Kit's single collision slope. Feet
// in the viewer only find an upward facing surface within 45 degrees.
export function ladderSteps(K,d,a,b,w,o){
  if(K.light)return steps(K,d,a,b,w,o);
  const m=K.m(a[0],d,'end-steps',a[0]<150?o.conf:'D',o.src+' and TRMA paint, Ladders and Stairs','ladder treads');
  if(a[0]>734&&a[0]<737){
    // Carry the B landing level to the outer edge of the projection.
    const tip=[732.79,Math.sign(b[1])*17.17,b[2]-.1];
    const p=(u,v)=>[u[0]+1.07*v,u[1]-Math.sign(u[1])*.694*v,u[2]];
    const landing=[p(b,1),p(tip,1),p(tip,-1),p(b,-1)];
    m.quad(K.coll?'w':'teak',b[1]>0?landing:landing.reverse());
    if(K.full)for(const v of sides){
      beam(m,W,p(b,v),p(tip,v),.114,.14);
      rod(m,W,addv(p(b,v),[0,0,3.04]),addv(p(tip,v),[0,0,3.04]),.071,6);
    }
    b=tip;
  }
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],r=w/2/Math.hypot(dx,dy),n=Math.ceil(dz/.635);
  const N=a[0]<150?15:d==='C'&&a[0]>760?15:Math.round(dz/.735); // r8c: 14 treads on the poop ladder, Barker and Olympic 1911
  if(K.full){
    const t=(u,v,h=0)=>[a[0]+u*dx-v*r*dy,a[1]+u*dy+v*r*dx,a[2]+u*dz+h];
    for(const v of sides){
      beam(m,d==='B'?W:B,t(0,v,-.09),t(1,v,-.09),.125,.43);
      for(const u of [.035,.5,.98])rod(m,W,t(u,1.053*v,.13),t(u,1.053*v,3.14),.053,6);
      // r9b: the forecastle handrails are dark on 5 April and on Olympic, and reach the top of the rail.
      const fc=d==='C'&&a[0]<150;
      tube(m,fc?B:'canvas',[t(.035,1.053*v,2.93),t(.035,1.053*v,3.12),t(.98,1.053*v,fc?3.38:3.12),t(1,1.053*v,fc?3.38:3)],.082,7);
    }
    for(let i=1;i<N;i++){
      const u=i/N;
      beam(m,'teak',t(u,-1,-.123),t(u,1,-.123),.68,.125);
      const e=.313/Math.hypot(dx,dy);
      beam(m,'steel',t(u-e,-1,e*dz-.082),t(u-e,1,e*dz-.082),.064,.095);
      for(const v of sides){
        beam(m,'brass',t(u,v*.055,.002),t(u,v*.9,.002),.36,.022);
        for(const d of [.14,.81])rod(m,'bronze',t(u,v*d,.021),t(u,v*d,.031),.038,6,1);
      }
    }
    return;
  }
  // The A to Boat flights have 13 rises below the viewer's 0.231 m step.
  // Centre each horizontal collision face on the matching brass tread.
  if(d==='A' && dz/N*.3048<=.231){
    for(let i=0;i<=N;i++){
      const point=(j,s)=>[a[0]+j*dx/N-s*r*dy,a[1]+j*dy/N+s*r*dx,a[2]+i*dz/N+(i&&i<N?.002:0)];
      const l=Math.max(0,i-.5),h=Math.min(N,i+.5);
      m.quad('w',[point(l,-1),point(h,-1),point(h,1),point(l,1)]);
    }
    return;
  }
  for(let i=1;i<=n;i++){
    const dz0=a[0]>734&&a[0]<737?DROP:0;
    const p=(j,s)=>[a[0]+j*dx/n-s*r*dy,a[1]+j*dy/n+s*r*dx,a[2]-dz0+i*(dz+dz0)/n];
    m.quad('w',[p(i-1,-1),p(i,-1),p(i,1),p(i-1,1)]);
  }
}

function furnishings(K){
  const {F,C,n}=tools(K), {bench}=benches(K);
  const vent=(h,r,k=1)=>{
    const m=new Mesh();
    if(C){lathe(m,'w',[[r,-.15],[r,h],[0,h]],8);return m;}
    lathe(m,W,[[r*1.25,-.16],[r*1.25,.25],[r,.36],[r,h-3.3*r]],n(22,8));
    // r9b: the head leans aft over the stem and the neck flares into it. Heads read .1 to .7 ft beside the stem in Barker.
    const lean=[[1,3.3,0],[1.12,2.9,.14],[1.36,2.35,.48],[1.53,1.7,.85],[1.5,1.1,1.05],[1.2,.55,1.08],[.72,.17,1],[0,0,.95]];
    const off=z=>{const t=(h-z)/r;for(let i=1;i<lean.length;i++)if(t>=lean[i][1]-1e-9){const [,a,p]=lean[i-1],[,b,q]=lean[i];return r*(p+(q-p)*(a-Math.min(a,t))/(a-b));}return r*.95;};
    if(k!==1)for(const q of lean)q[2]*=k; // turned head under the stowed crane jib
    lathe(m,W,lean.map(([a,t])=>[a*r,h-t*r]),n(22,8),([a,b,c])=>[a+off(c),b,c]);
    rod(m,W,[1.05*r,0,h-1.54*r],[2.4*r,0,h-1.54*r],1.25*r,n(18,8));
    rod(m,G,[2.39*r,0,h-1.54*r],[2.42*r,0,h-1.54*r],1.2*r,n(18,8),1);
    return m;
  };
  const high=vent(9.05,1.04),turned=vent(9.05,1.04,.6),mid=vent(7.46,.92),low=vent(7.4,.7),far=vent(9.9,1.04);
  // r8b: single cowl, height seen over the crane jibs. X from a head as large as the near ones, 800 to 825. Its foot is hidden.
  place(K,far,'B',802,3.8,'poop ventilator','D',BK+'. X 800 to 825 and Y 4.0 to 0.5 go together, foot hidden');
  if(!C){
    // Round white fitting on the deckhouse wall beside the after window. Starboard only.
    const m=K.m(725.2,'B','end-lamps','A',BK+'. X within 1 ft along the wall, height within 0.7 ft, purpose unknown','round wall fitting'),y=10.03,z=82.9;
    rod(m,W,[725.2,y-.05,z],[725.2,y+.34,z],.42,K.full?16:8,1);
    if(K.full){tube(m,G,circle(16,a=>[725.2+.42*Math.cos(a),y+.17,z+.42*Math.sin(a)]),.035,6);rod(m,G,[725.2,y+.33,z],[725.2,y+.36,z],.3,12,1);}
  }
  for(const s of sides){
    for(const [x,y,m] of [[779.4,s>0?6.7:8.9,s>0?turned:high],[788.5,16.05,mid],[825,12.3,low]])
      place(K,m,'B',x,s*y,'poop ventilator','D',BK+' and '+T+(x===825?'. X 820 to 830 from the pair being level across the ship, foot hidden':'')+'. r9b: '+B9+', no mouth shows and the heads lean .1 to .7 ft to starboard, which fits mouths facing aft, the starboard front one turned outboard, which also clears the stowed jib. Depth of the head estimated',s>0&&x===779.4?1.2:0);
    for(const [d,x,y,out] of [['B',807.7,1.48,1],['B',816.4,1.48,1],['B',825.3,1.48,1],['B',808,13,0],['B',819,13,0],['A',698.1,22.58,0],
      /* r7, poop-deck-from-boat-deck and aft-a-deck: starboard has two benches end to end on A (X 709 to 724) and one by the B door (X 716 to 723). Port is not seen and keeps its places. */
      ...(s>0?[['B',724.8,11.5,1]/* r9, camera poop-ends-2: X 720 to 729, ends good to 2 ft */,['A',719.4,8.7,0],['A',727.05,8.7,0]/* r8d: both prints solved again. The forward end reads X 716 in aft-a-deck and 720 in poop-deck-from-boat-deck, another day or a loose bench */]:[['B',726.3,12,1],['A',709.2,8.46,0],['A',718,8.46,0],['A',726.45,8.46,0]])])
      place(K,bench,d,x,s*y,'slatted deck bench','D',T+' and Browne after A Deck, seats behind people uncertain',(s>0)===!!out?pi:0);
    const m=K.m(779,'B','covered-gear','D',T+' at loose covers beside end rail','covered fitting');
    const y=s*33,z=Z('B',779,y);
    m.box(C?'w':'canvas',777.1,781.1,y-2,y+2,z-.18,z+3.26);
    if(!C){
      for(const v of sides)m.quad('canvas',[[777.1,y+2*v,z+3.26],[781.1,y+2*v,z+3.26],[780.65,y+1.6*v,z+4.4],[777.55,y+1.6*v,z+4.4]]);
      m.box('canvas',777.55,780.65,y-1.6,y+1.6,z+3.2,z+4.4);
      for(const u of sides)m.quad('canvas',[[779.1+2*u,y-2,z+3.26],[779.1+2*u,y+2,z+3.26],[779.1+1.55*u,y+1.6,z+4.4],[779.1+1.55*u,y-1.6,z+4.4]]);
    }
  }
}

// r9b: small machine behind the after rail, seen by Browne from aft and on 5 April from forward. Purpose unknown, nothing hidden is added.
function cornerGear(K){
  const {F,C,n}=tools(K),m=K.m(122,'B','corner-gear','C',BW+' (cross bar, two end blocks, cylinder, two hand rings) and '+FC+' (inner end block Y 33.2 to 34.4, top 1.5 ft). X, depth and all joints estimated. Purpose unknown','small machine at the forecastle corner');
  const g=Z('B',122,36);
  if(C){m.box('w',120.7,123.4,33.2,38.1,g-.15,g+1.5);return;}
  const f=(x,y,h)=>[x,y,g+h];
  beam(m,B,f(122.9,34,.3),f(122.9,37.4,.3),.24,.36);
  for(const y of [34.7,36.7])lathe(m,B,[[.2,-.16],[.2,0],[.09,.06],[.13,.16],[.08,.3]],n(10,5),move(f(122.9,y,0)));
  m.box(B,122.3,122.78,35.2,35.8,g-.16,g+.8);
  for(const y of [33.2,37.05]){m.box(B,122.5,123.2,y,y+1.05,g+.4,g+1.3,'');m.box(B,122.55,123.15,y+.25,y+.85,g-.16,g+.4);}
  // pale cylinder with a dark end, on two saddles
  rod(m,W,f(120.8,37,1.1),f(123.2,36.4,1),.27,n(16,6),1);
  rod(m,B,f(123.2,36.4,1),f(123.4,36.35,1),.28,n(16,6),1);
  for(const [x,y] of [[121.3,36.88],[122.6,36.55]])m.box(B,x-.1,x+.1,y-.32,y+.32,g-.16,g+.9);
  if(F)for(const [x,y,h] of [[122.5,35.5,1.2],[121.3,36.1,1.5]]){
    tube(m,B,circle(18,a=>f(x+.52*Math.cos(a),y+.52*Math.sin(a),h)),.05,6);
    rod(m,B,f(x-.5,y,h),f(x+.5,y,h),.035,5);rod(m,B,f(x,y-.5,h),f(x,y+.5,h),.035,5);
    rod(m,B,f(x,y,-.16),f(x,y,h),.07,6);
  }
}

function docking(K){
  const {F,C,n}=tools(K),src=P3+', '+T+' and '+SB+' Fig 129, Welch and Cherbourg stern views, PP bridge span. Height and supports estimated';
  // Welch and Cherbourg put the port life rings at Z86.1 and the aft edge
  // near Z84.1. Use the same height over the deck for both wings.
  const m=K.m(844,'B','docking','D',src+', TRMA paint Docking Bridge','docking bridge'),z=Z('B',844)+6.45;
  for(const s of sides){
    const y=s*10.4;
    const o={src,conf:'D',g:'poop-houses',label:'low house under docking bridge',h:3.85};
    run(K,'B',[[834,y+6],[834,y-6],[839.5,y-6],[839.5,y+6],[834,y+6]],{...o,
      ops:[-3.78,0,3.78].map(v=>({at:[834,y+v],w:1.04,b0:1.76,b1:2.8,kind:'port',frame:'brass',fw:.085}))});
    roof(K,'B',[[833.8,y-6],[839.7,y-6]],[[833.8,y+6],[839.7,y+6]],3.85,{...o,over:.26,th:.18,mat:W});
    // r8b, poop-deck-from-boat-deck: the box under the bridge is on the starboard side only, Y 10.3 to 15.3.
    if(s>0)m.box(C?'w':W,839.52,842.48,10.3,15.3,Z('B',840,12.8)-.16,z-.24);
    // White upright under each wing, 2 ft wide. Its thickness and X are estimated.
    m.box(C?'w':W,843.85,844.15,Math.min(28*s,30*s),Math.max(28*s,30*s),Z('B',844,29)-.12,z-.24);
    for(const v of [3.7,32.5]){
      const p=deck(844,s*v,-.14);
      rod(m,C?'w':W,p,[844,s*v,z-.24],v>20?.2:.24,n(12,6),1);
      if(F)for(const j of sides)rod(m,W,[844,s*v,z-3.22],[844,s*v+j*3.4,z-.28],.082,6);
    }
  }
  for(const [u,v,w] of [[842,846.5,36.25],[837,842,8]]){
    m.box(C?'w':W,u,v,-w,w,z-.39,C?z:z-.09);
    if(!C)m.box('teak',u,v,-w,w,z-.09,z,'b');
    if(F)for(const s of sides)beam(m,B,[u,w*s,z-.36],[v,w*s,z-.36],.12,.08);
  }
  const env=globalThis.process?.env;
  const voyage=env?.RIG_STATE??(env?.BOAT1==='sailing'?'departure':'cobh');
  if(['departure','cherbourg'].includes(voyage)){
    const staff=K.m(844,'B','docking-staffs','D','Cherbourg 10 April and Welch stern 2 April. Removable staffs, diameter and height inferred.','docking bridge staffs');
    for(const y of [-28.5,31])rod(staff,C?'w':W,[844,y,z],[844,y,100.27],.099,n(10,6),1);
  }
  const guard={h:3.7,bars:4,step:4.2,conf:'D',src,zf:()=>z};
  rail(K,'B',[[846.5,12.4],[846.5,-36.25],[842,-36.25],[842,-8],[837,-8],[837,8],[842,8],[842,36.25],[846.5,36.25],[846.5,15.6]],guard);
  ladderSteps(K,'B',deck(853,14),[846.5,14,z],2.65,{src,conf:'D'});
  // The inquiry identifies a telephone. Its position relative to the small
  // case on the forward rail is indirect. Keep that assignment at D.
  const call=K.m(840,'B','dock-phone','D',T+' and accomo line 22. Case and telephone registration uncertain.','telephone and rail case');
  call.box(C?'w':G,841.76,842.18,10.46,12.01,z+1.29,z+2.55);
  call.box(C?'w':'teak',837.36,838.02,1.47,2.44,z,z+3.82);
  rod(call,C?'w':B,[837.74,1.58,z+4.23],[837.74,2.29,z+4.23],.47,n(14,6),1);
  if(C){
    for(const y of [-5.4,5.4]){
      rod(m,'w',[839,y,z],[839,y,z+3.39],.28,8,1);
      rod(m,'w',[839,y-.46,z+3.37],[839,y+.46,z+3.37],.72,10,1);
    }
    rod(m,'w',[838.5,0,z],[838.5,0,z+3.9],.74,10,1);
    rod(m,'w',[841,0,z],[841,0,z+3.3],.24,8,1);
    rod(m,'w',[840.86,0,z+2.9],[841.14,0,z+2.9],1.61,16,1);
  }else{
    for(const y of [-29.1,-17.4,21.4,28.7])
      tube(m,W,circle(n(24,12),a=>[846.70,y+.99*Math.cos(a),z+2+.99*Math.sin(a)]),.225,n(9,4));
    for(const y of [-5.4,5.4]){
      lathe(m,'bronze',[[.7,0],[.7,.23],[.28,.39],[.21,2.9],[.42,3.3]],n(14,6),move([839,y,z]));
      rod(m,'brass',[839,y-.46,z+3.37],[839,y+.46,z+3.37],.72,n(18,6),1);
      if(F)for(const s of sides)rod(m,'bronze',[839,y+.32*s,z+3.46],[839+s*.48,y+.32*s,z+4.24],.09,6,1);
    }
    lathe(m,'teak',[[.79,0],[.79,.23],[.53,.32],[.56,2.8],[.74,2.92],[.74,3.31],[.6,3.64],[0,3.9]],n(16,6),move([838.5,0,z]));
    // r9b: lamp box on a bent bracket over the post, top 6.5 ft over the bridge, .6 ft to starboard.
    const lamp=K.m(838.5,'B','dock-lamp','C',B9+'. Height within .4 ft, width 1.8 ft; depth, colour and purpose estimated','lamp box on the docking bridge post');
    tube(lamp,B,[[838.5,0,z+3.8],[838.5,.05,z+4.6],[838.5,.45,z+5.3]],.13,n(8,4));
    lamp.box(G,838.1,838.9,-.3,1.5,z+5.2,z+6.55);
    rod(m,'bronze',[841,0,z],[841,0,z+3.3],.24,10,1);
    const helm=new Mesh(); wheel(helm,'teak',0,0,2.9,1.52,.109,8);m.add(helm,move([841,0,z],pi/2));
    rod(m,'bronze',[840.65,0,z+2.9],[841.29,0,z+2.9],.31,12,1);
    if(F)for(let i=0;i<8;i++){
      const a=i*pi/4,p=r=>[841,r*Math.cos(a),z+2.9+r*Math.sin(a)];
      rod(m,'teak',p(1.49),p(1.84),.081,7,1);
    }
  }
}

function ensign(K){
  // Extrapolate the pole to B deck. The heel itself is hidden.
  // Welch and Cherbourg give X879.14 and X879.06. See row42/staff.py.
  const x=879.1, p=deck(x,0,-.18),tip=[888.5,0,101];
  const m=K.m(x,'B','ensign-staff','D','Welch, 2 April and Cherbourg, 10 April 1912, '+T+' and Flag Reference, p4. Fitted rake. Stays and cloth folds inferred.','ensign staff');
  const shaft=z=>[x+(tip[0]-x)*(z-p[2])/(tip[2]-p[2]),0,z];
  rod(m,K.coll?'w':W,p,tip,.176,K.full?12:6,1);
  if(K.coll)return;
  for(const s of sides)rod(m,'steel',deck(872,s*6),shaft(p[2]+13.9),.041,5);
  if(PUB)return; // the cloth follows the TRMA flag sheet, the staff the photographs
  
  const cloth=(u,v)=>addv(shaft(tip[2]-$ensign[0]-v),[u*$ensign[1],u*$ensign[2]+$ensign[3]*Math.sin(u*$ensign[4]),-u*$ensign[0]]);
  // Cut the canton into flat colour regions in the cloth. The saltire
  // counterchange reverses at the centre. No raised piping or pasted logo.
  const blue='ensign blue',red='red paint';
  function panel(u,v,w,h,mat){
    m.quad(mat,[cloth(u,v),cloth(u+w,v),cloth(u+w,v+h),cloth(u,v+h)]);
  }
  for(let i=0;i<$ensign[5];i++)for(let j=0;j<$ensign[6];j++){
    if(i<$ensign[7]&&j<$ensign[8])continue;
    panel(i*$ensign[9],j*$ensign[10],$ensign[9],$ensign[10],blue);
  }
  for(const a of sides)for(const b of sides){
    const map=([x,y])=>cloth($ensign[11]+a*x,$ensign[12]+b*y);
    const field=(mat,...pts)=>m.quad(mat,pts.map(map));
    const dx=$ensign[10]*Math.sqrt($ensign[13]),off=(a===b?$ensign[14]:-$ensign[14])*Math.sqrt($ensign[13]);
    // Each quadrant is clipped at the blue field edge.
    const corners=[[$ensign[15],$ensign[15]],[$ensign[11],$ensign[15]],[$ensign[11],$ensign[12]],[$ensign[15],$ensign[12]]];
    const clip=(poly,c,s)=>{
      const f=([x,y])=>s*(y-$ensign[9]*x-c),out=[];
      for(let i=0;i<poly.length;i++){
        const p=poly[i],q=poly[(i+1)%poly.length],u=f(p),v=f(q);
        if(u>=0)out.push(p);
        if(u*v<0)out.push(p.map((x,j)=>x+(q[j]-x)*u/(u-v)));
      }
      return out;
    };
    const bands=[-$ensign[16],-dx/2,Math.min(0,off),Math.max(0,off),dx/2,$ensign[16]];
    for(let i=0;i<$ensign[13];i++){
      const pts=clip(clip(corners,bands[i],1),bands[i+1],-1);
      if(pts.length>2)field([blue,W,red,W,blue][i],...pts);
    }
    for(const [x,y,w,h,mat] of [[0,0,$ensign[11],$ensign[10],red],[0,$ensign[10],$ensign[10],$ensign[17],red],[$ensign[10],$ensign[10],$ensign[18],$ensign[19],W],[$ensign[10],$ensign[15],$ensign[19],$ensign[20],W]])
      field(mat,[x,y],[x+w,y],[x+w,y+h],[x,y+h]);
  }
}

export function build(K){
  anchors(K); mooring(K); hatches(K); machinery(K); breakwater(K);
  hatchHood(K,103,0,1.55); hatchHood(K,110,-30,1.25);
  cranes(K); furnishings(K); docking(K); ensign(K);
}
