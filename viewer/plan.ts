// SPDX-License-Identifier: GPL-3.0-or-later
// The ship's plan: a side view and one deck, drawn from the manifest's zone bounds.
// The 1911 drawing lies underneath when the zones are in real ship coordinates.
import { deckKey, deckName, deckOrder, type Rows } from './datum.ts'
import { placeLabel, unfinished } from './rooms.ts'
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
/** Does a place lead to a plain room? No light grid is loaded here, so the open Boat Deck is told by its name. */
export function roughPlace(zones: Zone[], [, name, x, y, z]: Place) {
  const c = [x, y, z], at = [x, y, z + 0.9]
  const zone = zones.find((q) => at.every((v, k) => v >= q.bounds[0][k] && v <= q.bounds[1][k]))
  return unfinished(zone, c, 0, !/(^open |: )boat deck\b/i.test(name))
}
export class Plan {
  deck = 'boat'
  zones: Zone[]
  places: Place[]
  mock: boolean
  levels: Rows
  go: (i: number) => void
  you = { x: 0, y: 0, z: 0, heading: 0 }
  private rough: boolean[]
  private zoom = 1
  private centre?: [number, number]
  private box: number[] // x0 x1 y0 y1 z0 z1 in metres
  private k = 1
  constructor(zones: Zone[], places: Place[], mock: boolean, levels: Rows, go: (i: number) => void) {
    this.zones = zones
    this.places = places
    this.mock = mock
    this.levels = levels
    this.go = go
    this.rough = places.map((p) => roughPlace(zones, p))
    const all = (k: number, pick: (...n: number[]) => number) => pick(...zones.flatMap((z) => z.bounds.map((b) => b[k])))
    this.box = mock
      ? [all(0, Math.min) - 1, all(0, Math.max) + 1, all(1, Math.min) - 1, all(1, Math.max) + 1, all(2, Math.min) - 1, all(2, Math.max) + 1]
      : [-4 * FT, 888 * FT, -52 * FT, 52 * FT, -3 * FT, 245 * FT]
    const deck = $('deck')
    deck.addEventListener('wheel', (e) => {
      if (this.small) return
      e.preventDefault()
      this.scale(e.deltaY < 0 ? 1.25 : 0.8, e as WheelEvent)
    }, { passive: false })
    let from: [number, number] | undefined, start: [number, number] | undefined
    deck.addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('.spot') || this.zoom === 1) return
      from = [e.clientX, e.clientY]
      start = this.centre
      deck.setPointerCapture(e.pointerId)
    })
    deck.addEventListener('pointermove', (e) => {
      if (!from || !start) return
      this.centre = [start[0] + (e.clientX - from[0]) / this.k, start[1] - (e.clientY - from[1]) / this.k]
      this.draw()
    })
    deck.addEventListener('lostpointercapture', () => (from = undefined))
  }
  /** A phone shows no side view, and a deck that is wider than the screen and moves sideways under the finger. */
  get small() {
    return matchMedia('(max-width: 760px), (max-height: 560px)').matches
  }
  private scale(f: number, e: { clientX: number; clientY: number }) {
    const before = this.zoom
    this.zoom = Math.min(24, Math.max(1, this.zoom * f))
    const [x0, x1, y0, y1] = this.box
    if (this.zoom === 1) this.centre = undefined
    else {
      const c = (this.centre ??= [(x0 + x1) / 2, (y0 + y1) / 2])
      const r = $('deck').getBoundingClientRect()
      const shift = (1 - before / this.zoom) / this.k
      c[0] -= (e.clientX - r.left - r.width / 2) * shift
      c[1] += (e.clientY - r.top - r.height / 2) * shift
    }
    this.draw()
  }
  open(you: Plan['you'], deck: string) {
    this.you = you
    this.deck = deckKey(deck)
    this.zoom = 1
    this.centre = undefined
    this.draw()
    $('index').scrollTop = 0
    const sheet = $('sheet')
    sheet.scrollLeft = ((this.box[1] - you.x) / (this.box[1] - this.box[0])) * sheet.scrollWidth - sheet.clientWidth / 2
    // By hand, because scrollIntoView would also move the page round it.
    const tab = $('decks').querySelector<HTMLElement>('[aria-pressed=true]')
    if (tab) $('decks').scrollLeft = tab.offsetLeft - $('decks').offsetLeft - ($('decks').clientWidth - tab.offsetWidth) / 2
  }
  draw() {
    const page = $('places').clientWidth
    if (!page) return // the settings are open in its place
    const [x0, x1, y0, y1, z0, z1] = this.box
    const L = x1 - x0, B = y1 - y0, H = z1 - z0
    // Both drawings share one scale, and the bow is at the right.
    const length = this.small ? Math.max(page, 1000) : page
    const k = this.small ? length / L : Math.min(page / L, Math.max(120, innerHeight - 480) / (B + H))
    const size = (id: string, height: number) => {
      const svg = $(id)
      svg.setAttribute('viewBox', `0 0 ${length} ${height}`)
      svg.style.width = length + 'px'
      svg.style.height = height + 'px'
      svg.replaceChildren()
      return svg
    }
    const rect = (svg: Element, a: number, b: number, c: number, d: number, cls: string) =>
      el('rect', { x: Math.min(a, c), y: Math.min(b, d), width: Math.abs(c - a), height: Math.abs(d - b), class: cls }, svg)
    const sheet = (svg: Element, href: string, x: number, y: number, width: number, height: number, opacity: number) =>
      el('image', { href, x, y, width, height, opacity, preserveAspectRatio: 'none' }, svg)
    // The rooms worth a visit on this deck. Everything else is left to the drawing.
    const fine = this.zones.filter((z) => !z.outside && (this.mock || z.detail !== 'plain') && !/-seats-|-lifts$/.test(z.id) && this.on(z))
    // Side view
    const off = (length - L * k) / 2
    const S = size('side', H * k), sa = (x: number) => off + (x1 - x) * k, sb = (z: number) => (z1 - z) * k
    if (!this.mock) sheet(S, '/sheet/profile.png', sa(886 * FT), sb(246 * FT), 890 * FT * k, 250 * FT * k, 0.75)
    else
      for (const l of this.levels)
        el('line', { x1: sa(x1), y1: sb(l.z(0)), x2: sa(x0), y2: sb(l.z(0)), stroke: '#15181c', 'stroke-width': 0.6, 'stroke-dasharray': '7 5' }, S)
    for (const z of fine) rect(S, sa(z.bounds[1][0]), sb(z.bounds[1][2]), sa(z.bounds[0][0]), sb(z.bounds[0][2]), 'zone')
    for (const z of this.zones) {
      if (z.outside) continue
      rect(S, sa(z.bounds[1][0]), sb(z.bounds[1][2]), sa(z.bounds[0][0]), sb(z.bounds[0][2]), 'pick').addEventListener('click', () => this.show(z.deck))
    }
    this.mark(S, sa(this.you.x), sb(this.you.z + 1))
    // Deck names
    const present = new Set(this.zones.flatMap((z) => [...decksOf(z, this.places)]))
    $('decks').replaceChildren(
      ...deckOrder.filter((d) => present.has(d)).map((d) => {
        const b = document.createElement('button')
        b.textContent = deckName(d)
        b.setAttribute('aria-pressed', String(d === this.deck))
        b.onclick = () => { this.show(d); $('decks').querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true }) }
        return b
      }),
    )
    // Deck plan
    const kk = (this.k = k * this.zoom), height = B * k
    const c = this.centre ?? [(x0 + x1) / 2, (y0 + y1) / 2]
    const D = size('deck', height), da = (x: number) => length / 2 + (c[0] - x) * kk, db = (y: number) => height / 2 + (y - c[1]) * kk
    if (!this.mock) sheet(D, `/sheet/deck-${this.deck === 'boat' ? 'BOAT' : this.deck}.png`, da(888 * FT), db(-52 * FT), 893 * FT * kk, 104 * FT * kk, 0.7)
    for (const z of fine) rect(D, da(z.bounds[1][0]), db(z.bounds[0][1]), da(z.bounds[0][0]), db(z.bounds[1][1]), 'zone')
    this.list(D, da, db, length, height)
    if (this.zones.some((z) => this.on(z) && this.you.z > z.bounds[0][2] - 0.5 && this.you.z < z.bounds[1][2] && this.you.x > z.bounds[0][0] - 1 && this.you.x < z.bounds[1][0] + 1))
      this.mark(D, da(this.you.x), db(this.you.y), this.you.heading)
    $('source').textContent = this.mock
      ? 'A test structure, not a part of Titanic.'
      : 'Red rooms are finished. Drawing: The Shipbuilder, June 1911, for Olympic and Titanic. Titanic differed on B deck and in parts of A, C and D.' + (this.small ? '' : ' Turn the wheel over a deck to enlarge it.')
  }
  /** Numbers on the deck and the same numbers with names below it, finished rooms first. */
  private list(svg: Element, da: (x: number) => number, db: (y: number) => number, width: number, height: number) {
    const index = $('index'), here = this.places.map((p, i) => ({ p, i, rough: this.rough[i] })).filter(({ p }) => deckKey(p[0]) === this.deck)
    index.replaceChildren()
    let n = 0
    for (const rough of [false, true]) {
      const part = here.filter((q) => q.rough === rough)
      if (!part.length) continue
      const head = document.createElement('h3'), list = document.createElement('ol')
      head.innerHTML = rough ? 'Unfinished <small>walls, floors, doors and lamps only</small>' : 'Finished'
      list.className = rough ? 'rough' : ''
      if (!this.mock) index.append(head)
      index.append(list)
      for (const { p, i } of part) {
        const number = String(++n), name = placeLabel(p[1])
        const li = document.createElement('li'), b = document.createElement('button')
        b.innerHTML = '<b></b><span></span>'
        b.firstElementChild!.textContent = number
        b.lastElementChild!.textContent = name
        b.onclick = () => this.go(i)
        li.append(b)
        list.append(li)
        const x = da(p[2]), y = db(p[3])
        if (x < 0 || y < 0 || x > width || y > height) continue
        const g = el('g', { class: 'spot' + (rough ? ' rough' : '') }, svg)
        el('title', {}, g).textContent = name
        el('circle', { class: 'hit', cx: x, cy: y, r: 16 }, g)
        el('circle', { class: 'dot', cx: x, cy: y, r: 9.5 }, g)
        el('text', { x, y: y + 4.5 }, g).textContent = number
        g.addEventListener('click', () => this.go(i))
        const hot = (on: boolean) => () => { g.classList.toggle('hot', on); b.classList.toggle('hot', on) }
        for (const e of [g, b] as Element[]) {
          e.addEventListener('pointerenter', hot(true))
          e.addEventListener('pointerleave', hot(false))
        }
        b.addEventListener('focus', hot(true))
        b.addEventListener('blur', hot(false))
      }
    }
    if (!here.length) index.textContent = 'No place to visit on this deck yet.'
  }
  private on(z: Zone) {
    return decksOf(z, this.places).has(this.deck)
  }
  private show(deck: string) {
    this.deck = deckKey(deck)
    this.draw()
    $('index').scrollTop = 0
  }
  /** A red point, with a tick towards where the visitor looks. */
  private mark(g: Element, x: number, y: number, heading?: number) {
    if (heading !== undefined) {
      // heading: 0 looks aft, 90 looks to starboard
      const h = (heading * Math.PI) / 180, dx = -Math.cos(h), dy = Math.sin(h)
      el('path', { class: 'you', d: `M${x + dx * 27} ${y + dy * 27}L${x - dy * 9} ${y + dx * 9}L${x + dy * 9} ${y - dx * 9}Z` }, g)
    }
    el('circle', { class: 'you', cx: x, cy: y, r: 8 }, g)
  }
}
