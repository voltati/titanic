// SPDX-License-Identifier: GPL-3.0-or-later
import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { crc32 } from 'node:zlib'
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend()
  }
}
mkdirSync('public', { recursive: true })
const write = (name, data) => writeFileSync('public/' + name, data)
const u = (n) => {
  let b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(type, data) {
  let raw = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([u(data.length), raw, u(crc32(raw))])
}
write(
  'bake.png',
  Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u(2), u(2), Buffer.from([8, 2, 0, 0, 0])])),
    chunk(
      'IDAT',
      deflateSync(
        Buffer.from([
          0, 155, 145, 120, 255, 255, 245, 0, 245, 230, 200, 190, 170, 155,
        ]),
      ),
    ),
    chunk('IEND', Buffer.alloc(0)),
  ]),
)
let group, mode
const cube = new T.BoxGeometry()
cube.setAttribute('uv1', cube.attributes.uv.clone())
const mats = new Map()
function box(
  name,
  x,
  y,
  z,
  w,
  d,
  h,
  color,
  conf = 'A',
  extra = {},
  detail = false,
) {
  if ((detail && mode !== 'full') || (extra.door && mode === 'collision'))
    return
  if (!mats.has(color)) mats.set(color, new T.MeshStandardMaterial({ color }))
  let m = new T.Mesh(cube, mats.get(color))
  m.position.set(x, z, -y)
  m.scale.set(w, h, d)
  m.name = name
  m.userData = {
    conf,
    src: 'MOCK ONLY / synthetic fixture',
    label: name,
    ...extra,
  }
  group.add(m)
  return m
}
const wood = 0xb17b4b,
  white = 0xe7ddc6,
  iron = 0x284655,
  red = 0x984432
