// SPDX-License-Identifier: GPL-3.0-or-later
// Normal test of the critique: triangles whose mean vertex normal points away from the side they face (dot below -0.2), over the full meshes
import bpy from 'bpy';const D=bpy.data,N=JSON.parse(fs.read('parts/stair-names.json')).names,seen={},out=[];let tris=0,badN=0,zero=0;
for(const z in N.full)for(const n of N.full[z]){const o=D.objects.get(n),m=o.data;if(seen[m.name])continue;seen[m.name]=1;m.calc_loop_triangles();const nt=m.loop_triangles.length,nl=m.loops.length;
 const tl=new Int32Array(nt*3),cn=new Float32Array(nl*3),tn=new Float32Array(nt*3),ar=new Float32Array(nt);m.loop_triangles.foreach_get('loops',tl);m.corner_normals.foreach_get('vector',cn);m.loop_triangles.foreach_get('normal',tn);m.loop_triangles.foreach_get('area',ar);
 let b=0;for(let t=0;t<nt;t++){if(ar[t]<1e-9){zero++;continue;}let d=0;for(let c=0;c<3;c++)for(let k=0;k<3;k++)d+=cn[tl[t*3+c]*3+k]*tn[t*3+k]/3;if(d<-.2)b++;}
 tris+=nt;badN+=b;if(b)out.push([b,nt,o['label'],n]);}
out.sort((a,b)=>b[0]-a[0]);return {meshes:Object.keys(seen).length,tris,bad:badN,tiny:zero,worst:out.slice(0,25)};
