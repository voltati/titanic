// SPDX-License-Identifier: GPL-3.0-or-later
// Carved ornament as modelled height fields: leaves, fruit, ropes, figures put together from simple solids.
// The clock figures (figures.mjs) use outline points read by eye from a photograph. No picture is sampled into a map. Writes colour and normal maps plus a coarse height grid for the mesh.
// Run: tools/bk --run node src/stair/relief.mjs
import {writeFileSync} from 'node:fs';import {draw as drawFigures} from './figures.mjs';import {deflateSync,crc32} from 'node:zlib';
const OUT=process.env.OUT||new URL('../../parts/stair-tex/',import.meta.url).pathname,{sin,cos,PI,sqrt,max,min,abs,hypot,floor,pow}=Math,TAU=2*PI;
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
// field in feet, y up, px per foot p
class F{constructor(w,h,p){this.W=w;this.HH=h;this.p=p;this.nx=Math.round(w*p);this.ny=Math.round(h*p);this.d=new Float32Array(this.nx*this.ny);this.wrap=0;}
 each(x0,x1,y0,y1,fn){const p=this.p,a=floor(x0*p),b=Math.ceil(x1*p),c=max(0,floor(y0*p)),e=min(this.ny-1,Math.ceil(y1*p));
  for(let j=c;j<=e;j++)for(let i=a;i<=b;i++){let k=i;if(this.wrap)k=((i%this.nx)+this.nx)%this.nx;else if(i<0||i>=this.nx)continue;const v=fn((i+.5)/p,(j+.5)/p);const q=j*this.nx+k;if(v>this.d[q])this.d[q]=v;}}
 blob(x,y,a,b,r,h,z=0,m){const R=max(a,b),c=cos(r),s=sin(r);this.each(x-R,x+R,y-R,y+R,(X,Y)=>{const u=((X-x)*c+(Y-y)*s)/a,v=(-(X-x)*s+(Y-y)*c)/b,d=u*u+v*v;return d<1?z+h*sqrt(1-d)*(m?m(u,v):1):-1;});}
 // leaf with a midrib and lobes
 leaf(x,y,r,L,w,h,z=0,lob=5){const c=cos(r),s=sin(r);this.each(x-L,x+L,y-L,y+L,(X,Y)=>{const u=((X-x)*c+(Y-y)*s)/L,v=(-(X-x)*s+(Y-y)*c);if(u<0||u>1)return -1;
   const W=w*pow(sin(PI*pow(u,.75)),.8)*(lob?.8+.2*abs(cos(u*PI*lob)):1);const t=abs(v)/max(W,1e-4);if(t>=1)return -1;
   return z+h*(.35+.65*sin(PI*min(1,u*.9+.1)))*(sqrt(1-t*t)*.75+.25)-h*.35*max(0,1-t*7)-h*.13*max(0,sin((u*lob*1.6-t*.5)*TAU))*t;});}
 rope(P,r,h,z=0,tex){let S=0;const D=[0];for(let i=1;i<P.length;i++)D.push(S+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  // with a pattern along it, every point takes its value from the nearest piece only, so no round marks show at the joints
  if(tex&&!this.wrap){const rr=t=>typeof r==='function'?r(t):r;let R=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach((p,i)=>{R=max(R,rr(D[i]/S));x0=min(x0,p[0]);x1=max(x1,p[0]);y0=min(y0,p[1]);y1=max(y1,p[1]);});
   this.each(x0-R,x1+R,y0-R,y1+R,(X,Y)=>{let B=1,V=-1;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],ux=b[0]-a[0],uy=b[1]-a[1],l2=ux*ux+uy*uy||1e-9,t=max(0,min(1,((X-a[0])*ux+(Y-a[1])*uy)/l2)),dx=X-a[0]-t*ux,dy=Y-a[1]-t*uy,T=(D[i-1]+t*(D[i]-D[i-1]))/S,d=hypot(dx,dy)/rr(T);if(d<B){B=d;const sg=dx*uy-dy*ux>0?1:-1,H=typeof h==='function'?h(T):h,Z=typeof z==='function'?z(T):z;V=Z+H*sqrt(1-d*d)*tex(T*S,d*sg,T);}}return V;});return;}
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l2=(b[0]-a[0])**2+(b[1]-a[1])**2||1e-9,rr=t=>typeof r==='function'?r(t):r,R=max(rr(D[i-1]/S),rr(D[i]/S))*1.05;
   this.each(min(a[0],b[0])-R,max(a[0],b[0])+R,min(a[1],b[1])-R,max(a[1],b[1])+R,(X,Y)=>{const t=max(0,min(1,((X-a[0])*(b[0]-a[0])+(Y-a[1])*(b[1]-a[1]))/l2)),dx=X-a[0]-t*(b[0]-a[0]),dy=Y-a[1]-t*(b[1]-a[1]),T=(D[i-1]+t*(D[i]-D[i-1]))/S,q=rr(T),d=hypot(dx,dy)/q;
    if(d>=1)return -1;const sg=dx*(b[1]-a[1])-dy*(b[0]-a[0])>0?1:-1,H=typeof h==='function'?h(T):h,Z=typeof z==='function'?z(T):z;return Z+H*sqrt(1-d*d)*(tex?tex(T*S,d*sg,T):1);});}}
 soften(r){for(let k=0;k<2;k++){const o=this.d,n=new Float32Array(o.length);for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){let s=0,c=0;for(let a=-r;a<=r;a++){const x=k?i:i+a,y=k?j+a:j;if(x<0||y<0||x>=this.nx||y>=this.ny)continue;s+=o[y*this.nx+x];c++;}n[j*this.nx+i]=s/c;}this.d=n;}}
 flat(x0,x1,y0,y1,z){this.each(x0,x1,y0,y1,(X,Y)=>X>=x0&&X<=x1&&Y>=y0&&Y<=y1?z:-1);}
 rose(x,y,r,h,z=0,n=5){for(let i=0;i<n;i++){const a=i/n*TAU+.3;this.blob(x+.55*r*cos(a),y+.55*r*sin(a),r*.5,r*.4,a,h*.8,z);}for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+.3;this.blob(x+.28*r*cos(a),y+.28*r*sin(a),r*.33,r*.27,a,h,z);}this.blob(x,y,r*.2,r*.2,0,h*1.15,z);}
 grapes(x,y,r,h,z=0){for(let j=0;j<4;j++)for(let i=0;i<4-j;i++)this.blob(x+(i-(3-j)/2)*r*.42,y+r*(.5-j*.38),r*.25,r*.25,0,h*(.75+.1*j),z);}
 fruit(x,y,r,h,z=0){const k=floor(rnd()*5);if(k===0)this.grapes(x,y,r*1.15,h,z);else if(k===1)this.rose(x,y,r,h,z);else if(k===2)this.blob(x,y,r*.6,r*1.0,(rnd()-.5)*1.4,h,z,(u,v)=>.9+.1*cos(u*12)*cos(v*16));else{this.blob(x,y,r*.8,r*.78,0,h,z,(u,v)=>1-.35*max(0,1-hypot(u,v+.75)*5));}}
 // rope of foliage and fruit along a path
 swag(P,w,h,z=0,dens=1,big=1){let S=0;const D=[0];for(let i=1;i<P.length;i++)D.push(S+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const wf=typeof w==='function'?w:()=>w,W=wf(.5);
  const at=s=>{let i=1;while(i<D.length-1&&D[i]<s)i++;const t=(s-D[i-1])/(D[i]-D[i-1]||1);return [P[i-1][0]+t*(P[i][0]-P[i-1][0]),P[i-1][1]+t*(P[i][1]-P[i-1][1]),Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0])];};
  const n=Math.ceil(S/W*2.6*dens);for(let i=0;i<n;i++){const t=(i+.5)/n,[x,y,a]=at(t*S),q=wf(t);for(const e of[-1,1])this.leaf(x,y,a+e*(.75+.5*rnd())+(rnd()<.5?PI*0:.2),q*(1.0+.35*rnd()),q*.32,h*.6,z,4);}
  for(let i=0;i<n*.8;i++){const t=(i+.5)/(n*.8),[x,y,a]=at(t*S),q=wf(t),o=(i%2?1:-1)*q*.3*(rnd()*.6+.5);this.fruit(x-sin(a)*o,y+cos(a)*o,q*(.38+.14*rnd())*(big>1&&i%3===0?big*1.15:big>1?.9*big:1),h*(big>1&&i%3===0?1.25:1),z);}}
 wing(x,y,a0,a1,L,h,z=0,n=8){for(let i=0;i<n;i++){const t=i/(n-1);this.leaf(x,y,a0+(a1-a0)*t,L*(1-.45*t),L*.09,h*(1-.4*t),z,0);}for(let i=0;i<n;i++){const t=i/(n-1);this.leaf(x,y,a0+(a1-a0)*t,L*.5*(1-.35*t),L*.08,h*1.2*(1-.3*t),z,0);}}
}
const spiral=(cx,cy,r0,r1,a0,turns,n=26)=>Array.from({length:n+1},(_,i)=>{const t=i/n,r=r0+(r1-r0)*t,a=a0+turns*TAU*t;return [cx+r*cos(a),cy+r*sin(a)];});
const bez=(a,b,c,d,n=14)=>Array.from({length:n+1},(_,i)=>{const t=i/n,s=1-t;return [0,1].map(k=>s*s*s*a[k]+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]);});
const flute=(k,am=.18)=>(s,d)=>1-am*(.5+.5*cos(s*k));
// ---------- tiles
const T={};
{const f=T.drop=new F(.5,2,512);f.wrap=0;const bow=[[.25,1.84]];for(const e of[-1,1]){f.rope(spiral(.25+e*.11,1.86,.085,.02,e>0?PI:0,-e*.9),.03,.05);f.rope(bez([.25,1.84],[.25+e*.1,1.8],[.25+e*.2,1.74],[.25+e*.17,1.62]),t=>.03*(1-.5*t),.04);}f.blob(.25,1.85,.05,.05,0,.08);
 f.swag([[.25,1.8],[.25,.1]],t=>.185*(.6+.4*sin(PI*pow(t,.8)))+.02,.12,0,1.1,1.25);f.leaf(.25,.2,-PI/2,.2,.05,.07);}
{const f=T.fig=new F(3.24,4.13,250);drawFigures(f);f.soften(1);}
// tympanum: broken pediment of two fluted scrolls, shell between them, garlands from a flower mask, ribbons. Places read off the Rau photo
{const f=T.lun=new F(4.2,2.15,180),c=2.1;for(const e of[-1,1]){const x=v=>c+e*v;
 {const Rb=bez([x(.3),1.86],[x(.55),1.78],[x(.62),1.98],[x(.86),1.86]).concat(bez([x(.86),1.86],[x(1.08),1.74],[x(1.0),1.52],[x(1.22),1.5]).slice(1),bez([x(1.22),1.5],[x(1.4),1.48],[x(1.34),1.3],[x(1.55),1.27]).slice(1));f.rope(Rb,t=>.085*(1-.25*t)*(.72+.28*abs(cos(t*PI*3.2))),.085,.0,(s,d,t)=>(.5+.5*abs(sin(t*PI*3.2+.4)))*(.72+.4*abs(d+.25*sin(t*20))));
  f.rope(spiral(x(.92),1.7,.1,.03,PI/2,e*.95,16),t=>.05*(1-.4*t),.09,.02,(s,d)=>.75+.3*abs(d));f.rope(bez([x(1.5),1.29],[x(1.62),1.3],[x(1.66),1.2],[x(1.78),1.24]),t=>.045*(1-.6*t),.07,0,(s,d)=>.75+.3*abs(d));f.rope(bez([x(1.42),1.33],[x(1.5),1.2],[x(1.44),1.12],[x(1.5),1.02]),t=>.045*(1-.6*t),.07,0,(s,d)=>.75+.3*abs(d));}
 f.swag([[x(.3),1.72],[x(.5),1.38],[x(.78),1.02],[x(1.15),.74],[x(1.6),.7],[x(1.98),.84]],t=>.1+.09*sin(PI*pow(t,.8)),.15,.01,1.1);f.swag([[x(1.95),.82],[x(1.98),.06]],t=>.08+.06*t,.12,.01);
 const sc=bez([x(1.74),.16],[x(1.15),.12],[x(1.02),.42],[x(.8),.72]).concat(bez([x(.8),.72],[x(.66),.98],[x(.36),1.04],[x(.2),.88]));f.rope(sc,.145,.2,.06,(s,d)=>abs(d)>.72?1.15:.62+(abs((s*5.2)%1-.5)<.33?-.12:.16));
 f.rope(spiral(x(.36),.7,.235,.22,PI/2,-e*1.0,30),.035,.16,.08);f.blob(x(.36),.7,.19,.19,0,.05,.13);f.rose(x(.36),.7,.16,.1,.14,8);f.rope(spiral(x(1.68),.3,.155,.15,PI/2,-e*1.0,24),.028,.14,.08);f.blob(x(1.68),.3,.13,.13,0,.05,.12);f.rose(x(1.68),.3,.11,.09,.12,8);
 f.rope(spiral(x(.55),.28,.19,.04,e>0?PI:0,-e*1.3),t=>.06*(1-.5*t),.12,.02);for(let i=0;i<5;i++)f.leaf(x(.12+.17*i),.1+.03*i,PI/2-e*(.35+.28*i),.32,.08,.11,0,4);f.leaf(x(.1),.42,PI/2-e*1.1,.34,.09,.12,.03,4);}
 // scallop shell: a fan of hollow flutes with a waved edge
 f.each(c-.5,c+.5,.95,1.6,(X,Y)=>{const dx=X-c,dy=Y-.98,q=hypot(dx,dy),a=Math.atan2(dy,dx);if(a<.12||a>PI-.12)return -1;const w=(a-.12)/(PI-.24)*9,fl=abs(sin(w*PI)),R=.43+.05*fl;if(q>R)return -1;return .05+.17*sqrt(max(0,1-pow(q/R,4)))*(.55+.45*q/R)-.075*fl*min(1,q/.2);});f.blob(c,1.0,.1,.07,0,.2,.05);f.swag([[c,.75],[c,.12]],.1,.13,.03);
 // bunch of flowers under the keystone between two small scrolls
 for(let i=0;i<13;i++){const a=i/13*TAU;f.leaf(c+.12*cos(a),1.7+.13*sin(a),a,.2,.07,.12,.0,3);}for(const [x,y,q] of[[0,1.72,.13],[-.15,1.8,.1],[.15,1.8,.1],[-.13,1.62,.1],[.13,1.62,.1],[0,1.55,.1],[0,1.88,.08]])f.rose(c+x,y,q,.16,.05,6);for(const e of[-1,1])f.rope(spiral(c+e*.24,1.95,.1,.02,e>0?PI:0,-e*1.3,18),t=>.035*(1-.4*t),.12,.03);}
