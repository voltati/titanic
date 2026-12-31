// SPDX-License-Identifier: GPL-3.0-or-later
// Boat Deck fittings. Dimensions in feet. The assembly locations are estimates.
// See parts/exterior-roofs/inventory-roofs.md for the plan registrations.
import { Z, lathe, tube, rod, rail, beam, move } from './kit.mjs';
import { Mesh } from '../lib/panel.js';
import { V, PUB } from './local.mjs';
const $ducts = V.ducts?.v, $fan = V.fan?.v, $fanSeats = V.fanSeats?.v, $galley = V.galley?.v, $neck = V.neck?.v;
const W = 'white paint', PI = Math.PI, DARK = 'black paint';
const CB = 'Titanic at Cobh, 11 April 1912', BD = 'Barker, boat-deck-of-titanic, 11 April 1912', PS = 'Barker, titanic-portside-second-class-boat-deck, 11 April 1912';
const M = 'Bob Read, Modifications, fig. ', R = 'Bob Read, Fourth Funnel, fig. ', D = 'Bob Read, Angled Duct, fig. 2 Titanic', FX = 'TRMA Beveridge fix.txt', SB = 'Shipbuilder 1911 Plate III';
// PUBLIC=1. No fans, no ducts, and only the cowls that a photograph of 1912 shows. Three of them stood on a fan, so their stems reach the roof.
const SEEN = {F1P:'titanic-s-forecastle and rms-titanic-4. Also Bob Read, Modifications, fig. 2',F2P:'rms-titanic-4. Also TRMA Beveridge fix.txt 1stport',F2S:'rms-titanic-3 1995/1789 and Titanic at Cobh, 11 April 1912. Also Bob Read, Modifications, fig. 10'};
const z = (x,y=0) => Z('boat',x,y);
// Mouth looks forward at zero angle, aft at PI. Base and axis heights above local deck.
// Type, stem X/Y, base, axis, radius, turn, source. The two engine cowls lack mesh.
export const COWLS = [
  ['F1P',223,-11.35,8.3,20.05,1.15,PI,M+'2, titanic-s-forecastle and rms-titanic-4'],
  ['F2P',337.2,-11.9,9.8,18.05,.84,PI,FX+' 1stport and rms-titanic-4'],
  ['F2S',347.3,13.65,9.8,18.55,1.23,PI,M+'10, rms-titanic-3 1995/1789 and '+CB],
  // The compass and lounge heads use Cobh alone. Their bearings remain estimates.
  ['officersF',274.15,10.1,8.3,18.42,.97,-5*PI/6,CB+' 2815/884'],
  ['officersA',279.6,10.1,8.3,17.83,.98,-5*PI/6,CB+' 2794/887'],
  ['screen',398.45,8.5,3.55,12.05,1.06,-5*PI/6,CB+' 2324/912'],
  ['fore',409.65,5.25,3.55,13.07,.92,-5*PI/6,CB+' 2272/907'],
  ['mid',436.85,9.88,3.55,15.87,.99,PI/18,CB+' 2165/892'],
  ['after',449.42,14.7,3.55,12.94,1.04,PI/18,CB+' 2118/904'],
  /* r8b: r 1.05 to .75, stem 35 and mouth 43 px in the port print */ ['loungeP',466.5,-27.3,3.55,14.4,.75,PI,PS+' 1668/989. Athwart place read, station an estimate: 15 ft along the ship moves the head 4 px. Set forward of the port roof ladder'],
  ['loungeS',466.5,27,3.55,14.4,.75,PI,BD+' 727/406. Station as the port head, an estimate'],
  ['engineP',539.12,-11.55,9.65,17.65,1,PI,PS+' 2258/770, tank room after wall'],
  ['engineS',539.9,11.35,9.65,17.65,1,PI,BD+' and '+CB],
  /* r8b: stands on the trunk beside the casing. */ ['F4trunk',592.7,12.45,8.0,12.95,.75,PI,BD],
];
// The local ship has more cowls, and three of the public ones stand on a fan.
if(!PUB){ for(const [i,row] of V.cowls.rows)COWLS.splice(i,0,row); for(const q of COWLS)q[3]=V.cowls.base[q[0]]??q[3]; }
// A sheet elbow with circular sections. Set the tilt explicitly so the long
// straight stem cannot distort the normal at the bend. Mouth lip is rolled.
function cowl(r,h,K,screen) {
  const m=new Mesh(), n=K.full?24:8, a=K.full?9:3, bend=1.68*r;
  if(K.coll){lathe(m,'w',[[r,0],[r,h]],8);return m;}
  const rows=[[0,0,0,r],[0,h-bend,0,r]];
  for(let j=1;j<=a;j++){
    const u=j/a,t=u*PI/2;
    rows.push([bend*(Math.cos(t)-1),h-bend+bend*Math.sin(t),t,r*(1+.32*u*u)]);
  }
  rows.push([-1.96*r,h,PI/2,r*1.41],[-2.08*r,h,PI/2,r*1.47]);
  const circle=(i,j,dr=0)=>{
    const [x,z,t,b]=rows[i],u=2*PI*j/n,v=(b-dr)*Math.sin(u);
    return [x+v*Math.cos(t),(b-dr)*Math.cos(u),z+v*Math.sin(t)];
  };
  for(const inside of K.full?[false,true]:[false]){
    let prev;
    for(let i=inside?1:0;i<rows.length;i++){
      const row=[];
      for(let j=0;j<n;j++){
        const t=rows[i][2],u=2*PI*j/n,s=inside?-1:1;
        row.push(m.vert(W,circle(i,j,inside?.035:0),[s*Math.sin(u)*Math.cos(t),s*Math.cos(u),s*Math.sin(t)*Math.sin(u)],[j/n,i]));
      }
      if(prev)for(let j=0;j<n;j++){
        const k=(j+1)%n, p=[prev[j],prev[k],row[k],row[j]];
        if(!inside)p.reverse();
        m.tri(W,p[0],p[1],p[2]);m.tri(W,p[0],p[2],p[3]);
      }
      prev=row;
    }
  }
  const face=([u,v,w])=>[-2.08*r+w,u,h+v];
  if(K.full){
    lathe(m,W,[[1.42*r,.03],[1.45*r,-.035],[1.5*r,-.025],[1.51*r,.015],[1.47*r,.065]],n,face);
    lathe(m,W,[[1.17*r,0],[1.17*r,.12],[r+.04,.17],[r,.28]],n);
    for(const v of [.52,1]){const k=(h-bend)*v;lathe(m,W,[[r,k-.058],[r+.032,k-.048],[r+.032,k],[r,k+.012]],n);}
    if(screen)for(let j=-7;j<=7;j++){
      const y=j*.18*r,b=Math.sqrt((1.39*r)**2-y*y);
      for(const s of [-1,1])rod(m,'steel',face(s<0?[y,-b,.1]:[-b,y,.12]),face(s<0?[y,b,.1]:[b,y,.12]),.009,3);
    }
    if(!screen)lathe(m,'grey paint',[[0,1.04*r],[1.08*r,1.04*r]],n,face);
    lathe(m,DARK,[[r-.035,h-bend+.02],[0,h-bend+.02]],n);
  }else lathe(m,'grey paint',[[0,.07],[r*1.41,.07]],n,face);
  return m;
}

