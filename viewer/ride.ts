// SPDX-License-Identifier: GPL-3.0-or-later
// Lifts and ladders. The visitor walks to the foot, is carried or climbs rung by rung, then walks off.
import * as T from 'three'
import { World, ship, collider } from './physics.ts'
import type { Zones } from './zones.ts'
export type Stop = { deck: string; foot: number[] }
/** A ladder has bottom and top. A lift has two or more stops, or bottom and top in the old form. */
export type Link = { type: string; bottom?: number[]; top?: number[]; path?: number[][]; face?: [number, number]; id?: string; car?: string; at?: number[]; stops?: Stop[] }
/** The old form of a lift is a lift with two stops whose platform stands at the bottom point. */
export const stopsOf = (l: Link): Stop[] => l.stops ?? [{ deck: '', foot: l.bottom! }, { deck: '', foot: l.top! }]
const LIFT = 1, // m/s
  CLIMB = 0.45,
  RUNG = 0.27,
  WALK = 1.3
type Leg = { to: T.Vector3; speed: number; kind: 'walk' | 'lift' | 'climb' | 'call' | 'gate' | 'floor'; stop?: number; open?: boolean; since?: number }
export class Rides {
  legs: Leg[] = []
  link?: Link
  look?: number // heading the visitor turns to while climbing
  climbed = 0
  world: World
  zones: Zones
  private from = 0
  private to = 0
  constructor(world: World, zones: Zones) {
    this.world = world
    this.zones = zones
  }
  get active() {
    return this.legs.length > 0
  }
  /** What the visitor is told while it happens. */
  get words() {
    return this.legs[0]?.kind === 'call' ? 'The lift is coming' : ''
  }
  /** Is there a zone at this stop? Without one the lift does not go there. */
  built(stop: Stop) {
    const p = ship(stop.foot)
    return this.zones.zones.some((z) => this.zones.distance(z, p) < 0.3)
  }
  private middle(link: Link) {
    const [x, y] = link.at ?? link.bottom!
    return ship([x, y, 0])
  }
  private car(link: Link) {
    const mid = this.middle(link), name = link.car && T.PropertyBinding.sanitizeNodeName(link.car)
    for (const { lifts } of this.zones.active.values())
      for (const l of lifts) {
        const p = l.getWorldPosition(new T.Vector3())
        if (name ? l.name === name : Math.hypot(p.x - mid.x, p.z - mid.z) < 1) return l
      }
  }
  private gates(link: Link, stop: number) {
    const { deck } = stopsOf(link)[stop]
    return [...this.zones.active.values()].flatMap((e) => e.doors).filter((d) => d.gate && d.gate === link.id && d.object.userData.stop === deck)
  }
  /** Height of the car's floor. A car may have walls and a roof, so it is felt for from inside, once. */
  private floorOf(car: T.Object3D) {
    if (car.userData.floor === undefined) {
      const box = new T.Box3().setFromObject(car), mid = box.getCenter(new T.Vector3()), tree = collider(car)
      const hit = tree.raycastFirst(new T.Ray(mid.setY(box.min.y + 1), new T.Vector3(0, -1, 0)), T.DoubleSide)
      car.userData.floor = (hit ? hit.point.y : box.max.y) - car.getWorldPosition(new T.Vector3()).y
      tree.geometry.dispose()
    }
    return car.getWorldPosition(new T.Vector3()).y + car.userData.floor
  }
  /** Keeps every lift floor solid where it stands. */
  settle() {
    for (const { lifts } of this.zones.active.values())
      for (const l of lifts)
        if (!l.userData.tree) this.world.solids.add((l.userData.tree = collider(l)))
  }
  private moveCar(car: T.Object3D, y: number) {
    if (car.userData.tree) {
      this.world.solids.delete(car.userData.tree)
      car.userData.tree.geometry.dispose()
      delete car.userData.tree
    }
    car.position.y += y - this.floorOf(car)
    car.updateWorldMatrix(true, true)
  }
  /** Ladders: up or down. */
  climb(link: Link, down: boolean) {
    const bottom = ship(link.bottom!), top = ship(link.top!)
    this.link = link
    this.climbed = 0
    // A raked ladder has an explicit feet path inside the mast. Both
    // landings are standing positions. Only the run between rungs is climbed.
    if (link.path && link.path.length >= 2) {
      const along = link.path.map(ship)
      if (down) along.reverse()
      const [x, y] = link.face ?? [top.x - bottom.x, bottom.z - top.z]
      this.look = x || y ? Math.atan2(-x, y) : undefined
      this.legs = [
        { to: down ? top : bottom, speed: WALK, kind: 'walk' },
        { to: along[0], speed: 0.8, kind: 'walk' },
        ...along.slice(1).map(to => ({ to, speed: CLIMB, kind: 'climb' as const })),
        { to: down ? bottom : top, speed: 0.8, kind: 'walk' },
      ]
      return
    }
    // A ladder is climbed from in front of its rungs, facing them.
    const away = bottom.clone().sub(top).setY(0).normalize()
    const foot = bottom.clone().addScaledVector(away, 0.42),
      high = foot.clone().setY(top.y)
    this.look = Math.atan2(away.x, away.z)
    this.legs = down
      ? [{ to: high, speed: 0.8, kind: 'walk' }, { to: foot, speed: CLIMB, kind: 'climb' }]
      : [{ to: foot, speed: WALK, kind: 'walk' }, { to: high, speed: CLIMB, kind: 'climb' }, { to: top, speed: 0.8, kind: 'walk' }]
  }
  /** Lifts: from one stop to another. */
  take(link: Link, from: number, to: number) {
    const stops = stopsOf(link), mid = this.middle(link)
    const a = ship(stops[from].foot), b = ship(stops[to].foot), inside = (p: T.Vector3) => mid.clone().setY(p.y)
    this.link = link
    this.from = from
    this.to = to
    this.look = undefined
    const gate = (stop: number, open: boolean): Leg => ({ to: a, speed: 0, kind: 'gate', stop, open })
    this.legs = [
      { to: a, speed: LIFT, kind: 'call' },
      gate(from, true), { to: inside(a), speed: WALK, kind: 'walk' }, gate(from, false),
      { to: inside(b), speed: LIFT, kind: 'lift' },
      { to: b, speed: 0, kind: 'floor' },
      gate(to, true), { to: b, speed: WALK, kind: 'walk' }, gate(to, false),
    ]
  }
  step(dt: number) {
    const leg = this.legs[0],
      feet = this.world.feet
    if (!leg) return
    const next = () => {
      this.legs.shift()
      if (this.legs.length) return
      this.settle()
      this.world.teleport(feet)
    }
    const car = this.link!.type === 'lift' ? this.car(this.link!) : undefined
    if (leg.kind === 'call') {
      if (!car) return next()
      const y = this.floorOf(car),
        d = leg.to.y - y
      if (Math.abs(d) < 0.002) return next()
      this.moveCar(car, y + Math.sign(d) * Math.min(Math.abs(d), leg.speed * dt * 1.6))
      return
    }
    if (leg.kind === 'gate') {
      const gates = this.gates(this.link!, leg.stop!)
      gates.forEach((g) => g.set(leg.open!))
      if (gates.every((g) => g.t === (leg.open ? 1 : 0))) next()
      return
    }
    if (leg.kind === 'floor') {
      // Nobody steps out before the floor of this deck has arrived. If there is none, the lift goes back.
      leg.since = (leg.since ?? 0) + dt
      const there = isFinite(this.world.floor(leg.to, 0.3, 0.45))
      if (this.zones.solidAt(leg.to) && there) return next()
      if (leg.since > 12 || (this.zones.solidAt(leg.to) && !this.zones.busy && leg.since > 1)) {
        const back = this.from
        if (back === this.to) return next()
        this.take(this.link!, this.to, back)
        this.legs = this.legs.slice(4)
        this.to = this.from = back
      }
      return
    }
    const d = leg.to.clone().sub(feet),
      far = d.length()
    // Hands and feet find the next rung: the climb slows at each one.
    const pace = leg.kind === 'climb' ? 0.55 + 0.9 * Math.sin((Math.PI * (this.climbed % RUNG)) / RUNG) ** 2 : 1
    const go = Math.min(far, leg.speed * pace * dt)
    if (far > 1e-4) feet.addScaledVector(d, go / far)
    if (leg.kind === 'climb') this.climbed += go
    if (leg.kind === 'lift' && car) this.moveCar(car, feet.y)
    if (far - go < 0.002) {
      feet.copy(leg.to)
      next()
    }
  }
}
