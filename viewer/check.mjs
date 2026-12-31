// SPDX-License-Identifier: GPL-3.0-or-later
// Uses the app as a visitor would: keys, lifts, ladder, doors, free camera, touch, reduced motion. node check.mjs keys|rides|doors|touch [picture folder or -] [manifest name, doors only] [plain|rooms, doors only] [1/4, only this part of the doors]
import { open } from './browser.mjs'
const part = process.argv[2], shots = process.argv[3] === '-' ? undefined : process.argv[3], data = process.argv[4] ?? 'manifest', kind = process.argv[5], [share, shares] = (process.argv[6] ?? '1/1').split('/').map(Number) // part: keys, rides, doors, touch
let bad = 0
const say = (ok, what, extra = '') => { if (!ok) bad++; console.log((ok ? 'pass  ' : 'FAIL  ') + what + (extra === '' ? '' : '  ' + JSON.stringify(extra))) }
const feet = (p) => p.evaluate(() => { const f = window.app.world.feet; return [f.x, -f.z, f.y].map((v) => +v.toFixed(2)) })
const shown = (p, id) => p.evaluate((id) => { const e = document.getElementById(id); return !!e && !e.hidden && e.getClientRects().length > 0 }, id)
let b
if (part !== 'touch') { b = await open()
try {
  const p = b.page, k = p.keyboard
  await b.go('?data=' + data)
  if (part === 'keys') {
  await k.press('Tab')
  say(await p.evaluate(() => document.activeElement.id === 'aboard'), 'Tab reaches Go aboard first')
  await k.press('Enter'); await p.waitForTimeout(500)
  say(await p.evaluate(() => window.app.state.mode === 'ship'), 'Enter goes aboard')
  if (!(await p.evaluate(() => !!document.pointerLockElement))) { console.log('note  Enter alone did not take the mouse, clicking the view'); await p.mouse.click(900, 500); await p.waitForTimeout(400) }
  say(await p.evaluate(() => !!document.pointerLockElement), 'mouse look holds the pointer')
  const yaw = await p.evaluate(() => window.app.state.yaw)
  await p.mouse.move(930, 510); await p.mouse.move(980, 520); await p.waitForTimeout(100)
  say(await p.evaluate((y) => window.app.state.yaw !== y, yaw), 'moving the mouse turns the head')
  await k.press('m'); await p.waitForTimeout(200)
  say((await shown(p, 'plan')) && !(await p.evaluate(() => !!document.pointerLockElement)), 'M opens the plan and frees the mouse')
  let ids = []; for (let i = 0; i < 9; i++) { await k.press('Tab'); ids.push(await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 20) || document.activeElement.tagName)) }
  say(new Set(ids).size > 4, 'Tab moves through the plan', ids)
  await k.press('Escape'); await p.waitForTimeout(200)
  say(!(await shown(p, 'plan')), 'Esc closes the plan')
  const a = await feet(p); await k.down('w'); await p.waitForTimeout(700); await k.up('w'); await p.waitForTimeout(300)
  const c = await feet(p); say(Math.hypot(a[0] - c[0], a[1] - c[1]) > 0.4, 'W walks', [a, c])
  }
  if (part === 'rides') {
  await p.click('#aboard')
  // Lifts and ladders, both ways, sampled every frame.
  const rides = await p.evaluate(async () => {
    const { app } = window, { world, rides, links, zones, T, state } = app, out = []
    const at = ([x, y, z]) => new T.Vector3(x, z, -y)
    for (const l of links.filter((l) => !l.stops)) for (const down of [false, true]) {
      world.teleport(at(down ? l.top : l.bottom)); await zones.settle(world.feet); rides.settle()
      state.yaw = 0; const want = at(down ? l.bottom : l.top), cam = app.cam.position.clone(); let last = null, jump = 0, n = 0, t = performance.now()
      l.type === 'lift' ? rides.take(l, down ? 1 : 0, down ? 0 : 1) : rides.climb(l, down)
      while (rides.active && performance.now() - t < 25000) { await new Promise(requestAnimationFrame); const y = app.cam.position.clone(); if (last) jump = Math.max(jump, y.distanceTo(last)); last = y; n++ }
      await new Promise((r) => setTimeout(r, 400))
      out.push({ type: l.type, down, seconds: +((performance.now() - t) / 1000).toFixed(1), biggestStep: +jump.toFixed(3), off: +Math.hypot(world.feet.x - want.x, world.feet.z - want.z).toFixed(2), height: +(world.feet.y - want.y).toFixed(2), grounded: world.grounded, active: rides.active })
    }
    return out
  })
  // A lift with several stops, used with the keys. Its gates must be shut except where the car stands and somebody passes.
  const tour = await p.evaluate(async () => {
    const { app } = window, { world, rides, links, zones, T, state } = app, out = [], wait = (n) => new Promise((r) => setTimeout(r, n))
    const key = (code) => { dispatchEvent(new KeyboardEvent('keydown', { code })); dispatchEvent(new KeyboardEvent('keyup', { code })) }
    const l = links.find((l) => l.stops), at = ([x, y, z]) => new T.Vector3(x, z, -y)
    const gates = () => [...zones.active.values()].flatMap((z) => z.doors).filter((d) => d.gate)
    for (const [from, digit, to] of [[0, 2, 1], [1, 3, 0]]) {
      world.teleport(at(l.stops[from].foot)); await zones.settle(world.feet); state.yaw = -Math.PI / 2; await wait(400)
      const prompt = document.getElementById('prompt').textContent
      key('KeyE'); await wait(250)
      const list = [...document.querySelectorAll('#decklist button')].map((b) => b.innerText.replace(/\s+/g, ' ') + (b.disabled ? ' -' : ''))
      key('Digit1'); await wait(100); const refused = !rides.active
      key('Digit' + digit); await wait(100)
      const t = performance.now(); let openMoving = 0, wrong = 0
      while (rides.active && performance.now() - t < 25000) {
        await new Promise(requestAnimationFrame)
        if (['lift', 'call'].includes(rides.legs[0]?.kind)) openMoving += gates().filter((g) => g.t > 0).length
        if (gates().filter((g) => g.t > 0).length > 1) wrong++
      }
      await wait(300)
      const want = at(l.stops[to].foot)
      out.push({ prompt, list, refused, openMoving, wrong, seconds: +((performance.now() - t) / 1000).toFixed(1), off: +world.feet.distanceTo(want).toFixed(2), grounded: world.grounded, shut: gates().every((g) => g.t === 0), active: rides.active })
    }
    return out
  })
  for (const r of tour) say(r.refused && !r.openMoving && !r.wrong && r.off < 0.1 && r.grounded && r.shut && !r.active && r.list.length === 3, 'lift with several stops', r)
  for (const r of rides) say(!r.active && r.grounded && r.biggestStep < 0.2 && Math.abs(r.height) < 0.1, `${r.type} ${r.down ? 'down' : 'up'}`, r)
  }
  if (part === 'doors') {
  await p.click('#aboard')
  // Every door: stand in the doorway, shut it on the visitor, then try to leave both ways.
  // Plain decks have hundreds of doors from one maker: there one door of each zone is tried.
  const doors = await p.evaluate(async ({ kind, share, shares }) => {
    const { app } = window, { world, zones, T, state } = app, out = []
    // Time runs as fast as the computer can: 30 ms for the ship at every turn, and nothing is drawn.
    let clock = performance.now(), queue = [], waits = []
    const turn = new MessageChannel(), wait = (n) => new Promise((r) => waits.push([clock + n, r]))
    window.requestAnimationFrame = (f) => queue.push(f)
    app.renderer.render = () => {}
    turn.port1.onmessage = () => {
      clock += 30
      const now = queue; queue = []
      for (const f of now) f(clock)
      const due = waits.filter((w) => w[0] <= clock); waits = waits.filter((w) => w[0] > clock)
      for (const w of due) w[1]()
      setTimeout(() => turn.port2.postMessage(0), 0)
    }
    await new Promise((r) => setTimeout(r, 100)); turn.port2.postMessage(0) // after the last real frame
    const tried = new Set()
    // First the list of doors, zone by zone. Then stand at each door, so that the rooms on both sides are loaded.
    const list = []
    for (const z of zones.zones) {
      const plain = z.detail === 'plain'
      if (z.outside || (kind && plain !== (kind === 'plain')) || (plain && [...z.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) % shares !== share - 1)) continue
      const [[x0, y0, z0], [x1, y1]] = z.bounds
      app.setFree(true); world.feet.set((x0 + x1) / 2, z0 + 1, -(y0 + y1) / 2); await zones.settle(world.feet)
      const doors = (zones.active.get(z.id)?.doors ?? []).filter((d) => !d.gate).map((d) => ({ zone: z.id, plain, name: d.object.name, at: d.sill.clone() }))
      if (!plain) list.push(...doors.filter((d) => [...d.name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) % shares === share - 1))
      else list.push(...doors.filter((_, i) => i % Math.ceil(doors.length / 8) === 0))
    }
    for (const q of list) {
      if (q.plain && tried.has(q.zone)) continue
      app.setFree(true); world.feet.copy(q.at); await zones.settle(world.feet)
      app.setFree(false); state.mode = 'ship'
      const d = zones.active.get(q.zone)?.doors.find((o) => o.object.name === q.name && o.sill.distanceTo(q.at) < 0.1)
      if (!d) { out.push({ name: q.name, gone: true }); continue }
      if (q.plain && !d.leads) continue
      if (q.plain) tried.add(q.zone)
      {
        if (!d.leads) {
          // Nothing is built on one side: from the other, the door must stay shut, say so, and hold the visitor.
          const y = [-0.6, 0.6].map((s) => world.floor(d.sill.clone().addScaledVector(d.through, s), 0.3, 0.45)), side = isFinite(y[0]) ? -1 : 1
          const from = d.sill.clone().addScaledVector(d.through, side * 0.6).setY(Math.max(...y))
          world.teleport(from); app.state.yaw = Math.atan2(d.through.x * side, d.through.z * side); await wait(500)
          const words = document.getElementById('prompt').textContent
          dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', key: 'e' })); await wait(1000)
          app.state.drive = d.sill.clone().addScaledVector(d.through, -side * 3); await wait(2500); app.state.drive = undefined
          out.push({ name: d.object.name, locked: true, words, open: d.open, fell: +(from.y - world.feet.y).toFixed(3), past: +(world.feet.clone().sub(d.sill).dot(d.through) * -side).toFixed(2) })
          continue
        }
        for (const start of [0, 0.3]) {
          const c = d.centre.clone(), size = new T.Box3().setFromObject(d.object).getSize(new T.Vector3())
          if (d.open) { d.toggle(); await wait(1000) }
          const across = size.x < size.z ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1)
          const y = world.floor(c, 0, 4); if (!isFinite(y)) continue
          d.toggle(); await wait(900)
          const stand = c.clone().setY(y).addScaledVector(across, start)
          world.teleport(stand); d.toggle(); await wait(1200)
          const free = []
          for (const s of [1, -1]) {
            world.teleport(stand)
            app.state.drive = stand.clone().addScaledVector(across, s * 1.2); await wait(1400); app.state.drive = undefined
            free.push(+(world.feet.clone().sub(stand).dot(across) * s).toFixed(2))
          }
          let reopened
          if (Math.max(...free) <= 0.6) {
            // A narrow place behind the door. Then the visitor must be able to open it again and leave.
            reopened = 0
            for (const s of [1, -1]) {
              world.teleport(stand); if (!d.open) d.toggle(); await wait(1200)
              app.state.drive = stand.clone().addScaledVector(across, s * 1.2); await wait(1600); app.state.drive = undefined
              reopened = Math.max(reopened, +(world.feet.clone().sub(stand).dot(across) * s).toFixed(2))
            }
          }
          await wait(150)
          out.push({ name: d.object.name, start, free, reopened, solidAgain: d.trees.some((t) => t && world.solids.has(t)) })
        }
      }
    }
    return out
  }, { kind, share, shares })
  say(doors.length > 0, 'doors were found', doors.length)
  for (const d of doors) if (d.gone) say(false, 'the door is there when the visitor is: ' + d.name)
  else if (d.locked) say(!d.open && d.words === 'Not built yet' && Math.abs(d.fell) < 0.05 && d.past < 0, 'door to a missing place stays shut: ' + d.name, d)
  else say(Math.max(...d.free, d.reopened ?? 0) > 0.6, 'door shut on the visitor: ' + d.name, d)
  }
  if (part === 'keys') {
  await p.evaluate(() => window.app.visit(0))
  await k.press('f'); await p.waitForTimeout(100)
  say(await shown(p, 'flying'), 'F shows the free camera sign', await p.textContent('#flying'))
  await p.mouse.wheel(0, -300); await p.waitForTimeout(100)
  say((await p.evaluate(() => window.app.state.speed)) > 6, 'the wheel changes the speed')
  await p.evaluate(() => { window.app.world.feet.y += 9; window.app.world.feet.z += 4 }); await k.press('f'); await p.waitForTimeout(2500)
  const land = await p.evaluate(() => ({ grounded: window.app.world.grounded, free: window.app.state.free, stuck: window.app.world.resolve(window.app.world.feet.clone()).distanceTo(window.app.world.feet) }))
  say(land.grounded && !land.free && land.stuck < 0.02, 'F again puts the visitor on a floor', land)
  await p.evaluate(() => { window.app.state.pitch = -0.9 }); await k.press('v'); await p.waitForTimeout(250); await k.press('Enter'); await p.waitForTimeout(100)
  say(await shown(p, 'evidence'), 'V shows the legend')
  say(await shown(p, 'card'), 'Enter reads the part in the middle', await p.textContent('#card'))
  await k.press('v'); await k.press('t'); await p.waitForTimeout(700)
  say(await shown(p, 'tools'), 'T opens the research strip')
  await p.selectOption('#tools select', { index: 1 }); await p.waitForSelector('canvas.grid', { timeout: 10000 }).catch(() => {})
  say(await p.evaluate(() => !!document.querySelector('canvas.grid') && window.app.state.manual), 'a straight view with grid opens')
  await k.press('Escape'); await p.evaluate(() => document.activeElement.blur()); await p.selectOption('#tools select', ''); await p.waitForTimeout(400)
  say(await p.evaluate(() => !document.querySelector('canvas.grid') && !window.app.state.manual), 'the straight view closes')
  }
  say(!b.problems.length, 'no errors on the page', b.problems)
} finally { await b.close() } }
if (part === 'touch') { b = await open({ width: 844, height: 390, touch: true, reduced: true })
try {
  const p = b.page
  await b.go('?data=manifest'); if (shots) await p.screenshot({ path: shots + '/landscape-1.png' })
  await p.tap('#aboard'); await p.waitForTimeout(400)
  const a = await feet(p), c = await p.context().newCDPSession(p), send = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  await send('touchStart', 120, 250); await send('touchMove', 120, 190); await p.waitForTimeout(900); await send('touchEnd')
  const e = await feet(p); say(Math.hypot(a[0] - e[0], a[1] - e[1]) > 0.4, 'dragging on the left walks', [a, e])
  const y = await p.evaluate(() => window.app.state.yaw)
  await send('touchStart', 600, 200); await send('touchMove', 660, 200); await send('touchMove', 700, 200); await send('touchEnd'); await p.waitForTimeout(100)
  say((await p.evaluate(() => window.app.state.yaw)) !== y, 'dragging on the right looks round')
  say(await p.evaluate(() => [...document.querySelectorAll('*')].every((x) => parseFloat(getComputedStyle(x).transitionDuration) < 0.02)), 'reduced motion: no transitions')
  if (shots) await p.screenshot({ path: shots + '/landscape-2.png' })
  await p.tap('#corner'); await p.waitForTimeout(400); if (shots) await p.screenshot({ path: shots + '/landscape-3.png' })
  say(!b.problems.length, 'no errors on the page', b.problems)
} finally { await b.close() } }
console.log(bad ? bad + ' failed' : 'all passed'); process.exitCode = bad ? 1 : 0
