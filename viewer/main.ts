// SPDX-License-Identifier: GPL-3.0-or-later
import { landing } from './landing.ts'
import * as T from 'three'
import { World, ship, coords, eye } from './physics.ts'
import { Zones, unrecorded, still as stills, type Zone } from './zones.ts'
import { Daylight, certainty, evidenceUniform, outside, pixel } from './light.ts'
import { Sea, moments } from './outside.ts'
import { Smooth } from './smooth.ts'
import { Resolution } from './resolution.ts'
import { Rides, stopsOf, type Link } from './ride.ts'
import { Plan, type Place } from './plan.ts'
import { rows, deckKey, deckName, type Datum } from './datum.ts'

const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E
const query = new URLSearchParams(location.search)
stills.on = query.has('shot')
const json = async (url: string) => {
  const r = await fetch(url)
  return r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : undefined
}
// The ship if it exists, else the staircase zone, else the test structure. ?data=name picks one.
let data: any
for (const name of query.has('data') ? [query.get('data')!] : ['ship-manifest', 'stair-manifest', 'manifest'])
  if ((data = await json(name + '.json'))) break
if (!data) throw Error('No manifest found')
const mock = !!data.mock
const datum: Datum | undefined = mock ? undefined : await json('sheet/datum.json')
const levels = rows(datum, data.deckLevels ?? {})
const places = (data.places as Place[]).map(landing)
const still = matchMedia('(prefers-reduced-motion: reduce)')
const touch = matchMedia('(pointer: coarse)').matches

const canvas = $<HTMLCanvasElement>('ship')
// Reversed depth keeps the plating and what lies just behind it apart at any distance, with a near plane that never cuts a wall.
const reversedDepthBuffer = query.get('depth') !== 'plain' && !!document.createElement('canvas').getContext('webgl2')?.getExtension('EXT_clip_control')
const renderer = new T.WebGLRenderer({ canvas, antialias: false, reversedDepthBuffer, powerPreference: 'high-performance', preserveDrawingBuffer: query.has('shot') })
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(68, 1, 0.05, 7000)
// Set before the first picture: three would set it while drawing and lose the lens shift of a photograph.
Object.assign(cam, { _reversedDepth: renderer.capabilities.reversedDepthBuffer })
const smooth = new Smooth(renderer)
// At the first use of a program three.js asks for its error texts, and each question waits for all drawing in hand, 0.1 s and more.
// Without them a broken program shows nothing and says nothing, so browser.mjs adds ?shaders to every check but the speed tests.
renderer.debug.checkShaderErrors = new URLSearchParams(location.search).has('shaders')
const daylight = new Daylight(scene, renderer)
const sea = data.water ? new Sea(data.water.level, data.water.outline, outside) : undefined
if (sea) scene.add(sea)
const world = new World(),
  zones = new Zones(scene, world, data.zones, renderer),
  rides = new Rides(world, zones)
for (const b of zones.boxes.values()) daylight.ship.union(b)
daylight.walk = zones
const links = (data.links ?? []) as Link[]

type Mode = 'cover' | 'ship' | 'plan'
const state = {
  mode: 'cover' as Mode, free: false, speed: 6, yaw: 0, pitch: 0, evidence: false,
  ready: false, manual: false, // manual: a tool draws the frames
  drive: undefined as T.Vector3 | undefined,
}
const keys = new Set<string>(),
  velocity = new T.Vector3(),
  stick = new T.Vector2()
let eyeY = 0,
  safe = new T.Vector3()
const quality = new Resolution(devicePixelRatio)
const rest = { since: 0, full: false, revision: -1, feet: new T.Vector3(), yaw: 0, pitch: 0 }
/** The share of the screen's pixels that is drawn. */
const ratio = () => renderer.getPixelRatio() * smooth.scale
function setRatio(v: number) {
  if (smooth.fixed) smooth.scale = v / renderer.getPixelRatio()
  else renderer.setPixelRatio(v)
}
function wake() { rest.revision = -1 }

