// SPDX-License-Identifier: GPL-3.0-or-later
// Screenshots of the visitor's screens for reviewing the interface: node look.mjs OUTDIR [data]
import { open } from './browser.mjs'
const out = process.argv[2], data = process.argv[3] ? '?data=' + process.argv[3] : ''
for (const [name, o] of [['desk', { width: 1920, height: 1080 }], ['phone', { width: 390, height: 844, touch: true }], ['sideways', { width: 844, height: 390, touch: true }]]) {
  const b = await open(o), p = b.page, snap = (n) => p.screenshot({ path: `${out}/${name}-${n}.png` })
  try {
    await b.go(data)
    await p.waitForTimeout(300)
    await snap('1-opening')
    await p.click('#aboard')
    await p.waitForTimeout(1500)
    await snap('2-aboard')
    await p.evaluate(() => { const a = window.app; const d = [...a.zones.active.values()].flatMap((z) => z.doors)[0]; if (d) { const c = d.centre; const f = a.world.feet; const dir = f.clone().sub(c).setY(0).normalize(); f.copy(c).addScaledVector(dir, 1.6).setY(f.y); a.state.yaw = Math.atan2(dir.x, dir.z) } })
    await p.waitForTimeout(700)
    await snap('3-door')
    await (name === 'desk' ? p.keyboard.press('m') : p.click('#corner'))
    await p.waitForTimeout(400)
    await snap('4-plan')
    if (name !== 'desk') await p.click('[data-tab=settings]')
    await p.waitForTimeout(200)
    await snap('4-settings')
    await (name === 'desk' ? p.keyboard.press('v') : p.click('#do-evidence'))
    await p.waitForTimeout(500)
    if (name === 'desk') await p.mouse.click(960, 540)
    else await p.touchscreen.tap(o.width / 2, o.height / 2)
    await p.waitForTimeout(400)
    await snap('5-evidence')
    if (name === 'desk') { await p.keyboard.press('v'); await p.keyboard.press('f') }
    else { await p.click('#evidence-close'); await p.click('#corner'); await p.click('[data-tab=settings]'); await p.click('#do-fly') }
    await p.evaluate(() => { const a = window.app; a.world.feet.y += 6; a.world.feet.z += 9; a.state.pitch = -0.45; a.state.yaw = -0.5 })
    await p.waitForTimeout(1500)
    await snap('6-free')
    await p.evaluate(() => { const a = window.app; a.setFree(false); return a.visit(a.places.findIndex((q) => q[1].startsWith('E deck'))) })
    await p.waitForTimeout(1500)
    await snap('7-unfinished')
    console.log(name, b.problems)
  } finally { await b.close() }
}
