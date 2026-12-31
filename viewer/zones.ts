// SPDX-License-Identifier: GPL-3.0-or-later
import * as T from 'three'
import { picture } from './smooth.ts'
import { ahead, seatRoom, stairFloor, useFine } from './detail.ts'
import { pack, rigging } from './pack.ts'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshBVH, type SerializedBVH } from 'three-mesh-bvh'
import { World, ship, coords, collider, doorPose } from './physics.ts'
import { Volume, patch, mirror, type Probe } from './light.ts'
export type Zone = {
  id: string
  name?: string
  deck: string
  bounds: number[][]
  neighbours: string[]
  full: string
  light: string
  collision: string
  lightmap?: string
  probe?: Probe
  detail?: 'plain' | 'detailed'
  replaces?: string[]
  /** What a plain zone holds: rooms and passages with their boxes. */
  spaces?: { id: string; name: string; conf: string; src: string; box: number[][] }[]
  /** Part of the hull: seen from any distance. */
  outside?: boolean
  widened?: boolean // by screen.mjs: a deck behind the glazed screen
}
type Mode = 'full' | 'near' | 'light'
export type Entry = {
  zone: Zone
  root: T.Group
  trees: MeshBVH[]
  mode: Mode
  doors: Door[]
  lifts: T.Object3D[]
  volume: Volume
  casts: boolean
  dispose: () => void
}
const STAGE = 5 // layer for geometry that is being sent to the graphics card
// Solid things cast shadows without their texture, so a shadow never needs the picture of an unloaded zone.
// three.js copies each object's texture onto this material without rebuilding its shader, so the copy is refused here.
const shade = new T.MeshDepthMaterial()
Object.defineProperty(shade, 'map', { get: () => null, set: () => {} })
/** The light decks have the plank material and its UVs but no picture. With the picture of the full decks (planks.mjs)
 * the seams do not stop at the border of a zone that is drawn in its light form. */
const PLANKS: Record<string, number[]> = { planking: [1, 1, 1], 'pitch pine': [0.82, 0.7, 0.58] }
let planks: T.Texture | undefined, plankJob: Promise<void> | undefined
const loadPlanks = () => (plankJob ??= new T.TextureLoader().loadAsync('planks.jpg').then((t) => {
  t.flipY = false
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  planks = t
}, () => console.warn('planks.jpg is missing: distant decks stay plain')))
function lay(root: T.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof T.Mesh) || !o.geometry.attributes.uv) return
    for (const m of [o.material].flat()) if (planks && PLANKS[m.name] && !m.map) {
      m.map = planks
      m.color.fromArray(PLANKS[m.name])
    }
  })
}
/** Set when a loaded part does not say how certain it is. */
export const unrecorded = { any: false }
/** Stills need no smooth frames: everything loads at once. */
export const still = { on: false }

/** One hinge can have separate meshes for the wood, glass and hardware.
 * Test the sill and swing the whole leaf, even when a handle is high off the floor. */
export function joinDoorParts(root: T.Object3D) {
  const leaves = new Map<string, T.Object3D[]>()
  root.traverse(o => {
    if (!o.parent || o.userData.door !== 'hinge' || !Number.isFinite(o.userData.swing)) return
    const key = [o.parent.uuid, ...o.position.toArray(), o.userData.swing, o.userData.gate, o.userData.stop].join('/')
    if (!leaves.has(key)) leaves.set(key, [])
    leaves.get(key)!.push(o)
  })
  for (const parts of leaves.values()) {
    if (parts.length < 2) continue
    const first = parts[0], leaf = new T.Group()
    leaf.position.copy(first.position)
    leaf.name = first.name
    leaf.userData = { ...first.userData }
    first.parent!.add(leaf)
    for (const part of parts) {
      delete part.userData.door
      part.position.set(0,0,0)
      leaf.add(part)
    }
  }
}

