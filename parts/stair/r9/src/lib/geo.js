// SPDX-License-Identifier: GPL-3.0-or-later
// Mesh helpers shared by the room builders. Units in: feet. Units out: metres.
// Every primitive also writes one chart per surface for the second UV set. packZone() lays all charts
// of a zone in one square without overlap, so a zone can share one lightmap.
import bpy from 'bpy';
const D = bpy.data;
export const FT = 0.3048;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], len=a=>Math.hypot(a[0],a[1],a[2]), dist=(a,b)=>len(sub(a,b));
export const lerp=(a,b,t)=>a+(b-a)*t;
// deck height law from records/datum.json, feet
export function deckLaw(datum){
  const mid=datum.frames && 426, y0=46;
  return (deck,x,y)=>{
    const d=datum.decks_amidships[deck], k=datum.sheer.k[/^(boat|A|B|C)$/.test(deck)?'CBA':'DEFG'];
    const t=(x-426)/425;
    return d.z_side_ft+(x<426?k.fwd:k.aft)*t*t+(d.z_centre_ft-d.z_side_ft)*(1-(y/y0)*(y/y0));
  };
}
export class G {
  constructor(name,o){Object.assign(this,{name,pos:[],fv:[],fs:[],uv:[],luv:[],ch:[],charts:[],map:p=>p,smooth:35},o);}
  v(p){this.pos.push(this.map(p));return this.pos.length-1;}
  chart(w,h){this.charts.push([Math.max(w,.01),Math.max(h,.01)]);return this.charts.length-1;}
  face(ids,uv,luv,c){for(let i=0;i<ids.length;i++){this.fv.push(ids[i]);this.uv.push(uv[i][0],uv[i][1]);this.luv.push(luv[i][0],luv[i][1]);}this.fs.push(ids.length);this.ch.push(c);}
  // rows[i][j] points. closeJ joins the last column to the first.
  grid(rows,o={}){
    const n=rows.length,m=rows[0].length,id=rows.map(r=>r.map(p=>this.v(p)));
    const U=[0],V=[0],mj=o.closeJ?m:m-1,ni=o.closeI?n:n-1;
    const mid=rows[n>>1];
    for(let i=1;i<=ni;i++){let s=0;for(let j=0;j<m;j++)s=Math.max(s,dist(rows[i%n][j],rows[i-1][j]));U.push(U[i-1]+s);}
    for(let j=1;j<=mj;j++){let s=0;for(const r of rows)s=Math.max(s,dist(r[j%m],r[j-1]));V.push(V[j-1]+s);}
    const c=this.chart(U[ni],V[mj]),sw=V[mj]>U[ni]; // texture runs along the longer side
    for(let i=0;i<ni;i++)for(let j=0;j<mj;j++){
      const a=id[i][j],b=id[(i+1)%n][j],d=id[(i+1)%n][(j+1)%m],e=id[i][(j+1)%m];
      let q=[a,b,d,e],w=[[U[i],V[j]],[U[i+1],V[j]],[U[i+1],V[j+1]],[U[i],V[j+1]]];
      const P=q.map(k=>this.pos[k]);
      const keep=[];for(let k=0;k<4;k++)if(dist(P[k],P[(k+3)%4])>1e-7)keep.push(k);
      if(keep.length<3)continue;
      q=keep.map(k=>q[k]);w=keep.map(k=>w[k]);
      if(o.flip){q.reverse();w.reverse();}
      this.face(q,sw?w.map(t=>[t[1],t[0]]):w,w,c);
    }
    return this;
  }
  // grid with its own first UV set. uvf(i,j) -> [u,v] in texture units, use tex:1
  gridUV(rows,uvf,flip,o={}){const k0=this.fv.length,at=new Map(),b=this.pos.length,m=rows[0].length;this.grid(rows,{flip,...o});
    // closed rows repeat the first point themselves, so vertex order equals row order
    for(let k=k0;k<this.fv.length;k++){const q=this.fv[k]-b,t=uvf(Math.floor(q/m),q%m);this.uv[2*k]=t[0];this.uv[2*k+1]=t[1];}return this;}
  poly(pts,o={}){ // one planar convex or concave face
    let p=pts.slice();if(o.flip)p.reverse();
    const a=p[0];let e=sub(p[1],a);let L=len(e);e=e.map(t=>t/L);
    let nrm=[0,0,0];for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length];nrm[0]+=(q[1]-r[1])*(q[2]+r[2]);nrm[1]+=(q[2]-r[2])*(q[0]+r[0]);nrm[2]+=(q[0]-r[0])*(q[1]+r[1]);}
    L=len(nrm)||1;nrm=nrm.map(t=>t/L);
    const f=[nrm[1]*e[2]-nrm[2]*e[1],nrm[2]*e[0]-nrm[0]*e[2],nrm[0]*e[1]-nrm[1]*e[0]];
    const w=p.map(q=>{const d=sub(q,a);return [d[0]*e[0]+d[1]*e[1]+d[2]*e[2],d[0]*f[0]+d[1]*f[1]+d[2]*f[2]];});
    const x0=Math.min(...w.map(t=>t[0])),y0=Math.min(...w.map(t=>t[1]));w.forEach(t=>{t[0]-=x0;t[1]-=y0;});
    const c=this.chart(Math.max(...w.map(t=>t[0])),Math.max(...w.map(t=>t[1])));
    const W=this.charts[c];this.face(p.map(q=>this.v(q)),W[1]>W[0]*1.2?w.map(t=>[t[1],t[0]]):w,w,c);return this;
  }
  // flat region with holes, cut in trapezoids so it can follow sheer and camber. f(a,b) -> point
  region(loops,f,o={}){
    const sa=o.sa||4,sb=o.sb||4,E=[],A=new Set();
    let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
    for(const l of loops)for(let i=0;i<l.length;i++){const p=l[i],q=l[(i+1)%l.length];A.add(+p[0].toFixed(5));a0=Math.min(a0,p[0]);a1=Math.max(a1,p[0]);b0=Math.min(b0,p[1]);b1=Math.max(b1,p[1]);if(Math.abs(p[0]-q[0])>1e-6)E.push(p[0]<q[0]?[p,q]:[q,p]);}
    for(let a=Math.ceil(a0/sa)*sa;a<a1;a+=sa)A.add(+a.toFixed(5));
    const S=[...A].sort((x,y)=>x-y),c=this.chart(a1-a0,b1-b0),cache=new Map();
    const at=(e,a)=>lerp(e[0][1],e[1][1],(a-e[0][0])/(e[1][0]-e[0][0]));
    const vid=(a,b)=>{const k=a.toFixed(4)+','+b.toFixed(4);if(!cache.has(k))cache.set(k,this.v(f(a,b)));return cache.get(k);};
    for(let i=0;i+1<S.length;i++){const l=S[i],r=S[i+1],m=(l+r)/2;if(r-l<1e-4)continue;
      const X=E.filter(e=>e[0][0]<m&&e[1][0]>m).sort((e,g)=>at(e,m)-at(g,m));
      for(let k=0;k+1<X.length;k+=2){const lo=X[k],hi=X[k+1];
        const c0=[at(lo,l),at(lo,r)],c1=[at(hi,l),at(hi,r)],cuts=[c0];
        for(let b=Math.ceil(Math.max(...c0)/sb+1e-6)*sb;b<Math.min(...c1)-1e-6;b+=sb)cuts.push([b,b]);
        cuts.push(c1);
        for(let q=0;q+1<cuts.length;q++){const u=cuts[q],w=cuts[q+1];
          let P=[[l,u[0]],[r,u[1]],[r,w[1]],[l,w[0]]].filter((p,j,a)=>{const z=a[(j+3)%4];return Math.hypot(p[0]-z[0],p[1]-z[1])>1e-5;});
          if(P.length<3)continue;if(o.flip)P.reverse();
          const w2=P.map(p=>[p[0]-a0,p[1]-b0]);
          this.face(P.map(p=>vid(p[0],p[1])),o.swap?w2.map(t=>[t[1],t[0]]):w2,w2,c);
        }}}
    return this;
  }
  box(u0,u1,y0,y1,h0,h1){
    const P=(a,b,c)=>[a,b,c];
    this.poly([P(u0,y0,h1),P(u1,y0,h1),P(u1,y1,h1),P(u0,y1,h1)]);this.poly([P(u0,y1,h0),P(u1,y1,h0),P(u1,y0,h0),P(u0,y0,h0)]);
    this.poly([P(u0,y0,h0),P(u1,y0,h0),P(u1,y0,h1),P(u0,y0,h1)]);this.poly([P(u1,y1,h0),P(u0,y1,h0),P(u0,y1,h1),P(u1,y1,h1)]);
    this.poly([P(u1,y0,h0),P(u1,y1,h0),P(u1,y1,h1),P(u1,y0,h1)]);this.poly([P(u0,y1,h0),P(u0,y0,h0),P(u0,y0,h1),P(u0,y1,h1)]);return this;
  }
  // closed profile [(side, up)] carried along a 3D path, sections stay vertical, mitred in plan
  sweep(path,prof,o={}){
    const n=path.length,R=[];
    for(let i=0;i<n;i++){
      const a=o.closed?path[(i+n-1)%n]:path[Math.max(0,i-1)],b=path[i],c=o.closed?path[(i+1)%n]:path[Math.min(n-1,i+1)];
      let d1=[b[0]-a[0],b[1]-a[1]],d2=[c[0]-b[0],c[1]-b[1]];const l1=Math.hypot(...d1),l2=Math.hypot(...d2);
      d1=l1>1e-7?d1.map(t=>t/l1):d2.map(t=>t/l2);d2=l2>1e-7?d2.map(t=>t/l2):d1;
      let nx=-(d1[1]+d2[1]),ny=d1[0]+d2[0];const L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;
      const s=1/Math.max(.35,nx*-d1[1]+ny*d1[0]);
      R.push(prof.map(q=>[b[0]+nx*q[0]*s,b[1]+ny*q[0]*s,b[2]+q[1]]));
    }
    const f0=this.fs.length;this.grid(R,{closeJ:!o.open,closeI:o.closed});
    if(!o.closed&&!o.open&&!o.nocap){this.poly(R[0],{flip:true});this.poly(R[n-1]);}
    return o.open?this:this.orient(f0);
  }
  tube(path,r,k=4,o={}){ // free curve, k sided. frame from a fixed normal
    const N=o.normal||[0,0,1],n=path.length,R=[];
    for(let i=0;i<n;i++){let t=sub(path[Math.min(n-1,i+1)],path[Math.max(0,i-1)]);const L=len(t)||1;t=t.map(x=>x/L);
      let s=[t[1]*N[2]-t[2]*N[1],t[2]*N[0]-t[0]*N[2],t[0]*N[1]-t[1]*N[0]];const l=len(s)||1;s=s.map(x=>x/l);
      const w=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],q=typeof r==='function'?r(i/(n-1)):r;
      R.push(Array.from({length:k},(_,j)=>{const a=(j+.5)/k*2*Math.PI,c=Math.cos(a)*q,d=Math.sin(a)*q*(o.flat||1);return [0,1,2].map(z=>path[i][z]+s[z]*c+w[z]*d);}));}
    const f0=this.fs.length;this.grid(R,{closeJ:true});this.poly(R[0]);this.poly(R[n-1],{flip:true});return this.orient(f0);
  }
  lathe(prof,c=[0,0,0],k=16,o={}){ // prof [(r,h)] bottom to top
    const R=prof.map(q=>Array.from({length:k},(_,j)=>{const a=j/k*2*Math.PI,f=o.mod?o.mod(a,q[1],q[0]):1;return [c[0]+Math.cos(a)*q[0]*f*(o.ax||1),c[1]+Math.sin(a)*q[0]*f*(o.ay||1),c[2]+q[1]];}));
    return this.grid(R,{closeJ:true,flip:true});
  }
  ball(c,r,k=8,m=5){const R=[];for(let i=0;i<=m;i++){const t=i/m*Math.PI;R.push(Array.from({length:k},(_,j)=>{const a=j/k*2*Math.PI;return [c[0]+r[0]*Math.sin(t)*Math.cos(a),c[1]+r[1]*Math.sin(t)*Math.sin(a),c[2]-r[2]*Math.cos(t)];}));}return this.grid(R,{closeJ:true,flip:true});}
  // moulded frame: loop in 2D, profile [(inset, out)], f(a,b,out)
  ring(loop,prof,f,o={}){
    const n=loop.length;let area=0;for(let i=0;i<n;i++){const p=loop[i],q=loop[(i+1)%n];area+=p[0]*q[1]-p[1]*q[0];}const sg=area>0?1:-1;
    const nr=loop.map((p,i)=>{const a=loop[(i+n-1)%n],c=loop[(i+1)%n];let d=[p[0]-a[0],p[1]-a[1]],e=[c[0]-p[0],c[1]-p[1]];const l=Math.hypot(...d),m=Math.hypot(...e);d=d.map(t=>t/l);e=e.map(t=>t/m);let x=-(d[1]+e[1]),y=d[0]+e[0];const L=Math.hypot(x,y);x/=L;y/=L;const s=sg/Math.max(.3,-x*d[1]+y*d[0]);return [x*s,y*s];});
    const R=prof.map(q=>loop.map((p,i)=>f(p[0]+nr[i][0]*q[0],p[1]+nr[i][1]*q[0],q[1])));
    return this.grid(R,{closeJ:true,flip:(sg<0)!==!!o.flip});
  }
  // make faces from f0 on point away from ref (default: their centroid)
  orient(f0,ref){
    let k=0;for(let i=0;i<f0;i++)k+=this.fs[i];const k0=k;
    if(!ref){ref=[0,0,0];let n=0;for(let i=k;i<this.fv.length;i++){const p=this.pos[this.fv[i]];ref[0]+=p[0];ref[1]+=p[1];ref[2]+=p[2];n++;}ref=ref.map(t=>t/n);}
    let vol=0;
    for(let i=f0;i<this.fs.length;i++){const n=this.fs[i];for(let j=1;j+1<n;j++){const [a,b,c]=[0,j,j+1].map(q=>sub(this.pos[this.fv[k+q]],ref));vol+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);}k+=n;}
    if(vol<0)this.flipFrom(f0,k0);return this;
  }
  flipFrom(f0,k){
    for(let i=f0;i<this.fs.length;i++){const n=this.fs[i];for(let a=0,b=n-1;a<b;a++,b--){const x=k+a,y=k+b;[this.fv[x],this.fv[y]]=[this.fv[y],this.fv[x]];for(const w of[this.uv,this.luv])for(const c of[0,1])[w[2*x+c],w[2*y+c]]=[w[2*y+c],w[2*x+c]];}k+=n;}
  }
  // make faces from f0 on look along direction n
  face_to(f0,n){let k=0;for(let i=0;i<f0;i++)k+=this.fs[i];let s=0,q=k;for(let i=f0;i<this.fs.length;i++){const m=this.fs[i];const a=this.pos[this.fv[q]];for(let j=1;j+1<m;j++){const b=sub(this.pos[this.fv[q+j]],a),c=sub(this.pos[this.fv[q+j+1]],a);s+=(b[1]*c[2]-b[2]*c[1])*n[0]+(b[2]*c[0]-b[0]*c[2])*n[1]+(b[0]*c[1]-b[1]*c[0])*n[2];}q+=m;}if(s<0)this.flipFrom(f0,k);return this;}
  // vertical board along a path, with its own bottom and top per point
  band(path,lo,hi,w){const n=path.length,R=[],f0=this.fs.length;
    for(let i=0;i<n;i++){const a=path[Math.max(0,i-1)],c=path[Math.min(n-1,i+1)];let x=-(c[1]-a[1]),y=c[0]-a[0];const L=Math.hypot(x,y)||1;x*=w/2/L;y*=w/2/L;const p=path[i],l=lo(i,p),h=hi(i,p);R.push([[p[0]-x,p[1]-y,l],[p[0]+x,p[1]+y,l],[p[0]+x,p[1]+y,h],[p[0]-x,p[1]-y,h]]);}
    this.grid(R,{closeJ:true});this.poly(R[0]);this.poly(R[n-1],{flip:true});return this.orient(f0);}
  tris(){let t=0;for(const n of this.fs)t+=n-2;return t;}
}
export const rect=(a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
export function arch(a0,a1,b0,b1,rise,n=10){const p=[[a0,b0],[a1,b0]],c=(a0+a1)/2,w=(a1-a0)/2,s=b1-rise;for(let i=0;i<=n;i++){const t=i/n*Math.PI;p.push([c+w*Math.cos(t),s+rise*Math.sin(t)]);}return p;}
// shelf packing of every chart of a zone in the unit square
export function packZone(list,margin=.12){
  const all=[];for(const g of list)g.charts.forEach((c,i)=>{const r=c[1]>c[0];all.push({g,i,r,w:Math.max(...c)+margin,h:Math.min(...c)+margin});});
  all.sort((a,b)=>b.h-a.h||b.w-a.w);
  let area=0,wmax=0;for(const a of all){area+=a.w*a.h;wmax=Math.max(wmax,a.w);}
  let S=Math.max(wmax,Math.sqrt(area)*1.02),ok=false;
  while(!ok){const sh=[];let top=0;ok=true;
    for(const a of all){let s=sh.find(t=>t.x+a.w<=S&&a.h<=t.h);if(!s){s={x:0,y:top,h:a.h};top+=a.h;sh.push(s);if(top>S){ok=false;break;}}a.x=s.x;a.y=s.y;s.x+=a.w;}
    if(!ok)S*=1.03;}
  for(const g of list)g.place=[];
  for(const a of all)a.g.place[a.i]=[a.x+margin/2,a.y+margin/2,a.r];
  for(const g of list){const o=new Float32Array(g.luv.length);let k=0;g.fs.forEach((n,f)=>{const q=g.place[g.ch[f]];for(let j=0;j<n;j++,k+=2){const a=g.luv[k],b=g.luv[k+1];o[k]=(q[0]+(q[2]?b:a))/S;o[k+1]=(q[1]+(q[2]?a:b))/S;}});g.uv1=o;}
  return {side_ft:S,charts:all.length,fill:area/(S*S)};
}
export async function upload(g,mats,coll){
  const me=D.meshes.new(g.name),ob=D.objects.new(g.name,me);coll.objects.link(ob);me.materials.append(mats[g.mat]);
  const P=new Float32Array(g.pos.length*3);g.pos.forEach((p,i)=>{P[3*i]=p[0]*FT;P[3*i+1]=p[1]*FT;P[3*i+2]=p[2]*FT;});
  const s=1/(g.tex||4),uv=new Float32Array(g.uv.length);for(let i=0;i<uv.length;i++)uv[i]=g.uv[i]*s;
  await bulk.mesh_upload({object:ob.name,positions:P,face_vertices:new Int32Array(g.fv),face_sizes:new Int32Array(g.fs),uvs:uv,smooth:!!g.smooth});
  if(g.smooth)ob.data.set_sharp_from_angle({angle:g.smooth*Math.PI/180});
  if(g.uv1){const l=ob.data.uv_layers.new({name:'Lightmap',do_init:false});l.data.foreach_set('uv',g.uv1);ob.data.uv_layers.active_index=0;}
  tag(ob,g);return ob;
}
export function tag(ob,g){ob['conf']=g.conf;ob['src']=g.src;ob['label']=g.label||g.name;}
