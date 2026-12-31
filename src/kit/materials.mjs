// SPDX-License-Identifier: GPL-3.0-or-later
// Kit materials and their pictures. Patterns are redrawn by code after the photographs. Colours: see `why`.
import fs from 'node:fs';import zlib from 'node:zlib';import {ROOT} from './core.mjs';
const T=ROOT+'/parts/kit/tex/';
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export const png=(w,h,rgb)=>{const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]);let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);const o=Buffer.alloc(d.length+12);o.writeUInt32BE(d.length);b.copy(o,4);o.writeUInt32BE((~c)>>>0,d.length+8);return o;};
 const raw=Buffer.alloc(h*(w*3+1));for(let y=0;y<h;y++)rgb.copy(raw,y*(w*3+1)+1,y*w*3,(y+1)*w*3);const H=Buffer.alloc(13);H.writeUInt32BE(w);H.writeUInt32BE(h,4);H[8]=8;H[9]=2;return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),ch('IHDR',H),ch('IDAT',zlib.deflateSync(raw,{level:9})),ch('IEND',Buffer.alloc(0))]);};
const hash=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,2147483647);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
// tileable value noise, px and py cells over the picture
const noise=(u,v,px,py,s)=>{const x=u*px,y=v*py,i=Math.floor(x),j=Math.floor(y),f=t=>t*t*(3-2*t),a=f(x-i),b=f(y-j),h=(p,q)=>hash(((p%px)+px)%px,((q%py)+py)%py,s);return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t)));
function draw(name,w,h,f){const b=Buffer.alloc(w*h*3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=f((x+.5)/w,(y+.5)/h,x,y);for(let i=0;i<3;i++)b[(y*w+x)*3+i]=Math.max(0,Math.min(255,c[i]));}fs.writeFileSync(T+name,png(w,h,b));}
const wood=(a,b,c,ray)=>(u,v)=>{const w=noise(u,v,3,5,1)*.09,g=noise(u,v+w,2,26,2),f=noise(u,v,10,220,3),p=noise(u,v,40,256,4),fig=Math.sin((v+w)*TAU*6+noise(u,v,4,4,9)*5)*.5+.5;let k=mix(a,b,g*.65+fig*.25+f*.2);k=mix(k,c,p>.78?.45:f*.18);if(ray)k=mix(k,[205,170,118],noise(u,v,60,30,7)>.86?.22:0);return k;};
const TAU=Math.PI*2;
// a leafy repeat: list of ellipses and stems on a unit tile, wrapped
const ell=(u,v,cx,cy,rx,ry,a)=>{let x=u-cx,y=v-cy;x-=Math.round(x);y-=Math.round(y);const c=Math.cos(a),s=Math.sin(a),p=(x*c+y*s)/rx,q=(-x*s+y*c)/ry;return p*p+q*q;};
const leaf=(u,v,cx,cy,L,W,a)=>{let x=u-cx,y=v-cy;x-=Math.round(x);y-=Math.round(y);const c=Math.cos(a),s=Math.sin(a),p=(x*c+y*s)/L,q=(-x*s+y*c)/W;return p<0||p>1?9:Math.abs(q)/(Math.sin(p*Math.PI)**.8+1e-6);};
function cotton(ground,leafC,leafD,fl,fd){return (u,v)=>{let c=ground;const weave=(hash(u*1024|0,v*1024|0,5)-.5)*7;
 for(const [ox,oy,m] of[[0,0,1],[.5,.5,-1]]){const U=u-ox,V=v-oy;
  // stem: a long S curve
  const sx=.5+m*.13*Math.sin((V)*TAU);let d=U-sx;d-=Math.round(d);if(Math.abs(d)<.007)c=leafD;
  for(let i=0;i<14;i++){const y=i/14,s=i%2?1:-1,x=.5+m*.13*Math.sin(y*TAU),a=(s>0?0:Math.PI)-s*(.55+.4*(i%3)),l=leaf(U,V,x,y,.17+.05*(i%4),.03+.008*(i%3),a);if(l<1)c=l<.13?ground:(l>.8?leafD:leafC);}
  // pomegranate head with scales
  const fx=.5+m*.02,fy=.06,e=ell(U,V,fx,fy,.105,.135,0);if(e<1){let x=U-fx,y=V-fy;x-=Math.round(x);y-=Math.round(y);const gx=x*52,gy=y*38,o=Math.floor(gy)&1,rr=Math.hypot(gx+o*.5-Math.round(gx+o*.5),gy-Math.floor(gy));c=e>.86?leafD:(rr>.62?fd:(rr>.45?ground:fl));}
  for(let i=0;i<5;i++){const l=leaf(U,V,fx,fy+.13,.13,.03,-Math.PI/2+Math.PI+(i-2)*.42);if(l<1)c=l<.2?ground:fl;}
  for(const [x,y] of[[.24,.34],[.8,.72]]){const e2=ell(U,V,x,y,.05,.05,0);if(e2<1){let p=U-x,q=V-y;p-=Math.round(p);q-=Math.round(q);const a=Math.atan2(q,p);c=e2<.12?leafD:(Math.sqrt(e2)<.62+.36*Math.abs(Math.sin(a*2.5))?(e2<.3?fd:fl):c);}}}
 return c.map(t=>t+weave);};}
