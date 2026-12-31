// SPDX-License-Identifier: GPL-3.0-or-later
// Views of the live scene: Rau camera, the other Olympic cameras, plan and checks. Previews only.
import bpy from 'bpy';import {Matrix} from 'mathutils';import {deckLaw,FT} from './lib/geo.js';
const D=bpy.data,C=bpy.context,J=p=>JSON.parse(fs.read(p)),K=J('src/stair/dims.json'),zl=deckLaw(J('records/datum.json')),P=J('parts/stair-cameras.json').params,NM=J('parts/stair-names.json');
const map=p=>[(K.X0+p[0])*FT,p[1]*FT,(zl('A',K.X0+p[0],p[1])+p[2])*FT],sl=zl('A',K.X0+10,0)-zl('A',K.X0+9,0);
const S=C.scene;S.render.engine='BLENDER_EEVEE';S.eevee.taa_render_samples=16;S.view_settings.view_transform='AgX';S.view_settings.exposure=0;
if(!S.world){S.world=D.worlds.new('w');}S.world.use_nodes=true;{let b=S.world.node_tree.nodes.get('Background');if(!b){b=S.world.node_tree.nodes.new('ShaderNodeBackground');const o=S.world.node_tree.nodes.new('ShaderNodeOutputWorld');S.world.node_tree.links.new(b.outputs[0],o.inputs[0]);}b.inputs[0].default_value=[.75,.82,.9,1];b.inputs[1].default_value=.5;}
for(const o of Array.from(D.objects))if(o.name.startsWith('RL_'))D.objects.remove(o);
const light=(p,e,r,t='POINT')=>{const l=D.lights.new('RL_',t);l.energy=e;if(t==='POINT')l.shadow_soft_size=r;const o=D.objects.new('RL_l',l);S.collection.objects.link(o);o.location=p;return o;};
{const o=light(map([7,0,19.2]),900,0,'AREA');o.data.shape='ELLIPSE';o.data.size=6.5;o.data.size_y=5.6;
 for(const h of[7,-2,-11,-20])for(const [u,y] of[[14,-18],[14,18],[0,-18],[0,18],[20,0]])light(map([u,y,h]),h>5?60:70,.4);
 for(const y of[-19,0,19])light(map([10,y,16.2]),70,.4);
 const s=light([0,0,50],2.5,0,'SUN');s.rotation_euler=[.6,.3,0];s.data.angle=.05;}
function cam(n,W,H,x0=0,y0=0){const c=D.cameras.new('RL_'+n),o=D.objects.new('RL_'+n,c);S.collection.objects.link(o);const q=k=>P[n+'.'+k],y=q('yaw'),p=q('pitch'),r=q('roll');
 let F=[-Math.cos(y)*Math.cos(p),Math.sin(y)*Math.cos(p),Math.sin(p)],R=[Math.sin(y),Math.cos(y),0];F[2]+=sl*F[0];R[2]+=sl*R[0];
 const nm=v=>{const l=Math.hypot(...v);return v.map(t=>t/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];F=nm(F);R=nm(R);let U=nm(cr(R,F));
 const co=Math.cos(r*ROLL),s=Math.sin(r*ROLL),R2=R.map((v,i)=>v*co+U[i]*s),U2=U.map((v,i)=>v*co-R[i]*s),L=map([q('x')/2,q('y')/2,q('z')/2]);
 o.matrix_world=Matrix([[R2[0],U2[0],-F[0],L[0]],[R2[1],U2[1],-F[1],L[1]],[R2[2],U2[2],-F[2],L[2]],[0,0,0,1]]);C.view_layer.update();
 c.sensor_fit='HORIZONTAL';c.sensor_width=36;c.lens=q('f')/W*36;c.shift_x=(x0+W/2-q('cx'))/W;c.shift_y=(q('cy')-y0-H/2)/W;c.clip_start=.05;c.clip_end=300;return o.name;}
const ROLL=1,out={};
const want=(params.views||'rau,stA,ofs,plan').split(',');
const R=async(n,camera,w,h,o={})=>{const r=await ba.render.frame({path:params.root+'/renders/stair/'+n+'.png',camera,width:w,height:h,file_format:'PNG',attach:'none',...o});out[n]=r.stats?.mean_luma;};
if(want.includes('rau'))await R('rau',cam('rau',3888,3183),1550,1269);
if(want.includes('ofs'))await R('ofs',cam('ofs',1385,1067),1385,1067);
if(want.includes('stA'))await R('stA',cam('stA',960,745),960,745);
const ortho=async(n,u0,u1,y0,y1,h,depth,pre)=>{const c=D.cameras.new('RL_'+n),o=D.objects.new('RL_'+n,c);S.collection.objects.link(o);c.type='ORTHO';const Lx=(u1-u0)*FT,Ly=(y1-y0)*FT;c.ortho_scale=Math.max(Lx,Ly);const m=map([(u0+u1)/2,0,h]);
  // same way up as the plates: bow to the right, port at the top
  o.location=[m[0],(y0+y1)/2*FT,m[2]];o.rotation_euler=[0,0,Math.PI];c.clip_start=.001;c.clip_end=depth*FT;await R(n,o.name,Math.round(Lx/Math.max(Lx,Ly)*1400),Math.round(Ly/Math.max(Lx,Ly)*1400),pre?{preset:pre}:{});};
// close-ups at full photo resolution, same camera as the Rau photograph
if(want.includes('crops'))for(const [n,[x,y,w,h]] of Object.entries(J('src/stair/crops.json')).filter(q=>!params.crops||params.crops.split(',').includes(q[0])))await R('crop/'+n,cam('rau',w,h,x,y),w,h);
if(want.includes('plan')){await ortho('plan-A',-24.6,35.4,-50,50,4.2,9);await ortho('plan-boat',-24.6,35.4,-50,50,13.5,30);}
const V={ddfoot:[[27,6,-23.5],[6,-1,-25.5]],lobB:[[-15,8,-4],[-23,-3,-7]],seatb:[[14,14,14.5],[-1,26,11.5]],floorA:[[24,-13,7],[10,-2,0]],lift:[[-22.5,3,5.5],[-13,0,4]],foot:[[16,-6,5.6],[4,3,4]],out:[[42,40,15],[5,24,13]],outp:[[44,-40,15],[18,-22,13]],roof:[[60,-60,45],[8,0,15]],bc:[[21,-9,-12.5],[0,3,-13]],dd:[[30,-16,-22.5],[0,3,-23]],clock:[[2,0,12],[-6,0,12]],under:[[16,17,5.5],[0,5,3]],girl:[[17.5,4,5.2],[10,0,5.4]],pan:[[9,-1.5,4.6],[4,-7,3.6]],iron:[[3.8,-3,15],[7,-10,12]],cherub:[[14,2,5.6],[10,0,5.6]],dome:[[14,4,11],[4,-3,21]]};
for(const n of want)if(V[n]){const [a,b]=V[n].map(map);await R(n,undefined,1200,800,{view:{location:a,target:b,lens:params.lens||24,clip_start:.05}});}
return out;