function resize() {
  wake()
  smooth.fixed = query.has('keep') && !state.manual
  renderer.setPixelRatio(state.manual ? 1 : smooth.fixed ? quality.ceiling : quality.ratio)
  smooth.scale = smooth.fixed ? quality.ratio / quality.ceiling : 1
  renderer.setSize(innerWidth, innerHeight, false)
  // A tool sets its own camera. A late resize used to undo that while the models for a still were loading.
  if (!state.manual) {
    cam.aspect = innerWidth / innerHeight
    cam.fov = cam.aspect < 1 ? 78 : 68
    cam.updateProjectionMatrix()
  }
  if (state.mode === 'plan') plan.draw()
  if (state.mode === 'cover') cover()
}

// ---------- Opening sheet
function cover() {
  const art = $('profile').getBoundingClientRect(),
    button = $('aboard'),
    leader = $('leader')
  // The line ends on the ship where the visit starts. The test structure has no place on her, so it points at the Boat Deck.
  const feet = mock ? 330 : places[0][2] / 0.3048,
    z = mock ? 92 : places[0][4] / 0.3048
  const narrow = innerWidth < innerHeight || innerWidth <= 760
  const x = narrow ? Math.min(innerWidth * 0.66, Math.max(innerWidth * 0.34, art.left + ((886 - feet) / 890) * art.width)) : art.left + ((886 - feet) / 890) * art.width
  const y = art.top + ((246 - z - 3) / 250) * art.height
  const top = narrow ? innerHeight * 0.265 : innerHeight * 0.13
  button.style.top = top + 'px'
  const w = button.offsetWidth
  button.style.left = Math.max(22, x - w) + 'px'
  const under = top + button.offsetHeight
  leader.style.left = x - 1 + 'px'
  leader.style.top = under + 'px'
  leader.style.height = Math.max(0, y - under) + 'px'
}
const keyHelp = touch
  ? 'Drag on the left to walk and on the right to look round.'
  : '<b>W A S D</b> walk, <b>Shift</b> hurry, mouse to look. <b>E</b> uses a door or lift. <b>M</b> opens the plan, <b>F</b> flies, <b>V</b> shows the evidence.'
$('keys').innerHTML = keyHelp
$('notice').textContent =
  data.notice ??
  (mock
    ? 'The ship is still being built. For now you walk through a small test structure that is not part of Titanic. The drawing dates from 1911 and shows the design she shared with her sister, Olympic.'
    : `The ship is still being built. ${places.length === 1 ? 'One place' : places.length + ' places'} can be visited so far. The drawing dates from 1911 and shows the design she shared with her sister, Olympic.`)

