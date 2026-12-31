// SPDX-License-Identifier: GPL-3.0-or-later
{
 const z=lift,coll=D.collections.get(z),cage=new G('Second_lift_car',{mat:'oak',label:'Waygood passenger lift',conf:'D',src:way}),q=cage;
 const l=3,w=8/3,h=7;
 q.box(-l,l,-w,w,-.16,0);q.box(-l,-l+.11,-w,w,0,h);
 for(const e of[-1,1]){
  const y=e*(w-.065),centre=y-e*.06;q.box(-l+.11,l,y-.065,y+.065,0,h);
  q.box(l-.11,l,Math.min(e*half,y),Math.max(e*half,y),0,h);
  for(const a of [.22,2.1,2.24,6.52])q.box(-l+.1,l-.09,centre-.12,centre+.12,a,a+.09);
  for(const x of [-2.72,-.83,1.02,2.72])q.box(x-.04,x+.04,centre-.12,centre+.12,0,h);
 }
 q.box(l-.11,l,-half,half,6.62,h);
 const start=q.fs.length;q.box(-l,l,-w,w,h,h+.08);
 q.lathe([[.005,h-.4],[.23,h-.38],[.32,h-.26],[.34,h-.14],[.14,h-.1],[.14,h]],[0,0,0],14);
 const ob=await upload(q,mats,coll);ob.data.materials.append(mats.glow);
 const ix=new Int32Array(q.fs.length);ix.fill(1,start);ob.data.polygons.foreach_set('material_index',ix);
 ob.location=met([...axes,zl('B',lx,0)]);ob['lift']=true;extra[ob.name]={lift:true};names.full[z].push(ob.name);names.light[z].push(ob.name);
 LINKS.push({type:'lift',id:'second-waygood',car:ob.name,at:met(axes),stops:stops.map(deck=>({deck,foot:foot(deck,lx+2.25,0)}))});
 const bars=new G('GateModel',{mat:'iron',label:'Collapsible lift gate',conf:'D',src:way});
 for(let i=0;i<=12;i++){
  const y=-half+i*half/6;bars.box(-.023,.023,y-.021,y+.021,0,6.62);
  if(i<12)for(const h of [.16,2.62,5.08])for(const e of[-1,1]){
   const u=e*.027;bars.tube([[u,y,h+(e<0?1.26:0)],[u,y+half/6,h+(e<0?0:1.26)]],.017,4,{normal:[1,0,0]});
  }
 }
 for(const v of [.04,6.56])bars.box(-.04,.04,-half,half,v,v+.05);
 const original=await upload(bars,mats,coll),mesh=original.data;
 for(const d of stops){
  const o=D.objects.new('Waygood_gate_'+d,mesh);coll.objects.link(o);o.location=met([lx-.025,0,zl(d,lx,0)]);tag(o,bars);
  const a={gate:'second-waygood',stop:d,door:'slide',width:round(3.02*FT)};extra[o.name]=a;
  for(const k in a)o[k]=a[k];names.full[z].push(o.name);names.light[z].push(o.name);
 }
 D.objects.remove(original);
}
