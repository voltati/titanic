// SPDX-License-Identifier: GPL-3.0-or-later
// Locate the first surface hidden at a measured camera by comparing GPU colour buffers.
import { open } from './browser.mjs'
const b=await open({width:480,height:300})
try {
  await b.go('?shot&data=ship-manifest')
  const rows=await b.page.evaluate(async () => {
    const {zones, cam, renderer, scene, smooth, T} = app
    const gl=renderer.getContext(), w=gl.drawingBufferWidth, h=gl.drawingBufferHeight
    const pixels=()=>{ const v=new Uint8Array(w*h*4); gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,v); return v }
    const position=[108.852,8.954,18.335], out=[]
    for(let k=0;k<4;k++){
      const a=k*Math.PI/2+.4
      await window.shot({camera:{position,target:[position[0]+Math.cos(a),position[1]+Math.sin(a),position[2]-.15],fovY:75}})
      const partial=pixels(), hidden=zones.hidden.map(e=>e.zone.id), seen=[...zones.active.values()].filter(e=>e.root.visible)
      zones.show()
      renderer.shadowMap.needsUpdate=false
      smooth.render(scene,cam)
      const all=pixels(), changed=[], count={}, candidates=[]
      for(let j=0;j<w*h;j++){
        const s=j*4
        if(Math.abs(partial[s]-all[s])+Math.abs(partial[s+1]-all[s+1])+Math.abs(partial[s+2]-all[s+2])>24)changed.push(j)
      }
      const ray = new T.Raycaster()
      for(const j of changed.filter((_,i)=>!(i%Math.max(1,Math.floor(changed.length/16))))) {
        ray.setFromCamera(new T.Vector2(((j%w)+.5)/w*2-1,(Math.floor(j/w)+.5)/h*2-1),cam)
        const hits=ray.intersectObjects([...zones.active.values()].map(e=>e.root))
        const hit=hits.find(h=>{
          let root=h.object
          while(root.parent!==scene && root.parent)root=root.parent
          return !seen.some(e=>e.root===root)
        })
        if(!hit) continue
        let root=hit.object
        while(root.parent!==scene && root.parent)root=root.parent
        const id=[...zones.active.values()].find(e=>e.root===root)?.zone.id, key=id+' '+hit.object.name
        count[key]=(count[key]??0)+1
        if(hidden.includes(id)&&!candidates.includes(id))candidates.push(id)
      }
      const remaining={}
      for(const id of candidates) {
        zones.show(cam.position)
        zones.active.get(id).root.visible=true
        smooth.render(scene,cam)
        const extra=pixels()
        remaining[id]=changed.filter(j=>[0,1,2].reduce((s,c)=>s+Math.abs(extra[j*4+c]-all[j*4+c]),0)>24).length
      }
      out.push({k,pixels:changed.length,count,candidates,remaining,hidden:hidden.length})
    }
    return out
  })
  console.log(JSON.stringify(rows,null,1))
  if (b.problems.length) {console.error(b.problems);process.exitCode=1}
} finally {await b.close()}
