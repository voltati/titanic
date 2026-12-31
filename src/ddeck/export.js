// SPDX-License-Identifier: GPL-3.0-or-later
// params.zone: exports the open zone as full, light and collision GLB. finish.py adds the evidence and writes the manifest
const D=(await import('bpy')).default.data,all={},B0=JSON.parse(fs.read(`parts/ddeck/${params.zone}-build.json`));
for(const z of [params.zone,...(B0.subs||[])]){const B=z===params.zone?B0:JSON.parse(fs.read(`parts/ddeck/${z}-build.json`)),rep={},e={id:z};
for(const [k,s] of[['full','full'],['light','light'],['collision','col']]){const was=[];
 for(const n of B.names[s]){const o=D.objects.get(n);was.push([o,o.hide_render,o.hide_viewport]);o.hide_render=false;o.hide_viewport=false;}
 const r=await ba.export.glb({path:`${params.root}/export/ddeck/${z}-${k}.glb`,objects:B.names[s]});
 for(const [o,a,b] of was){o.hide_render=a;o.hide_viewport=b;}
 rep[k]={tris:r.triangles,kB:Math.round(r.bytes/1024),objects:r.objects,degenerate:r.degenerate_tris};e[k]=`ddeck/${z}-${k}.glb`;
 if(k==='full'){const b=r.bounds_yup,a=b.min||b[0],c=b.max||b[1];e.bounds=[[a[0],-c[2],a[1]],[c[0],-a[2],c[1]]].map(v=>v.map(t=>+t.toFixed(3)));}}
fs.write(`parts/ddeck/${z}-zone.json`,JSON.stringify(e));all[z.replace(params.zone,'')||'room']=[rep.full.tris,rep.light.tris,rep.collision.tris,rep.full.degenerate+rep.light.degenerate,rep.full.kB,rep.light.kB];}
return all;