// rinceau in the corner over the arch, corner at top left, mirrored on the other side
{const f=T.spa=new F(2.0,2.7,200),stem=(P,w,h)=>{f.rope(P,t=>w*(1-.35*t),h,.02,(s,d)=>.82+.18*cos(d*7));for(let i=2;i<P.length-2;i+=3){const a=Math.atan2(P[i+1][1]-P[i][1],P[i+1][0]-P[i][0]);for(const e of[-1,1])f.leaf(P[i][0],P[i][1],a+e*.8,w*(e>0?3.2:2.4),w*.85,h*.8,.0,3);}};
 stem(spiral(.9,2.18,.46,.1,-PI*.62,1.35,30),.07,.11);stem(spiral(1.45,2.32,.23,.06,PI*1.05,-1.2,18),.05,.09);stem(spiral(.36,1.3,.24,.06,PI*.6,1.2,18),.05,.09);stem(bez([.75,1.75],[.5,1.65],[.45,1.5],[.55,1.35]),.05,.09);
 f.rose(.34,2.24,.24,.15,.03,8);for(const [x,y,q] of[[.88,2.2,.14],[1.02,2.36,.1],[.8,2.02,.11],[.62,1.72,.13],[.42,1.6,.11],[.74,1.58,.1],[1.46,2.32,.12],[.36,1.3,.11],[.18,1.92,.11],[1.12,2.06,.09],[.2,1.62,.09]])f.rose(x,y,q,.12,.02,5);
 for(const [x,y,a,l] of[[1.6,2.45,.1,.38],[1.62,2.38,-.25,.34],[1.66,2.52,.45,.3],[.1,2.5,1.2,.25],[.3,2.5,.8,.3],[.6,2.55,.2,.35],[.14,1.7,-1.3,.35],[.5,1.2,-1.0,.3],[1.25,2.55,.3,.3]])f.leaf(x,y,a,l,.07,.1,0,4);f.swag([[.18,1.15],[.13,.75],[.12,.25]],t=>.12*(1-.45*t),.1);
 for(const [x,y,a,l] of[[.62,2.4,2.4,.3],[.5,2.05,-2.2,.26],[.66,1.98,-1.2,.24],[1.2,2.2,-.5,.28],[1.3,2.05,.2,.24],[1.05,1.84,-.4,.3],[.12,2.05,1.9,.26],[.3,1.85,-.4,.26],[.62,1.5,-.6,.28],[.2,1.4,2.4,.22],[.4,1.02,-.4,.24],[1.7,2.3,-.2,.24]])f.leaf(x,y,a,l,.065,.09,0,4);for(const [x,y,q] of[[.62,2.5,.08],[1.2,2.42,.08],[1.02,2.1,.09],[.58,1.9,.09],[.3,1.5,.08],[.55,1.2,.08],[1.72,2.4,.07],[.12,2.3,.08]])f.fruit(x,y,q,.1,.02);}