// ---------- Where the visitor is
function placeName(p = world.feet) {
  const z = zones.at(p.clone().setY(p.y + 0.9)) ?? zones.current
  if (!z) return { deck: '', name: '', id: '' }
  const c = coords(p)
  // Plain rooms carry a list of what is inside. Passages have wide boxes, so the smallest box that holds the visitor names the room.
  let tight = Infinity, room = ''
  for (const { box: [a, b], name } of z.spaces ?? []) {
    const size = (b[0] - a[0]) * (b[1] - a[1])
    if (size < tight && c.every((v, k) => v > a[k] - 0.2 && v < b[k])) { tight = size; room = name }
  }
  if (room || z.name) return { deck: deckName(z.deck), name: room || z.name!, id: z.deck }
  const [x0, y0, z0] = z.bounds[0], [x1, y1, z1] = z.bounds[1]
  let best = Infinity, name = '', deck = z.deck
  for (const q of places) {
    if (q[2] < x0 - 1 || q[2] > x1 + 1 || q[3] < y0 - 1 || q[3] > y1 + 1 || q[4] < z0 - 1 || q[4] > z1) continue
    const d = Math.hypot(q[2] - c[0], q[3] - c[1], (q[4] - c[2]) * 4)
    if (d < best) { best = d; name = q[1]; deck = q[0] }
  }
  return { deck: deckName(deck), name, id: deck }
}
let shown = '', candidate = '', since = 0, fade = 0
function announce(now: number, force = false) {
  const { deck, name } = placeName(),
    id = deck + name
  if (id !== candidate) { candidate = id; since = now }
  if ((id === shown && !force) || (now - since < 600 && !force) || state.free) return
  shown = id
  const tag = $('place')
  tag.innerHTML = '<b></b><i></i>'
  tag.firstElementChild!.textContent = name || deck
  tag.lastElementChild!.textContent = name && !name.toLowerCase().includes(deck.toLowerCase()) ? deck : ''
  tag.classList.add('on')
  clearTimeout(fade)
  fade = window.setTimeout(() => tag.classList.remove('on'), 4200)
}
/** The direction with the longest free view, for places that do not give one. */
function outlook(p: T.Vector3) {
  const from = p.clone().setY(p.y + 1.4)
  let best = 0, yaw = -Math.PI / 2
  for (let i = 0; i < 24; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 12,
      d = new T.Vector3(-Math.sin(a), 0, -Math.cos(a))
    let far = 25
    for (const t of world.solids) {
      const h = t.raycastFirst(new T.Ray(from, d), T.DoubleSide, 0, far)
      if (h) far = h.distance
    }
    if (far > best + 0.5) { best = far; yaw = a }
  }
  return yaw
}
async function visit(i: number) {
  state.ready = false
  rides.legs = []
  const p = places[i]
  world.teleport(ship([p[2], p[3], p[4]]))
  setFree(false)
  await zones.settle(world.feet)
  world.teleport(world.feet)
  rides.settle()
  // heading: 0 looks aft, 90 to starboard
  state.yaw = p[5] === undefined ? outlook(world.feet) : -Math.PI / 2 + (p[5] * Math.PI) / 180
  state.pitch = 0
  velocity.set(0, 0, 0)
  eyeY = world.feet.y
  safe.copy(world.feet)
  daylight.exposure = 0
  zones.changed = true
  shown = ''
  state.ready = true
}

// ---------- Modes
const plan = new Plan(data.zones, places, mock, levels, async (i) => {
  setMode('ship')
  lock()
  await visit(i)
})
function setMode(mode: Mode) {
  wake()
  state.mode = mode
  keys.clear()
  stick.set(0, 0)
  $('plan').hidden = mode !== 'plan'
  $('cover').classList.toggle('gone', mode !== 'cover')
  $('cover').inert = mode !== 'cover'
  canvas.inert = mode !== 'ship'
  if (mode === 'plan') {
    document.exitPointerLock?.()
    const at = placeName()
    $('here').textContent = !at.name ? `You are on ${at.deck}` : `You are here: ${at.name}${at.name.toLowerCase().includes(at.deck.toLowerCase()) ? '' : ', ' + at.deck}`
    $('do-fly').textContent = state.free ? 'Walk again' : 'Fly freely round the ship'
    $('do-evidence').textContent = state.evidence ? 'Hide the evidence' : 'Show how each part is known'
    const [x, y, z] = coords(world.feet)
    plan.open({ x, y, z, heading: ((state.yaw + Math.PI / 2) * 180) / Math.PI }, at.id || places[0][0])
    ;($('decks').querySelector('[aria-pressed=true]') as HTMLElement | null)?.focus()
  } else if (mode === 'ship') canvas.focus()
  chrome()
}
function setFree(on: boolean) {
  wake()
  state.free = on
  if (on) $('place').classList.remove('on')
  chrome()
}
function setEvidence(on: boolean) {
  wake()
  state.evidence = on
  evidenceUniform.value = on ? 1 : 0
  $('card').hidden = true
  chrome()
}
const locked = () => document.pointerLockElement === canvas
let dragging = false
/** Shows only what belongs to the present moment. */
function chrome() {
  const ship = state.mode === 'ship'
  $('evidence').hidden = !(ship && state.evidence)
  ;($('legend').lastElementChild as HTMLElement).hidden = !unrecorded.any
  $('rough').hidden = !(data.zones as Zone[]).some((z) => z.detail === 'plain')
  $('aim').hidden = !(ship && state.evidence && locked())
  $('flying').hidden = !(ship && state.free)
  $('flying').textContent = `Free camera, ${state.speed < 10 ? state.speed.toFixed(1) : Math.round(state.speed)} metres a second`
  $('corner').hidden = !(ship && touch)
  $('pause').hidden = !ship || touch || locked() || state.evidence || state.manual || hinted
  if (!ship) $('prompt').hidden = true
}
let hinted = false // the first look by dragging removes the notice for good
$('pause').innerHTML = `<strong>Click to look round</strong><span class="keys">${keyHelp} <b>Esc</b> frees the mouse.</span>`
$('pause').style.pointerEvents = 'none'
$('evidence-help').textContent = touch ? 'Touch any part to read its source.' : 'Click any part to read its source.'
$('legend').innerHTML = Object.entries(certainty)
  .concat([['', { colour: '#9a9a9a', words: 'Not recorded yet' }]])
  .map(([k, { colour, words }]) => `<li><i style="--c:${colour}"${k === 'D' ? ' class="striped"' : ''}></i>${words}</li>`).join('')
