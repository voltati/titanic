// SPDX-License-Identifier: GPL-3.0-or-later
// The nominal bore is a polygon in ship feet. Crossing the plate adds vertices
// on the shell, so the complete boundary can contain more than the given list.
export function checkBores(OP,skel){
  const cuts=OP.filter(o=>o.xyz_ft&&o.owner==='hull'), ids=new Map(), pts=[], edges=new Map();
  const id=p=>{
    const k=p.map(v=>Math.round(v*10000)).join('/');
    if(!ids.has(k)){ids.set(k,pts.length);pts.push(p)}
    return ids.get(k)
  };
  for(const [zone,nodes] of skel) if(/^hull-S[01]-[CDE]$/.test(zone)) for(const n of nodes)
    if(n.name.endsWith('-shell')) for(const p of Object.values(n.mesh.parts)){
      const I=[];
      for(let i=0;i<p.pos.length;i+=3)I.push(id(p.pos.slice(i,i+3)));
      for(let i=0;i<p.idx.length;i++){
        const a=I[p.idx[i]],b=I[p.idx[i%3===2?i-2:i+1]],k=Math.min(a,b)*1000000+Math.max(a,b);
        edges.set(k,(edges.get(k)||0)+1);
      }
    }
  const graph=new Map();
  function link(a,b){if(!graph.has(a))graph.set(a,[]);graph.get(a).push(b)}
  for(const [k,count] of edges) if(count===1){
    const a=Math.floor(k/1000000),b=k%1000000;link(a,b);link(b,a)
  }
  const bad=[];
  for(const o of cuts){
    const side=o.side==='port'?-1:o.side==='starboard'?1:0;
    const find=([x,y,z])=>Array.from(graph.keys()).find(i=>{
      const p=pts[i];return Math.abs(p[0]-x)<.003&&Math.abs(p[2]-z)<.003&&(!side||Math.sign(p[1])===side)&&(!side?Math.abs(p[1]-y)<.003:true)
    });
    const expected=o.xyz_ft.map(find), a=expected[0], walked=new Set();
    let cur=a,last;
    while(graph.get(cur)?.length===2&&!walked.has(cur)){
      walked.add(cur); const next=graph.get(cur).find(i=>i!==last);last=cur;cur=next;
    }
    const missing=expected.filter(i=>!walked.has(i)).length;
    if(cur!==a||missing)bad.push(o.id+' ('+missing+' of '+expected.length+' absent from closed boundary)');
  }
  return {checked:cuts.length,bad}
}
// Exempt only the measured lip in seam reports. Test the actual segment
// in the plane of the opening, including split edges shared by two tiers.
export function onBore(cuts,p){
  for(const o of cuts){
    const c=o.side==='centre',i=c?1:0;
    if(!c && (Math.abs(o.x_ft-p[0])>3 || (p[1]>0)!==(o.side==='starboard'))) continue;
    if(c && p[0]>2.1)continue;
    const P=o.xyz_ft;
    for(let j=0;j<P.length;j++){
      const a=P[j],b=P[(j+1)%P.length],u=b[i]-a[i],v=b[2]-a[2];
      const f=Math.max(0,Math.min(1,((p[i]-a[i])*u+(p[2]-a[2])*v)/(u*u+v*v)));
      if(Math.hypot(p[i]-a[i]-f*u,p[2]-a[2]-f*v)<.012)return true;
    }
  }
  return false
}