// shelf ornament: winged beasts with eagle heads, framed shield with a mask, fluted band behind a long garland
{const f=T.shi=new F(4.0,1.35,200),c=2;f.flat(.06,3.94,.0,.33,.05);f.flat(.03,3.97,.3,.36,.09);for(let i=0;i<34;i++){const x=.2+i*.1091;f.rope([[x-.032,.03],[x-.032,.25],[x,.285],[x+.032,.25],[x+.032,.03]],.014,.05,.05);}
 f.swag([[.12,.3],[.7,.17],[1.4,.1],[2,.09],[2.6,.1],[3.3,.17],[3.88,.3]],t=>.07+.08*sin(PI*t),.12,.05,1.1);
 // shield
 for(const e of[-1,1]){const x=v=>c+e*v;f.rope(bez([x(.1),1.1],[x(.5),1.2],[x(.62),.85],[x(.46),.62]).concat(bez([x(.46),.62],[x(.38),.48],[x(.3),.42],[x(.06),.42])),.075,.12,.04,(s,d)=>abs(d)>.7?1.1:.65+(abs((s*8)%1-.5)<.3?0:.25));
  f.rope(spiral(x(.27),1.0,.12,.03,PI/2,-e*1.25),.036,.14,.08);f.rope(spiral(x(.19),.46,.09,.025,-PI/2,e*1.2),.03,.12,.07);f.leaf(x(.5),.95,PI/2-e*.9,.18,.06,.1,.02,3);f.leaf(x(.46),.52,-PI/2+e*.9,.2,.06,.1,.02,3);
  f.swag([[x(.58),.95],[x(.72),.68],[x(.98),.48]],t=>.08+.06*t,.13,.01);
  // beast: chest and haunch, foreleg, neck, head with beak, tail with a tuft, wing raised inwards
  f.blob(x(1.55),.55,.21,.18,0,.2);f.rope(bez([x(1.45),.72],[x(1.62),.86],[x(1.75),.8],[x(1.82),.62]),t=>.13+.05*sin(PI*t),.2,.0);f.rope([[x(1.62),.48],[x(1.52),.4],[x(1.7),.375]],.05,.16,.05);
  f.rope([[x(1.83),.72],[x(1.78),.52],[x(1.76),.4]],t=>.075-.02*t,.2,.03);f.blob(x(1.81),.385,.075,.035,0,.18,.04);f.rope(bez([x(1.8),.7],[x(1.92),.82],[x(1.86),.95],[x(1.82),1.05]),t=>.15-.06*t,.2,.03,(s,d)=>.88+.12*sin(s*40)*sin(d*9));
  f.blob(x(1.84),1.1,.105,.075,0,.2,.05);f.rope(bez([x(1.9),1.13],[x(1.97),1.14],[x(1.99),1.1],[x(1.985),1.05]),t=>.035*(1-.6*t),.16,.07);f.blob(x(1.87),1.12,.02,.017,0,.03,.24);f.leaf(x(1.8),1.13,PI/2+e*.5,.12,.03,.14,.06,0);
  f.rope(bez([x(1.4),.5],[x(1.1),.36],[x(1.22),.62],[x(1.24),.74]).concat(bez([x(1.24),.74],[x(1.22),.88],[x(1.08),.9],[x(1.0),.8])),.03,.1,.02);f.leaf(x(1.12),.86,e>0?PI*1.1:-PI*.1,.24,.06,.1,.02,3);
  for(let i=0;i<9;i++){const t=i/8,a=.28+1.0*t;f.leaf(x(1.6-.05*t),.86+.05*t,e>0?PI-a*.62:a*.62,.84*(1-.42*t),.055,.13-.03*t,.04+.02*t,0);}for(let i=0;i<7;i++){const t=i/6,a=.15+1.25*t;f.leaf(x(1.62),.84,e>0?PI-a*.75:a*.75,.42*(1-.25*t),.06,.12,.11,0);}f.rope(bez([x(1.66),.82],[x(1.72),1.0],[x(1.6),1.14],[x(1.36),1.16]),.045,.13,.07);}
 for(let i=0;i<7;i++)f.leaf(c,.98,PI/2+(i-3)*.42,.2,.05,.12,.06,3);f.blob(c,.88,.1,.13,0,.14,.08);f.blob(c,.86,.02,.035,0,.04,.21);for(const e of[-1,1]){f.blob(c+e*.04,.915,.022,.014,0,.02,.21);f.leaf(c+e*.04,.82,-PI/2+e*.5,.15,.04,.09,.06,0);}}
{const f=T.cap=new F(1.0,.7,256);for(const e of[-1,1]){const x=v=>.5+e*v;f.rope(spiral(x(.36),.5,.125,.02,PI/2,-e*1.6,34),t=>.034*(1-.35*t),.13,.02);f.blob(x(.36),.5,.03,.03,0,.15,.02);f.rope(bez([x(.36),.625],[x(.22),.64],[x(.18),.5],[x(.06),.46]),t=>.04*(1-.4*t),.1,.02,(q,d)=>.75+.3*abs(d));
 f.leaf(x(.3),.38,-PI/2+e*.35,.26,.075,.1,0,4);f.leaf(x(.2),.42,-PI/2+e*.75,.3,.07,.09,.02,3);f.leaf(x(.1),.36,-PI/2-e*.15,.33,.075,.12,.02,4);f.rope(spiral(x(.17),.2,.06,.015,PI*.5,e*1.1,16),.02,.08,.02);f.leaf(x(.12),.6,e>0?.35:PI-.35,.26,.05,.09,.03,3);}
 f.leaf(.5,.34,-PI/2,.32,.1,.13,.03,5);f.blob(.5,.41,.075,.095,0,.17,.03);f.blob(.5,.5,.1,.06,0,.13,.04,(u,v)=>.85+.15*cos(u*18));for(const e of[-1,1])f.blob(.5+e*.03,.425,.014,.01,0,.02,.18);f.blob(.5,.395,.013,.024,0,.04,.17);f.blob(.5,.355,.03,.012,0,.03,.15);f.rose(.5,.6,.09,.1,.03,6);}