function lock() {
  if (touch || state.manual) return
  try { (canvas.requestPointerLock() as unknown as Promise<void> | undefined)?.catch?.(() => {}) } catch { /* dragging still works */ }
}
document.addEventListener('pointerlockchange', () => { hinted = false; chrome() })
async function toggleFree() {
  if (rides.active) return
  if (!state.free) return setFree(true)
  await zones.settle(world.feet)
  const floor = world.nearest(world.feet)
  if (floor) world.teleport(floor)
  else world.teleport(safe)
  velocity.set(0, 0, 0)
  eyeY = world.feet.y
  setFree(false)
  shown = ''
}
let tools: { toggle(): void } | undefined
async function openTools() {
  tools ??= (await import('./tools.ts')).tools(api)
  tools.toggle()
}
function act(code: string) {
  if (state.mode === 'cover' || state.manual) return
  if (code === 'KeyM') { setMode(state.mode === 'plan' ? 'ship' : 'plan'); if (state.mode === 'ship') lock() }
  else if (code === 'KeyF' || code === 'KeyV') {
    if (state.mode === 'plan') { setMode('ship'); lock() }
    if (code === 'KeyF') void toggleFree()
    else setEvidence(!state.evidence)
  } else if (code === 'Escape' && state.mode === 'plan') setMode('ship')
  else if (code === 'Escape' && choice) choose()
  else if (/^(Digit|Numpad)[1-9]$/.test(code) && choice) choice.go[Number(code.at(-1)) - 1]?.()
  else if (code === 'Escape' && !$('card').hidden) $('card').hidden = true
  else if (code === 'KeyT') void openTools()
  else if (code === 'KeyE' && state.mode === 'ship') use?.run()
  else if (code === 'Enter' && state.evidence && state.mode === 'ship') inspect(0, 0)
  else if (code === 'Equal') pace(1.25)
  else if (code === 'Minus') pace(0.8)
}
function pace(f: number) {
  if (!state.free || state.mode !== 'ship') return
  state.speed = T.MathUtils.clamp(state.speed * f, 0.5, 80)
  chrome()
}
$('aboard').onclick = () => { setMode('ship'); lock(); shown = '' }
$('corner').onclick = () => setMode('plan')
$('evidence-close').onclick = () => { setEvidence(false); lock() }
$('prompt').onclick = () => use?.run()
document.querySelectorAll<HTMLElement>('[data-do]').forEach((b) => (b.onclick = () => act(b.dataset.do!)))
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('select')) return
  if (state.mode === 'ship' && /^(Arrow|Space|Page)/.test(e.code) && !(e.target as Element).closest?.('button')) e.preventDefault()
  if (state.mode === 'ship') keys.add(e.code)
  if (!e.repeat) act(e.code)
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())
addEventListener('resize', resize)

