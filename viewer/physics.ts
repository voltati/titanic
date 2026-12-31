// SPDX-License-Identifier: GPL-3.0-or-later
import {
  Vector3 as V,
  Box3,
  Line3,
  Object3D,
  Quaternion,
  DoubleSide,
  Ray,
} from 'three'
import { MeshBVH, StaticGeometryGenerator } from 'three-mesh-bvh'
export const ship = ([x, y, z]: number[]) => new V(x, z, -y)
export const coords = (v: V) => [v.x, -v.z, v.y]
export const eye = 1.65,
  radius = 0.245,
  height = 1.8
/** The highest step the feet climb, and half the length of a foot. */
export const STEP = 0.231,
  FOOT = 0.12
const AXES = [new V(1, 0, 0), new V(0, 0, 1)]
export function collider(scene: Object3D) {
  scene.updateWorldMatrix(true, true)
  const gen = new StaticGeometryGenerator(scene)
  gen.attributes = ['position']
  return new MeshBVH(gen.generate())
}
// A vertical ray can only hit solids in the same column. A door or lift
// gets a new tree when it changes position. Worker trees arrive without a box.
function inColumn(tree: MeshBVH, p: V, low: number, high: number) {
  const box = tree.geometry.boundingBox ??= tree.getBoundingBox(new Box3())
  return p.x >= box.min.x && p.x <= box.max.x && p.z >= box.min.z && p.z <= box.max.z &&
    high >= box.min.y && low <= box.max.y
}
/** A walker tests the same column several times per step. Preserve insertion
 * order for overlapping doors, invalidate the whole column on any replacement.
 * The column spans every deck so an upward headroom ray has no height limit. */