const moq=(g,a,b,h)=>(u,v)=>{let c=g;for(const [ox,oy,m] of[[0,0,1],[.5,.5,-1],[.27,.62,1],[.77,.12,-1]]){const U=u-ox,V=v-oy;for(let i=0;i<3;i++){let x=U-.3-i*.02*m,y=V-.3-i*.13;x-=Math.round(x);y-=Math.round(y);const r=Math.hypot(x,y),t=Math.atan2(y,x*m),sp=Math.abs(r-(.035+.018*(t+Math.PI)));if(sp<.011&&r<.17)c=i%2?a:b;}
  for(let i=0;i<8;i++){const l=leaf(U,V,.62,.4,.13,.03,i/8*TAU+.2);if(l<1)c=l<.2?g:(i%2?a:h);}const e=ell(U,V,.62,.4,.03,.03,0);if(e<1)c=b;for(let i=0;i<4;i++){const l=leaf(U,V,.15+.02*i,.7+.06*i,.12,.022,i*1.3);if(l<1)c=h;}}
 const n=hash(u*512|0,v*512|0,8)*.5+hash(u*256|0,v*512|0,3)*.5;return c.map(t=>t*(.8+.35*n));};
const carpetA=(u,v,x,y)=>{ // Fig 111 shows no pattern that can be read: plain pile with a faint small spot
 const a=u*24,b=v*24,o=Math.floor(b)&1,d=Math.hypot(((a+o*.5)%1)-.5,(b%1)-.5),k=hash(x>>1,y>>1,4)*.16+.9+.06*noise(u,v,9,9,3);return (d<.13?[116,54,46]:[98,40,36]).map(t=>t*k);};
const carpetB=(u,v,x,y)=>{ // little stepped diamonds, after the second class photographs
 const a=u*16,b=v*24,o=Math.floor(b)&1,p=Math.abs(((a+o*.5)%1)-.5),q=Math.abs((b%1)-.5),d=p+q,k=hash(x>>1,y>>1,6)*.28+.84;return (d<.13?[176,120,84]:d>.4&&d<.5?[78,22,22]:d>.27&&d<.33?[158,92,70]:[122,38,34]).map(t=>t*k);};