// ---------- running bands, repeat in x: laurel, acanthus, egg and dart, lamb's tongue
let BD=new F(4,8,128);BD.wrap=1;{const f=BD;const lo=[7,6,5,4,3,2];let y=lo[0];
 y=lo[1];for(let i=0;i<4;i++){const x=i+.5;for(const [a,l,w] of[[.95,.5,.12],[.6,.68,.13],[.28,.82,.13],[0,.95,.15]])for(const e of a?[-1,1]:[1])f.leaf(x+e*a*.09,y+.02,PI/2-e*a,l,w,a?.13:.18,a?0:.03,4);f.leaf(i,y+.02,PI/2,.72,.08,.08,0,0);f.blob(i,y+.84,.07,.09,0,.1);}f.flat(0,4,y+.95,y+1,.06);
 y=lo[2];for(let i=0;i<8;i++){const x=(i+.5)*.5;f.rope(Array.from({length:15},(_,k)=>{const a=PI+k/14*PI;return [x+.19*cos(a),y+.62+.5*sin(a)];}).concat([[x+.19,y+.85]]),.03,.1);f.rope([[x-.19,y+.85],[x-.19,y+.62]],.03,.1);f.blob(x,y+.58,.125,.36,0,.19);f.leaf(x+.25,y+.9,-PI/2,.75,.04,.09,0,0);}f.flat(0,4,y+.93,y+1,.1);
 y=lo[3];for(let i=0;i<16;i++){const x=(i+.5)*.25;f.leaf(x,y+.98,-PI/2,.72,.1,.12,0,0);f.blob(x,y+.12,.055,.06,0,.09);f.blob(x+.125,y+.12,.03,.06,0,.07);}f.flat(0,4,y+.94,y+1,.06);
 // small arches with a ball in each, bead and reel
 y=lo[4];for(let i=0;i<8;i++){const x=(i+.5)*.5;f.rope(Array.from({length:13},(_,k)=>{const a=k/12*PI;return [x+.2*cos(a),y+.5+.32*sin(a)];}).concat([[x-.2,y+.08]]),.035,.1);f.rope([[x+.2,y+.5],[x+.2,y+.08]],.035,.1);f.blob(x,y+.42,.1,.14,0,.15);f.blob(x+.25,y+.86,.04,.07,0,.09);}f.flat(0,4,y,y+.07,.08);f.flat(0,4,y+.94,y+1,.08);
 y=lo[5];for(let i=0;i<8;i++){f.blob(i*.5+.2,y+.5,.17,.36,0,.3);for(const e of[0,.075])f.blob(i*.5+.4+e,y+.5,.03,.36,0,.24);}}
