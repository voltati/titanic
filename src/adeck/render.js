// SPDX-License-Identifier: GPL-3.0-or-later
// Preview views of an A deck room. params: blend (optional, opens it), views "name,...", crops file. EEVEE, no Cycles
import bpy from 'bpy';import {Matrix} from 'mathutils';import {FT,map,S,zA,J} from './adeck/common.js';
if(params.blend)await ba.session.open({path:params.root+'/'+params.blend});
for(const n of (()=>{const b=J('parts/adeck/'+params.room+'-build.json');return [b.names,...Object.values(b.subs||{})].flatMap(z=>{const F=new Set(z.full);return [...z.light.filter(n=>!F.has(n)),...z.col]});})()){const o=bpy.data.objects.get(n);if(o)bpy.data.objects.remove(o);}
const D=bpy.data,C=bpy.context,P=params.cams&&params.cams!=="corridor"&&params.cams!=="verandah"?Object.assign({},...params.cams.split(',').map(n=>J('parts/adeck/'+n+'-cam.json'))):{},out={};
const Q=C.scene;Q.render.engine='BLENDER_EEVEE';Q.eevee.taa_render_samples=16;Q.view_settings.view_transform='AgX';Q.view_settings.exposure=params.exposure??0;
if(!Q.world)Q.world=D.worlds.new('w');Q.world.use_nodes=true;{const t=Q.world.node_tree;let b=t.nodes.get('Background');if(!b){b=t.nodes.new('ShaderNodeBackground');const o=t.nodes.new('ShaderNodeOutputWorld');t.links.new(b.outputs[0],o.inputs[0]);}b.inputs[0].default_value=[1,.95,.86,1];b.inputs[1].default_value=params.world??.18;}
for(const o of Array.from(D.objects))if(o.name.startsWith('RL_'))D.objects.remove(o);
for(const p of J('parts/adeck/'+params.room+'-build.json').lights){const l=D.lights.new('RL_','POINT');l.energy=params.power??110;l.color=[1,.92,.8];l.shadow_soft_size=.5;const o=D.objects.new('RL_l',l);Q.collection.objects.link(o);o.location=p;}
const nm=v=>{const l=Math.hypot(...v);return v.map(t=>t/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function cam(c,W,H,px=0,py=0){const q=k=>P[c+'.'+k],r_=Math.PI/180,h=q('h')*r_,p=q('pitch')*r_,ro=q('roll')*r_,sl=zA(q('x')+.5,0)-zA(q('x')-.5,0),K=D.cameras.new('RL_c'),o=D.objects.new('RL_c',K);Q.collection.objects.link(o);
 let F=[-Math.cos(h)*Math.cos(p),-Math.sin(h)*Math.cos(p),Math.sin(p)],R=[-Math.sin(h),Math.cos(h),0];F[2]+=sl*F[0];R[2]+=sl*R[0];F=nm(F);R=nm(R);const U=nm(cr(R,F)),co=Math.cos(ro),s=Math.sin(ro),R2=R.map((v,i)=>v*co+U[i]*s),U2=U.map((v,i)=>v*co-R[i]*s),L=map([q('x'),q('y'),q('z')]).map(v=>v*FT);
 o.matrix_world=Matrix([[R2[0],U2[0],-F[0],L[0]],[R2[1],U2[1],-F[1],L[1]],[R2[2],U2[2],-F[2],L[2]],[0,0,0,1]]);C.view_layer.update();
 K.sensor_fit='HORIZONTAL';K.sensor_width=36;K.lens=q('f')/W*36;K.shift_x=(px+W/2-q('cx'))/W;K.shift_y=(q('cy')-py-H/2)/W;K.clip_start=.05;K.clip_end=200;return o.name;}
const go=async(n,camera,w,h,o={})=>{const r=await ba.render.frame({path:params.root+'/'+(params.dir||'renders/adeck')+'/'+n+'.png',camera,width:w,height:h,file_format:'PNG',attach:'none',...o});out[n]=r.stats?.mean_luma;};
const V=J('src/adeck/views.json');
for(const n of (params.views||'').split(',').filter(Boolean)){
 if(n.startsWith('cam:')){const [,c,w,h]=n.split(':');await go('cam-'+c,cam(c,+w,+h),1500,Math.round(1500*h/w));continue;}
 const [a,b,lens=22,w=1200,h=800]=V[n];const m=p=>map(p).map(v=>v*FT);await go(n,undefined,w,h,{view:{location:m(a),target:m(b),lens,clip_start:.05}});}
if(params.crops)for(const [n,[c,x,y,w,h,k=1]] of Object.entries(J('src/adeck/crops.json')).filter(q=>params.crops==='all'||params.crops.split(',').includes(q[0])))await go('crop/'+n,cam(c,w,h,x,y),Math.round(w*k),Math.round(h*k));
return out;
