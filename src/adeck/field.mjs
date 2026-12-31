// SPDX-License-Identifier: GPL-3.0-or-later
// Height field for carving: leaves, scrolls, flowers put together from simple solids. The class F is copied from src/stair/relief.mjs, with scroll and shell helpers added.
const {sin,cos,PI,sqrt,max,min,abs,hypot,floor,pow}=Math,TAU=2*PI;
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
// field in feet, y up, px per foot p
export class F{constructor(w,h,p){this.W=w;this.HH=h;this.p=p;this.nx=Math.round(w*p);this.ny=Math.round(h*p);this.d=new Float32Array(this.nx*this.ny);this.wrap=0;}
 each(x0,x1,y0,y1,fn){const p=this.p,a=floor(x0*p),b=Math.ceil(x1*p),c=max(0,floor(y0*p)),e=min(this.ny-1,Math.ceil(y1*p));
  for(let j=c;j<=e;j++)for(let i=a;i<=b;i++){let k=i;if(this.wrap)k=((i%this.nx)+this.nx)%this.nx;else if(i<0||i>=this.nx)continue;const v=fn((i+.5)/p,(j+.5)/p);const q=j*this.nx+k;if(v>this.d[q])this.d[q]=v;}}
 blob(x,y,a,b,r,h,z=0,m){const R=max(a,b),c=cos(r),s=sin(r);this.each(x-R,x+R,y-R,y+R,(X,Y)=>{const u=((X-x)*c+(Y-y)*s)/a,v=(-(X-x)*s+(Y-y)*c)/b,d=u*u+v*v;return d<1?z+h*sqrt(1-d)*(m?m(u,v):1):-1;});}
 // leaf with a midrib and lobes
 leaf(x,y,r,L,w,h,z=0,lob=5){const c=cos(r),s=sin(r);this.each(x-L,x+L,y-L,y+L,(X,Y)=>{const u=((X-x)*c+(Y-y)*s)/L,v=(-(X-x)*s+(Y-y)*c);if(u<0||u>1)return -1;
   const W=w*pow(sin(PI*pow(u,.75)),.8)*(lob?.8+.2*abs(cos(u*PI*lob)):1);const t=abs(v)/max(W,1e-4);if(t>=1)return -1;
   return z+h*(.35+.65*sin(PI*min(1,u*.9+.1)))*(sqrt(1-t*t)*.75+.25)-h*.35*max(0,1-t*7)-h*.13*max(0,sin((u*lob*1.6-t*.5)*TAU))*t;});}
 rope(P,r,h,z=0,tex){let S=0;const D=[0];for(let i=1;i<P.length;i++)D.push(S+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l2=(b[0]-a[0])**2+(b[1]-a[1])**2||1e-9,rr=t=>typeof r==='function'?r(t):r,R=max(rr(D[i-1]/S),rr(D[i]/S))*1.05;
   this.each(min(a[0],b[0])-R,max(a[0],b[0])+R,min(a[1],b[1])-R,max(a[1],b[1])+R,(X,Y)=>{const t=max(0,min(1,((X-a[0])*(b[0]-a[0])+(Y-a[1])*(b[1]-a[1]))/l2)),dx=X-a[0]-t*(b[0]-a[0]),dy=Y-a[1]-t*(b[1]-a[1]),T=(D[i-1]+t*(D[i]-D[i-1]))/S,q=rr(T),d=hypot(dx,dy)/q;
    if(d>=1)return -1;const sg=dx*(b[1]-a[1])-dy*(b[0]-a[0])>0?1:-1,H=typeof h==='function'?h(T):h,Z=typeof z==='function'?z(T):z;return Z+H*sqrt(1-d*d)*(tex?tex(T*S,d*sg,T):1);});}}
 soften(r){for(let k=0;k<2;k++){const o=this.d,n=new Float32Array(o.length);for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){let s=0,c=0;for(let a=-r;a<=r;a++){const x=k?i:i+a,y=k?j+a:j;if(x<0||y<0||x>=this.nx||y>=this.ny)continue;s+=o[y*this.nx+x];c++;}n[j*this.nx+i]=s/c;}this.d=n;}}
 flat(x0,x1,y0,y1,z){this.each(x0,x1,y0,y1,(X,Y)=>X>=x0&&X<=x1&&Y>=y0&&Y<=y1?z:-1);}
 rose(x,y,r,h,z=0,n=5){for(let i=0;i<n;i++){const a=i/n*TAU+.3;this.blob(x+.55*r*cos(a),y+.55*r*sin(a),r*.5,r*.4,a,h*.8,z);}for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+.3;this.blob(x+.28*r*cos(a),y+.28*r*sin(a),r*.33,r*.27,a,h,z);}this.blob(x,y,r*.2,r*.2,0,h*1.15,z);}
 grapes(x,y,r,h,z=0){for(let j=0;j<4;j++)for(let i=0;i<4-j;i++)this.blob(x+(i-(3-j)/2)*r*.42,y+r*(.5-j*.38),r*.25,r*.25,0,h*(.75+.1*j),z);}
 fruit(x,y,r,h,z=0){const k=floor(rnd()*5);if(k===0)this.grapes(x,y,r*1.15,h,z);else if(k===1)this.rose(x,y,r,h,z);else if(k===2)this.blob(x,y,r*.6,r*1.0,(rnd()-.5)*1.4,h,z,(u,v)=>.9+.1*cos(u*12)*cos(v*16));else{this.blob(x,y,r*.8,r*.78,0,h,z,(u,v)=>1-.35*max(0,1-hypot(u,v+.75)*5));}}
 // rope of foliage and fruit along a path
 swag(P,w,h,z=0,dens=1){let S=0;const D=[0];for(let i=1;i<P.length;i++)D.push(S+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const wf=typeof w==='function'?w:()=>w,W=wf(.5);
  const at=s=>{let i=1;while(i<D.length-1&&D[i]<s)i++;const t=(s-D[i-1])/(D[i]-D[i-1]||1);return [P[i-1][0]+t*(P[i][0]-P[i-1][0]),P[i-1][1]+t*(P[i][1]-P[i-1][1]),Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0])];};
  const n=Math.ceil(S/W*2.6*dens);for(let i=0;i<n;i++){const t=(i+.5)/n,[x,y,a]=at(t*S),q=wf(t);for(const e of[-1,1])this.leaf(x,y,a+e*(.75+.5*rnd())+(rnd()<.5?PI*0:.2),q*(1.0+.35*rnd()),q*.32,h*.6,z,4);}
  for(let i=0;i<n*.8;i++){const t=(i+.5)/(n*.8),[x,y,a]=at(t*S),q=wf(t),o=(i%2?1:-1)*q*.3*(rnd()*.6+.5);this.fruit(x-sin(a)*o,y+cos(a)*o,q*(.38+.14*rnd()),h,z);}}
 wing(x,y,a0,a1,L,h,z=0,n=8){for(let i=0;i<n;i++){const t=i/(n-1);this.leaf(x,y,a0+(a1-a0)*t,L*(1-.45*t),L*.09,h*(1-.4*t),z,0);}for(let i=0;i<n;i++){const t=i/(n-1);this.leaf(x,y,a0+(a1-a0)*t,L*.5*(1-.35*t),L*.08,h*1.2*(1-.3*t),z,0);}}
}
export const spiral=(cx,cy,r0,r1,a0,turns,n=26)=>Array.from({length:n+1},(_,i)=>{const t=i/n,r=r0+(r1-r0)*t,a=a0+turns*TAU*t;return [cx+r*cos(a),cy+r*sin(a)];});
export const bez=(a,b,c,d,n=14)=>Array.from({length:n+1},(_,i)=>{const t=i/n,s=1-t;return [0,1].map(k=>s*s*s*a[k]+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]);});
export const flute=(k,am=.18)=>(s,d)=>1-am*(.5+.5*cos(s*k));
