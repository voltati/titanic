// SPDX-License-Identifier: GPL-3.0-or-later
// Still pictures in ship coordinates, for comparing with photographs and plans. Run through ROOT/tools/bk --run.
//   node shot.mjs --photo stern --out file.png                     through the camera solved for a photograph (parts/hull/cameras.json)
//        --pair pair.png    also writes photograph and render side by side
//        --crop WxH+X+Y     only this part, in pixels of a photograph 1500 wide. The part is drawn sharp, not enlarged.
//        --width 1500       width of the picture, or of the part
//   node shot.mjs --camera '{"position":[x,y,z],"target":[x,y,z],"fovY":n,"roll":n,"shift":[u,v]}' --mode normal|evidence|grid --size WxH --out file.png
//   node shot.mjs --view PLAN-B|PROFILE|ROOM-x/ELEV-aft --mode grid --size WxH --out file.png
//   node shot.mjs --list                 names of the views
//   node shot.mjs --batch shots.json     [{"camera":{...}|"view":"..."|"photo":"...","mode":"...","size":"WxH","moment":"...","sun":[...],"crop":"...","pair":"...","out":"..."}, ...] in one browser
//     A job may set "data" to another manifest path. Group jobs by path to avoid extra reloads.
// Metres and degrees. fovY covers the full picture height. roll turns the picture clockwise.
// shift moves the principal point from the picture centre: u in picture widths to the right, v in picture heights down.
// --data picks what is shown: a name such as stair-manifest, or the path of any manifest, such as parts/exterior-top/export/hull-manifest.json.
//   Every zone of a manifest given by path is shown in its full model, also from far away. Add --data before --batch too.
// --water 10.1 puts the sea at another height above the keel, in metres. The ship had other draughts on other days.
// --moment southampton|cherbourg|queenstown|atlantic sets the hour of the voyage, with its sun, sky and waves (outside.ts). Without it: atlantic.
// --sun aft,starboard,up is the direction to the sun in ship axes, any length, in place of the sun of that hour. Its strength and colour and
//   the exposure follow its height. In a batch: "sun":[aft,starboard,up] for each picture. A picture without it has the light of its hour.
//   Write --sun=-0.5,1,0.8 with the equals sign when the first number is negative.
// --cameras file.json reads solved cameras from another file of the same form.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
const ROOT = fileURLToPath(new URL('..', import.meta.url)), HERE = fileURLToPath(new URL('.', import.meta.url))
const text = (...names) => Object.fromEntries(names.map((n) => [n, { type: 'string' }]))
const { values: v } = parseArgs({ options: { ...text('camera', 'view', 'photo', 'cameras', 'crop', 'width', 'pair', 'size', 'out', 'batch', 'data', 'water', 'moment', 'sun'), mode: { type: 'string', default: 'normal' }, list: { type: 'boolean' } } })
const jobs = v.list ? [] : v.batch ? JSON.parse(readFileSync(v.batch, 'utf8')) : [{ camera: v.camera && JSON.parse(v.camera), view: v.view, photo: v.photo, crop: v.crop, width: v.width, pair: v.pair, mode: v.mode, size: v.size, out: v.out }]
for (const j of jobs) { j.moment ??= v.moment; if (v.sun) j.sun ??= v.sun.split(',').map(Number) }
const cameraFile = v.cameras ? resolve(v.cameras) : join(ROOT, 'parts/hull/cameras.json')
/** A solved camera is stored as Blender keeps it: feet, Euler angles XYZ in radians, a lens for a 36 mm film along the longer side. */
function solved(name) {
  const all = JSON.parse(readFileSync(cameraFile, 'utf8')), c = all[name]
  if (!c) throw Error(`${cameraFile} has no camera ${name}. There are: ${Object.keys(all).join(', ')}`)
  const [a, b, g] = c.euler, [ca, sa, cb, sb, cg, sg] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)]
  const right = [cg * cb, sg * cb, -sb], up = [cg * sb * sa - sg * ca, sg * sb * sa + cg * ca, cb * sa], back = [cg * sb * ca + sg * sa, sg * sb * ca - cg * sa, cb * ca]
  const dot = (p, q) => p.reduce((s, x, k) => s + x * q[k], 0), eye = c.pos_ft.map((x) => x * 0.3048), flat = Math.hypot(back[0], back[1])
  // The level camera with the same direction, and the turn from it to this one.
  const r0 = [-back[1] / flat, back[0] / flat, 0], u0 = [back[1] * r0[2] - back[2] * r0[1], back[2] * r0[0] - back[0] * r0[2], back[0] * r0[1] - back[1] * r0[0]]
  const [W, H] = c.size, half = (18 / c.lens_mm) * (H > W ? 1 : H / W)
  return {
    camera: { position: eye, target: eye.map((x, k) => x - back[k] * 10), fovY: (Math.atan(half) * 360) / Math.PI, roll: (Math.atan2(dot(right, u0), dot(right, r0)) * 180) / Math.PI },
    W, H, shift: c.shift, image: [resolve(dirname(cameraFile), c.image), join(ROOT, 'refs/exterior/cal', c.image)].find(existsSync),
  }
}
const cut = (s) => { const m = /^(\d+)x(\d+)\+(\d+)\+(\d+)$/.exec(s); if (!m) throw Error('crop is WxH+X+Y, not ' + s); return m.slice(1).map(Number) }
for (const j of jobs) {
  j.mode ??= 'normal'
  if (j.photo) {
    const s = solved(j.photo), width = Number(j.width ?? v.width ?? 1500), whole = [1500, Math.round((1500 * s.H) / s.W)]
    const [w, h, x, y] = j.crop ? cut(j.crop) : [...whole, 0, 0]
    j.camera = s.camera
    // An off-centre lens axis moves the window the other way. The page cannot take a crop and a shift together.
    const [su, sv] = s.shift ?? [0, 0]
    if (j.crop || su || sv) j.camera.crop = [x - su * whole[0], y - sv * whole[1], w, h, ...whole]
    j.size = `${width}x${Math.round((width * h) / w)}`
    const k = s.W / 1500
    if (j.pair && !s.image) throw Error('The photograph of ' + j.photo + ' is not there')
    j.source = { image: s.image, part: `${Math.round(w * k)}x${Math.round(h * k)}+${Math.round(x * k)}+${Math.round(y * k)}` }
  }
  j.size ??= '1920x1080'
  if (!j.out || !(j.camera || j.view) || !['normal', 'evidence', 'grid'].includes(j.mode) || !/^\d+x\d+$/.test(j.size)) throw Error('Need --photo, --camera or --view, --mode normal|evidence|grid, --size WxH and --out')
  if (j.camera && !(j.camera.position?.length === 3 && j.camera.target?.length === 3 && j.camera.fovY > 0)) throw Error('camera needs position, target and fovY')
  if (!existsSync(dirname(resolve(j.out)))) throw Error('No folder for ' + j.out)
}
/** A manifest from outside the viewer: its files are found, and the waterline comes from the last joined ship. */
function outside(path) {
  const file = resolve(path), data = JSON.parse(readFileSync(file, 'utf8')), missing = []
  const joined = ['dist', 'public'].map((d) => join(HERE, d, 'ship-manifest.json')).find(existsSync), ship = joined && JSON.parse(readFileSync(joined, 'utf8'))
  const url = (f) => {
    const found = [resolve(dirname(file), f), resolve(dirname(file), basename(f)), resolve(dirname(dirname(file)), f), join(ROOT, 'export', f)].find(existsSync)
    if (!found || relative(ROOT, found).startsWith('..')) { missing.push(f); return f }
    return '@/' + relative(ROOT, found)
  }
  for (const z of data.zones) {
    for (const form of ['full', 'light', 'collision']) z[form] = url(z[form])
    z.neighbours ??= []
    z.outside ??= !z.detail && /^hull/.test(z.id)
    // No light grid is borrowed from the joined ship: it belongs to older shapes, and new parts would stand in black patches.
  }
  if (missing.length) throw Error(`${file} names files that are not there: ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? ' and ' + (missing.length - 6) + ' more' : ''}`)
  for (const key of ['places', 'lights', 'links']) data[key] ??= []
  if (!data.places.length) data.places.push(['boat', 'Boat Deck', 108.5, -11.5, 28.25, 0])
  data.hull = data.shotDetail = true
  data.water ??= ship?.water
  return JSON.stringify(data)
}
// Resolve and validate every input before starting the browser. Different paths
// need distinct URLs, otherwise the browser may reuse the previous manifest.
const files = {}, sources = new Map()
const sourceKey = data => data && /[/.]/.test(data) ? resolve(data) : data
for (const {data = v.data} of v.list ? [v] : jobs) {
  const key = sourceKey(data)
  if (sources.has(key)) continue
  const path = !!data && /[/.]/.test(data)
  const name = path ? 'shot-data-' + sources.size : data
  if (path) files['/' + name + '.json'] = outside(key)
  sources.set(key, { name, path })
}
if ([...sources.values()].every(s => s.path) && existsSync(join(HERE, 'shots/index.html'))) process.env.SHIP_BUILD ??= 'shots'
const { open } = await import('./browser.mjs'), started = Date.now()
const b = await open({ extra: { folder: ROOT, files } })
let failed = false, current
async function select(data) {
  const source = sources.get(sourceKey(data))
  if (current === source) return
  await b.go('?shot' + (source.name ? '&data=' + encodeURIComponent(source.name) : ''))
  current = source
  if (sources.size > 1) console.log('Manifest', data ?? 'default')
}
try {
  if (v.list) { await select(v.data); console.log((await b.page.evaluate(() => window.views)).join('\n')) }
  for (const { data = v.data, out, size, pair, source, ...job } of jobs) {
    await select(data)
    const [width, height] = size.split('x').map(Number)
    await b.page.setViewportSize({ width, height })
    // The page hears of its new size a frame later.
    await b.page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height])
    await b.page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    const level = await b.page.evaluate((w) => { const s = window.app.sea; if (s) s.position.y = s.level = w ?? window.app.data.water.level; return s?.level }, job.water == null && v.water == null ? null : Number(job.water ?? v.water))
    if (job.camera && job.camera.position[2] < level + 0.3) console.log(`${out}: the camera stands at ${job.camera.position[2].toFixed(2)} m, under or in the water at ${level} m, so no sea is drawn. Give --water with a lower level.`)
    const info = await b.page.evaluate((j) => window.shot(j), job)
    await b.page.screenshot({ path: out })
    console.log(out, JSON.stringify(info))
    if (pair) execFileSync('magick', ['(', source.image, '-crop', source.part, '+repage', '-resize', size + '!', '-colorspace', 'sRGB', ')', out, height > width ? '+append' : '-append', pair])
  }
} finally {
  if (b.problems.length) { failed = true; console.error('FAULTS\n' + b.problems.join('\n')) }
  await b.close()
}
console.log(((Date.now() - started) / 1000).toFixed(1) + ' s')
if (failed) process.exitCode = 1