function door(x, z, type) {
  for (let sign of [-1, 1])
    box('Partition', x, sign * 2.85, z + 1.35, 0.14, 4.3, 2.7, white)
  box('Header', x, 0, z + 2.5, 0.14, 1.4, 0.4, iron)
  box(type + ' gate', x, 0, z + 1.14, 0.11, 1.36, 2.28, red, 'C', {
    door: type,
    width: 1.36,
  })
}
function lower() {
  let floor = box('Inclined deck', 2, 0, -0.14, 4.002, 10, 0.2, wood)
  floor.rotation.z = Math.atan(0.02)
  box('Lower deck', 11, 0, -0.1, 14, 10, 0.2, wood)
  door(3, -0.02, 'hinge')
  for (let i = 0; i < 16; i++)
    box(
      'Tread',
      4 + (i + 0.5) * 0.3125,
      0,
      (i + 1) * 0.1875 - 0.08,
      0.313,
      2,
      0.16,
      wood,
      'B',
    )
  for (let y of [-5, 5]) {
    for (let [x, w] of [
      [3, 6],
      [13, 10],
    ])
      box('Outer shell', x, y, 1.4, w, 0.15, 3, iron)
    for (let z of [0.4, 2.55])
      box('Window reveal', 7, y, z, 2, 0.15, 0.9, white)
  }
  for (let x of [0, 18]) box('End wall', x, 0, 1.4, 0.15, 10, 3, white)
  for (let i = 0; i < 11; i++)
    box(
      'Ladder rung',
      10,
      -3,
      0.22 + i * 0.27,
      0.12,
      1,
      0.065,
      iron,
      'D',
      {},
      true,
    )
  for (let y of [-3.5, -2.5])
    box('Ladder rail', 10, y, 1.6, 0.1, 0.1, 3.2, iron, 'D')
  box('Lift', 10, 3, -0.06, 1.8, 1.8, 0.12, red, 'D', { lift: true }, true)
  box('Low beam test', 15, -3, 1.7, 1, 2, 0.2, red, 'D')
  for (let i = 0; i < 5; i++)
    box('Locker', 12 + i, 4, 0.65, 0.85, 0.85, 1.3, iron, 'B')
}
function upper() {
  box('Upper deck', 14.5, 0, 2.9, 7, 10, 0.2, wood)
  box('Landing', 10, 0, 2.9, 2, 4, 0.2, wood)
  for (let y of [-4.5, 4.5]) box('Edge', 10, y, 2.9, 2, 1, 0.2, wood)
  for (let y of [-5, 5]) box('Bulwark', 13.5, y, 3.5, 9, 0.15, 1, white)
  door(13, 3, 'slide')
  for (let i = 0; i < 8; i++)
    box(
      'Seat',
      15 + (i % 3),
      Math.floor(i / 3) + 1.5,
      3.25,
      0.65,
      0.6,
      0.5,
      iron,
      'D',
    )
}
function lifts() {
  // A shaft aft of the end wall: three stops, the highest without a deck, a car with walls and a roof, and gates.
  for (const y of [-1.15, 1.15]) box('Shaft wall', 19.3, y, 3, 2.4, 0.1, 6.6, iron, 'D')
  box('Shaft back', 20.5, 0, 3, 0.1, 2.3, 6.6, iron, 'D')
  for (const [stop, z] of [['B', 0], ['A', 3]]) box('Lift gate ' + stop, 18.15, 0, z + 1.05, 0.06, 1, 2.1, red, 'D', { door: 'slide', width: 1, gate: 'lift-aft', stop })
  if (mode !== 'full') return
  const outer = group, car = new T.Group()
  car.name = 'Lift car aft'
  car.userData = { conf: 'D', src: 'MOCK ONLY / synthetic fixture', lift: true }
  group = car
  box('Car floor', 0, 0, -0.06, 1.8, 1.8, 0.12, wood, 'D')
  box('Car roof', 0, 0, 2.3, 1.8, 1.8, 0.06, white, 'D')
  box('Car back', 0.88, 0, 1.15, 0.05, 1.8, 2.3, wood, 'D')
  group = outer
  car.position.set(19.3, 3, 0)
  group.add(car)
}
let zones = []
for (let [id, deck, bounds, draw, neighbours] of [
  [
    'lower',
    'B',
    [
      [0, -5, -0.3],
      [18, 5, 2.95],
    ],
    lower,
    ['upper', 'lifts'],
  ],
  [
    'upper',
    'A',
    [
      [9, -5, 2.95],
      [18, 5, 6],
    ],
    upper,
    ['lower', 'lifts'],
  ],
  [
    'lifts',
    'A',
    [
      [18.1, -1.2, -0.3],
      [20.6, 1.2, 6.3],
    ],
    lifts,
    ['lower', 'upper'],
  ],
  [
    'far',
    'A',
    [
      [36, -5, 3],
      [46, 5, 7],
    ],
    () => {
      box('Remote deck', 41, 0, 2.9, 10, 10, 0.2, iron)
      box('Cabin', 42, 0, 4.5, 4, 4, 3, white, 'C', {}, true)
    },
    [],
  ],
]) {
  let zone = { id, deck, bounds, neighbours, ...(id === 'far' && { detail: 'plain' }) }
  for (mode of ['full', 'light', 'collision']) {
    group = new T.Group()
    draw()
    write(
      (zone[mode] = id + '-' + mode + '.glb'),
      Buffer.from(await new GLTFExporter().parseAsync(group, { binary: true })),
    )
  }
  zones.push(zone)
}
write(
  'manifest.json',
  JSON.stringify(
    {
      mock: true,
      lights: [
        [2, 1, 2.3],
        [12, 0, 2.45],
      ],
      deckLevels: { B: 0, A: 3 },
      zones,
      places: [
        ['B', 'Fore lobby', 1, 0, -0.06],
        ['B', 'Machinery bay', 14, 0, 0],
        ['A', 'Landing', 11.6, 0, 3],
        ['A', 'Terrace', 16, 0, 3],
        ['A', 'Remote platform', 37, 0, 3],
      ],
      links: [
        { type: 'ladder', bottom: [10, -3, 0], top: [11.6, -3, 3] },
        { type: 'lift', bottom: [10, 3, 0], top: [11.6, 3, 3] },
        { type: 'lift', id: 'lift-aft', car: 'Lift car aft', at: [19.3, 0], stops: [{ deck: 'B', foot: [17.3, 0, 0] }, { deck: 'A', foot: [17.3, 0, 3] }, { deck: 'boat', foot: [17.3, 0, 9] }] },
      ],
      plans: {
        'PLAN-B': [0, -6, 19, 6, 2.75],
        'PLAN-A': [8, -6, 19, 6, 6],
        PROFILE: [0, -1, 19, 7, 0],
        'ROOM-bay/PLAN': [11, -5, 18, 5, 2.7],
        'ROOM-bay/ELEV-aft': [-5, 0, 5, 3, 17],
      },
    },
    null,
    2,
  ),
)