// ---------- Mouse and touch
const turn = (x: number, y: number, k: number) => {
  state.yaw -= x * k
  state.pitch = T.MathUtils.clamp(state.pitch - y * k, -1.5, 1.5)
}
const fingers = new Map<number, { walk: boolean; x: number; y: number; moved: number }>()
canvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'ship') return
  if (!locked()) canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId, { walk: e.pointerType === 'touch' && e.clientX < innerWidth * 0.42, x: e.clientX, y: e.clientY, moved: 0 })
  dragging = false
})
canvas.addEventListener('pointermove', (e) => {
  if (state.mode !== 'ship') return
  if (locked()) return turn(e.movementX, e.movementY, 0.0022)
  const f = fingers.get(e.pointerId)
  if (!f) return
  if (f.walk) {
    stick.set(e.clientX - f.x, e.clientY - f.y).divideScalar(55).clampLength(0, 1)
    f.moved += 1
    return
  }
  const dx = e.clientX - f.x, dy = e.clientY - f.y
  f.moved += Math.abs(dx) + Math.abs(dy)
  if (f.moved > 5) dragging = true
  if (dragging && !touch && !hinted) { hinted = true; chrome() }
  turn(dx, dy, e.pointerType === 'touch' ? 0.0052 : 0.004)
  f.x = e.clientX
  f.y = e.clientY
})
const lift = (e: PointerEvent) => {
  const f = fingers.get(e.pointerId)
  if (!f) return
  fingers.delete(e.pointerId)
  if (f.walk) stick.set(0, 0)
  if (f.moved > 5 || state.mode !== 'ship' || e.type === 'pointercancel') return
  if (state.evidence) {
    if (locked()) inspect(0, 0)
    else inspect((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
  } else if (!locked()) lock()
}
canvas.addEventListener('pointerup', lift)
canvas.addEventListener('pointercancel', lift)
addEventListener('wheel', (e) => { if (locked() || e.target === canvas) pace(e.deltaY < 0 ? 1.18 : 1 / 1.18) }, { passive: true })

function inspect(x: number, y: number) {
  const ray = new T.Raycaster()
  ray.setFromCamera(new T.Vector2(x, y), cam)
  const hit = ray.intersectObjects([...zones.active.values()].map((v) => v.root))[0]
  const card = $('card')
  card.hidden = !hit
  if (!hit) return
  const d = hit.object.userData,
    item = d.ranges?.find((r: { end: number }) => r.end > (hit.faceIndex ?? -1))?.data ?? d.items?.[hit.instanceId ?? 0] ?? d,
    known = certainty[item.conf]
  card.style.setProperty('--c', known?.colour ?? '#9a9a9a')
  card.innerHTML = '<h2></h2><p></p><p></p>'
  const name = String(item.label ?? item.name ?? hit.object.name ?? '').replace(/[_-]+/g, ' ').replace(/\.\d+$/, '').trim()
  const lines = [name ? name[0].toUpperCase() + name.slice(1) : 'Unnamed part', known?.words ?? 'No record of how this is known', item.src ? 'Source: ' + item.src : 'No source recorded']
  if (item.plain) lines[1] += '. This room is not detailed yet'
  lines.forEach((s, i) => (card.children[i].textContent = s))
}

// ---------- Doors, lifts and ladders within reach
type Use = { words: string; run: () => void; d: number }
let use: Use | undefined
const NOT_BUILT = 'Not built yet'
/** The decks a lift goes to, highest first. Closes when the visitor walks away. */
let choice: { link: Link; from: number; go: (() => void)[] } | undefined
function choose(link?: Link, from = 0) {
  const box = $('decklist')
  choice = undefined
  box.hidden = !link
  if (!link) return
  const stops = stopsOf(link).map((stop, i) => ({ stop, i })).sort((a, b) => b.stop.foot[2] - a.stop.foot[2])
  const go = stops.map(({ stop, i }) => () => {
    if (i === from || !rides.built(stop)) return
    choose()
    rides.take(link, from, i)
  })
  choice = { link, from, go }
  box.replaceChildren(...stops.map(({ stop, i }, n) => {
    const b = document.createElement('button')
    b.innerHTML = '<b></b><span></span><i></i>'
    b.children[0].textContent = touch ? '' : String(n + 1)
    b.children[1].textContent = deckName(stop.deck)
    b.children[2].textContent = i === from ? 'You are here' : rides.built(stop) ? '' : NOT_BUILT
    b.disabled = i === from || !rides.built(stop)
    b.onclick = go[n]
    return b
  }))
  chrome()
}
function reach() {
  let best: Use | undefined
  const look = new T.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw))
  const offer = (p: T.Vector3, far: number, words: string, run: () => void) => {
    const to = p.clone().sub(world.feet)
    if (Math.abs(to.y) > 1.6) return
    const d = to.setY(0).length()
    if (d > far || (d > 0.7 && to.dot(look) / d < 0.3) || (best && best.d <= d)) return
    best = { words, run, d }
  }
  if (!state.free && !rides.active && state.ready) {
    for (const { doors } of zones.active.values())
      for (const door of doors) {
        // Asking for the floor on both sides is slow, and a deck has hundreds of doors.
        if (door.gate || door.centre.distanceToSquared(world.feet) > 9) continue
        const shut = !door.open && !door.leads
        // While floors are still arriving, nobody can say that a place is missing.
        if (shut && zones.busy) continue
        offer(door.centre.clone().setY(door.centre.y - 1), 2, shut ? NOT_BUILT : door.open ? 'Close the door' : 'Open the door', () => door.toggle())
      }
    for (const link of links) {
      if (link.type !== 'lift') {
        for (const down of [false, true])
          offer(ship(down ? link.top! : link.bottom!), 1.5, `Climb ${down ? 'down' : 'up'}`, () => rides.climb(link, down))
        continue
      }
      const stops = stopsOf(link)
      stops.forEach((stop, i) => {
        const other = stops.length === 2 ? 1 - i : -1
        offer(ship(stop.foot), 1.9, other < 0 ? 'Take the lift' : `Take the lift ${stops[other].foot[2] < stop.foot[2] ? 'down' : 'up'}`,
          () => (other < 0 || !rides.built(stops[other]) ? choose(link, i) : rides.take(link, i, other)))
      })
    }
  }
  use = best
  if (choice && (state.mode !== 'ship' || rides.active || state.free || ship(stopsOf(choice.link)[choice.from].foot).distanceTo(world.feet) > 2.2)) choose()
  const prompt = $('prompt'),
    words = rides.active ? rides.words : (best?.words ?? '')
  prompt.hidden = !words || !!choice || state.mode !== 'ship' || state.manual
  const html = rides.active || touch || words === NOT_BUILT ? words : `<b>E</b>${words}`
  if (prompt.innerHTML !== html) prompt.innerHTML = html
}