// rows 6 and 7 are drawn after the sheet is widened, see below
// the sheet holds 8 units, so that the laurel has a ribbon crossing only once in eight band heights
{const f=new F(8,8,128),o=BD;f.wrap=1;for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++)f.d[j*f.nx+i]=o.d[j*o.nx+i%o.nx];BD=f;const y=7;f.flat(0,8,y+.02,y+.08,.05);f.flat(0,8,y+.92,y+.98,.05);
 for(let i=0;i<30;i++){const x=i*8/30;for(const e of[-1,1]){f.leaf(x+.1*rnd(),y+.5+e*.06,e*(.5+.35*rnd()),.44+.08*rnd(),.105,.1+.03*rnd(),.0,0);}f.leaf(x+.13,y+.44+.12*rnd(),(rnd()-.5)*.5,.42,.1,.13,.02,0);}
 for(let i=0;i<30;i++){const x=i*8/30+.2,e=i%2?1:-1;f.blob(x,y+.5+e*(.2+.12*rnd()),.05,.05,0,.11,.06);if(i%3===0)f.blob(x+.1,y+.5+e*.36,.045,.045,0,.1,.05);}
 for(const e of[-1,1])f.rope([[7.1,y+.5-e*.42],[7.85,y+.5+e*.42]],.07,.06,.15,(s,d)=>.85+.15*abs(d));}
