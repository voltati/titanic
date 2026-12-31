// SPDX-License-Identifier: GPL-3.0-or-later
// camera from points. solve(points [{p:[x,y,h] or fn(extra), px:[u,v], w}], size, start, extra) least squares, ship feet
import {ship} from './room.mjs';
export function solve(pts,[W,H],st,ex={},deck='C',prior={}){
 const K=Object.keys(ex),S={x:st.x,y:st.y,h:st.h,yaw:st.yaw,pitch:0,roll:0,f:st.f,u:0,v:0,...ex},N=Object.keys(S),D=Math.PI/180;
 const PR={pitch:3,roll:1.2,u:.12,v:.2,...prior},wz=q=>[q[0],q[1],ship.deckZ(deck,q[0],q[1])+q[2]];
 const proj=(s,q)=>{const c=wz([s.x,s.y,s.h]),d=wz(q).map((v,i)=>v-c[i]),a=s.yaw*D,b=s.pitch*D,r=s.roll*D;const F=[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)],Rr=[Math.sin(a),-Math.cos(a),0].map(v=>v),U=[-Math.cos(a)*Math.sin(b),-Math.sin(a)*Math.sin(b),Math.cos(b)];
  const e=v=>v[0]*d[0]+v[1]*d[1]+v[2]*d[2];let X=e(Rr)/e(F),Y=-e(U)/e(F);const X2=X*Math.cos(r)-Y*Math.sin(r),Y2=X*Math.sin(r)+Y*Math.cos(r);return [W/2+s.u*W+s.f*H*X2,H/2+s.v*H+s.f*H*Y2];};
 const res=s=>{const o=[];for(const t of pts){const q=typeof t.p==='function'?t.p(s):t.p,z=proj(s,q),w=t.w??1;if(t.px[0]!=null)o.push((z[0]-t.px[0])*w/6);if(t.px[1]!=null)o.push((z[1]-t.px[1])*w/6);}for(const k in PR)o.push((s[k]-(ex[k]??0))/PR[k]);return o;};
 let s={...S},lam=1e-2,r=res(s),E=r.reduce((a,b)=>a+b*b,0);
 for(let it=0;it<400;it++){const J=N.map(k=>{const e=k==='f'||k==='u'||k==='v'?1e-5:1e-4,t={...s,[k]:s[k]+e},q=res(t);return q.map((v,i)=>(v-r[i])/e);}),n=N.length,A=N.map((_,i)=>N.map((_,j)=>J[i].reduce((a,v,k)=>a+v*J[j][k],0))),b=N.map((_,i)=>-J[i].reduce((a,v,k)=>a+v*r[k],0));
  for(let i=0;i<n;i++)A[i][i]*=1+lam;for(let i=0;i<n;i++){let p=i;for(let j=i;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let j=0;j<n;j++)if(j!==i){const m=A[j][i]/A[i][i];for(let k=i;k<n;k++)A[j][k]-=m*A[i][k];b[j]-=m*b[i];}}
  const t={...s};N.forEach((k,i)=>t[k]+=b[i]/A[i][i]);const q=res(t),e=q.reduce((a,b)=>a+b*b,0);if(e<E){if(E-e<1e-9)break;s=t;r=q;E=e;lam/=3;}else{lam*=4;if(lam>1e9)break;}}
 const c=wz([s.x,s.y,s.h]),a=s.yaw*D,b=s.pitch*D,cam={position:c.map(v=>+(v*.3048).toFixed(4)),target:[c[0]+10*Math.cos(a)*Math.cos(b),c[1]+10*Math.sin(a)*Math.cos(b),c[2]+10*Math.sin(b)].map(v=>+(v*.3048).toFixed(4)),fovY:+(2*Math.atan(.5/s.f)/D).toFixed(3),roll:+s.roll.toFixed(3),shift:[+s.u.toFixed(4),+s.v.toFixed(4)]};
 // the point on a plane seen at a pixel: axis 0 x, 1 y
 const back=(px,ax,val)=>{const I=[0,1,2].filter(i=>i!==ax);let q=[s.x+6*Math.cos(s.yaw*D),s.y+6*Math.sin(s.yaw*D),s.h-.5];q[ax]=val;for(let i=0;i<80;i++){const z=proj(s,q),e=1e-3,g=I.map(k=>{const t=q.slice();t[k]+=e;const w=proj(s,t);return [(w[0]-z[0])/e,(w[1]-z[1])/e];}),d=g[0][0]*g[1][1]-g[1][0]*g[0][1],u=px[0]-z[0],v=px[1]-z[1],st=[(u*g[1][1]-v*g[1][0])/d,(v*g[0][0]-u*g[0][1])/d].map(t=>Math.max(-.7,Math.min(.7,t)));I.forEach((k,j)=>q[k]+=st[j]);}return q.map(v=>+v.toFixed(2));};
 return {s,cam,E,back,err:pts.map(t=>{const z=proj(s,typeof t.p==='function'?t.p(s):t.p);return [t.n,Math.round(z[0]-(t.px[0]??z[0])),Math.round(z[1]-(t.px[1]??z[1]))].join(' ');})};}