// at +Y. Smaller scrolls are scaled estimates unless an elevation is noted.
function fan(K,kind) {
  const m=new Mesh(), n=K.full?$fan[0]:$fan[1];
  if(K.coll){m.box('w',-$fan[2],$fan[3],-$fan[4],$fan[4],0,$fan[5],'b');return m;}
  const p=[[-$fan[4],$fan[6]],[-$fan[4],$fan[7]]];
  for(let i=1;i<=n/$fan[8];i++){const t=PI/2*(1-i/Math.ceil(n/$fan[8]));p.push([$fan[9]-$fan[10]*Math.sin(t),$fan[7]+$fan[10]*Math.cos(t)]);}
  p.push([$fan[4],$fan[5]],[$fan[4],$fan[11]]);
  for(let i=1;i<=n/$fan[8];i++){const t=PI/2*i/Math.ceil(n/$fan[8]);p.push([$fan[12]+$fan[13]*Math.cos(t),$fan[11]-$fan[13]*Math.sin(t)]);}
  const x=$fan[14],y=$fan[15],z=$fan[16];
  const F=(d,h=z)=>q=>[d+q[2],y+q[0],h+q[1]];
  // Radial quads keep the inlet open. Ray intersect the convex outline.
  const inside=[],outside=[],steps=K.full?$fan[17]:$fan[18];
  const angles=p.map(([b,c])=>Math.atan2(c-z,b-y)).concat(Array.from({length:steps},(_,j)=>2*PI*j/steps-PI)).sort((a,b)=>a-b).filter((a,i,L)=>!i||a-L[i-1]>$fan[19]);
  for(const t of angles){
    const u=Math.cos(t),v=Math.sin(t); let best=$fan[20];
    p.forEach(([a,b],j)=>{const [c,d]=p[(j+1)%p.length],den=u*(d-b)-v*(c-a);
      if(Math.abs(den)<$fan[21])return;
      const r=((a-y)*(d-b)-(b-z)*(c-a))/den,w=((a-y)*v-(b-z)*u)/den;
      if(r>0&&w>=-$fan[22]&&w<=$fan[23])best=Math.min(best,r);
    });
    if(best>$fan[24])throw Error('fan outline');
    outside.push([y+best*u,z+best*v]);inside.push([y+$fan[25]/$fan[0]*u,z+$fan[25]/$fan[0]*v]);
  }
  for(let j=0;j<outside.length;j++){
    const k=(j+1)%outside.length,a=outside[j],b=outside[k],c=inside[j],d=inside[k];
    m.quad(W,[[-x,...a],[-x,...b],[x,...b],[x,...a]]);
    m.quad(W,[[x,y,z],[x,...a],[x,...b]]);
    m.quad(W,[[-x,...a],[-x,...c],[-x,...d],[-x,...b]]);
  }
  lathe(m,'grey paint',[[$fan[25]/$fan[0],-x],[$fan[25]/$fan[0],-$fan[15]]],n,F(0));
  lathe(m,DARK,[[0,-$fan[26]],[$fan[25]/$fan[0],-$fan[26]]],n,F(0));
  m.box(W,-$fan[27],$fan[27],-$fan[11],$fan[11],0,$fan[28],'b');
  if(K.full){
    lathe(m,W,[[$fan[25]/$fan[0],-x],[$fan[25]/$fan[0],-$fan[29]],[$fan[30],-$fan[29]],[$fan[30],-x]],n,F(0));
    for(let j=-$fan[31];j<=$fan[31];j++){const v=j*$fan[12],b=Math.sqrt($fan[32]-v*v);rod(m,'steel',F(-$fan[33])([v,-b,0]),F(-$fan[33])([v,b,0]),$fan[34],$fan[8]);rod(m,'steel',F(-$fan[35])([-b,v,0]),F(-$fan[35])([b,v,0]),$fan[34],$fan[8]);}
    for(const s of [-1,1]){m.box(W,$fan[36],$fan[37],y+s*$fan[38]-$fan[39],y+s*$fan[38]+$fan[39],0,$fan[40]);for(const a of [$fan[41],$fan[42]])m.box(W,a,a+$fan[43],y+s*$fan[38]-$fan[39],y+s*$fan[38]+$fan[39],0,$fan[44]);}
    m.box(W,$fan[45],$fan[46],y-$fan[47],y+$fan[47],$fan[48],$fan[49]);
    lathe(m,W,[[0,$fan[14]],[$fan[50],$fan[14]],[$fan[50],$fan[49]],[$fan[44],$fan[51]],[$fan[52],$fan[53]],[$fan[52],$fan[54]],[$fan[44],$fan[55]],[$fan[56],$fan[57]],[$fan[56],$fan[58]],[$fan[59],$fan[60]],[$fan[61],$fan[3]],[0,$fan[3]]],n,F(0));
    for(const b of [$fan[62],$fan[63]])lathe(m,W,[[$fan[47],b],[$fan[51],b],[$fan[51],b+$fan[64]],[$fan[47],b+$fan[64]]],n,F(0));
    for(let j=0;j<$fan[65];j++){const a=j*PI/2;rod(m,W,F($fan[66])([$fan[67]*Math.cos(a),$fan[67]*Math.sin(a),0]),F($fan[68])([$fan[69]*Math.cos(a),$fan[69]*Math.sin(a),0]),$fan[70],$fan[71]);}
  } else m.box(W,$fan[56],$fan[68],-$fan[72],$fan[73],0,$fan[65]);
  if(kind==='hood'){
    
    for(let j=0;j<n/2;j++){
      const P=(i,d)=>F(d)([$fan[74]*Math.cos(2*PI*i/n),$fan[74]*Math.sin(2*PI*i/n),0]);
      m.quad(W,[P(j,-$fan[75]),P(j+1,-$fan[75]),P(j+1,-$fan[14]),P(j,-$fan[14])]);
      m.quad(W,[F(-$fan[75])([0,0,0]),P(j+1,-$fan[75]),P(j,-$fan[75])]);
    }
  }
  return m;
}
// Sweep rectangular sheet ducts. Each section is two opposite edges in XZ
// and its transverse limits. The last station is the open end.
function duct(m,rows,mat=W,mouth=false){
  let last;
  for(const [x,a,u,b,l,r] of rows){
    const row=[[x,l,a],[x,r,a],[u,r,b],[u,l,b]];
    if(last)for(let j=0;j<4;j++){const k=(j+1)%4;m.quad(mat,[last[j],last[k],row[k],row[j]]);}
    last=row;
  }
  if(mouth)m.quad(DARK,last);
}
function neck(K,m,kind){
  const n=K.full?$neck[0]:$neck[1],w=$neck[2],off=0;
  const h=$neck[3], j=kind==='return'?-1:1, x=-$neck[4];
  const rows=[[x+$neck[5],$neck[6],x-$neck[5],$neck[6],-$neck[7],$neck[8]],[x+$neck[5],$neck[9],x-$neck[5],$neck[9],-w+off,w+off],[x+$neck[5],h,x-$neck[5],h,-w+off,w+off]];
  const end=kind==='open'?PI/2:PI;
  for(let i=1;i<=n;i++){
    const t=end*i/n;
    const arc=r=>[x-j*$neck[10]+j*r*Math.cos(t),h+r*Math.sin(t)];
    rows.push([...arc($neck[10]+j*$neck[5]),...arc($neck[10]-j*$neck[5]),-w+off,w+off]);
  }
  const t=rows.at(-1),d=end===PI?0:-$neck[11],b=end===PI?-$neck[12]:0;
  rows.push([t[0]+d,t[1]+b,t[2]+d,t[3]+b,t[4],t[5]]);
  duct(m,rows,W,true);
  if(!K.full)return;
  for(let i=0;i<$neck[13];i++){
    const y=t[4]+(i+1)*(t[5]-t[4])/$neck[14];
    rod(m,'steel',[t[0]+d-$neck[15],y,t[1]+b-$neck[15]],[t[2]+d-$neck[15],y,t[3]+b-$neck[15]],$neck[16],$neck[17]);
  }
  for(const a of [0,$neck[18],1]){
    const x=t[0]*(1-a)+t[2]*a+d-$neck[19],z=t[1]*(1-a)+t[3]*a+b-$neck[19];
    rod(m,W,[x,t[4],z],[x,t[5],z],$neck[20],$neck[17]);
  }
}
// Names shared between a fan and its outlet. Bearing is the motor direction.
// Nominal sizes describe the inlet. Read B only dimensions the 35 inch fan.
// name, X, Y, base, turn, inches, kind, source. The public ship keeps only the base of the two trunks beside the casing.
export const FANS=PUB?[['F4aftP',0,0,2.7],['F4aftS',0,0,2.7]]:V.fans.rows;
function mounted(K,inches,kind){
  const m=fan(K,kind);
  if(!K.coll&&['return','down','open'].includes(kind))neck(K,m,kind);
  if(inches===$neck[21])return m;
  const k=inches/$neck[21];
  const mm=new Mesh();
  mm.add(m,p=>p.map(a=>a*k));
  for(const q of Object.values(mm.parts))for(let j=0;j<q.nor.length;j++)q.nor[j]/=k;
  return mm;
}
const boxes=[
 ['lift',295,306.5,-9.8,9.8,8.2,11.2,SB+' and '+CB],
 ['officers',288.5,291.5,4,9,8.2,11,CB],
 ['tankhouse',527,531,16.5,21,9.6,12.7,BD],
];
if(!PUB)boxes.push(V.portDuct.row);
export function build(K){
  const group=(x,id,src,label)=>K.m(x,'boat','roof-'+id,'D',src,label);
  const at=(mesh,id,x,y,b,rz,src,label)=>K.put(mesh,[x,y,z(x,y)+b],{d:'boat',g:'roof-'+id,conf:'D',src,label,rz});
  const cache=new Map();
  if(PUB)for(const [id,x,y,b,h,r,a,src] of COWLS){at(cowl(r,h-b,K,!id.startsWith('engine')),'cowl-'+id,x,y,b,a,SEEN[id]?SEEN[id]+'. Foot of the stem inferred':src,'cowl');}
  else for(const [id,x,y,b,h,r,a,src] of COWLS)at(cowl(r,h-b,K,!id.startsWith('engine')), 'cowl-'+id,x,y,b,a,src,'cowl');
  for(const [id,x,y,b,a,size,kind,src] of FANS){
    const mirror=V.fans?.mirror.includes(id),key=size+kind+mirror;
    if(!PUB&&!cache.has(key)){
      const s=mounted(K,size,kind),m=mirror?new Mesh():s;
      if(mirror)m.add(s,([x,y,z])=>[x,-y,z],true);
      cache.set(key,m);
    }
    // r8b: each side has a square white trunk against the casing, on a flanged foot. To starboard it bends out under the cowl.
    if(id==='F4aftP'||id==='F4aftS'){
      const M=new Mesh(),m=K.coll?'w':W,s=id==='F4aftS'?1:-1,X=592.7,Y=s>0?11.4:-10.65,e=.72,q=z(X,Y);
      const ring=(y,h,ex=e,ey=e)=>[[-ex,y-ey,h],[ex,y-ey,h],[ex,y+ey,h],[-ex,y+ey,h]],rows=s>0?[ring(0,.38),ring(0,3.9),ring(.35,4.7),ring(1.05,5.32)]:[ring(0,.38),ring(0,5.4)];
      for(let i=1;i<rows.length;i++)for(let j=0;j<4;j++){const k=(j+1)%4;M.quad(m,[rows[i-1][j],rows[i-1][k],rows[i][k],rows[i][j]]);}
      M.quad(m,rows.at(-1));
      M.box(m,-1.05,1.05,s>0?-.74:-1.05,s>0?1.05:.74,.14,.38); M.box(K.coll?'w':DARK,-.8,.8,-.7,.7,-.03,.14);
      K.put(M,[X,Y,q+b],{d:'boat',g:'roof-trunk-'+id,conf:'B',src:(s>0?BD:PS)+'. Width 1.45 ft and foot read, station fore and aft within about 3 ft, depth inferred',label:'white trunk beside the casing'});
    }
    // r8b: starboard print, a tall white casing with a rounded outboard shoulder behind the motor. Depth fore and aft inferred, its use not known.
    if(id==='F4aftS'){
      const M=new Mesh(),m=K.coll?'w':W,A=[[-1,0],[1,0],[1,4.95]],N=K.full?6:2;
      for(let i=1;i<=N;i++){const t=i/N*PI/2;A.push([.2+.8*Math.cos(t),4.95+.8*Math.sin(t)]);} A.push([-1,5.75]);
      const f=.6,g=-1.4;
      for(let i=0;i<A.length;i++){const [a,h]=A[i],[c,k]=A[(i+1)%A.length];if(i)M.quad(m,[[g,a,h],[f,a,h],[f,c,k],[g,c,k]].reverse());}
      for(let i=1;i+1<A.length;i++){for(const [d,flip] of [[f,0],[g,1]]){const T=[A[0],A[i],A[i+1]].map(([a,h])=>[d,a,h]);M.quad(m,flip?[T[2],T[1],T[0],T[0]]:[T[0],T[1],T[2],T[2]]);}}
      K.put(M,[591.2,14.1,z(591.2,14.1)+b],{d:'boat',g:'roof-shoulder-F4aftS',conf:'B',src:BD+'. Height 5.75 ft and width 2 ft read at X 592',label:'white casing behind the fan'});
    }
    if(PUB)continue; // trunks and casing above are in the photographs, the fans are not
    // The drum in the photograph is about 3.2 ft high and 2.8 ft wide, smaller than the 30 inch fan mesh.
    if(id==='F4aftP'||id==='F4aftS'){ const D=new Mesh(); D.add(cache.get(key),p=>p.map(v=>v*$fanSeats[0])); at(D,'fan-'+id,x,y,b,a,src+'. Size from the two Barker prints, about 2.8 ft wide and 3.2 ft high',size+' inch Sirocco, drawn small'); }
    else
    at(cache.get(key),'fan-'+id,x,y,b,a,src,size+' inch Sirocco, '+kind);
    const outlet=COWLS.find(q=>q[0]===id);
    if(outlet){
      const [,xx,yy,base,,r]=outlet,t=z(xx,yy)+base,bottom=z(x,y)+b+size/$fanSeats[1]*$fanSeats[2];
      const m=group(x,'transition-'+id,src,'cowl seat');
      const lo=Math.min(bottom,t-$fanSeats[3]),hi=Math.max(bottom,t+$fanSeats[4]);
      if(id==='F4P'||id==='F4S'){
        const sy=Math.sign(yy),row=(Y,h)=>[[xx-r,Y-r,h],[xx+r,Y-r,h],[xx+r,Y+r,h],[xx-r,Y+r,h]];
        const A=row(sy*$fanSeats[5],lo),B=row(yy,hi);
        for(let i=0;i<$fanSeats[6];i++){const j=(i+1)%$fanSeats[6];m.quad(K.coll?'w':W,[A[i],A[j],B[j],B[i]]);}
        m.quad(K.coll?'w':W,B);
      }else m.box(K.coll?'w':W,xx-r,xx+r,yy-r,yy+r,lo,hi);
    }
  }
  
  // The intake turns back above the blower and has a rectangular screen.
  if(!PUB){
    const m=group($fanSeats[7],'curl-hood',R+'4, 5','starboard inlet above central fan');
    const q=z($fanSeats[8],-$fanSeats[9])+$fanSeats[10],a=$fanSeats[11],b=$fanSeats[12],y=-$fanSeats[13],v=-$fanSeats[14],lo=q+$fanSeats[15],hi=q+$fanSeats[16],t=q+$fanSeats[17];
    if(K.coll)m.box('w',a,b,y,v,q+$fanSeats[18],t);
    else{
      m.box(W,a,b,y,v,hi,t,'b');
      m.box(W,a,b,y,v,q+$fanSeats[18],lo,'t');
      m.box(W,a,b,y,y+$fanSeats[3],lo,hi);
      for(const x of [a,b-$fanSeats[19]])m.box(W,x,x+$fanSeats[19],y+$fanSeats[3],v,lo,hi);
      m.quad(DARK,[[b,v-$fanSeats[20],lo],[a,v-$fanSeats[20],lo],[a,v-$fanSeats[20],hi],[b,v-$fanSeats[20],hi]]);
      if(K.full){
        for(let i=1;i<$fanSeats[21];i++){
          const x=a+(b-a)*i/$fanSeats[21];
          rod(m,'steel',[x,v,lo],[x,v,hi],$fanSeats[22],$fanSeats[6]);
        }
        for(let i=1;i<$fanSeats[23];i++){
          const h=lo+(hi-lo)*i/$fanSeats[23];
          rod(m,'steel',[a,v,h],[b,v,h],$fanSeats[22],$fanSeats[6]);
        }
      }
    }
    const mat=K.coll?'w':W;
    // The intake trunk terminates at the low circular inlet to port.
    m.box(mat,a+$fanSeats[24],b-$fanSeats[24],y,-$fanSeats[25],q+$fanSeats[26],q+$fanSeats[18],'t');
    m.box(mat,b,$fanSeats[27],-$fanSeats[28],-$fanSeats[29],q,q+$fanSeats[30],'b');
  }
  
  if(!PUB){
    const m=group($fanSeats[31],'port-throat',FX+' 71 to 75','port blower connection');
    const x=$fanSeats[32]+$fanSeats[33]*$fanSeats[34]/$fanSeats[1],h=z($fanSeats[32],-$fanSeats[35])+$fanSeats[36]+$fanSeats[37]*$fanSeats[34]/$fanSeats[1];
    const axis=([u,v,w])=>[x+u,w,h-v];
    lathe(m,K.coll?'w':W,[[$fanSeats[38],-$fanSeats[39]],[$fanSeats[38],-$fanSeats[40]],[$fanSeats[41],-$fanSeats[40]],[$fanSeats[41],-$fanSeats[42]]],K.full?$fanSeats[43]:$fanSeats[44],axis);
    if(K.full)lathe(m,W,[[$fanSeats[38],-$fanSeats[39]],[$fanSeats[41],-$fanSeats[39]],[$fanSeats[41],-$fanSeats[45]],[$fanSeats[38],-$fanSeats[45]]],$fanSeats[43],axis);
  }
  for(const [id,x,u,y,v,a,b,src] of boxes){
    const m=group(x,'box-'+id,src,id),q=z((x+u)/2,(y+v)/2);
    m.box(K.coll?'w':W,x,u,y,v,q+a,q+b,'b');
    if(K.full)m.box(W,x-.09,u+.09,y-.09,v+.09,q+b-.18,q+b+.05);
  }
  if(!PUB)for(const [id,x,y,x1,y1,h,ref] of [
    ['angle',$ducts[0],$ducts[1],$ducts[2],$ducts[3],$ducts[4],D],['direct',$ducts[5],-$ducts[6],$ducts[5],-$ducts[3],$ducts[4],D],
    ['F2P',$ducts[7],-$ducts[8],$ducts[7],-$ducts[9],$ducts[4],M+'5'],['F2S',$ducts[10],$ducts[6],$ducts[10],$ducts[11],$ducts[12],M+'10']
  ]){
    const m=group(x,'duct-'+id,ref,'horizontal delivery duct'),q=z(x,y)+h;
    const P=(u,v)=>[[u-$ducts[13],v,q+$ducts[14]],[u+$ducts[13],v,q+$ducts[14]],[u+$ducts[13],v,q+$ducts[15]],[u-$ducts[13],v,q+$ducts[15]]];
    const A=P(x,y),B=P(x1,y1);
    for(let i=0;i<$ducts[16];i++){const j=(i+1)%$ducts[16];m.quad(K.coll?'w':W,[A[i],A[j],B[j],B[i]]);}
    if(id==='F2S')m.box(K.coll?'w':W,x1-$ducts[13],x1+$ducts[13],$ducts[17],$ducts[11],q,q+$ducts[15]);
  }
  if(!PUB){const m=group($ducts[18],'tankbend',M+'7 to 9','offset downward delivery'),q=z($ducts[19],-$ducts[20])+$ducts[21];
   const rows=[[-$ducts[22],$ducts[23],-$ducts[22],$ducts[24]],[-$ducts[25],$ducts[23],-$ducts[26],$ducts[24]],[-$ducts[27],$ducts[28],-$ducts[29],$ducts[30]],[-$ducts[27],0,-$ducts[29],0]].map(([x,a,u,b])=>[x,q+a,u,q+b,$ducts[31],$ducts[32]]);
   const f=new Mesh();duct(f,rows,K.coll?'w':W);m.add(f,([x,y,z])=>[y,x,z],true);}
  
  
  if(!PUB){
    const m=group($ducts[33],'duct-No37','Read br_b2 and br_c3','35 inch delivery to pantry casing');
    const q=z($ducts[33],$ducts[34]),narc=K.full?$ducts[35]:$ducts[36],rows=[];
    const row=(y,h,d,t)=>rows.push([y,q+h,d,q+t,$ducts[37],$ducts[38]]);
    row($ducts[39],$ducts[40],$ducts[39],$ducts[15]);
    for(let i=1;i<=narc;i++){
      const a=i*PI/2/narc;
      row($ducts[39]-$ducts[41]*Math.sin(a),$ducts[42]+$ducts[41]*Math.cos(a),$ducts[39]-$ducts[43]*Math.sin(a),$ducts[42]+$ducts[43]*Math.cos(a));
    }
    row($ducts[44],$ducts[45],$ducts[46],$ducts[45]);
    for(let i=1;i<=narc;i++){
      const a=i*PI/2/narc;
      row($ducts[47]+$ducts[48]*Math.cos(a),$ducts[45]-$ducts[48]*Math.sin(a),$ducts[47]+$ducts[49]*Math.cos(a),$ducts[45]-$ducts[49]*Math.sin(a));
    }
    row($ducts[50],$ducts[49],$ducts[50],$ducts[48]);
    const f=new Mesh();duct(f,rows,K.coll?'w':W);
    m.add(f,([x,y,z])=>[y,x,z],true);
  }
  // Paired grille panels on each boiler ventilator. P3 and M10 give
  // the openings. The stokehold motors are far below on the middle deck.
  for(const [x,u,h] of [[222,228,8.3],[260,268.5,8.3],[338.5,344.5,9.8],[377,381,9.8],[455.8,461,9.65],[497.7,502.1,9.65]]){
    for(const s of [-1,1]){
      const a=s===1?2:-9.75,b=a+7.75,q=z((x+u)/2,(a+b)/2)+h;
      const m=group(x,'stoke-'+x+(s>0?'S':'P'),SB+' and '+M+'8,10','stokehold ventilator');
      if(!K.coll){
        m.box(DARK,x,u,a,b,q-.08,q+.12);
        for(const y of [a,(a+b)/2,b])m.box(W,x,u,y-.06,y+.06,q+.12,q+.25);
        if(K.full)for(let i=0;i<15;i++){
          const v=a+.26+i*.515;
          m.quad('grey paint',[[x,v-.18,q+.12],[u,v-.18,q+.12],[u,v+.18,q+.23],[x,v+.18,q+.23]]);
        }
        for(const v of [x,u])m.box(W,v-.06,v+.06,a,b,q+.11,q+.25);
      }
    }
  }
  {const m=group(389,'screen','Olympic port Boat Deck. Titanic correspondence uncertain','vent screen'),q=z(389)+3.55;
    m.box(K.coll?'w':W,385.7,391.6,-8.7,8.7,q,q+1.1,'b');
    if(!K.coll){
      m.box(DARK,385.8,391.48,-8.58,8.58,q+1.1,q+4.18,'bt');
      m.box(W,385.62,391.74,-8.82,8.82,q+4.18,q+4.46);
      for(const y of [-8.7,8.3])m.box(W,385.7,391.6,y,y+.4,q+1.1,q+4.18);
      if(K.full){
        for(let i=0;i<=10;i++)m.box(W,391.45,391.64,-8.36+1.66*i,-8.24+1.66*i,q+1.1,q+4.18);
        for(let i=0;i<13;i++)m.box('grey paint',391.5,391.54,-8.3,8.3,q+1.16+i*.23,q+1.225+i*.23);
      }
    }else m.box('w',385.7,391.6,-8.7,8.7,q+1.1,q+4.46,'b');
  }
  if(!PUB)for(const s of [-1,1]){
    const a=$galley[0],side=s>0?'S':'P',m=group(a,'galley-'+side,R+'4,5','galley skylight and outboard duct'),q=z($galley[1])+$galley[2];
    const B=(mat,x,u,y,v,h,t)=>m.box(K.coll?'w':mat,x,u,s>0?y:-v,s>0?v:-y,q+h,q+t);
    B(W,$galley[3],$galley[4],$galley[5],$galley[6],-$galley[7],$galley[8]);
    if(!K.coll)for(const y of [$galley[9],$galley[10]])B('dark glass',$galley[11],$galley[12],y,y+$galley[13],$galley[8],$galley[14]);
    B(W,$galley[15],$galley[12],$galley[16],$galley[17],$galley[8],$galley[18]);
    const rows=[[a,$galley[19],$galley[20]],[$galley[21],$galley[19],$galley[20]],[$galley[22],$galley[23],$galley[24]],[$galley[25],$galley[23],$galley[24]],[$galley[26],$galley[27],$galley[28]]];
    const ends=rows.map(([x,y,v])=>[[x,s*y,q+$galley[29]],[x,s*v,q+$galley[29]],[x,s*v,q+$galley[30]],[x,s*y,q+$galley[30]]]);
    for(let i=1;i<ends.length;i++)for(let j=0;j<$galley[31];j++){
      const k=(j+1)%$galley[31],p=[ends[i-1][j],ends[i-1][k],ends[i][k],ends[i][j]];
      m.quad(K.coll?'w':W,s<0?p.reverse():p);
    }
    B(W,a,$galley[32],$galley[19],$galley[20],-$galley[7],$galley[30]);
  }
}