// flowing leaf band after the edge of the well in the Rau photo: a fan of narrow leaves, long leaves that lean away from it and curl, a flower between them. One repeat is two band heights. And a broad egg and dart
{const f=BD,s0=seed;let y=1;for(let i=0;i<4;i++){const x=2*i+.5,m=x+1;for(const [a,l,w] of[[.62,.62,.1],[.32,.78,.1],[0,.86,.11]])for(const e of a?[-1,1]:[1])f.leaf(x+e*a*.12,y+.06,PI/2-e*a,l,w,a?.15:.19,a?0:.03,0);
  for(const e of[-1,1]){f.rope(bez([x+e*.2,y+.08],[x+e*.62,y+.02],[x+e*.72,y+.5],[x+e*.5,y+.84]),t=>.085*(1-.45*t),.17,.03,(q,d)=>.7+.35*abs(d));f.rope(spiral(x+e*.6,y+.78,.12,.03,e>0?PI:0,-e*1.0,14),t=>.045*(1-.4*t),.16,.05);
   for(let k=0;k<4;k++)f.leaf(x+e*(.42+.09*k),y+.1+.17*k,e>0?.55-.25*k:PI-.55+.25*k,.36-.03*k,.085,.14,.0,3);f.leaf(m-e*.12,y+.12,PI/2+e*.45,.52,.1,.13,.0,4);}
  f.rose(m,y+.56,.19,.16,.05,7);f.leaf(m,y+.68,PI/2,.3,.09,.12,.02,3);f.leaf(m,y+.44,-PI/2,.36,.08,.12,.02,3);f.blob(x,y+.12,.09,.07,0,.12,.1);}
 f.flat(0,8,y+.95,y+1,.06);f.flat(0,8,y,y+.03,.05);y=0;
 for(let i=0;i<6;i++){const x=(i+.5)*8/6;f.rope(Array.from({length:19},(_,k)=>{const a=PI*.86+k/18*PI*1.28;return [x+.5*cos(a),y+.6+.52*sin(a)];}),.06,.12);f.blob(x,y+.56,.36,.42,0,.24);const m=x+4/6;f.leaf(m,y+.9,-PI/2,.86,.1,.14,0,0);f.blob(m,y+.14,.07,.07,0,.13);}f.flat(0,8,y+.92,y+1,.1);seed=s0;}
