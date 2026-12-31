// SPDX-License-Identifier: GPL-3.0-or-later
import { open } from './browser.mjs'
import assert from 'node:assert/strict'
const b=await open()
try {
  await b.go('?data=ship-manifest')
  await b.page.click('#aboard')
  const s=await b.page.evaluate(async()=>{
    const {app}=window,{smooth, renderer, state}=app
    let frames=0
    const draw=smooth.render.bind(smooth)
    smooth.render=(...args)=>{frames++;draw(...args)}
    const wait=ms=>new Promise(r=>setTimeout(r,ms))
    const record=()=>[frames, renderer.domElement.width,renderer.domElement.height]
    await wait(2400)
    const start=record()
    await wait(700)
    const end=record()
    state.yaw+=.15
    await wait(900)
    const moved=record()
    app.setEvidence(true)
    await wait(1000)
    const mode=record()
    await wait(500)
    return {start,end,moved,mode,still:record()}
  })
  console.log(s)
  assert.deepEqual(s.start,s.end)
  assert.deepEqual(s.end.slice(1),[1920,1080])
  assert.ok(s.moved[0]>s.end[0]&&s.mode[0]>s.moved[0])
  assert.deepEqual(s.mode,s.still)
  assert.deepEqual(b.problems,[])
} finally { await b.close() }