const damask=(u,v,x,y)=>{let c=[196,176,138];const d=[176,152,112];for(const [ox,oy] of[[0,0],[.5,.5]]){const U=u-ox,V=v-oy;if(ell(U,V,.5,.45,.07,.12,0)<1)c=d;for(const s of[-1,1])for(let i=0;i<4;i++)if(leaf(U,V,.5,.34+i*.09,.2-i*.03,.035,s>0?.5+.12*i:Math.PI-.5-.12*i)<1)c=d;const e=ell(U,V,.5,.45,.23,.3,0);if(Math.abs(e-1)<.09)c=d;}const w=((y&1)?1.02:.98)*(.97+.05*hash(x,y>>2,5));return c.map(t=>t*w);};
const cane=(u,v)=>{const n=12,a=(u*n)%1,b=(v*n)%1,s=(t,w)=>Math.abs(t-.5)>.5-w;let c=[62,38,20];const d1=(u*n+v*n)%1,d2=(u*n-v*n+n)%1;if(Math.abs(d1-.5)<.1)c=[176,136,80];if(Math.abs(d2-.5)<.1)c=[190,150,92];if(s(a,.13)||(Math.abs(a-.32)<.035))c=[205,166,106];if(s(b,.13)||(Math.abs(b-.32)<.035))c=[196,156,98];return c;};
const marble=(u,v)=>{const n=noise(u,v,4,4,2)+noise(u,v,9,9,3)*.5+noise(u,v,20,20,5)*.25,t=Math.abs(Math.sin((u*1+v*2+n*.55)*TAU));return mix([176,174,172],[236,233,227],Math.min(1,t*1.6+.25));};
const linen=(u,v,x,y)=>{const a=noise(u,v,6,6,3),d=Math.sin(u*TAU*8)*Math.sin(v*TAU*8),e=Math.sin((u+v)*TAU*4);const w=((x+y)&1)*3;return [240,238,230].map(t=>t-(d*e>.18?7:0)-w-a*3);};
const net=(u,v)=>{const n=10,a=Math.abs(((u+v)*n)%1-.5),b=Math.abs(((u-v)*n+n)%1-.5);return a<.1||b<.1?[222,214,190]:[70,52,40];};
const lino=(u,v,x,y)=>{const n=2,a=(u*n)%1,b=(v*n)%1,o=(Math.floor(u*n)+Math.floor(v*n))&1,p=Math.abs(a-.5)+Math.abs(b-.5),k=.95+.1*hash(x>>2,y>>2,2);let c=o?[150,52,42]:[222,212,190];if(p<.28)c=o?[222,212,190]:[150,52,42];if(a<.012||b<.012)c=[92,60,48];return c.map(t=>t*k);};
const linoP=(u,v,x,y)=>{const k=.9+.14*noise(u,v,30,30,2)+.06*hash(x,y,3);return [122,50,38].map(t=>t*k);};
const tile=(u,v,x,y)=>{const n=8,a=(u*n)%1,b=(v*n)%1,o=(Math.floor(u*n)+Math.floor(v*n))&1,g=a<.03||b<.03;return g?[150,146,138]:(o?[58,58,60]:[226,223,214]).map(t=>t*(.97+.05*hash(Math.floor(u*n),Math.floor(v*n),2)));};
// height fields turned into normal pictures: cloth creases and a pleated shade
const bump=(name,w,h,H,k)=>draw(name,w,h,(u,v)=>{const e=1/w,f=1/h,dx=(H((u+e)%1,v)-H((u-e+1)%1,v))*k,dy=(H(u,(v+f)%1)-H(u,(v-f+1)%1))*k,l=Math.hypot(dx,dy,1);return [-dx/l*127+128,dy/l*127+128,1/l*127+128];});
const crease=(u,v)=>{const a=noise(u,v,3,4,21),b=noise(u,v,7,6,22),c=noise(u,v,15,13,23),r=1-Math.abs(noise(u,v,5,4,24)*2-1);return a*1.0+b*.45+c*.14+r*r*r*.35+(hash(u*512|0,v*512|0,5)-.5)*.006;};
export const BUMPS={'crease-n.png':[512,512,crease,14]};
export const PICS={'mahogany.png':[1024,512,wood([92,38,22],[58,20,12],[34,11,7])],'oak.png':[1024,512,wood([152,104,58],[116,74,38],[78,48,24],1)],'cotton.png':[1024,1024,cotton([232,223,200],[104,122,84],[70,86,64],[178,74,60],[132,44,42])],'moquette.png':[512,512,moq([38,74,92],[150,160,132],[150,58,44],[84,112,108])],
 'moquette1.png':[512,512,moq([86,40,36],[150,112,74],[178,146,98],[60,64,48])],'carpet1.png':[1024,1024,carpetA],'carpet2.png':[512,768,carpetB],'damask.png':[512,512,damask],'cane.png':[256,256,cane],'marble.png':[512,512,marble],'linen.png':[512,512,linen],'net.png':[256,256,net],'lino.png':[512,512,lino],'linoplain.png':[256,256,linoP],'tile.png':[512,512,tile]};