// ---------- bronze sheet: medallion, rosette, garland, wing
const MD=T_br();function T_br(){const m={};let f=m.med=new F(1,1.4,256);f.each(0,1,0,1.4,(x,y)=>{const u=(x-.5)/.5,v=(y-.7)/.7,d=u*u+v*v;return d<1?.07*sqrt(1-d):-1;});
  // whorl of curled acanthus blades round a small rose, as on the Rau photograph
  for(const [n,r0,r1,tw,w,h,z] of[[9,.42,.86,.75,.105,.085,.0],[7,.12,.66,.9,.1,.1,.045]])for(let i=0;i<n;i++){const a=i/n*TAU+z*4,P=Array.from({length:12},(_,k)=>{const t=k/11,q=r0+(r1-r0)*Math.sin(t*PI*.56),b=a+tw*t*t*1.3;return [.5+q*.47*cos(b),.7+q*.66*sin(b)];});
   f.rope(P,t=>w*pow(sin(PI*(.16+.78*t)),.7),h,t=>z+.02*sin(PI*t),(s,d)=>.55+.45*abs(d)-.1*max(0,sin(s*46+abs(d)*3))*abs(d));const e=P[11],g=P[9];f.blob(e[0]*.7+g[0]*.3,e[1]*.7+g[1]*.3,.045,.045,0,h*.9,z+.02);}
  f.rose(.5,.7,.13,.11,.1,5);
  f=m.ros=new F(.5,.5,256);f.rose(.25,.25,.24,.12,0,6);f=m.bow=new F(1.4,.8,200);for(const e of[-1,1]){const x=v=>.7+e*v;
   f.rope(bez([x(.04),.42],[x(.2),.74],[x(.42),.78],[x(.52),.52]),t=>.1+.03*sin(PI*t),.13,.03,(s,d)=>.7+.42*abs(d));f.rope(spiral(x(.5),.42,.12,.03,e>0?PI*.45:PI*.55,-e*1.1),t=>.085-.04*t,.13,.06,(s,d)=>.7+.42*abs(d));f.rope(bez([x(.06),.36],[x(.22),.3],[x(.2),.16],[x(.38),.05]),t=>.065*(1-.25*t),.1,.02,(s,d)=>.7+.42*abs(d));
   f.leaf(x(.02),.3,PI/2-e*.75,.36,.1,.12,.05,4);f.leaf(x(.04),.38,PI/2-e*1.35,.42,.09,.1,.06,4);f.leaf(x(.06),.34,-PI/2+e*.9,.3,.08,.1,.02,3);}
   f.leaf(.7,.28,PI/2,.46,.11,.14,.07,4);f.blob(.7,.34,.1,.1,0,.18,.06);f.blob(.7,.2,.06,.08,0,.13,.02);
  f=m.spr=new F(1.2,.7,200);for(const e of[-1,1]){const x=v=>.6+e*v;f.leaf(x(.08),.3,e>0?.35:PI-.35,.5,.13,.11,.02,4);f.leaf(x(.08),.25,e>0?-.45:PI+.45,.42,.11,.1,.0,4);f.rose(x(.3),.3,.14,.13,.05);f.fruit(x(.46),.27,.1,.13,.04);f.leaf(x(.03),.36,PI/2-e*.7,.28,.08,.1,.03,3);}f.rose(.6,.32,.19,.16,.05,6);f.blob(.6,.6,.06,.07,0,.12,.02);f.leaf(.6,.42,PI/2,.22,.07,.1,.03,3);f.blob(.6,.08,.05,.06,0,.1,.0);
  f=m.gar=new F(1,.5,256);f.wrap=1;f.swag([[-.05,.25],[1.05,.25]],.16,.09,.02,1.2);for(let i=0;i<8;i++)f.leaf(i/8,.25,.0,.22,.07,.08,.03,3);return m;}
// ---------- output
// PREVIEW=fig,lun ... writes shaded pictures of the height fields to renders/stair/pv-*.pgm and stops
if(process.env.PREVIEW){const dir=new URL('../../renders/stair/',import.meta.url).pathname;for(const k of process.env.PREVIEW.split(',')){const f=T[k]||MD[k],b=Buffer.alloc(f.nx*f.ny),g=(i,j)=>f.d[max(0,min(f.ny-1,j))*f.nx+max(0,min(f.nx-1,i))];
 for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++){const a=(g(i+1,j)-g(i-1,j))/2*f.p,c=(g(i,j+1)-g(i,j-1))/2*f.p,l=1/sqrt(a*a+c*c+1),r=3;let s=0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)s+=g(i+x*r*3,j+y*r*3);const ao=max(.45,min(1.1,1+(g(i,j)-s/9)*8));b[(f.ny-1-j)*f.nx+i]=max(0,min(255,235*ao*(.25+.75*max(0,(a*.55-c*.6+.62)*l))));}
 writeFileSync(dir+'pv-'+k+'.pgm',Buffer.concat([Buffer.from(`P5 ${f.nx} ${f.ny} 255\n`),b]));}process.exit(0);}
function png(name,w,h,rgb){const raw=Buffer.alloc((w*3+1)*h);for(let j=0;j<h;j++){raw[j*(w*3+1)]=0;rgb.copy(raw,j*(w*3+1)+1,j*w*3,(j+1)*w*3);}
 const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc32(b)>>>0);return Buffer.concat([l,b,c]);},I=Buffer.alloc(13);I.writeUInt32BE(w);I.writeUInt32BE(h,4);I[8]=8;I[9]=2;
 writeFileSync(OUT+name,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',I),ch('IDAT',deflateSync(raw)),ch('IEND',Buffer.alloc(0))]));}
function sheet(name,w,h,items,tints){const n=Buffer.alloc(w*h*3),cols=tints.map(()=>Buffer.alloc(w*h*3));for(let i=0;i<w*h;i++){n[3*i]=n[3*i+1]=128;n[3*i+2]=255;tints.forEach((t,k)=>{for(let c=0;c<3;c++)cols[k][3*i+c]=t[1][c]*.8;});}
 const uv={};for(const [id,f,x0,y0,dep] of items){const g=(i,j)=>f.d[max(0,min(f.ny-1,j))*f.nx+(f.wrap?((i%f.nx)+f.nx)%f.nx:max(0,min(f.nx-1,i)))];
  // blurred height for the hollows
  const r=Math.round(f.p*.05),bl=new Float32Array(f.d.length),tm=new Float32Array(f.d.length);for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++){let s=0;for(let k=-r;k<=r;k++)s+=g(i+k,j);tm[j*f.nx+i]=s/(2*r+1);}for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++){let s=0;for(let k=-r;k<=r;k++)s+=tm[max(0,min(f.ny-1,j+k))*f.nx+i];bl[j*f.nx+i]=s/(2*r+1);}
  for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++){const q=(y0+f.ny-1-j)*w+x0+i,k=f.p*(dep||1),a=-(g(i+1,j)-g(i-1,j))/2*k,b=-(g(i,j+1)-g(i,j-1))/2*k,cl=v=>max(-2.2,min(2.2,v)),A=cl(a),B=cl(b),l=1/sqrt(A*A+B*B+1);
   n[3*q]=128+127*A*l;n[3*q+1]=128+127*B*l;n[3*q+2]=128+127*l;const cv=max(.42,min(1.12,.92+(f.d[j*f.nx+i]-bl[j*f.nx+i])*9*(dep||1)));tints.forEach((t,m)=>{const V=1-(1-cv)*t[2];for(let c=0;c<3;c++)cols[m][3*q+c]=max(0,min(255,t[1][c]*V));});}
  uv[id]={u0:x0/w,u1:(x0+f.nx)/w,v0:1-(y0+f.ny)/h,v1:1-y0/h,w:f.W,h:f.HH};}
 png(name+'-n.png',w,h,n);tints.forEach((t,k)=>png(name+'-'+t[0]+'.png',w,h,cols[k]));return uv;}
