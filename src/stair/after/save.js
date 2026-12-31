// SPDX-License-Identifier: GPL-3.0-or-later
for(const k of ['full','light','col'])for(const list of Object.values(names[k]))for(const n of list){
 const ob=D.objects.get(n);extra[n]={conf:ob['conf'],src:ob['src'],label:ob['label'],...extra[n]};
 if(k!=='full'&&!Object.values(names.full).some(a=>a.includes(n))){ob.hide_render=true;ob.hide_viewport=true;}
}
fs.write('parts/stair/after/state.json',JSON.stringify({names,extra,decks,stats,links:LINKS,routes,docs,lights:LIGHTS.map(met)}));
await ba.session.save({path:params.root+'/parts/stair-after.blend'});
return {objects:D.objects.length,stats};
