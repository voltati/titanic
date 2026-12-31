// SPDX-License-Identifier: GPL-3.0-or-later
// Alternate the former sky and the production sky on the same settled geometry.
// Keep the original shadow maps. A readback fences every sample on both paths.
// Run only inside tools/bk --alone, after the flight.
import { writeFileSync } from 'node:fs'
import { open } from './browser.mjs'
import { gpu, median } from './gpu.mjs'

const check=process.argv[2]==="--check"
const b=await open({width:1280,height:720}), clock=gpu(), rows=[]
try {
  await b.go('?data=ship-manifest')
  await b.page.click('#aboard')
  for(const path of [[135,190,30,135,0,20],[150,-12,31,60,-10,29],[215,10,34,120,0,30]]){
    const sample=await b.page.evaluate(async ([p,check])=>{
      const {renderer:r,world,zones,scene,cam,state,smooth,stats}=app
      state.ready=false
      state.manual=false
      stats.frames=[]
      app.setFree(true)
      world.feet.set(p[0],p[2]-1.65,-p[1])
      state.yaw=Math.atan2(p[0]-p[3],p[4]-p[1])
      state.pitch=Math.atan2(p[5]-p[2],Math.hypot(p[0]-p[3],p[1]-p[4]))
      await zones.settle(world.feet)
      state.ready=true
      await new Promise(resolve=>setTimeout(resolve,700))
      state.manual=true
      const swaps=[], copies=new Map()
      let changed=0
      function alternate(m){
        if(copies.has(m))return copies.get(m)
        const flat=m.clone()
        flat.customProgramCacheKey=()=>m.customProgramCacheKey()+'-flat'
        flat.onBeforeCompile=(s,renderer)=>{
          m.onBeforeCompile(s,renderer)
          const production=s.fragmentShader
          s.fragmentShader=s.fragmentShader
            .replace('0.72 + 0.36 * wn.y + 0.16 * dot( wn.xz, uSun.xz )','0.78 + 0.22 * wn.y')
            .replace('gl_FragColor.rgb += dark * max(0.0, 0.62 - 4.0 * dark);','')
          if(s.fragmentShader!==production)changed++
        }
        copies.set(m,flat)
        return flat
      }
      for(const {root,zone} of zones.active.values())if(zone.outside)
        root.traverse(o=>{if(o.isMesh)swaps.push([o,o.material,Array.isArray(o.material)?o.material.map(alternate):alternate(o.material)])})
      const gl=r.getContext(), px=new Uint8Array(4)
      const draw=(production,pair)=>{
        for(const [o,actual,flat] of swaps)o.material=production?actual:flat
        if(check){smooth.render(scene,cam);return}
        const start=performance.now()
        smooth.render(scene,cam)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
        return {t:performance.timeOrigin+start,ms:performance.now()-start,production,pair,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}
      }
      const result=[]
      draw(false,-1);draw(true,-1)
      if(!changed)throw Error('No exterior shader changed in the comparison')
      if(!check)for(let i=0;i<8;i++)for(const production of i%2?[true,false]:[false,true]){
        draw(production,i)
        result.push(draw(production,i))
      }
      for(const [o,m] of swaps)o.material=m
      for(const m of copies.values())m.dispose()
      return result
    },[path,check])
    if(check){console.log("checked shaders",path);continue}
    const pairs=new Map()
    for(const f of sample){
      Object.assign(f,clock.at(f.t+f.ms/2),{at:path.slice(0,3)})
      rows.push(f)
      if(!pairs.has(f.pair))pairs.set(f.pair,[])
      pairs.get(f.pair)[+f.production]=f
    }
    writeFileSync(process.argv[2]??'shade-cost.json',JSON.stringify(rows))
    for(const pl1 of [false,true]){
      const usable=[...pairs.values()].filter(([a,b])=>a.mhz===b.mhz&&[a,b].every(v=>v.throttle.includes('pl1')===pl1))
      const report={at:path.slice(0,3),pl1,pairs:usable.length,mhz:median(usable.map(([a])=>a.mhz)),flatMs:median(usable.map(([a])=>a.ms)),productionMs:median(usable.map(([,b])=>b.ms)),deltaMs:median(usable.map(([a,b])=>b.ms-a.ms))}
      console.log(JSON.stringify(report))
    }
  }
  if(b.problems.length)throw Error(b.problems.join('\n'))
} finally {clock.stop();await b.close()}