const OAK=[140,104,66],carve=sheet('carve',2048,1536,[['fig',T.fig,4,4],['lun',T.lun,4,1070],['shi',T.shi,800,1070],['drop',T.drop,860,4],['spa',T.spa,1124,4],['cap',T.cap,1124,560]],[['oak',OAK,1]]);
const bands=sheet('bands',1024,1024,[['all',BD,0,0]],[['oak',OAK,1],['white',[232,228,216],.55]]);
const br=sheet('bronze',512,512,[['med',MD.med,4,4],['ros',MD.ros,280,4],['bow',MD.bow,230,4+140],['spr',MD.spr,4,372]].concat([['gar',MD.gar,250,376]]),[['col',[176,148,102],1]]);
// coarse heights for the meshes
const H={};for(const [k,f,st] of[['fig',T.fig,.03],['lun',T.lun,.045],['spa',T.spa,.05],['shi',T.shi,.045],['cap',T.cap,.036],['drop',T.drop,.04],['med',MD.med,.05]]){const nx=Math.round(f.W/st),ny=Math.round(f.HH/st),d=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let s=0,c=0;const X=i/nx*f.nx,Y=j/ny*f.ny,r=f.p*st*.3;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=Math.round(X+a*r),y=Math.round(Y+b*r);if(x<0||y<0||x>=f.nx||y>=f.ny)continue;s+=f.d[y*f.nx+x];c++;}d.push(+(s/max(1,c)).toFixed(3));}H[k]={nx,ny,w:f.W,h:f.HH,d};}
// solid outline of a leaf group: cells with relief only, outer points drawn in to the edge of the form
const CUT={};for(const [k,f,st] of[['bow',MD.bow,.058],['spr',MD.spr,.058]]){const nx=Math.round(f.W/st),ny=Math.round(f.HH/st),at=(x,y)=>{const i=floor(x*f.p),j=floor(y*f.p);return i<0||j<0||i>=f.nx||j>=f.ny?0:f.d[j*f.nx+i];},X=i=>i*f.W/nx,Y=j=>j*f.HH/ny,I=(i,j)=>i>=0&&j>=0&&i<=nx&&j<=ny&&at(X(i),Y(j))>.012,v=[],q=[],id={};
 const V=(i,j)=>{const n=j*(nx+1)+i;if(id[n]!==undefined)return id[n];let x=X(i),y=Y(j),z=0;if(I(i,j)){let s=0,c=0;for(const a of[-.25,0,.25])for(const b of[-.25,0,.25]){s+=at(x+a*st,y+b*st);c++;}z=s/c;}else{let sx=0,sy=0,c=0;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])if(I(i+a,j+b)){let lo=0,hi=1;for(let t=0;t<7;t++){const m=(lo+hi)/2;if(at(x+(X(i+a)-x)*m,y+(Y(j+b)-y)*m)>.012)hi=m;else lo=m;}sx+=x+(X(i+a)-x)*hi;sy+=y+(Y(j+b)-y)*hi;c++;}x=sx/c;y=sy/c;}
  v.push([x/f.W-.5,y/f.HH-.5,z,x/f.W,y/f.HH].map(t=>+t.toFixed(4)));return id[n]=v.length-1;};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if(!c.some(t=>I(...t)))continue;
  // an outer corner with no inner neighbour next to it cannot occur: every corner of a kept cell touches one
  q.push(c.map(t=>V(...t)));}CUT[k]={v,q,w:f.W,h:f.HH};}
writeFileSync(OUT+'relief.json',JSON.stringify({carve,bands,bronze:br,H,CUT}));
// cut glass: diamonds, one repeat
{const N=128,c=Buffer.alloc(N*N*3);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=((i+j)/32)%1,b=((i-j+N)/32)%1,e=min(a,1-a,b,1-b),v=e<.09?1:.62+.3*((a+b)%1);[255,246,226].forEach((t,k)=>c[3*(j*N+i)+k]=t*v);}png('cutglass.png',N,N,c);}
console.log(JSON.stringify({carve,H:Object.fromEntries(Object.entries(H).map(([k,v])=>[k,[v.nx,v.ny]]))}));
