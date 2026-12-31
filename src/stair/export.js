// SPDX-License-Identifier: GPL-3.0-or-later
// Exports each zone as full, light and collision GLB, then the walk route and the manifest. The manifest goes last.
import bpy from 'bpy';import {deckLaw,FT} from './lib/geo.js';
const D=bpy.data,J=p=>JSON.parse(fs.read(p)),K=J('src/stair/dims.json'),N=J('parts/stair-names.json'),zl=deckLaw(J('records/datum.json'));
const map=p=>[(K.X0+p[0])*FT,p[1]*FT,(zl('A',K.X0+p[0],p[1])+p[2])*FT].map(v=>+v.toFixed(3)),rep={};
const hD=(u,y)=>zl('D',K.X0+u,y)-zl('A',K.X0+u,y),L=N.lvl;
const zones=[];
const deck={'stair-boat':'boat','stair-A':'A','stair-BC':'B','stair-D':'D','stair-lifts':'D','ext-boat':'boat'};
const nb={'stair-boat':['stair-A','ext-boat'],'stair-A':['stair-boat','stair-BC','stair-lifts','adeck-corridor'],'stair-BC':['stair-A','stair-D','stair-lifts'],'stair-D':['stair-BC','stair-lifts','ddeck-reception','ddeck-entrance'],'stair-lifts':['stair-A','stair-BC','stair-D'],'ext-boat':['stair-boat']};
for(const z in deck){const f=z==='ext-boat'?'stair-ext-boat':z,e={id:z,deck:deck[z],neighbours:nb[z]};
  for(const [k,s] of[['full','full'],['light','light'],['collision','col']]){
    const ns=N.names[s][z]||[],was=[];
    for(const n of ns){const o=D.objects.get(n);was.push([o,o.hide_render,o.hide_viewport]);o.hide_render=false;o.hide_viewport=false;}
    bpy.context.view_layer.update();
    const r=await ba.export.glb({path:params.root+'/parts/stair/raw/'+f+'-'+k+'.glb',objects:ns});
    for(const [o,a,b] of was){o.hide_render=a;o.hide_viewport=b;}
    rep[f+'-'+k]={tris:r.triangles,kB:Math.round(r.bytes/1024),objects:r.objects,degenerate:r.degenerate_tris,open_edges:r.non_manifold_edges};
    e[k]=f+'-'+k+'.glb';
    if(k==='full'){const b=r.bounds_yup,a=b.min||b[0],c=b.max||b[1];e.bounds=[[a[0],-c[2],a[1]],[c[0],-a[2],c[1]]].map(v=>v.map(t=>+t.toFixed(3)));
    // the shaft and the stair to E hang below D deck; the viewer counts a lift stop as built when a zone reaches it
    if(z==='stair-D')e.bounds[0][2]=+((zl('D',K.X0+8,0)-2)*FT).toFixed(3);}
  }
  zones.push(e);}
// down on the port side, back up on the starboard side. Foot positions
const R=[],p=(u,y,h)=>R.push(map([u,y,typeof h==='function'?h(u,y):h])),S=[['A',L.boat,L.A,6],['B',L.A,L.B,6],['C',L.B,L.C,6],['D',L.C,hD,7]];
p(31,-25.8,L.boat);p(23.2,-25.8,L.boat);p(23.2,-19,L.boat);
const nS={A:7,B:6,C:6,D:7},sp={A:.5,B:.5,C:.5,D:(L.C-hD(K.D.ref_u,0))/(K.D.nM+K.D.nS)},ft=d=>d==='D'?14.6:13;
for(const [d,hi,lo] of S){p(8,-14,hi);p(-2.85,-13,hi);p(-2.85,-3,hi-nS[d]*sp[d]);p(-.6,-2.5,hi-nS[d]*sp[d]);p(ft(d),-2.5,lo);p(ft(d),-14,lo);}
for(const [d,hi,lo] of S.slice().reverse()){p(ft(d),14,lo);p(ft(d),2.5,lo);p(-.6,2.5,hi-nS[d]*sp[d]);p(-2.85,3,hi-nS[d]*sp[d]);p(-2.85,13,hi);p(8,14,hi);}
p(23.2,19,L.boat);p(23.2,25,L.boat);p(23.2,32,L.boat);
fs.write('parts/stair-route.json',JSON.stringify(R));
const at=(d,n,u,y,h)=>[d,n,...map([u,y,typeof h==='function'?h(u,y):h])];
const X=u=>+((K.X0+u)*FT).toFixed(3),Y=y=>+(y*FT).toFixed(3),cz=(u,h)=>+((zl('A',K.X0+u,0)+h)*FT).toFixed(3);
const box=(u0,u1,y,h)=>[X(u0),Y(-y),X(u1),Y(y),cz(8,h)];
const man={mock:false,note:'Test zone. ext-boat is temporary until the hull thread delivers its Boat Deck.',lights:N.lights,
 deckLevels:{boat:cz(8,L.boat),A:cz(8,0),B:cz(8,L.B),C:cz(8,L.C),D:+(zl('D',K.X0+8,0)*FT).toFixed(3)},zones,
 places:[at('boat','Open Boat Deck, port side',31,-36,L.boat),at('boat','Open Boat Deck, starboard side',31,36,L.boat),at('boat','Boat Deck entrance hall',22,-18,L.boat),at('A','Foot of the Grand Staircase, A deck',17,-4,0),at('A','A deck lifts',-18,0,0),at('B','B deck landing',17,-4,L.B),at('C','C deck landing',17,-4,L.C),at('D','D deck, foot of the staircase',17,-4,hD)],
 links:N.links,plans:{'PLAN-BOAT':box(-13,47,46,L.boat+4),'PLAN-A':box(-24,26,28.5,4),'PLAN-B':box(-24,26,28.5,L.B+4),'PLAN-C':box(-24,27,32.5,L.C+4),'PLAN-D':box(-25,33,44.5,-28.4+4)}};
// Baku's exporter drops custom properties. finish.py puts them back as node extras and then writes the manifest
const ex={};for(const o of D.objects)if(o.type==='MESH'&&(o['conf']||o['door'])){const e={};for(const k of['conf','src','label','type_conf','door','swing','width','lift','gate','stop'])if(o[k]!==undefined&&o[k]!==null)e[k]=o[k];ex[o.name]=e;}
fs.write('parts/stair-extras.json',JSON.stringify(ex));fs.write('parts/stair-manifest.json',JSON.stringify(man,null,1));
return rep;