/** A door is solid only at rest and clear of the visitor. It can push nobody and shut nobody in a wall. */
export class Door {
  t = 0
  open = false
  object: T.Object3D
  centre = new T.Vector3()
  /** A point on the floor line of the closed door, and the direction through it. */
  sill = new T.Vector3()
  through: T.Vector3
  private world: World
  private trees: (MeshBVH | undefined)[] = []
  private solid?: MeshBVH
  constructor(object: T.Object3D, world: World) {
    this.object = object
    this.world = world
    const box = new T.Box3().setFromObject(object), size = box.getSize(new T.Vector3())
    box.getCenter(this.centre)
    this.sill.copy(this.centre).setY(box.min.y)
    this.through = size.x < size.z ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1)
    this.trees[0] = collider(object)
  }
  /** Is there a loaded floor on both sides? If not, the door stays shut. */
  get leads() {
    return [-0.6, 0.6].every((d) => isFinite(this.world.floor(this.sill.clone().addScaledVector(this.through, d), 0.3, 0.45)))
  }
  /** Solid as soon as its zone is active, so nobody walks through a closed door. */
  settle() {
    const end = this.open ? 1 : 0
    if (this.t !== end || this.solid) return
    const tree = (this.trees[end] ??= collider(this.object))
    if (this.world.touches(tree, this.world.feet)) return
    this.world.solids.add((this.solid = tree))
  }
  toggle() {
    if (!this.gate && (this.open || this.leads)) this.set(!this.open)
  }
  /** Lift gates are moved by the lift alone. */
  get gate() {
    return this.object.userData.gate as string | undefined
  }
  set(open: boolean) {
    if (this.open === open) return
    this.open = open
    this.release()
  }
  release() {
    if (this.solid) this.world.solids.delete(this.solid)
    this.solid = undefined
  }
  /** Returns true while the leaf moves. */
  animate(dt: number, instant: boolean) {
    const goal = this.open ? 1 : 0
    if (this.t === goal) {
      this.settle()
      return false
    }
    this.t = instant ? goal : this.t + Math.sign(goal - this.t) * Math.min(dt * 1.3, Math.abs(goal - this.t))
    const s = this.t
    doorPose(this.object, s * s * (3 - 2 * s))
    new T.Box3().setFromObject(this.object).getCenter(this.centre)
    return true
  }
  dispose() {
    this.release()
    this.trees.forEach((t) => t?.geometry.dispose())
  }
}

