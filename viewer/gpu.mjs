// SPDX-License-Identifier: GPL-3.0-or-later
// Take samples in Node so a blocked browser thread cannot stop clock readings.
import { readFileSync, readdirSync } from 'node:fs'
const root = '/sys/class/drm/card1/', gt = root + 'gt/gt0/'
function read(file) {
  try { return Number(readFileSync(file, 'utf8')) } catch { return null }
}
export function gpu() {
  const keys = readdirSync(gt).filter(n => n.startsWith('throttle_reason_'))
  const history = []
  function sample() {
    const t = Date.now(), mhz = read(root+'gt_act_freq_mhz'), reasons = []
    for (const k of keys) {
      const flag = read(gt+k)
      if (flag === null) reasons.push('unknown:'+k)
      else if (flag) reasons.push(k.slice(16))
    }
    history.push({t,mhz,reasons})
  }
  sample()
  const timer = setInterval(sample, 25)
  timer.unref()
  let cursor = 0
  return {
    at(t) {
      while (cursor+1 < history.length && Math.abs(history[cursor+1].t-t) <= Math.abs(history[cursor].t-t)) cursor++
      const s = history[cursor]
      return { mhz:s.mhz, throttle:s.reasons, skew:Math.round(s.t-t) }
    },
    stop(){clearInterval(timer)}
  }
}
export function median(values) {
  const a = [...values].sort((a,b)=>a-b), mid = Math.floor(a.length/2)
  return !a.length ? null : a.length%2 ? a[mid] : (a[mid-1]+a[mid])/2
}

// Wait inside the team's lock. The caller budgets time for the rest of the round.
export async function waitForClear(maxSeconds) {
  const start = Date.now()
  while (read(gt+'throttle_reason_pl1')===1 && Date.now()-start < Math.min(maxSeconds,300)*1000)
    await new Promise(resolve=>setTimeout(resolve,250))
  console.log('Waited',((Date.now()-start)/1000).toFixed(1),'s. PL1:',read(gt+'throttle_reason_pl1'))
}
