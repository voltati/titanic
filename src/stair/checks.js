// SPDX-License-Identifier: GPL-3.0-or-later
// Geometry checks on the collision meshes: floor gaps, openings in line, headroom on the stairs, step heights.
import bpy from 'bpy';import {Vector} from 'mathutils';import {deckLaw,FT} from './lib/geo.js';
const D=bpy.data,J=p=>JSON.parse(fs.read(p)),K=J('src/stair/dims.json'),N=J('parts/stair-names.json'),zl=deckLaw(J('records/datum.json')),OP=J('records/openings.json').openings,L=N.lvl,out={};
const zA=(u,y)=>zl('A',K.X0+u,y),W=(u,y,h)=>new Vector([(K.X0+u)*FT,y*FT,(zA(u,y)+h)*FT]),hD=(u,y)=>zl('D',K.X0+u,y)-zA(u,y);
bpy.context.view_layer.update();const CO=Object.values(N.names.col).flat().map(n=>D.objects.get(n));
const ray=(o,d,m)=>{let best=null,bd=9e9;for(const c of CO){const r=c.ray_cast(o,new Vector(d),{distance:m});if(!r[0])continue;const q=Math.hypot(r[1][0]-o[0],r[1][1]-o[1],r[1][2]-o[2]);if(q<bd){bd=q;best=[{x:r[1][0],y:r[1][1],z:r[1][2]},{z:r[2][2]}];}}return best;};
const hole={boat:(u,y)=>u<20.8&&Math.abs(y)<10.6,A:(u,y)=>u<12.6&&u>-14&&Math.abs(y)<10.6};hole.B=hole.C=hole.A;hole.D=()=>false;
const area={boat:[-5.4,25.1,27.7,L.boat],A:[-5.4,25.1,27.7,0],B:[-5.4,25.1,27.7,L.B],C:[4,25.1,31.7,L.C],D:[-13.2,-.6,18,hD]};
const gaps={};for(const d in area){const [u0,u1,Y,h]=area[d];let n=0,bad=[],off=0;for(let u=u0;u<=u1;u+=.33)for(let y=-Y;y<=Y;y+=.33){if(hole[d](u,y))continue;const H=typeof h==='function'?h(u,y):h,r=ray(W(u,y,H+1.3),[0,0,-1],2);n++;if(!r)bad.push([+u.toFixed(1),+y.toFixed(1)]);else{const e=Math.abs(r[0].z-W(u,y,H).z);if(r[1].z>.7&&e<.1)off=Math.max(off,e);}}gaps[d]={samples:n,no_floor:bad.length,first:bad.slice(0,4),max_error_mm:+(off*1000).toFixed(1)};}
out.floor=gaps;
// open deck to the hall through each door, floor and clear height
out.doors=[];for(const o of OP){if(o.owner!=='stair'||o.kind!=='door'||o.status)continue;const h=o.deck==='boat'?L.boat:0,u=(o.x_ft[0]+o.x_ft[1])/2-K.X0,y=(o.y_ft[0]+o.y_ft[1])/2;let gap=0,step=0,low=9,last=null;for(let t=-1.2;t<=1.2;t+=.04){const p=o.wall_plane==='x'?[u+t,y]:[u,y+t],r=ray(W(p[0],p[1],h+1),[0,0,-1],2);if(!r){gap++;continue;}if(last!==null)step=Math.max(step,Math.abs(r[0].z-last));last=r[0].z;const c=ray(W(p[0],p[1],h+1),[0,0,1],9);if(c)low=Math.min(low,c[0].z-r[0].z);}
 let clear=true;for(const s of[-1,1])for(const q of[.5,3,6])if(ray(o.wall_plane==='x'?W(u-1.2,y+s*.9,h+q):W(u+s*.9,y-1.2,h+q),o.wall_plane==='x'?[1,0,0]:[0,1,0],2.4*FT))clear=false;out.doors.push([o.id,{gap,step_mm:+(step*1000).toFixed(0),clear_height_m:+low.toFixed(2),clear_width:clear}]);}
