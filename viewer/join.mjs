// SPDX-License-Identifier: GPL-3.0-or-later
// Joins every builder's export into one ship: ../tools/bk --run node join.mjs
// Run it again whenever a builder has exported. Each zone is checked before it is taken in. A zone with a fault
// keeps its last good version from good/, and the fault is printed with the file and the thread that made it.
// Writes public/ship/ and public/ship-manifest.json without light grids. sky.mjs adds those.
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve, dirname, relative, join as path } from 'node:path'
import { compose } from './compose.mjs'
import { parse, survey, triangles, walk } from './glb.mjs'
const EXPORT = resolve(process.env.SHIP_EXPORT ?? '../export'), GOOD = resolve(process.env.SHIP_GOOD ?? 'good'), OUT = resolve(process.env.SHIP_OUT ?? 'public')
const link = (title) => title
// Rooms come before the hull that surrounds them: where bounds overlap, the first zone gives the light and the name.
const SOURCES = [
  { id: 'stair', file: 'stair-manifest.json', thread: link('Build: Grand Staircase test zone') },
  { id: 'ddeck', file: 'ddeck-manifest.json', thread: link('Build: D deck reception room and dining saloon') },
  { id: 'adeck', file: 'adeck-manifest.json', optional: true, thread: link('Build: A deck lounge, reading room, smoking room') },
  { id: 'poop', file: 'poop/poop-manifest.json', optional: true, zone: { detail: 'detailed' },
    thread: 'Build: forecastle, well decks, poop and cranes' },
  { id: 'plain', file: 'plain/plain-manifest.json', optional: true, zone: { detail: 'plain', probeStep: 0.7 }, thread: link('Build: whole ship, plain rooms on every deck') },
  // Big and simple zones: light every metre is enough, with a row of cells in the open air round the plating.
  { id: 'hull', file: 'hull/hull-manifest.json', zone: { probeStep: 1, pad: 1, outside: true }, thread: link('Build: hull, decks and exterior') },
]
const FORMS = ['full', 'light', 'collision'], HEAVY = 400000 // triangles in one full model
const faults = [], notes = []
const isBox = (b) => b?.length === 2 && b.every((p) => p?.length === 3 && p.every(Number.isFinite)) && b[0].every((v, k) => v < b[1][k])
const FT = 0.3048
/** Known overlaps, cut on copies until the owners export again: parts/ddeck/handover.md. */
function giveUp(id, form, file) {
  const boxes = []
  if (id === 'stair-D' || id === 'hull-S3-D' || id === 'hull-S4-D') {
    const g = parse(file)
    walk(g.json, (n, m) => {
      if (n.mesh === undefined) return
      const at = g.json.meshes[n.mesh].primitives.map((p) => g.json.accessors[p.attributes.POSITION])
      boxes.push({ name: n.name ?? '', x0: Math.min(...at.map((a) => a.min[0])) + m[12], x1: Math.max(...at.map((a) => a.max[0])) + m[12] })
    })
  }
  if (id === 'stair-D') {
    const reach = Math.max(...boxes.filter((b) => form === 'collision' || b.name.startsWith('Floor_covering_tile')).map((b) => b.x1))
    // The stair's own foot ends at 326.6 ft. A floor beyond it belongs to the reception room.
    if (reach > (form === 'collision' ? 328 : 316) * FT) return ['stair', ...(form === 'collision' ? ['collision'] : [])]
  }
  const casing = boxes.filter((b) => b.name.includes('casings'))
  if (id === 'hull-S3-D' && form !== 'collision' && casing.some((b) => b.x0 < 341.2 * FT && b.x1 > 341.3 * FT)) return ['drop', 'casings']
  if (id === 'hull-S4-D' && form !== 'collision' && casing.some((b) => b.x0 < 455.8 * FT && b.x1 > 454 * FT)) return ['drop', 'casings']
}
/** Checks one zone and copies it to good/. Throws with the file that is at fault. */
function take(source, z, base) {
  const bad = (file, why) => { throw Object.assign(Error(why), { file }) }
  if (!/^[\w-]+$/.test(z.id ?? '')) bad(source.file, `a zone has no usable id: ${z.id}`)
  if (typeof z.deck !== 'string') bad(source.file, `${z.id} names no deck`)
  if (!isBox(z.bounds)) bad(source.file, `${z.id}: bounds must be [[x,y,z],[x,y,z]] with the smaller corner first`)
  if (z.neighbours && !Array.isArray(z.neighbours)) bad(source.file, `${z.id}: neighbours must be a list`)
  if (z.detail && !['plain', 'detailed'].includes(z.detail)) bad(source.file, `${z.id}: detail is plain or detailed, not ${z.detail}`)
  const found = {}, stats = {}
  for (const form of FORMS) {
    if (typeof z[form] !== 'string') bad(source.file, `${z.id} has no ${form} model`)
    const file = [base, EXPORT].map((d) => resolve(d, z[form])).find(existsSync)
    if (!file) bad(z[form], `${z.id}: the ${form} model is not there`)
    if (relative(EXPORT, file).startsWith('..')) bad(z[form], 'lies outside export/')
    const copy = path(TMP, `${z.id}-${form}.glb`)
    copyFileSync(file, copy) // the copy is checked, so a builder writing meanwhile cannot slip in half a file
    let s
    try { s = survey(parse(copy)) } catch (e) { bad(relative(EXPORT, file), e.message) }
    if (!s.triangles && form !== 'light') bad(relative(EXPORT, file), `${z.id}: the ${form} model is empty`)
    if (!s.bounds.flat().every(Number.isFinite)) bad(relative(EXPORT, file), `${z.id}: the ${form} model has no usable size`)
    // Something modelled in the wrong place or unit leaves the ship, or misses its own zone.
    const SHIP = [[-5, -20, -1], [275, 20, 80]], text = s.bounds.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' to ')
    if (s.triangles && s.bounds.some((p, side) => p.some((v, k) => (side ? v > SHIP[1][k] : v < SHIP[0][k])))) bad(relative(EXPORT, file), `${z.id}: the ${form} model reaches ${text}, outside the ship`)
    if (s.triangles && [0, 1, 2].some((k) => s.bounds[0][k] > z.bounds[1][k] || s.bounds[1][k] < z.bounds[0][k])) bad(relative(EXPORT, file), `${z.id}: the ${form} model lies at ${text}, not in its bounds`)
    if (form === 'full' && s.ungraded) notes.push(`${relative(EXPORT, file)}: ${s.ungraded} parts have no conf. ${source.thread}`)
    const cut = giveUp(z.id, form, copy)
    if (cut) {
      const args = cut[0] === 'stair' ? ['stair', copy, copy + '.cut', ...cut.slice(1)] : ['drop', copy, copy + '.cut', cut[1]]
      execFileSync('python3', ['trim.py', ...args])
      copyFileSync(copy + '.cut', copy); rmSync(copy + '.cut')
      notes.push(`${z.id} ${form}: cut on a copy as in parts/ddeck/handover.md, until ${source.thread} exports again`)
      s = survey(parse(copy))
      if (cut[0] === 'stair' && form === 'full') z = { ...z, bounds: [[286 * FT, -20 * FT, z.bounds[0][2]], [327.5 * FT, 20.3 * FT, z.bounds[1][2]]], neighbours: [...new Set([...(z.neighbours ?? []), 'ddeck-reception', 'ddeck-entrance'])] }
    }
    found[form] = copy
    stats[form] = [Math.round(s.triangles), s.calls]
  }
  const dir = path(GOOD, source.id)
  mkdirSync(dir, { recursive: true })
  for (const form of FORMS) copyFileSync(found[form], path(dir, `${z.id}-${form}.glb`))
  const kept = { ...z, stats }
  if (stats.full[0] > HEAVY) kept.heavy = true
  writeFileSync(path(dir, z.id + '.json'), JSON.stringify(kept))
  return kept
}
const TMP = path(GOOD, 'tmp-' + process.pid)
mkdirSync(TMP, { recursive: true })
const ship = { hull: true, deckLevels: {}, lights: [], places: [], links: [], plans: {}, notice: [], zones: [] }
try {
  for (const source of SOURCES) {
    // The aft C rooms replace part of the plain deck and need matching hull
    // doors. A private trial left in the export or cache must not add them.
    if (source.id === 'poop' && process.env.PLAIN_POOP !== 'join') continue
    const file = path(EXPORT, source.file), dir = path(GOOD, source.id), store = path(dir, '_manifest.json')
    const last = existsSync(store) ? JSON.parse(readFileSync(store, 'utf8')) : null
    if (!existsSync(file) && source.optional && !last) { notes.push(`${source.file} is not there yet. ${source.thread}`); continue }
    let data = null
    try {
      data = JSON.parse(readFileSync(file, 'utf8'))
      if (!Array.isArray(data.zones) || !data.zones.length) throw Error('has no zones')
      const ids = data.zones.map((z) => z.id), twice = ids.find((v, i) => ids.indexOf(v) !== i)
      if (twice) throw Error('names zone ' + twice + ' twice')
      const l = data.lights?.find((l) => !(l?.length >= 3 && l.every(Number.isFinite)))
      if (l) throw Error('has a light that is not [x, y, z]: ' + JSON.stringify(l))
      const p = data.places?.find((p) => !(typeof p?.[0] === 'string' && typeof p[1] === 'string' && p.slice(2, 5).length === 3 && p.slice(2).every(Number.isFinite)))
      if (p) throw Error('has a place that is not [deck, name, x, y, z]: ' + JSON.stringify(p))
    } catch (e) {
      faults.push({ file: source.file, why: e.message, thread: source.thread, kept: last ? 'the whole last good export' : 'nothing, there is no earlier one' })
      data = null
    }
    const zones = []
    for (const z of (data ?? last)?.zones ?? []) {
      const good = path(dir, z.id + '.json')
      try { if (data) { zones.push(take(source, z, dirname(file))); continue } } catch (e) {
        faults.push({ file: e.file ?? source.file, zone: z.id, why: e.message, thread: source.thread, kept: existsSync(good) ? 'the last good version of ' + z.id : 'nothing, there is no earlier one' })
      }
      if (existsSync(good)) zones.push(JSON.parse(readFileSync(good, 'utf8')))
    }
    if (data) {
      const gone = (last?.zones ?? []).filter((z) => !data.zones.some((o) => o.id === z.id)).map((z) => z.id)
      if (gone.length) notes.push(`${source.file} no longer has ${gone.join(', ')}, so the ship has them no more. ${source.thread}`)
      mkdirSync(dir, { recursive: true })
      writeFileSync(store, JSON.stringify(data))
    }
    const from = data ?? last
    if (!from) continue
    ship.deckLevels = { ...(from.deckLevels ?? {}), ...ship.deckLevels }
    for (const key of ['lights', 'places', 'links']) ship[key].push(...(from[key] ?? []))
    Object.assign(ship.plans, from.plans)
    if (from.notice) ship.notice.push(...[from.notice].flat())
    ship.zones.push(...zones.map((z) => ({ ...source.zone, ...z, source: source.id })))
  }
  // The hull's Boat Deck takes the place of the staircase's temporary one.
  const deck = ship.zones.find((z) => z.id === 'hull-S3-boat')
  if (deck && ship.zones.some((z) => z.id === 'ext-boat')) deck.replaces = [...(deck.replaces ?? []), 'ext-boat']
  // Lamps of the staircase that hang where the reception room has its own.
  const own = ship.zones.find((z) => z.id === 'ddeck-reception')
  if (own) ship.lights = ship.lights.filter((l, i, all) => !all.slice(i + 1).some((o) => Math.hypot(l[0] - o[0], l[1] - o[1], l[2] - o[2]) < 0.6))
  const ids = new Set(ship.zones.map((z) => z.id))
  for (const z of ship.zones) {
    const lost = (z.neighbours ?? []).filter((n) => !ids.has(n))
    if (lost.length) notes.push(`${z.id} names neighbours that do not exist: ${lost.join(', ')}`)
  }
  ship.zones = compose(ship.zones)
  // Zones of different builders do not know each other. Touching boxes make them neighbours.
  const gap = (a, b) => Math.max(...[0, 1, 2].map((k) => Math.max(a.bounds[0][k] - b.bounds[1][k], b.bounds[0][k] - a.bounds[1][k])))
  for (const a of ship.zones) for (const b of ship.zones) if (a !== b && a.source !== b.source && !a.outside && !b.outside && gap(a, b) < 0.3 && !a.neighbours.includes(b.id)) a.neighbours.push(b.id)
  // Where the shell meets the water: the half breadth every 2 m, for the sea round the ship.
  if (existsSync('../records/datum.json')) {
    const level = 34 * FT + 7 * 0.0254, wide = new Map(), row = (x) => Math.round(x / 2) * 2
    for (const z of ship.zones.filter((z) => z.outside && z.bounds[0][2] < level && z.bounds[1][2] > level))
      triangles(path(GOOD, z.source, z.id + '-full.glb'), /shell/, (t) => {
        for (let i = 0; i < 3; i++) {
          const a = t[i], b = t[(i + 1) % 3]
          if (a[2] < level === b[2] < level) continue
          const s = (level - a[2]) / (b[2] - a[2]), x = row(a[0] + (b[0] - a[0]) * s), y = Math.abs(a[1] + (b[1] - a[1]) * s)
          if (y > (wide.get(x) ?? 0)) wide.set(x, y)
        }
      })
    const outline = [...wide].sort((a, b) => a[0] - b[0])
    if (outline.length > 20) ship.water = { level, outline }
  }
  mkdirSync(path(OUT, 'ship'), { recursive: true })
  const used = new Set()
  for (const z of ship.zones) {
    for (const form of FORMS) {
      const name = `${z.id}-${form}.glb`, from = path(GOOD, z.source, z.heavy && form === 'full' ? `${z.id}-light.glb` : name)
      const to = path(OUT, 'ship', name)
      if (!existsSync(to) || !readFileSync(to).equals(readFileSync(from))) copyFileSync(from, to)
      used.add(name)
      z[form] = 'ship/' + name
    }
    if (z.heavy) notes.push(`${z.id} has ${z.stats.full[0]} triangles in its full model, over ${HEAVY}. The light model stands in for it.`)
    delete z.heavy
    delete z.lightmap
    used.add(`${z.id}-light.bin`)
  }
  for (const f of readdirSync(path(OUT, 'ship'))) if (!used.has(f)) rmSync(path(OUT, 'ship', f))
  if (!ship.zones.length) throw Error('Not one good zone')
  writeFileSync(path(OUT, 'ship-manifest.json'), JSON.stringify(ship, null, 1))
} finally { rmSync(TMP, { recursive: true, force: true }) }
for (const f of faults) console.log(`FAULT ${f.file}${f.zone ? ' (' + f.zone + ')' : ''}: ${f.why}. Kept: ${f.kept}. Tell ${f.thread}`)
for (const n of [...new Set(notes)]) console.log('Note: ' + n)
writeFileSync(path(GOOD, 'faults.json'), JSON.stringify({ faults, notes }, null, 1))
const sum = (form, i) => ship.zones.reduce((s, z) => s + (z.stats?.[form]?.[i] ?? 0), 0)
console.log(`Joined ${ship.zones.length} zones, ${ship.lights.length} lamps, ${ship.places.length} places. Light models: ${sum('light', 0)} triangles, ${sum('light', 1)} parts. ${faults.length} faults.`)