// ---------- Movement
const held = (...k: string[]) => Number(k.some((c) => keys.has(c)))
function move(dt: number) {
  state.yaw += (held('ArrowLeft') - held('ArrowRight')) * dt * 1.7
  state.pitch = T.MathUtils.clamp(state.pitch + (held('PageUp') - held('PageDown')) * dt * 1.2, -1.5, 1.5)
  if (rides.active) {
    rides.step(dt)
    if (rides.look !== undefined) {
      const d = Math.atan2(Math.sin(rides.look - state.yaw), Math.cos(rides.look - state.yaw))
      state.yaw += d * (1 - Math.exp(-dt * 5))
    }
    velocity.set(0, 0, 0)
    return
  }
  const want = new T.Vector3(
    held('KeyD') - held('KeyA') + stick.x, 0,
    held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp') + stick.y,
  ).clampLength(0, 1)
  if (state.free) want.applyEuler(new T.Euler(state.pitch, state.yaw, 0, 'YXZ'))
  else want.applyAxisAngle(new T.Vector3(0, 1, 0), state.yaw)
  if (state.free) want.y += held('Space') - held('KeyQ')
  if (state.drive) want.copy(state.drive).sub(world.feet).setY(0).clampLength(0, 1)
  want.multiplyScalar((state.free ? state.speed : 1.4) * (held('ShiftLeft', 'ShiftRight') ? 2.1 : 1))
  velocity.lerp(want, 1 - Math.exp(-dt * (state.free ? 7 : 11)))
  if (velocity.lengthSq() < 1e-5) velocity.set(0, 0, 0)
  const d = velocity.clone().multiplyScalar(dt)
  if (state.free) world.feet.add(d)
  else {
    // Stand still until the floors here have arrived.
    if (!zones.solidAt(world.feet.clone().add(d))) return
    world.step(d, dt)
    if (world.grounded) safeTime += dt
    if (safeTime > 1) { safeTime = 0; safe.copy(world.feet) }
  }
}
let safeTime = 0
const lowest = Math.min(...data.zones.map((z: any) => z.bounds[0][2])) - 6