// lining and deckhouse window outlines, inside against outside
const wv=n=>{const o=D.objects.get(n),m=o.data,co=new Float32Array(m.vertices.length*3);m.vertices.foreach_get('co',co);return co;};
const inn=N.names.full['stair-boat'].filter(n=>/^Wall_panelling_oak_stair/.test(n)).map(wv),ext=N.names.full['ext-boat'].filter(n=>/^EXT_Deckhouse_side_/.test(n)).map(wv);
const box=(L,o,ax)=>{let b=[9e9,-9e9,9e9,-9e9],k=ax?0:1,c0=(k?(o.y_m[0]+o.y_m[1]):(o.x_m[0]+o.x_m[1]))/2,w=(k?o.y_m[1]-o.y_m[0]:o.x_m[1]-o.x_m[0])/2+.02,pl=k?o.x_m[0]:o.y_m[0],pk=k?0:1;for(const c of L)for(let i=0;i<c.length;i+=3){if(Math.abs(c[i+pk]-pl)>.31||Math.abs(c[i+k]-c0)>w||c[i+2]<o.z_m[0]-.03||c[i+2]>o.z_m[1]+.03)continue;b[0]=Math.min(b[0],c[i+k]);b[1]=Math.max(b[1],c[i+k]);b[2]=Math.min(b[2],c[i+2]);b[3]=Math.max(b[3],c[i+2]);}return b;};
let wmax=0,wn=0;for(const o of OP)if(o.owner==='stair'&&o.kind==='window'&&o.deck==='boat'){const a=box(inn,o,o.wall_plane==='y'),b=box(ext,o,o.wall_plane==='y');wn++;for(let i=0;i<4;i++)wmax=Math.max(wmax,Math.abs(a[i]-b[i]));}out.windows={checked:wn,max_offset_mm:+(wmax*1000).toFixed(1)};
// stairs: walk lines at three places across, sample every 0.02 ft
const st={};for(const [d,hi,lo,nS] of[['boat-A',L.boat,0,7],['A-B',0,L.B,6],['B-C',L.B,L.C,6],['C-D',L.C,hD,7]]){const sp=d==='C-D'?(hi-hD(K.D.ref_u,0))/(K.D.nM+K.D.nS):.5,hL=hi-nS*sp;let head=9,rise=0,where=null,risers=0;const go=(P,s)=>{let last=null;for(let i=0;i<=600;i++){const p=P(i/600),r=ray(W(p[0],p[1],p[2]+1.2),[0,0,-1],2.6);if(!r){st.gap=(st.gap||0)+1;continue;}const h=r[0].z/FT-zA(p[0],p[1]);if(last!==null&&Math.abs(h-last)>.05){rise=Math.max(rise,Math.abs(h-last));risers++;}last=h;const c=ray(W(p[0],p[1],h+.65),[0,0,1],9);// starts above the nosing overhang
  const cl=c?c[0].z/FT-zA(p[0],p[1])-h:99;if(cl<head*1/FT){head=cl*FT;where=p.map(v=>+v.toFixed(1));}}};
 for(const y of[-2.5,2.5])go(t=>{const u0=d==='C-D'?14.3:12.6,u=u0-t*(u0+.9);return [u,y,Math.max(typeof lo==='function'?lo(u,y):lo,Math.min(hL,hL-(u)*sp/.975))];});for(const e of[-1,1])go(t=>[-2.85,e*(3+t*8.5),Math.min(hi,hL+Math.max(0,(3+t*8.5-4.5))/((K.well_y-4.5)/(nS-1))*sp+.3)]);
 st[d]={min_headroom_m:+head.toFixed(2),at:where,max_riser_in:+(rise*12).toFixed(2),risers_met:risers};}
out.stairs=st;
return out;
