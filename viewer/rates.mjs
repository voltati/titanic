// SPDX-License-Identifier: GPL-3.0-or-later
import { median } from './gpu.mjs'

/** One interval belongs to the power state sampled nearest its midpoint. */
export function annotate(frames,clock) {
  for (const f of frames) Object.assign(f,clock.at(f.t-f.ms/2))
}
function summary(list) {
  if (!list.length) return null
  const sorted = list.map(f=>f.ms).sort((a,b)=>a-b)
  const sizes = new Map()
  for (const f of list) {
    const size = f.width+'x'+f.height
    sizes.set(size,(sizes.get(size)??0)+1)
  }
  return {
    frames:list.length, fps:1000*list.length/sorted.reduce((a,b)=>a+b,0),
    worst:sorted.at(-1), p95:sorted[Math.floor(sorted.length*.95)],
    mhz:median(list.map(f=>f.mhz)), medianWidth:median(list.map(f=>f.width)), medianHeight:median(list.map(f=>f.height)), sizes:Object.fromEntries(sizes),
  }
}
export function split(frames) {
  return {
    clear:summary(frames.filter(f=>!f.throttle.includes('pl1'))),
    pl1:summary(frames.filter(f=>f.throttle.includes('pl1'))),
  }
}
export function assess(frames,auto) {
  const {clear,pl1}=split(frames), failures=[]
  if (frames.some(f=>f.mhz===null || !Number.isFinite(f.mhz) || f.throttle.includes('unknown:throttle_reason_pl1'))) failures.push('missing GPU clock or PL1 status')
  if (!clear) failures.push('no frames with PL1 clear')
  else {
    if (clear.fps < 30) failures.push('under 30 fps with PL1 clear')
    if (clear.worst > 100 + 1e-6) failures.push('over 100 ms with PL1 clear')
  }
  if (pl1 && (!auto || pl1.fps < 24)) failures.push(auto?'under 24 fps with PL1 active':'PL1 requires an automatic resolution run')
  if (frames.some(f=>f.calls>1000 || f.triangles>650000)) failures.push('geometry budget')
  return {clear,pl1,failures}
}
export function line(label,r) {
  const fmt = s => !s ? 'no samples' : s.fps.toFixed(2)+' fps, worst '+s.worst.toFixed(1)+' ms, '+s.mhz+' MHz, median '+s.medianWidth+'x'+s.medianHeight+', '+s.frames+' frames'
  return label+' | PL1 clear '+fmt(r.clear)+' | PL1 active '+fmt(r.pl1)
}
