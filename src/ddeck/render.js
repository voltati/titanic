// SPDX-License-Identifier: GPL-3.0-or-later
// Preview views of a D deck room. params: blend (optional, opens it), views "name,...", crops file. EEVEE, no Cycles
import bpy from 'bpy';import {Matrix} from 'mathutils';import {FT,map,S,zD,J,hC} from './ddeck/common.js';
if(params.blend)await ba.session.open({path:params.root+'/'+params.blend});
const D=bpy.data,C=bpy.context,P={...J('parts/ddeck/rau-cam-model.json'),...J('parts/ddeck/walker-cam.json')},out={};
const Q=C.scene;Q.render.engine='BLENDER_EEVEE';Q.eevee.taa_render_samples=16;Q.view_settings.view_transform='AgX';Q.view_settings.exposure=params.exposure??0;
if(!Q.world)Q.world=D.worlds.new('w');Q.world.use_nodes=true;{const t=Q.world.node_tree;let b=t.nodes.get('Background');if(!b){b=t.nodes.new('ShaderNodeBackground');const o=t.nodes.new('ShaderNodeOutputWorld');t.links.new(b.outputs[0],o.inputs[0]);}b.inputs[0].default_value=[1,.95,.86,1];b.inputs[1].default_value=params.world??.18;}
for(const o of Array.from(D.objects))if(o.name.startsWith('RL_'))D.objects.remove(o);
const x0=params.x0??314,x1=params.x1??368;
for(let x=x0+7;x<x1;x+=(x1-x0)/4)for(const y of[-37,-22,-4,14,30,42]){if(params.skipc&&Math.abs(y)<8&&x>params.skipc)continue;const l=D.lights.new('RL_','POINT');l.energy=params.power??75;l.color=[1,.9,.76];l.shadow_soft_size=.5;const o=D.objects.new('RL_l',l);Q.collection.objects.link(o);o.location=map([x,y,7.6]).map(v=>v*FT);}
const nm=v=>{const l=Math.hypot(...v);return v.map(t=>t/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function cam(c,W,H,px=0,py=0){const q=k=>P[c+'.'+k],r_=Math.PI/180,h=q('h')*r_,p=q('pitch')*r_,ro=q('roll')*r_,sl=zD(q('x')+.5,0)-zD(q('x')-.5,0),K=D.cameras.new('RL_c'),o=D.objects.new('RL_c',K);Q.collection.objects.link(o);
 let F=[-Math.cos(h)*Math.cos(p),-Math.sin(h)*Math.cos(p),Math.sin(p)],R=[-Math.sin(h),Math.cos(h),0];F[2]+=sl*F[0];R[2]+=sl*R[0];F=nm(F);R=nm(R);const U=nm(cr(R,F)),co=Math.cos(ro),s=Math.sin(ro),R2=R.map((v,i)=>v*co+U[i]*s),U2=U.map((v,i)=>v*co-R[i]*s),L=map([q('x'),q('y'),q('z')]).map(v=>v*FT);
 o.matrix_world=Matrix([[R2[0],U2[0],-F[0],L[0]],[R2[1],U2[1],-F[1],L[1]],[R2[2],U2[2],-F[2],L[2]],[0,0,0,1]]);C.view_layer.update();
 K.sensor_fit='HORIZONTAL';K.sensor_width=36;K.lens=q('f')/W*36;K.shift_x=(px+W/2-q('cx'))/W;K.shift_y=(q('cy')-py-H/2)/W;K.clip_start=.05;K.clip_end=200;return o.name;}
const go=async(n,camera,w,h,o={})=>{const r=await ba.render.frame({path:params.root+'/'+(params.dir||'renders/ddeck')+'/'+n+'.png',camera,width:w,height:h,file_format:'PNG',attach:'none',...o});out[n]=r.stats?.mean_luma;};
if(params.hide){const H=new RegExp(params.hide),X=J(`parts/ddeck/${params.hzone}-build.json`).extras;for(const o of Array.from(D.objects)){const e=X[o.name];if(e&&H.test(e.label))o.hide_render=true;}}
const V=J('src/ddeck/views.json');
for(const n of (params.views||'').split(',').filter(Boolean)){
 if(n==='rau'){await go('rau',cam('r',3874,2831),1500,1096);continue;}if(n==='wal'){await go('wal',cam('w',4096,3026),1500,1108);continue;}
 const [a,b,lens=22,w=1200,h=800]=V[n];const m=p=>map(p).map(v=>v*FT);await go(n,undefined,w,h,{view:{location:m(a),target:m(b),lens,clip_start:.05}});}
if(params.crops)for(const [n,[c,x,y,w,h,k=1]] of Object.entries(J('src/ddeck/crops.json')).filter(q=>params.crops==='all'||params.crops.split(',').includes(q[0])))await go('crop/'+n,cam(c,w,h,x,y),Math.round(w*k),Math.round(h*k));
return out;
