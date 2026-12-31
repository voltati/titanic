// SPDX-License-Identifier: GPL-3.0-or-later
// The metaball casting has no parametrization. Fit each face in its own padded cell.
{
 const count=m2.polygons.length,n=Math.ceil(Math.sqrt(count)),sizes=new Int32Array(count);
 m2.polygons.foreach_get('loop_total',sizes);
 const uv=new Float32Array(m2.loops.length*2);
 let k=0;
 for(let j=0;j<count;j++)for(let i=0;i<sizes[j];i++){
  const t=TAU*i/sizes[j];
  uv[k++]=(j%n+.5+.39*Math.cos(t))/n;
  uv[k++]=(Math.floor(j/n)+.5+.39*Math.sin(t))/n;
 }
 for(const name of ['UVMap','Lightmap'])m2.uv_layers.new({name,do_init:false}).data.foreach_set('uv',uv);
 m2.uv_layers.active_index=0;
}