if(process.argv[1]===new URL(import.meta.url).pathname)for(const [n,[w,h,f]] of Object.entries(PICS))if(!process.argv[2]||process.argv.includes(n))draw(n,w,h,f);
if(process.argv[1]===new URL(import.meta.url).pathname)for(const [n,[w,h,f,k]] of Object.entries(BUMPS))if(!process.argv[2]||process.argv.includes(n))bump(n,w,h,f,k);
const lin=c=>c.map(v=>{v/=255;return +(v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)).toFixed(4);});
const M=(rgb,rough,o={})=>({color:o.tex?[1,1,1]:lin(rgb),rough,metal:o.metal||0,...o,why:o.why||'no source for the exact colour'});
export const MATS={
 mahogany:M(0,.32,{tex:'mahogany.png',why:'mahogany named in The Shipbuilder 1911 for lower berths and second class furniture'}),
 oak:M(0,.45,{tex:'oak.png',why:'oak named in The Shipbuilder 1911'}),
 enamel:M([236,233,222],.38,{why:'white enamel named in The Shipbuilder 1911'}),
 iron:M([228,226,216],.5,{why:'white paint, metal frame berths of the third class record'}),
 galv:M([150,154,154],.5,{metal:.55,why:'galvanised metallic berths named in The Shipbuilder 1911'}),
 brass:M([196,150,72],.28,{metal:.9,why:'brass named in The Shipbuilder 1911'}),nickel:M([190,188,182],.22,{metal:.9}),
 steel:M([88,88,88],.45,{metal:.6}),black:M([26,24,23],.55),
 mirror:M([205,214,216],.06,{metal:.35}),glass:M([225,236,236],.06,{alpha:.28}),frost:M([244,236,214],.6,{emissive:[.55,.45,.28]}),
 porcelain:M([242,241,235],.12),marble:M(0,.2,{tex:'marble.png'}),
 linen:M(0,1,{tex:'linen.png',double:true,normal:'crease-n.png',nscale:.8}),blanket:M([176,170,154],1,{normal:'crease-n.png',nscale:.6}),ticking:M([214,205,186],1),
 cotton:M(0,.9,{tex:'cotton.png',double:true,why:'pattern redrawn after the National Maritime Museum negatives G10779 and G10780, colours after the period colour print'}),
 moquette:M(0,.95,{tex:'moquette.png',why:'blue ground after the period colour print of a second class room'}),moquette1:M(0,.95,{tex:'moquette1.png'}),
 carpet1:M(0,.98,{tex:'carpet1.png'}),carpet2:M(0,.98,{tex:'carpet2.png',why:'red after the period colour print of a second class room'}),
 cane:M(0,.6,{tex:'cane.png'}),net:M(0,.8,{tex:'net.png',double:true}),lino:M(0,.4,{tex:'lino.png'}),linoplain:M(0,.55,{tex:'linoplain.png'}),tile:M(0,.35,{tex:'tile.png'}),
 silk:M([206,178,124],.95,{double:true,emissive:[.2,.13,.055]}),damask:M(0,.7,{tex:'damask.png',why:'silk panels are photographed in B 58, their colour is not recorded'}),satin:M([196,170,150],.62,{normal:'crease-n.png',nscale:.5,why:'quilt photographed in B 58, colour not recorded'}),wicker:M([150,110,62],.8),white:M([240,238,232],.75),cream:M([222,214,196],.6),cork:M([208,206,198],.95),cord:M([92,84,60],.85),col:M([255,0,255],1)};
export const images=used=>{const o={};for(const n of used){const t=MATS[n]?.tex;if(t)o[t]=fs.readFileSync(T+t);const b=MATS[n]?.normal;if(b)o[b]=fs.readFileSync(T+b);}return o;};