// ---------- Drawing
const ahead = new T.Vector3()
function place() {
  cam.position.set(world.feet.x, (state.free ? world.feet.y : eyeY) + eye, world.feet.z)
  cam.rotation.set(state.pitch, state.yaw, 0, 'YXZ')
  lens()
}
/** Without reversed depth the near plane has to follow the nearest thing, which is the ship or the water under the eye. */
function lens() {
  const gap = renderer.capabilities.reversedDepthBuffer ? 0 : Math.min(zones.clear(cam.position), sea ? Math.max(0, cam.position.y - sea.level) : Infinity)
  const near = T.MathUtils.clamp(gap * 0.35, 0.05, 100)
  if (Math.abs(near / cam.near - 1) > 0.1) cam.near = near
  cam.updateProjectionMatrix()
  pixel.value = 1 / (cam.projectionMatrix.elements[5] * renderer.domElement.height * smooth.scale)
}
function light(dt: number) {
  cam.getWorldDirection(ahead).multiplyScalar(2.5).add(cam.position)
  daylight.adapt(cam.position, ahead, world, zones.volume(cam.position), dt)
  zones.shadowChanges(cam, daylight.sun.shadow.getFrustum())
  // Coalesce changes to visible outer zones. Interior arrivals never dirty the whole map.
  if (zones.arrived && last - drawn > 1000) { zones.arrived = false; drawn = last; daylight.redraw() }
  if (!still.matches && !rest.full) outside.uTime.value += dt
  daylight.follow(world.feet, zones.changed)
  zones.changed = false
}
let last = performance.now(), tick = 0, drawn = -1e9, firstMotion = true
const stats = { ms: 0, calls: 0, triangles: 0, frames: undefined as number[] | undefined }
function frame(now: number) {
  requestAnimationFrame(frame)
  const ms = now - last
  last = now
  const dt = Math.min(0.07, ms / 1000)
  zones.tick(dt, still.matches)
  if (state.manual || !state.ready || state.mode !== 'ship') { wake(); return }
  stats.frames?.push(ms)
  const n = Math.ceil(dt * 90)
  for (let i = 0; i < n; i++) move(dt / n)
  // Steps are climbed one by one by the feet. The eyes follow a little softer, as they do in a body.
  eyeY = Math.abs(world.feet.y - eyeY) > 0.6 ? world.feet.y : eyeY + (world.feet.y - eyeY) * (1 - Math.exp(-dt * 13))
  if (world.feet.y < lowest && !state.free) { world.teleport(safe); eyeY = safe.y }
  // Once the visitor stops, finish exposure and draw one full-size picture.
  // Leave the canvas alone until movement, a door or the scene changes.
  const moving = !!stats.frames || rides.active || rest.revision !== zones.revision ||
    rest.yaw !== state.yaw || rest.pitch !== state.pitch || rest.feet.distanceToSquared(world.feet) > 1e-8 ||
    (!state.free && Math.abs(eyeY - world.feet.y) > 0.001)
  if (moving) {
    rest.since = now
    rest.revision = zones.revision
    rest.feet.copy(world.feet)
    rest.yaw = state.yaw
    rest.pitch = state.pitch
    if (firstMotion && data.hull && !stats.frames && !stills.on) quality.start(innerWidth, innerHeight)
    if ((firstMotion || rest.full) && ratio() !== quality.ratio) setRatio(quality.ratio)
    firstMotion = false
    rest.full = false
  } else if (rest.full && !zones.busy && !zones.arrived) {
    // Nothing to draw, but the room's name still has to catch up with a visitor who has stopped.
    if ((tick += dt) > 0.15) { tick = 0; announce(now) }
    return
  }
  else if (!zones.busy && !zones.arrived && now - rest.since >= 1000/3) {
    rest.full = true
    if (ratio() !== quality.ceiling) setRatio(quality.ceiling)
    daylight.exposure = 0
  }
  place()
  zones.show(cam.position)
  light(dt)
  sea?.see(cam.position)
  zones.shadow = { triangles: 0, calls: 0 }
  const nearShadow = daylight.sun.shadow.needsUpdate, wholeShadow = daylight.whole.shadow.needsUpdate
  smooth.render(scene, cam, !rest.full && !stats.frames && !stills.on)
  if (nearShadow && !daylight.sun.shadow.needsUpdate)
    zones.shadowDrawn(wholeShadow && !daylight.whole.shadow.needsUpdate)
  stats.ms = ms
  // What the visitor sees, without the shadow map.
  stats.calls = renderer.info.render.calls - zones.shadow.calls
  stats.triangles = renderer.info.render.triangles - zones.shadow.triangles
  if ((tick += dt) > 0.15) {
    tick = 0
    zones.update(world.feet)
    rides.settle()
    announce(now)
    reach()
  }
  // A slow machine gets fewer pixels before it gets fewer frames.
  if (!stats.frames && !rest.full && quality.sample(ms)) setRatio(quality.ratio)
}
/** Moves the ship to another hour of the voyage. */
function setMoment(id: string) {
  const m = moments.find((q) => q.id === id)
  if (!m) return
  wake()
  daylight.set(m)
  document.querySelectorAll<HTMLElement>('[data-moment]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.moment === id)))
}
for (const m of moments) {
  const b = document.createElement('button')
  b.dataset.moment = m.id
  b.innerHTML = `${m.name}<small>${m.when}</small>`
  b.onclick = () => setMoment(m.id)
  $('moments').append(b)
}
setMoment(query.get('moment') ?? moments[0].id)
const api = { T, smooth, lens, setMoment, moments, data, datum, levels, scene, cam, renderer, daylight, sea, zones, world, rides, state, stats, places, links, resize, visit, setMode, setEvidence, setFree, setDoor: reach, use: () => use, chrome, lengthM: datum ? datum.length * 0.3048 : undefined }
export type Api = typeof api
Object.assign(window, { app: api })

addEventListener('error', () => { if (!state.ready) $('aboard').textContent = 'The ship could not be loaded' })
resize()
await document.fonts.ready
cover()
$('profile').addEventListener('load', cover)
requestAnimationFrame(frame)
await visit(0)
if (query.has('shot')) (await import('./shot.ts')).shot(api)
else {
  const go = $<HTMLButtonElement>('aboard')
  go.disabled = false
  go.textContent = 'Go aboard'
  cover()
  if (query.get('tools') === '1') void openTools()
}
document.documentElement.dataset.ready = '1'
