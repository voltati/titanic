// SPDX-License-Identifier: GPL-3.0-or-later
import bpy from 'bpy';
await ba.session.open({path:params.root+'/parts/stair-after.blend'});
const D=bpy.data,S=JSON.parse(fs.read('parts/stair/after/state.json')),zones=[],report={};
for(const [id,deck] of Object.entries(S.decks)){
 const z={id,deck,neighbours:[]};
 for(const [k,lod] of [['full','full'],['light','light'],['col','collision']]){
  const ns=S.names[k][id],os=ns.map(n=>D.objects.get(n)),old=os.map(o=>[o.hide_render,o.hide_viewport]);
  for(const o of os){o.hide_render=false;o.hide_viewport=false;}bpy.context.view_layer.update();
  z[lod]=id+'-'+lod+'.glb';const r=await ba.export.glb({path:params.root+'/parts/stair/after/raw/'+z[lod],objects:ns});
  report[z[lod]]=[r.triangles,r.bytes];os.forEach((o,i)=>{o.hide_render=old[i][0];o.hide_viewport=old[i][1];});
  if(k==='full'){const b=r.bounds_yup,a=b.min||b[0],c=b.max||b[1];z.bounds=[[a[0],-c[2],a[1]],[c[0],-a[2],c[1]]];}
 }
 zones.push(z);
}
for(const z of zones)z.neighbours=zones.filter(q=>q.id!==z.id&&q.id.split('-')[0]===z.id.split('-')[0]&&q.bounds[0][2]<z.bounds[1][2]+.35&&q.bounds[1][2]>z.bounds[0][2]-.35).map(q=>q.id);
fs.write('parts/stair/after/raw/stair-manifest.json',JSON.stringify({mock:false,zones,links:S.links,lights:S.lights},null,1));
return report;