export class Zones {
  scene: T.Scene
  world: World
  zones: Zone[]
  boxes = new Map<string, T.Box3>()
  active = new Map<string, Entry>()
  wanted = new Map<string, Mode>()
  failed = new Set<string>()
  current?: Zone
  arrived = true // a visible part of the exterior changed
  private dirty = new Set<string>()
  private view = new T.Frustum()
  private clip = new T.Matrix4()
  // Keep the last light models off scene while detailed parts replace them.
  // Disposing the last material that uses a Three program also deletes
  // its shaders. Retain four sets while crossing the gap between full zones.
  // Textures, collision trees and buffers still retire immediately.
  private programs: T.Material[][] = []
  private parked = new Map<string, Entry>()
  private ahead = new Set<string>()
  private reserve = new Map<string, Entry>()
  private standby(entry: Entry) {
    entry.root.removeFromParent()
    for (const tree of entry.trees) this.world.solids.delete(tree)
    for (const door of entry.doors) door.release()
    this.reserve.set(entry.zone.id, entry)
  }
  revision = 0
  changed = true // something visible moved or arrived: shadows need a redraw
  private hidden: Entry[] = []
  shadow = { triangles: 0, calls: 0 } // the share of the counters that went into the last shadow map
  events: { t: number; what: string }[] = []
  private pending = new Map<string, Promise<void>>()
  private chain = Promise.resolve()
  private worker?: Worker
  private jobs = new Map<number, [(m: { bvh: SerializedBVH; position: Float32Array }) => void, (e: Error) => void]>()
  private jobId = 0
  private renderer: T.WebGLRenderer
  private stageCamera = new T.PerspectiveCamera()
  constructor(scene: T.Scene, world: World, zones: Zone[], renderer: T.WebGLRenderer) {
    this.scene = scene
    this.world = world
    this.zones = zones
    this.renderer = renderer
    this.stageCamera.layers.set(STAGE)
    // Zones out of sight still throw shadows, and the counters of three.js add the shadow map to the view.
    const map = renderer.shadowMap, draw = map.render
    map.render = (...args: Parameters<typeof draw>) => {
      if (!map.needsUpdate) return draw.apply(map, args) // the copy to the page must not clear the count of the ship
      const { triangles, calls } = renderer.info.render
      this.hidden.forEach((e) => (e.root.visible = true))
      draw.apply(map, args)
      this.hidden.forEach((e) => (e.root.visible = false))
      this.shadow = { triangles: renderer.info.render.triangles - triangles, calls: renderer.info.render.calls - calls }
    }
    for (const z of zones) this.boxes.set(z.id, new T.Box3().setFromPoints(z.bounds.map(ship)))
  }
  private solid(url: string): Promise<MeshBVH> {
    if (!this.worker) {
      this.worker = new Worker(new URL('./collision.worker.ts', import.meta.url), { type: 'module' })
      this.worker.onmessage = ({ data }) => {
        const [done, fail] = this.jobs.get(data.id)!
        this.jobs.delete(data.id)
        if (data.error) fail(Error(data.error))
        else done(data)
      }
    }
    const id = this.jobId++
    this.worker.postMessage({ id, url: new URL(url, document.baseURI).href })
    return new Promise<{ bvh: SerializedBVH; position: Float32Array }>((a, b) => this.jobs.set(id, [a, b])).then(
      ({ bvh, position }) => {
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.BufferAttribute(position, 3))
        return MeshBVH.deserialize(bvh, g)
      },
    )
  }
  private retire(entry: Entry) {
    if (entry.mode === 'full' && this.ahead.has(entry.zone.id) && !entry.lifts.length) return this.standby(entry)
    if (still.on || entry.mode !== 'light' || entry.lifts.length) return entry.dispose()
    entry.root.removeFromParent()
    this.parked.set(entry.zone.id, entry)
    if (this.parked.size > 40) {
      const oldest = this.parked.values().next().value!
      this.parked.delete(oldest.zone.id)
      oldest.dispose()
    }
  }
  private activate(entry: Entry) {
    const { zone: z, mode, root, trees, doors } = entry
    const old = this.active.get(z.id)
    // A detail change must not reset a door while someone is crossing.
    if (old && old.mode !== 'light' && mode !== 'light') {
      for (const door of doors) {
        const previous = old.doors.find(d => d.object.position.distanceToSquared(door.object.position)<1e-6 &&
          d.sill.distanceToSquared(door.sill)<.04 && d.gate===door.gate)
        if (!previous) continue
        door.open = previous.open
        door.t = previous.t
        doorPose(door.object, door.t * door.t * (3 - 2 * door.t))
        new T.Box3().setFromObject(door.object).getCenter(door.centre)
      }
    }
    if (old) this.retire(old)
    root.visible = true
    if (!root.parent) this.scene.add(root)
    root.traverse((o) => o.layers.set(0))
    this.revision++
    this.active.set(z.id, entry)
    trees.forEach((t) => this.world.solids.add(t))
    doors.forEach((d) => d.settle())
    if (entry.casts || old?.casts) this.dirty.add(z.id)
    this.events.push({ t: performance.now(), what: z.id + ' ' + mode })
  }
  private async load(z: Zone, mode: Mode) {
    const wanted = () => this.wanted.get(z.id) === mode
    const stale = () => !wanted() && !(mode === 'full' && this.ahead.has(z.id))
    if (stale()) return
    const ready = mode === 'full' && this.reserve.get(z.id)
    if (ready) {
      if (!wanted()) return
      this.reserve.delete(z.id)
      return this.activate(ready)
    }
    const cached = mode === 'light' && this.parked.get(z.id)
    if (cached) {
      this.parked.delete(z.id)
      // Daylight may have changed while this model was off scene.
      if (z.outside) cached.root.traverse(o => {
        if (o instanceof T.Mesh) for (const m of [o.material].flat()) if (m.envMap) m.envMap = mirror.texture
      })
      return this.activate(cached)
    }
    const loader = new GLTFLoader()
    const volume = new Volume()
    const [{ scene: root }, tree] = await Promise.all([
      loader.loadAsync(mode === 'near' ? z.light : z[mode], (e) => { if (e.total) this.heard?.(z.id, e.loaded / e.total) }),
      mode !== 'light' ? this.solid(z.collision) : null,
      volume.load(z.probe, z.outside, z.widened),
      z.outside && mode !== 'full' ? loadPlanks() : null,
    ])
    if (z.outside && mode !== 'full') lay(root)
    const bake = mode === 'full' && z.lightmap ? await new T.TextureLoader().loadAsync(z.lightmap) : null
    if (bake) {
      bake.channel = 1
      bake.flipY = false
    }
    await this.nextFrame()
    if (stale()) { release(root); tree?.geometry.dispose(); volume.dispose(); bake?.dispose(); return }
    const doorObjects: T.Object3D[] = [],
      lifts: T.Object3D[] = []
    if (mode !== 'light') joinDoorParts(root)
    if (z.outside && mode !== 'full' && !still.on) pack(root)
    const { batches, materials } = prepare(root, volume, bake, doorObjects, lifts, mode, z.probe?.casts, z.detail === 'plain', z.outside)
    instance(root, batches)
    const doors: Door[] = []
    for (const o of doorObjects) {
      if (this.sliceSpent()) await this.nextFrame()
      doors.push(new Door(o, this.world))
    }
    const trees = tree ? [tree] : []
    const dispose = () => {
      root.removeFromParent()
      release(root)
      if (!still.on && z.outside && mode === 'full') {
        this.programs.push([...materials.values()])
        if (this.programs.length > 4) this.programs.shift()!.forEach(m => m.dispose())
      } else materials.forEach((m) => m.dispose())
      volume.dispose()
      doors.forEach((d) => d.dispose())
      lifts.forEach((l) => l.userData.tree && this.world.solids.delete(l.userData.tree))
      for (const t of trees) {
        this.world.solids.delete(t)
        t.geometry.dispose()
      }
    }
    if (still.on) this.scene.add(root)
    else await this.stage(root, volume, stale)
    if (stale()) return dispose()
    let casts = false
    root.traverse(o => { if (o.castShadow) casts = true })
    const entry = { zone: z, root, trees, mode, doors, lifts, volume, casts, dispose }
    if (!wanted()) return this.standby(entry)
    this.activate(entry)
  }
  /** Compiles shaders and uploads textures and geometry in small portions, one per frame. */
  /** Models are drawn once in here before they are shown. In the page's canvas that left an empty, black picture. */
  private bench = picture(1, 1, 0)
  private async stage(root: T.Group, volume: Volume, stale: () => boolean) {
    const meshes: T.Mesh[] = [],
      textures = new Set<T.Texture>()
    root.traverse((o) => {
      o.layers.set(STAGE)
      if (o instanceof T.Mesh) {
        meshes.push(o)
        for (const m of [o.material].flat()) for (const v of Object.values(m))
          if (v instanceof T.Texture && !v.isRenderTargetTexture) textures.add(v)
      }
    })
    const {uLamp, uSky, uWall} = volume.uniforms
    for (const t of [uLamp.value, uSky.value, uWall.value]) if (t) textures.add(t)
    this.scene.add(root)
    if (this.sliceSpent()) await this.nextFrame()
    await this.renderer.compileAsync(root, this.stageCamera, this.scene)
    let bytesLeft = 0
    for (const t of textures) {
      const image = t.image as { data?: ArrayBufferView }
      const bytes = image?.data?.byteLength ?? 1e6
      if (bytes > bytesLeft || this.sliceSpent()) { await this.nextFrame(); bytesLeft = 768 * 1024 }
      bytesLeft -= bytes
      if (stale()) return
      this.renderer.initTexture(t)
    }
    const r = this.renderer
    const seen = new Set<T.BufferGeometry>()
    // A single interleaved mesh can exhaust a frame's upload allowance.
    // Upload large attributes separately before drawing the mesh. The buffer
    // remains owned by the real geometry, including for evidence ray tests.
    const limit = 384 * 1024
    const weight = (g: T.BufferGeometry) => Object.values(g.attributes).reduce((n,a) => n + a.array.byteLength, g.index?.array.byteLength ?? 0)
    const heavy = new Set(meshes.map(m=>m.geometry).filter(g=>weight(g)>limit))
    if (heavy.size && !this.settling) {
      const probe = new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({visible:false}))
      probe.frustumCulled = false
      probe.layers.set(STAGE)
      try {
        for (const geometry of heavy) {
          const sent = new Set<ArrayBufferLike>()
          for (const attr of Object.values(geometry.attributes)) {
            const array = attr.array
            if (sent.has(array.buffer) && attr instanceof T.InterleavedBufferAttribute) continue
            sent.add(array.buffer)
            if (array.byteLength > bytesLeft || this.sliceSpent()) {
              await this.nextFrame()
              bytesLeft = limit
            }
            if (stale()) return
            bytesLeft -= array.byteLength
            probe.geometry.setAttribute('position',attr)
            const shadow = r.shadowMap.needsUpdate, clear = r.autoClear
            try {
              r.autoClear = r.shadowMap.needsUpdate = false
              r.setRenderTarget(this.bench)
              r.render(probe,this.stageCamera)
            } finally {
              r.setRenderTarget(null)
              r.autoClear = clear
              r.shadowMap.needsUpdate = shadow
            }
          }
        }
      } finally {
        probe.geometry.deleteAttribute('position')
        probe.geometry.dispose()
        probe.material.dispose()
      }
    }
    let i = 0
    while (i < meshes.length) {
      await this.nextFrame()
      if (stale()) return
      let bytes = 0
      const now: T.Mesh[] = []
      meshes.forEach((m) => (m.visible = false))
      while (i < meshes.length && bytes < limit && now.length < 12) {
        const m = meshes[i]
        if (!seen.has(m.geometry)) {
          const size = weight(m.geometry)
          if (now.length && bytes + size > limit) break
          bytes += size
          seen.add(m.geometry)
        }
        i++
        now.push(m)
      }
      const culled = now.map((m) => m.frustumCulled)
      now.forEach((m) => { m.visible = true; m.frustumCulled = false })
      const env = r.shadowMap.needsUpdate
      r.shadowMap.needsUpdate = false
      r.setRenderTarget(this.bench)
      r.render(this.scene, this.stageCamera)
      r.setRenderTarget(null)
      r.shadowMap.needsUpdate = env
      now.forEach((m, k) => (m.frustumCulled = culled[k]))
    }
    meshes.forEach((m) => (m.visible = true))
  }
  /** Metres to the nearest part of the hull, 0 within its bounds. */
  clear(p: T.Vector3) {
    let d = Infinity
    for (const z of this.zones) d = Math.min(d, this.distance(z, p))
    return d
  }
  distance(z: Zone, p: T.Vector3) {
    return this.boxes.get(z.id)!.distanceToPoint(p)
  }
  /** The zone whose bounds hold the point, if any. */
  at(p: T.Vector3) {
    return this.zones.find((z) => this.boxes.get(z.id)!.containsPoint(p)) // rooms come before the hull round them
  }
  /** Are the floors of every zone within a step of p loaded? The light form has no floors. */
  solidAt(p: T.Vector3) {
    return this.zones.every((z) =>
      this.distance(z, p) > 0.3 || !!this.active.get(z.id)?.trees.length || this.failed.has(z.id + 'full') || this.failed.has(z.id + 'near'))
  }
  /** With plan, everything in that view is wanted in full, up to the given distance. */
  update(p: T.Vector3, plan?: T.Frustum, within = Infinity) {
    const order = this.zones.map((z) => ({ z, d: this.distance(z, p) })).sort((a, b) => a.d - b.d)
    // Bounds may overlap at a doorway: stay in the current zone until it is really left.
    if (!this.current || this.distance(this.current, p) > 0.15) this.current = order[0].z
    // In free flight the nearest zone still provides the place name. It can
    // be hundreds of metres away and needs neither collision nor fine detail.
    // Wider than the 0.3 m of solidAt, or the visitor would wait for a zone nobody asked for.
    // Keep collision around each overlapping zone, independent of the drawing detail.
    const round = order.filter((o) => o.d <= 1).map((o) => o.z)
    this.wanted.clear()
    const hull = this.zones.some((o) => o.outside)
    const inside = round.some(z => !z.outside && this.distance(z,p) < .3)
    const floor = stairFloor(p.y)
    const saloon = this.boxes.get('ddeck-saloon')
    const inSaloon = !!saloon?.containsPoint(p)
    this.ahead.clear()
    if (!plan && !still.on) {
      const stair = this.boxes.get(floor)
      if (stair && stair.distanceToPoint(p) < 2)
        for (const id of ahead(floor)) if (this.boxes.has(id)) this.ahead.add(id)
      if (floor === 'stair-D' && saloon && saloon.distanceToPoint(p) < 10)
        this.ahead.add(inSaloon ? 'ddeck-reception' : 'ddeck-saloon')
    }
    for (const [id, entry] of this.reserve) {
      if (this.ahead.has(id) || id === floor || this.boxes.get(id)!.distanceToPoint(p) < 1) continue
      this.reserve.delete(id)
      entry.dispose()
    }
    const openings = [...this.active.values()].flatMap(e => e.doors)
      .filter(door => !door.gate && door.open && door.sill.distanceToSquared(p) < 144)
    const changes: [Zone, Mode][] = []
    for (const { z, d } of order) {
      const visible = d < within && plan?.intersectsBox(this.boxes.get(z.id)!)
      const entry = this.active.get(z.id)
      const owner = seatRoom(z.id)
      const room = owner && this.boxes.get(owner)
      // The A deck lounge extends above the promenade deck. Test the feet
      // against its floor as well as its walls. A door cannot move the seats.
      const inRoom = !!room && room.containsPoint(p) && p.y < room.min.y + 2.3
      const close = (inRoom && d < 3.25) || round.includes(z) || (!plan && d < 8 && round.some(o => o.neighbours.includes(z.id))) ||
        (entry && entry.mode !== 'light' && d < 10)
      const openDoor = openings.some(door => this.distance(z,door.sill) < .5)
      const interior = owner ? inRoom : inside
      // The reception ceiling overlaps the stair well. Someone still on the
      // upper flight can see its outline, but not the carving on its chairs.
      const above = z.id === 'ddeck-reception' && p.y > this.boxes.get(z.id)!.min.y + 1.15
      const mode: Mode | null = visible ? 'full' : close
        ? (still.on || plan || !above && useFine(z.id,d,floor,interior,entry?.mode==='full',openDoor) ? 'full' : 'near')
        : z.outside || d < (hull ? 40 : 85) ? 'light' : null
      if (mode) this.wanted.set(z.id, mode)
      if (!mode) {
        if (entry) {
          this.retire(entry)
          this.revision++
          this.active.delete(z.id)
          this.dirty.delete(z.id)
        }
        continue
      }
      if (entry?.mode !== mode) changes.push([z, mode])
    }
    // Demote the previous landing before displaying the next. Missing floors
    // take priority over drawing detail. Only warm a model while the queue is empty.
    const priority = ([z, mode]: [Zone, Mode]) => {
      const old = this.active.get(z.id)
      if (mode !== 'light' && !old?.trees.length) return 0
      if (mode === 'near' && old?.mode === 'full') return 1
      return 2
    }
    changes.sort((a,b) => priority(a) - priority(b))
    if (!changes.length && !this.pending.size && !this.settling) {
      const warm = order.find(({z}) => this.ahead.has(z.id) && !this.reserve.has(z.id) &&
        this.active.get(z.id)?.mode !== 'full' && !this.failed.has(z.id + 'full'))
      if (warm) changes.push([warm.z,'full'])
    }
    for (const [z, mode] of changes) {
      const key = z.id + mode
      if (!this.pending.has(key) && !this.failed.has(key)) {
        const job = (still.on ? Promise.resolve() : this.chain).then(() => this.load(z, mode)).catch((e) => {
          this.failed.add(key)
          console.error('Zone ' + key + ' did not load: ' + e)
        }).finally(() => this.pending.delete(key))
        this.pending.set(key, job)
        this.chain = job
      }
    }
  }
  get busy() {
    return this.pending.size > 0
  }
  private waiting: (() => void)[] = []
  /** Told how much of a zone's model has arrived. */
  private heard?: (id: string, share: number) => void
  private settling = 0
  private lastTick = 0
  private sliceStart = 0
  private sliceSpent() {
    return !still.on && !this.settling && performance.now() - this.sliceStart >= 4
  }
  private nextFrame() {
    // At the opening and after a plan move the visitor waits for the floor.
    // Use that idle time, but yield to the page once the frame is full.
    if (still.on || (this.settling && performance.now() - this.lastTick < 10)) return Promise.resolve()
    return new Promise<void>((done) => this.waiting.push(done)).then(() => {
      // The visitor's render has completed by the time this task resumes.
      this.sliceStart = performance.now()
    })
  }
  /** Loads until everything wanted is there. */
  async settle(p: T.Vector3, plan?: T.Frustum, within?: number, tell?: (share: number) => void) {
    this.settling++
    try {
      do {
        this.update(p, plan, within)
        if (tell) {
          // Zones that were there before do not count, or the bar would start half full.
          const parts = new Map([...this.wanted].filter(([id, m]) => this.active.get(id)?.mode !== m).map(([id]) => [id, 0])), all = parts.size
          // The last tenth of each zone is the work after its file has arrived.
          this.heard = (id, share) => {
            if (!parts.has(id)) return
            parts.set(id, Math.max(parts.get(id)!, share * 0.9))
            tell([...parts.values()].reduce((a, b) => a + b, 0) / all)
          }
          for (const id of parts.keys()) for (const m of ['full', 'near', 'light'])
            void this.pending.get(id + m)?.then(() => this.heard?.(id, 1 / 0.9))
          tell(all ? 0 : 1)
        }
        await Promise.all(this.pending.values())
        this.heard = undefined
      } while ([...this.wanted].some(([id, m]) => this.active.get(id)?.mode !== m && !this.failed.has(id + m)))
    } finally { this.settling-- }
  }
  /** Called once per frame before drawing. Lets one portion of loading run. */
  tick(dt: number, instant: boolean) {
    this.lastTick = performance.now()
    this.waiting.shift()?.()
    for (const { doors, zone, casts } of this.active.values())
      for (const d of doors) if (d.animate(dt, instant)) {
        this.revision++
        if (casts) this.dirty.add(zone.id)
      }
  }
  // The shadow pass visits hidden zones too. A turn in place must not draw
  // both maps again for objects which were already in the previous pass.
  shadowDrawn(whole: boolean) {
    for (const id of this.dirty)
      if (whole || !this.active.get(id)?.zone.outside) this.dirty.delete(id)
    if (whole) this.arrived = false
  }
  /** Ignore invisible replacements until their first view. Room changes can only affect the fine map. */
  shadowChanges(cam: T.Camera, fine: T.Frustum) {
    if (!this.dirty.size) return
    cam.updateMatrixWorld()
    this.view.setFromProjectionMatrix(this.clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), T.WebGLCoordinateSystem, cam.reversedDepth)
    for (const id of this.dirty) {
      const entry = this.active.get(id), box = this.boxes.get(id)!
      if (!entry?.root.visible || !this.view.intersectsBox(box)) continue
      this.dirty.delete(id)
      if (entry.zone.outside) this.arrived = true
      if (fine.intersectsBox(box)) this.changed = true
    }
  }
  /** Draws only zones that can be seen from p, as found by the rays of sky.mjs. Without p everything is drawn. */
  show(p?: T.Vector3) {
    this.hidden = []
    // Bounds overlap, so ask every zone here. In open air outside all bounds, ask the nearest.
    let from = p ? this.zones.filter((z) => this.distance(z, p) === 0) : []
    if (p && !from.length) from = [...this.zones].sort((a, b) => this.distance(a, p) - this.distance(b, p)).slice(0, 1)
    let all = !from.length
    // A hull box encloses several floors. Its sight lines also see along
    // the outside of the plating. Inside a finished room they cannot expose
    // distant cabin floors. Keep the well and the entire shell in view.
    const enclosed = p && !still.on && from.some(z => /^(stair-|ddeck-|adeck-)/.test(z.id) &&
      z.id !== 'stair-lifts' && !seatRoom(z.id) && this.boxes.get(z.id)!.containsPoint(p))
    // A room bound can protrude past the plating. An offshore camera must
    // see all hull sections even when that room is its nearest zone.
    if (p && from.length && this.distance(from[0], p) > 12 && this.zones.some(z => z.outside)) {
      for (const e of this.active.values()) if (!(e.root.visible = !!e.zone.outside)) this.hidden.push(e)
      return
    }
    const ids = new Set(from.map((z) => z.id))
    for (const z of from) {
      const { sees, views, min, dims, step, block = 8 } = z.probe ?? {}
      if (!sees || !views) { all = true; break }
      const n = dims!.map((v) => Math.ceil(v / block))
      const at = p!.toArray().map((v, k) => (v - min![k]) / step! / block - 0.5)
      // The nearest blocks on each axis, so nothing appears late when a block border is crossed.
      for (let c = 0; c < 8; c++) {
        const [x, y, w] = at.map((v, k) => T.MathUtils.clamp(Math.floor(v) + ((c >> k) & 1), 0, n[k] - 1))
        for (const id of views[sees[x + n[0] * (y + n[1] * w)]]) ids.add(id)
      }
    }
    // The visibility rays can miss low furniture behind glass. It can be seen
    // through the same panes as the room, even where an individual ray missed it.
    for (const id of this.active.keys()) {
      const room = seatRoom(id)
      if (room && ids.has(room)) ids.add(id)
    }
    for (const e of this.active.values()) {
      const id = e.zone.id
      e.root.visible = all || ids.has(id)
      // On the 021511 stern the light D walls extend past the shell. Its
      // light shell has opaque glass. Retain the room whenever the shell
      // has real openings, or the camera is inside the ship's beam.
      if (e.root.visible && p && !still.on && Math.abs(p.z) > 15 && id === 'plain-S7-D' &&
        e.mode === 'light' && this.active.get('hull-S7-D')?.mode === 'light') e.root.visible = false
      if (e.root.visible && enclosed && p) {
        const box = this.boxes.get(id)!
        const gap = Math.max(box.min.y - p.y, p.y - box.max.y)
        if ((id.startsWith('plain-') && gap > 2.65) ||
          ((id.startsWith('adeck-') || id.startsWith('ddeck-')) && gap > 3.5)) e.root.visible = false
      }
      if (!e.root.visible) this.hidden.push(e)
    }
  }
  private aside = { key: '', sky: 0 }
  /** The share of sky in the open air beside a walkway: no room lies between the visitor and the ship's side.
      Indoors, and wherever a room lies between, it is 0. Glass does not count as a wall here. */
  outlook(p: T.Vector3) {
    const [x, y, h] = coords(p), hulls = this.zones.filter(z => z.outside && this.active.get(z.id)?.volume?.sky && this.boxes.get(z.id)!.containsPoint(p))
    const key = [x, y, h].map(v => Math.round(v * 2)).join() + hulls.map(z => z.id).join()
    if (this.aside.key === key) return this.aside.sky
    // Boxes over the whole beam are leftovers of the plan and promenades are walkways. All others are rooms.
    const rooms = this.zones.flatMap(z => z.spaces ?? []).filter(({ name, box: [lo, hi] }) =>
      x >= lo[0] && x <= hi[0] && h >= lo[2] && h <= hi[2] && hi[1] - lo[1] < 25 && !/promenade/i.test(name))
    let sky = 0
    for (const side of [-1, 1]) for (let d = 0, wall = false; d <= 6; d += 0.5) {
      const at = y + side * d
      if (rooms.some(({ box: [lo, hi] }) => at >= lo[1] && at <= hi[1])) break
      const q = new T.Vector3(p.x, p.y, -at)
      // A wall with deck beyond it is a deckhouse. One with nothing beyond it is the ship's side.
      wall ||= d > 0 && !!this.world.blocked?.(p, new T.Vector3(0, 0, -side), d)
      if (wall && isFinite(this.world.floor(q.clone().setZ(q.z - side * 0.5), 0, 2.2))) break
      for (const z of hulls) sky = Math.max(sky, this.active.get(z.id)!.volume!.at(q)?.sky ?? 0)
    }
    // Behind plating no daylight arrives, however close the open air is.
    this.aside = { key, sky: sky > 0.45 && (this.reading(p)?.sky ?? 0) > 0.02 ? sky : 0 }
    return this.aside.sky
  }
  /** Light at a point of a walkway: the brighter of the grids that cover it, because each is cleared where the other counts. */
  reading(p: T.Vector3) {
    let best: { lamp: number; sky: number } | undefined
    for (const z of this.zones) {
      if (!z.outside && z.detail !== 'plain') continue
      const v = this.active.get(z.id)?.volume
      if (!v || !this.boxes.get(z.id)!.containsPoint(p)) continue
      const a = v.at(p)
      if (a && (!best || a.sky > best.sky)) best = { lamp: a.lamp, sky: a.sky }
    }
    return best
  }
  volume(p: T.Vector3) {
    const z = this.at(p)
    const room = z && this.active.get(z.id)?.volume
    if (!room || z?.detail !== 'plain') return room
    // A cabin grid spans the full beam. The baker clears open-air cells
    // so daylight cannot bleed through the plating. An empty cell outside
    // the rooms is not a dark cabin, even when its box covers the promenade.
    // A lit cell is a room. A dark one inside a room's box is too, unless nothing is overhead:
    // there the boxes also cover open deck, and the meter would open up for a dark cabin in daylight.
    const here = room.at(p)
    if (here && (here.sky >= .2 || here.lamp >= 5)) return room
    const xyz = coords(p)
    if (z.spaces?.some(({box: [lo, hi]}) => xyz.every((v,k) => v >= lo[k] && v <= hi[k])) &&
      (!this.world.blocked || this.world.blocked(p, UP, 60))) return room
    for (const zone of this.zones) {
      if (!zone.outside || !this.boxes.get(zone.id)!.containsPoint(p)) continue
      const deck = this.active.get(zone.id)?.volume
      if ((deck?.at(p)?.sky ?? 0) > .45) return deck
    }
    return room
  }
}

