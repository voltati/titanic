// SPDX-License-Identifier: GPL-3.0-or-later
// The ship's plan: a side view and one deck, drawn from the manifest's zone bounds.
// The 1911 drawing lies underneath when the zones are in real ship coordinates.
import { deckKey, deckName, deckOrder, type Rows } from './datum.ts'
import type { Zone } from './zones.ts'
export type Place = [deck: string, name: string, x: number, y: number, z: number, heading?: number]
const NS = 'http://www.w3.org/2000/svg',
  FT = 0.3048
const el = (tag: string, attrs: Record<string, string | number>, parent?: Element) => {
  const e = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v))
  parent?.append(e)
  return e
}
const $ = (id: string) => document.getElementById(id)!
/** A zone can hold more than one deck: its own, and those of the places inside it. */
export const decksOf = (z: Zone, places: Place[]) =>
  new Set([deckKey(z.deck), ...places.filter((p) => [2, 3, 4].every((k) => (p[k] as number) >= z.bounds[0][k - 2] - 0.05 && (p[k] as number) <= z.bounds[1][k - 2])).map((p) => deckKey(p[0]))])
export class Plan {
  deck = 'boat'
  zones: Zone[]
  places: Place[]
  mock: boolean
  levels: Rows
  go: (i: number) => void
  you = { x: 0, y: 0, z: 0, heading: 0 }
  private zoom = 1
  private centre?: [number, number]
  private box: number[] // x0 x1 y0 y1 z0 z1 in metres
  constructor(zones: Zone[], places: Place[], mock: boolean, levels: Rows, go: (i: number) => void) {
    Object.assign(this, { zones, places, mock, levels, go })
    this.zones = zones
    this.places = places
    this.mock = mock
    this.levels = levels
    this.go = go
    const all = (k: number, pick: (...n: number[]) => number) => pick(...zones.flatMap((z) => z.bounds.map((b) => b[k])))
    this.box = mock
      ? [all(0, Math.min) - 1, all(0, Math.max) + 1, all(1, Math.min) - 1, all(1, Math.max) + 1, all(2, Math.min) - 1, all(2, Math.max) + 1]
      : [-4 * FT, 888 * FT, -52 * FT, 52 * FT, -3 * FT, 245 * FT]
    const deck = $('deck')
    deck.addEventListener('wheel', (e) => {
      e.preventDefault()
      this.scale(e.deltaY < 0 ? 1.25 : 0.8, e as WheelEvent)
    }, { passive: false })
    let from: [number, number] | undefined, start: [number, number] | undefined
    const fingers = new Map<number, [number, number]>()
    let spread = 0
    const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) }
    deck.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') fingers.set(e.pointerId, [e.clientX, e.clientY])
      if (fingers.size === 2) { spread = gap(); from = undefined; return }
      if ((e.target as Element).closest('.spot') || this.zoom === 1) return
      from = [e.clientX, e.clientY]
      start = this.centre
      deck.setPointerCapture(e.pointerId)
    })
    for (const end of ['pointerup', 'pointercancel']) addEventListener(end, (e) => fingers.delete((e as PointerEvent).pointerId))
    deck.addEventListener('pointermove', (e) => {
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY])
      if (fingers.size === 2) {
        const now = gap(), [a, b] = [...fingers.values()]
        this.scale(now / Math.max(spread, 1), { clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 })
        spread = now
        return
      }
      if (!from || !start) return
      const [a, b] = this.upright ? [from[1] - e.clientY, e.clientX - from[0]] : [e.clientX - from[0], e.clientY - from[1]]
      this.centre = [start[0] + a / this.k, start[1] - b / this.k]
      this.draw()
    })
    deck.addEventListener('lostpointercapture', () => (from = undefined))
  }
  private k = 1
  get upright() {
    return matchMedia('(max-width: 760px), (orientation: portrait)').matches
  }
  private scale(f: number, e?: { clientX: number; clientY: number }) {
    const before = this.zoom
    this.zoom = Math.min(24, Math.max(1, this.zoom * f))
    const [x0, x1, y0, y1] = this.box
    if (this.zoom === 1) this.centre = undefined
    else {
      const c = (this.centre ??= [(x0 + x1) / 2, (y0 + y1) / 2])
      if (e) {
        const r = $('deck').getBoundingClientRect()
        const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2
        const [a, b] = this.upright ? [-dy, dx] : [dx, dy]
        const shift = (1 - before / this.zoom) / this.k
        c[0] -= a * shift
        c[1] += b * shift
      }
    }
    this.draw()
  }
  open(you: Plan['you'], deck: string) {
    this.you = you
    this.deck = deckKey(deck)
    // A phone shows the part of the deck round the visitor, large enough to read.
    const near = this.upright && !this.mock
    this.zoom = near ? 4 : 1
    this.centre = near ? [you.x, 0] : undefined
    this.draw()
  }
  /** Height left for the drawings on an upright screen. */
  private room() {
    const rest = ['header', '#decks', '.below', 'footer'].reduce((s, q) => s + ($('plan').querySelector(q) as HTMLElement).offsetHeight, 0)
    return Math.max(180, innerHeight - rest - 40 - 36)
  }
  draw(again = true) {
    const [x0, x1, y0, y1, z0, z1] = this.box
    const up = this.upright
    const L = x1 - x0, B = y1 - y0, H = z1 - z0
    const side = $('side') as unknown as SVGSVGElement, deck = $('deck') as unknown as SVGSVGElement
    // Landscape: both drawings share one scale and the bow is at the right. Portrait: the bow is up.
    let k: number, length: number, width: number
    if (up) {
      const room = this.room()
      k = Math.min(room / L, (innerWidth - 56) / (B + H))
      length = L * k
      width = innerWidth - 56 - H * k
    } else {
      const page = $('plan').clientWidth - 2 * Math.max(innerWidth * 0.05, 22)
      k = Math.min(page / L, Math.max(130, innerHeight - (innerHeight < 640 ? 215 : 380)) / (B + H))
      length = page
      width = B * k
    }
    const size = (svg: SVGSVGElement, across: number) => {
      const [w, h] = up ? [across, length] : [length, across]
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
      svg.style.width = w + 'px'
      svg.style.height = h + 'px'
      svg.replaceChildren()
      // Coordinates below: a runs from stern to bow, b runs from the top of the sheet down.
      const g = el('g', {}, svg)
      return { g, at: (a: number, b: number) => (up ? [b, length - a] : [a, b]) }
    }
    const rect = (s: ReturnType<typeof size>, a0: number, b0: number, a1: number, b1: number, cls: string) => {
      const p = s.at(a0, b0), q = s.at(a1, b1)
      return el('rect', { x: Math.min(p[0], q[0]), y: Math.min(p[1], q[1]), width: Math.abs(q[0] - p[0]), height: Math.abs(q[1] - p[1]), class: cls }, s.g)
    }
    const sheet = (s: ReturnType<typeof size>, href: string, a: number, b: number, w: number, h: number, opacity: number) =>
      el('image', { href, width: w, height: h, opacity, preserveAspectRatio: 'none', transform: up ? `matrix(0 -1 1 0 ${b} ${length - a})` : `translate(${a} ${b})` }, s.g)
    const off = (length - L * k) / 2
    // Side view
    const S = size(side, H * k), sa = (x: number) => off + (x1 - x) * k, sb = (z: number) => (z1 - z) * k
    if (!this.mock) sheet(S, '/sheet/profile.png', sa(886 * FT), sb(246 * FT), 890 * FT * k, 250 * FT * k, 0.75)
    else
      for (const l of this.levels) {
        const p = S.at(sa(x1), sb(l.z(0))), q = S.at(sa(x0), sb(l.z(0)))
        el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: '#15181c', 'stroke-width': 0.6, 'stroke-dasharray': '7 5' }, S.g)
      }
    for (const z of this.zones) {
      const [a, b] = z.bounds
      const r = rect(S, sa(b[0]), sb(b[2]), sa(a[0]), sb(a[2]), 'zone' + (this.on(z) ? '' : ' off') + (z.detail === 'plain' ? ' plain' : ''))
      r.addEventListener('click', () => this.show(z.deck))
      r.setAttribute('style', 'cursor:pointer;pointer-events:all')
    }
    this.mark(S.g, S.at(sa(this.you.x), sb(this.you.z + 1)))
    // Deck names
    const present = new Set(this.zones.flatMap((z) => [...decksOf(z, this.places)]))
    $('decks').replaceChildren(
      ...(this.mock ? deckOrder.filter((d) => present.has(d)) : deckOrder).map((d) => {
        const b = document.createElement('button')
        b.textContent = up && !this.mock ? (d === 'boat' ? 'Boat' : d) : deckName(d)
        b.disabled = !present.has(d)
        b.title = b.disabled ? 'Not built yet' : ''
        b.setAttribute('aria-label', deckName(d))
        b.setAttribute('aria-pressed', String(d === this.deck))
        b.onclick = () => { this.show(d); ($('decks').querySelector('[aria-pressed=true]') as HTMLElement).focus() }
        return b
      }),
    )
    // Deck plan
    this.k = k * this.zoom
    const c = this.centre ?? [(x0 + x1) / 2, (y0 + y1) / 2],
      kk = this.k
    const D = size(deck, width), da = (x: number) => length / 2 + (c[0] - x) * kk, db = (y: number) => width / 2 + (y - c[1]) * kk
    if (!this.mock) sheet(D, `/sheet/deck-${this.deck === 'boat' ? 'BOAT' : this.deck}.png`, da(888 * FT), db(-52 * FT), 893 * FT * kk, 104 * FT * kk, 0.7)
    for (const z of this.zones)
      if (this.on(z)) rect(D, da(z.bounds[1][0]), db(z.bounds[0][1]), da(z.bounds[0][0]), db(z.bounds[1][1]), 'zone' + (z.detail === 'plain' ? ' plain' : ''))
    const taken: number[][] = [], index = $('index')
    index.replaceChildren()
    const here = this.places.map((p, i) => ({ p, i })).filter(({ p }) => deckKey(p[0]) === this.deck)
    const [W, HH] = up ? [width, length] : [length, width]
    for (const { p } of here) {
      const [x, y] = D.at(da(p[2]), db(p[3]))
      taken.push([x - 6, y - 6, x + 6, y + 6])
    }
    here.forEach(({ p, i }, n) => {
      const [x, y] = D.at(da(p[2]), db(p[3]))
      const li = document.createElement('li'), b = document.createElement('button')
      b.innerHTML = '<b></b><span></span>'
      b.firstElementChild!.textContent = String(n + 1)
      b.lastElementChild!.textContent = p[1]
      b.onclick = () => this.go(i)
      li.append(b)
      index.append(li)
      if (x < 0 || y < 0 || x > W || y > HH) return
      const g = el('g', { class: 'spot' }, D.g)
      el('circle', { class: 'hit', cx: x, cy: y, r: 20 }, g)
      el('circle', { class: 'dot', cx: x, cy: y, r: 4.5 }, g)
      // The name stands beside its point if there is room, otherwise its number does.
      const length_ = p[1].length * 9.2
      const tries: [number, number, string, string][] = [
        [x + 11, y, 'start', p[1]], [x - 11, y, 'end', p[1]], [x, y - 18, 'middle', p[1]], [x, y + 19, 'middle', p[1]], [x + 8, y - 8, 'start', String(n + 1)],
      ]
      for (const [tx, ty, anchor, text] of tries) {
        const w = text === p[1] ? length_ : 16
        const l = anchor === 'start' ? tx : anchor === 'end' ? tx - w : tx - w / 2
        const r = [l, ty - 12, l + w, ty + 12]
        const last = text !== p[1]
        if (!last && (r[0] < 0 || r[2] > W || r[1] < 0 || r[3] > HH || taken.some((o) => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]))) continue
        taken.push(r)
        el('text', { x: tx, y: ty + 6, 'text-anchor': anchor, 'font-size': 19 }, g).textContent = text
        break
      }
      g.addEventListener('click', () => this.go(i))
      const hot = (on: boolean) => () => { g.classList.toggle('hot', on); b.classList.toggle('hot', on) }
      for (const e of [g, b] as Element[]) {
        e.addEventListener('pointerenter', hot(true))
        e.addEventListener('pointerleave', hot(false))
      }
      b.addEventListener('focus', hot(true))
      b.addEventListener('blur', hot(false))
    })
    if (!here.length) index.textContent = 'No place to visit on this deck yet.'
    const mine = this.zones.some((z) => this.on(z) && this.you.z > z.bounds[0][2] - 0.5 && this.you.z < z.bounds[1][2] && this.you.x > z.bounds[0][0] - 1 && this.you.x < z.bounds[1][0] + 1)
    if (mine) this.mark(D.g, D.at(da(this.you.x), db(this.you.y)), this.you.heading)
    const rough = this.zones.some((z) => z.detail === 'plain' && this.on(z)) ? ' Dashed ones are not detailed yet.' : ''
    $('source').textContent = this.mock
      ? 'A test structure, not a part of Titanic.' + rough
      : 'Shaded spaces can be visited.' + rough + ' Drawing: The Shipbuilder, June 1911, for Olympic and Titanic. Titanic differed on B deck and in parts of A, C and D. ' + (matchMedia('(pointer: coarse)').matches ? 'Spread two fingers to enlarge.' : 'Turn the wheel to enlarge.')
    // The list may have changed height.
    if (up && again && Math.abs(this.room() - length) > 3) this.draw(false)
  }
  private on(z: Zone) {
    return decksOf(z, this.places).has(this.deck)
  }
  private show(deck: string) {
    this.deck = deckKey(deck)
    this.draw()
  }
  /** A red point, with a tick towards where the visitor looks. */
  private mark(g: Element, [x, y]: number[], heading?: number) {
    if (heading !== undefined) {
      // heading: 0 looks aft, 90 looks to starboard
      const h = (heading * Math.PI) / 180, a = -Math.cos(h), b = Math.sin(h)
      const [dx, dy] = this.upright ? [b, -a] : [a, b]
      el('path', { class: 'you', d: `M${x + dx * 27} ${y + dy * 27}L${x - dy * 9} ${y + dx * 9}L${x + dy * 9} ${y - dx * 9}Z` }, g)
    }
    el('circle', { class: 'you', cx: x, cy: y, r: 8 }, g)
  }
}
