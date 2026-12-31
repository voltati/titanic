// SPDX-License-Identifier: GPL-3.0-or-later
import { existsSync, readFileSync } from 'node:fs'
import { median } from './gpu.mjs'
const folder = process.argv[2] ?? 'speed-last'
const rows = file => readFileSync(folder+'/'+file+'.jsonl','utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s))
const mid = values => median(values)?.toFixed(1)
const sum = (frames, fn) => frames.reduce((s,f)=>s+fn(f),0)
for (const name of ['loads-before','loads-after']) {
  if (!existsSync(folder+'/'+name+'.jsonl')) continue
  const frames = rows(name)
  console.log(name, 'zones',sum(frames,f=>f.loads.length),'shared disposals',sum(frames,f=>f.sharedDisposals),'near',sum(frames,f=>f.near),'whole',sum(frames,f=>f.whole))
  for (const kind of ['stage','draw']) console.log(kind, Object.fromEntries(['buffers','grids','compileShader','linkProgram','texSubImage2D'].map(k=>[k,sum(frames,f=>f[kind][k]??0)])))
}
for (const name of ['flight','automatic']) {
  if (!existsSync(folder+'/'+name+'.jsonl')) continue
  const frames=rows(name)
  const work = f => (f.stage.buffers||f.stage.grids||f.stage.texSubImage2D||f.draw.buffers||f.draw.grids||f.draw.texSubImage2D)
  const compiled = f => f.stage.linkProgram || f.draw.linkProgram
  console.log(name,frames.length,'frames')
  function show(label,fs) {
    if (!fs.length) return
    const sorted = fs.map(f=>f.ms).sort((a,b)=>a-b)
    console.log(label, fs.length, 'median',mid(sorted),'p95',sorted[Math.floor(fs.length*.95)].toFixed(1),'over100',fs.filter(f=>f.ms>100).length,'CPU',mid(fs.map(f=>f.cpu)),'MHz',mid(fs.map(f=>f.mhz)), 'limited',fs.filter(f=>f.throttle.length).length)
  }
  show('all',frames)
  show('PL1',frames.filter(f=>f.throttle.includes('pl1')))
  show('unlimited',frames.filter(f=>!f.throttle.length))
  // The animation interval that ends at a callback follows the draw submitted at the previous callback.
  for (const lag of [1,2]) {
    const group = test => frames.filter((_,i)=>i>=lag && test(frames[i-lag]))
    show('idle '+lag,group(f=>!work(f)&&!compiled(f)&&!f.near&&!f.whole))
    show('upload only '+lag,group(f=>work(f)&&!compiled(f)&&!f.near&&!f.whole))
    show('compile '+lag,group(compiled))
    show('near only '+lag,group(f=>f.near&&!f.whole&&!work(f)&&!compiled(f)))
    show('whole '+lag,group(f=>f.whole))
  }
  console.log('stage compiles',sum(frames,f=>f.stage.compileShader??0),'draw compiles',sum(frames,f=>f.draw.compileShader??0),'max skew',Math.max(...frames.map(f=>Math.abs(f.skew))))
}