const UP = new T.Vector3(0, 1, 0)
function prepare(
  root: T.Group, volume: Volume, bake: T.Texture | null,
  doors: T.Object3D[], lifts: T.Object3D[], mode: Mode, casts?: string[], plain = false, outside = false,
) {
  const batches = new Map<string, T.Mesh[]>(),
    materials = new Map<string, T.Material>()
  root.updateMatrixWorld(true)
  root.traverse((o) => {
    if (mode !== 'light' && o.userData.door) doors.push(o)
    if (o.userData.lift) lifts.push(o)
    if (!(o instanceof T.Mesh)) return
    o.castShadow = o.receiveShadow = true
    let moving = !!o.userData.door || !!o.userData.lift
    const d = o.userData
    for (let q = o.parent; q; q = q.parent) {
      if (q.userData.door || q.userData.lift) moving = true
      for (const k of ['conf', 'src', 'label']) d[k] ??= q.userData[k]
    }
    if (plain) d.plain = true
    if (!d.conf) unrecorded.any = true
    // The sun reaches only these parts. In the light form of a room names differ, and no visitor stands near enough to miss a shadow.
    // The hull's parts all throw one, because the list holds for one hour of the voyage only.
    if (casts && !outside && (!moving || !casts.length)) o.castShadow = casts.includes(o.name)
    // In the light form the wires are joined by material: steel and rope are nothing but wires there.
    const wire = !moving && (rigging(o.name) || (outside && mode !== 'full' && /^(steel|rope)$/.test([o.material].flat()[0].name)))
    if (wire) o.castShadow = false // thinner than the shadow map can hold
    // The sun comes through the glass of the A deck screen, in the full form and in the light form that screen.mjs cuts.
    if (outside && (/-screen-/.test(o.name) || mode !== 'full') && /^(glass|shade glass|screen pane)$/.test([o.material].flat()[0].name)) o.castShadow = false
    const own = (m: T.Material) => {
      const key = m.uuid + d.conf + wire
      let copy = materials.get(key)
      if (!copy) {
        copy = m.clone()
        if (copy instanceof T.MeshStandardMaterial) {
          if (bake && o.geometry.attributes.uv1) copy.lightMap = bake
          patch(copy, volume, d.conf, plain, { outside, wire, packed: !!d.ranges })
        }
        materials.set(key, copy)
      }
      return copy
    }
    o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material)
    if (![o.material].flat().some((m: T.Material) => m.alphaTest > 0)) o.customDepthMaterial = shade
    if (
      moving || o.children.length || o instanceof T.SkinnedMesh || o instanceof T.InstancedMesh ||
      Array.isArray(o.material) || o.morphTargetInfluences || o.matrixWorld.determinant() < 0
    )
      return
    const key = o.geometry.uuid + '/' + o.material.uuid + o.castShadow
    if (!batches.has(key)) batches.set(key, [])
    batches.get(key)!.push(o)
  })
  return { batches, materials }
}
/** Repeated objects become one draw call. Each keeps its own name and source. */
function instance(root: T.Group, batches: Map<string, T.Mesh[]>) {
  const inverse = root.matrixWorld.clone().invert()
  for (const list of batches.values()) {
    if (list.length < 2) continue
    const [first] = list,
      mesh = new T.InstancedMesh(first.geometry, first.material, list.length)
    mesh.castShadow = first.castShadow
    mesh.receiveShadow = true
    mesh.customDepthMaterial = first.customDepthMaterial
    mesh.userData.items = list.map((o) => ({ ...o.userData, name: o.name }))
    list.forEach((o, i) => {
      mesh.setMatrixAt(i, inverse.clone().multiply(o.matrixWorld))
      o.removeFromParent()
    })
    root.add(mesh)
  }
}
function release(root: T.Object3D) {
  const textures = new Set<T.Texture>()
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    if (o instanceof T.InstancedMesh) o.dispose()
    o.geometry.dispose()
    for (const m of [o.material].flat())
      for (const v of Object.values(m))
        if (v instanceof T.Texture && !v.isRenderTargetTexture && v !== planks) textures.add(v)
  })
  for (const v of textures) {
    v.dispose()
    if (v.image instanceof ImageBitmap) v.image.close()
  }
}
