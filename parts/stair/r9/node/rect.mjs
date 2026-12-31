// SPDX-License-Identifier: GPL-3.0-or-later
// Unrolls a photograph (or a full-frame picture of the model) onto a known surface of the stair, so that lengths can be read in feet.
// node rect.mjs SURFACE out.png [--img file] [--k 200] ; grid lines every .5 ft, numbers in feet
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {dirname,resolve} from 'node:path';import {parseArgs} from 'node:util';import {cr} from '../src/stair/parts.js'
const {values:v,positionals:[name,out]}=parseArgs({allowPositionals:true,options:{img:{type:'string'},k:{type:'string',default:'200'},nogrid:{type:'boolean'},step:{type:'string',default:'.5'},win:{type:'string'}}})
const K=JSON.parse(fs.readFileSync('src/stair/dims.json')),dt=JSON.parse(fs.readFileSync('records/datum.json')),CF='parts/stair/viewer-cameras.json',CAM=JSON.parse(fs.readFileSync(CF))
const law=(D,x,y)=>{const d=dt.decks_amidships[D],k=dt.sheer.k[/^(boat|A|B|C)$/.test(D)?'CBA':'DEFG'],t=(x-426)/425;return d.z_side_ft+(x<426?k.fwd:k.aft)*t*t+(d.z_centre_ft-d.z_side_ft)*(1-(y/46)**2)}
const X0=314.6,lvl=d=>law(d,X0,0)-law('A',X0,0),boat=lvl('boat'),C_=lvl('C'),hD=(u,y)=>law('D',X0+u,y)-law('A',X0+u,y)
const Wy=K.well_y,GO=K.going,YS=[0,9.7,8.28,7.29,6.4,5.8,5.35,5.03,4.79,4.7,4.65,4.52,4.4],SG=[0,2.4,1.31,.8,.45,.27,.1,.05,0,0,0,0,0]
const plan=(nM,YS,SG,pu,py,head)=>{const P=[[pu,py],...(head||[])];for(let k=head?4:3;k<nM;k++)P.push([GO*(nM-k)-SG[Math.max(1,k)],YS[k]]);P.push([.3,K.land_y-.08]);return cr(P,6)}
const PA=plan(12,YS,SG,K.foot_u,K.foot_y),KD=K.D,PD=plan(KD.nM,[...YS.slice(0,11),4.6,4.55,4.5,4.4],[0,2.4,1.31,1.28,.6,.27,.1,.05,0,0,0,0,0,0,0],KD.pier_u,K.foot_y,[[KD.pier_u+.03,7.9],[KD.pier_u,7.29]])
const smin=(a,b,r)=>{const h=Math.max(0,r-Math.abs(a-b))/r;return Math.min(a,b)-h*h*r*.25},along=P=>{const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return{L:D[D.length-1],at:(s,off=0)=>{let i=1;while(i<D.length-1&&D[i]<s)i++;const t=(s-D[i-1])/(D[i]-D[i-1]||1),a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[a[0]+(b[0]-a[0])*t-(b[1]-a[1])/l*off,a[1]+(b[1]-a[1])*t+(b[0]-a[0])/l*off]}}}
const hL=6,gsA=(Wy-4.5)/6,NsA=y=>hL+.5+(Math.abs(y)-4.5)*.5/gsA,spD=(C_-hD(KD.ref_u,0))/(KD.nM+KD.nS),hLD=C_-KD.nS*spD,NmD=u=>hLD-u*spD/GO
const rail=(P,Nm,o=0)=>{const A=along(P);return{a:[0,A.L],b:[-1.6,3],f:(s,t)=>{const p=A.at(s,o);return[p[0],p[1],Nm(p[0])+t]}}}
const S={
 sideS:{cam:'rau',a:[4.6,10],b:[-1.8,3.2],f:(s,t)=>[.0,s,NsA(s)+t]},sideP:{cam:'rau',a:[4.6,10],b:[-1.8,3.2],f:(s,t)=>[.0,-s,NsA(s)+t]},
 sideSf:{cam:'rau',a:[4.6,10],b:[-1.8,1.2],f:(s,t)=>[.2,s,NsA(s)+t]},
 outS:{cam:'rau',...rail(PA,u=>hL-u*.5/GO)},outP:{cam:'rau',...rail(PA.map(p=>[p[0],-p[1]]),u=>hL-u*.5/GO)},
 mid:{cam:'rau',a:[0,10],b:[-1.2,3.2],f:(s,t)=>[s,.0,hL-s*.5/GO+t]},
 lvlP:{cam:'rau',a:[0,7.5],b:[-1.5,3.6],f:(s,t)=>[s,-Wy,boat+t]},
 lvlA:{cam:'rau',a:[7.6,8.2],b:[0,3.4],f:(s,t)=>[s,9.4,t]},
 Dout:{cam:'reception',...rail(PD,NmD)},Dwell:{cam:'reception',a:[0,9.6],b:[-1.5,4],f:(s,t)=>[s,Wy,hD(0,0)+t]},Dpier:{cam:'reception',a:[8.6,10.2],b:[-.5,11],f:(s,t)=>[s,K.foot_y+.31,hD(KD.pier_u,K.foot_y)+t]},
 wall:{cam:'rau',a:[-4,4],b:[8,19],f:(s,t)=>[-5.4,s,t]},
}[name]
const [a0,a1,b0,b1]=v.win?v.win.split(',').map(Number):[...S.a,...S.b],k=+v.k,w=Math.round((a1-a0)*k),h=Math.round((b1-b0)*k),c=CAM[S.cam],[W,H]=c.size,[a,b,g]=c.euler,[ca,sa,cb,sb,cg,sg]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(g),Math.sin(g)]
const R=[cg*cb,sg*cb,-sb],U=[cg*sb*sa-sg*ca,sg*sb*sa+cg*ca,cb*sa],B=[cg*sb*ca+sg*sa,sg*sb*ca-cg*sa,cb*ca],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
export const proj=([u,y,z])=>{const d=[X0+u-c.pos_ft[0],y-c.pos_ft[1],law('A',X0+u,y)+z-c.pos_ft[2]],q=-dot(d,B),tw=18/c.lens_mm;return q<=0?null:[W/2+dot(d,R)/q/tw*W/2+c.shift[0]*W,H/2-dot(d,U)/q/tw*W/2+c.shift[1]*H]}
const img=v.img||resolve(dirname(CF),c.image),px=execFileSync('magick',[img,'-resize',W+'x'+H+'!','-colorspace','sRGB','-depth','8','rgb:-'],{maxBuffer:1e9}),o=Buffer.alloc(w*h*3)
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=proj(S.f(a0+(i+.5)/k,b1-(j+.5)/k));if(!p||p[0]<1||p[1]<1||p[0]>=W-2||p[1]>=H-2)continue;const x=Math.floor(p[0]),y=Math.floor(p[1]),e=p[0]-x,f=p[1]-y;for(let z=0;z<3;z++){const q=(X,Y)=>px[3*(Y*W+X)+z];o[3*(j*w+i)+z]=(q(x,y)*(1-e)+q(x+1,y)*e)*(1-f)+(q(x,y+1)*(1-e)+q(x+1,y+1)*e)*f}}
const st=+v.step,D=[];if(!v.nogrid){for(let s=Math.ceil(a0/st-1e-6)*st;s<=a1+1e-6;s+=st)D.push('-draw',`line ${(s-a0)*k},0 ${(s-a0)*k},${h}`,'-draw',`text ${(s-a0)*k+2},11 '${+s.toFixed(2)}'`);for(let t=Math.ceil(b0/st-1e-6)*st;t<=b1+1e-6;t+=st)D.push('-draw',`line 0,${(b1-t)*k} ${w},${(b1-t)*k}`,'-draw',`text 2,${(b1-t)*k-2} '${+t.toFixed(2)}'`)}
execFileSync('magick',['-size',w+'x'+h,'-depth','8','rgb:-','-fill','#ffd000b0','-stroke','none','-pointsize','12',...D,out],{input:o,maxBuffer:1e9});console.log(out,w,h)