class Solids extends Set<MeshBVH> {
  private local: MeshBVH[] = []
  private x = NaN
  private z = NaN
  override add(tree: MeshBVH) {
    this.x = NaN
    return super.add(tree)
  }
  override delete(tree: MeshBVH) {
    this.x = NaN
    return super.delete(tree)
  }
  override clear() {
    this.x = NaN
    super.clear()
  }
  column(p: V) {
    if (this.size < 12) return this
    const x = Math.floor(p.x / 4) * 4, z = Math.floor(p.z / 4) * 4
    if (this.x !== x || this.z !== z) {
      this.x = x
      this.z = z
      this.local.length = 0
      for (const tree of this) {
        const box = tree.geometry.boundingBox ??= tree.getBoundingBox(new Box3())
        if (box.max.x >= x - radius && box.min.x <= x + 4 + radius &&
            box.max.z >= z - radius && box.min.z <= z + 4 + radius) this.local.push(tree)
      }
    }
    return this.local
  }
}
export class World {
  solids = new Solids()
  feet = new V()
  speed = 0
  grounded = false
  // Resolve the closest points of the capsule axis and each nearby triangle.
  // With lift, the body starts that far above the feet, so treads shorter than the body is wide do not push it.
  resolve(p: V, lift = 0) {
    const line = new Line3(),
      a = new V(),
      b = new V(),
      bounds = new Box3()
    for (let pass = 0; pass < 3; pass++) {
      let changed = false
      line.start.copy(p)
      line.start.y += lift + radius
      line.end.copy(p)
      line.end.y += height - radius
      bounds.set(line.start.clone(), line.end.clone()).expandByScalar(radius)
      for (const tree of this.solids.column(p)) {
        // The narrow phase uses the same bounds. Reject a distant door or
        // an entire deck before allocating the shapecast callbacks.
        if (!bounds.intersectsBox(tree.geometry.boundingBox ??= tree.getBoundingBox(new Box3()))) continue
        tree.shapecast({
          intersectsBounds: (box) => bounds.intersectsBox(box),
          intersectsTriangle: (t) => {
            const distance = t.closestPointToSegment(line, a, b)
            if (distance < radius - 1e-6 && distance > 1e-9) {
              const push = b
                .sub(a)
                .multiplyScalar((radius - distance) / distance)
              if (lift && push.y > 0) {
                // Something too high to step on: move aside at the same height.
                const side = Math.hypot(push.x, push.z)
                if (side < 1e-6) return false
                const near = (side / push.length()) * distance
                const rise = (push.y / push.length()) * distance
                push.setY(0).multiplyScalar((Math.sqrt(radius * radius - rise * rise) - near) / side)
              } else if (push.y > 0 && push.y > push.length() * 0.75) {
                push.y = push.lengthSq() / push.y
                push.x = push.z = 0
              }
              line.start.add(push)
              line.end.add(push)
              p.add(push)
              changed = true
            }
            return false
          },
        })
      }
      if (!changed) break
    }
    return p
  }
  floor(p: V, up: number, down: number) {
    const ray = new Ray(p.clone().setY(p.y + up), new V(0, -1, 0))
    let y = -Infinity
    for (const tree of this.solids.column(p)) {
      if (!inColumn(tree, p, p.y - down, p.y + up)) continue
      for (const hit of tree.raycast(ray, DoubleSide, 0, up + down))
        if ((hit.face?.normal.y ?? 0) > 0.7) y = Math.max(y, hit.point.y)
    }
    return y
  }
  clearance(p: V) {
    const ray = new Ray(p.clone().add(new V(0, 0.01, 0)), new V(0, 1, 0))
    let h = Infinity
    for (const tree of this.solids.column(p)) {
      if (!inColumn(tree, p, p.y, p.y + h)) continue
      const hit = tree.raycastFirst(ray, DoubleSide)
      if (hit) h = Math.min(h, hit.distance + 0.01)
    }
    return h
  }
  nearest(p: V) {
    let best = Infinity,
      result: V | undefined
    for (const tree of this.solids)
      tree.shapecast({
        intersectsBounds: (b) => b.distanceToPoint(p) < best,
        intersectsTriangle: (t) => {
          if (t.getNormal(new V()).y < 0.7) return false
          const q = t.closestPointToPoint(p, new V()),
            d = q.distanceTo(p)
          if (d < best) {
            const test = this.resolve(q.clone())
            if (test.distanceTo(q) < 0.04) {
              best = d
              result = test
            }
          }
          return false
        },
      })
    return result
  }
  /** Does this collider touch the standing visitor at p? */
  touches(tree: MeshBVH, p: V, margin = 0.03) {
    const line = new Line3(
      new V(p.x, p.y + radius, p.z),
      new V(p.x, p.y + height - radius, p.z),
    )
    const box = new Box3()
      .setFromPoints([line.start, line.end])
      .expandByScalar(radius + margin)
    const a = new V(),
      b = new V()
    return tree.shapecast({
      intersectsBounds: (o) => box.intersectsBox(o),
      intersectsTriangle: (t) =>
        t.closestPointToSegment(line, a, b) < radius + margin,
    })
  }
  blocked(from: V, direction: V, far: number) {
    const ray = new Ray(from, direction)
    for (const tree of this.solids)
      if (tree.raycastFirst(ray, DoubleSide, 0, far)) return true
    return false
  }
  teleport(p: V) {
    this.feet.copy(p)
    this.speed = 0
    this.grounded = true
  }
  /** Height of the floor under a foot that points along dir, or -Infinity where nobody could stand. */
  foot(p: V, dir: V) {
    const under = (q: V) => this.floor(q, STEP, 0.42),
      c = under(p),
      a = under(p.clone().addScaledVector(dir, FOOT)),
      b = under(p.clone().addScaledVector(dir, -FOOT))
    // The middle of the foot needs a floor. A narrow gap between two floors is bridged by heel and toe.
    if (!isFinite(c) && !(isFinite(a) && isFinite(b))) return -Infinity
    const y = Math.max(a, b, c)
    return p.y - y < 0.24 ? y : -Infinity
  }
  /** One step on the ground, or undefined where a wall, a low ceiling or a missing floor forbids it. */
  private pace(delta: V) {
    const p = this.feet,
      next = this.resolve(p.clone().add(delta), STEP),
      moved = next.clone().sub(p).setY(0)
    const y = this.foot(next.setY(p.y), (moved.lengthSq() > 1e-12 ? moved : delta.clone()).normalize())
    if (!isFinite(y)) return
    next.y = y
    const free = this.resolve(next.clone(), STEP)
    // The head may graze a ceiling edge by a few millimetres on the way up.
    if (y > p.y + 0.005 && free.distanceTo(next) >= 0.012) return
    free.y = y
    // Being pushed off a wall must not end over an edge either.
    return isFinite(this.floor(free, STEP, 0.42)) || free.distanceTo(next) < 1e-6 ? free : undefined
  }
  step(delta: V, dt: number) {
    const p = this.feet
    if (this.grounded) {
      const stands = AXES.some((d) => isFinite(this.foot(p, d)))
      if (stands && delta.lengthSq() === 0) return
      // At an edge the visitor slides along it or stops. Nobody walks off a floor.
      const next =
        this.pace(delta) ??
        [new V(delta.x, 0, 0), new V(0, 0, delta.z)]
          .filter((d) => d.lengthSq() > 1e-10)
          .sort((a, b) => b.lengthSq() - a.lengthSq())
          .reduce<V | undefined>((found, d) => found ?? this.pace(d), undefined)
      if (next) return this.teleport(next)
      if (stands) return
    }
    this.grounded = false
    const next = this.resolve(p.clone().add(delta))
    this.speed -= 9.81 * dt
    const y = this.floor(next, 0.01, -this.speed * dt + 0.01)
    next.y += this.speed * dt
    if (next.y <= y) {
      next.y = y
      this.speed = 0
    }
    const before = next.y
    this.resolve(next)
    this.grounded = next.y > before + 1e-5 || this.speed === 0
    if (this.grounded) this.speed = 0
    p.copy(next)
  }
}
export function doorPose(mesh: Object3D, t: number) {
  const data = mesh.userData
  const origin = (data.closed ??= mesh.position.clone())
  mesh.position.copy(origin)
  if (data.door === 'slide') mesh.position.z += data.width * t
  else if (data.door === 'hinge' && Number.isFinite(data.swing)) {
    // Ship Z is world Y. Convert that axis to the hinge parent's frame.
    const axis = new V(0, 1, 0)
    if (mesh.parent)
      axis.applyQuaternion(
        mesh.parent.getWorldQuaternion(new Quaternion()).invert(),
      )
    const rest = (data.closedRotation ??= mesh.quaternion.clone())
    mesh.quaternion
      .setFromAxisAngle(axis, ((data.swing * Math.PI) / 180) * t)
      .multiply(rest)
  } else {
    const angle = (t * Math.PI) / 2,
      r = data.width / 2
    mesh.rotation.y = angle
    mesh.position.x += r * Math.sin(angle)
    mesh.position.z += r * (Math.cos(angle) - 1)
  }
  mesh.updateWorldMatrix(true, true)
}
