// SPDX-License-Identifier: GPL-3.0-or-later
// Use the real controller, collision mesh and doors, even in a dry run.
export async function walkPath(points) {
  const {world,zones,state,T}=window.app
  // The checks keep a stroll of 1.4 m/s, whatever a visitor's own setting is.
  state.walk=1.4
  const at = ([x,y,z]) => new T.Vector3(x,z,-y)
  const missed=[]
  let stuck=0
  const now=()=>window.pathClock??performance.now()
  for (const p of points.slice(1)) {
    if (stuck) break
    const from = world.feet.clone(), goal = at(p), start = now(), limit = world.feet.distanceTo(goal) * 1100 + 6000
    // Continue walking at 1.4 m/s through intermediate waypoints. The controller
    // eases to a stop within a metre of its drive target, so aim a metre beyond.
    state.yaw = Math.atan2(world.feet.x - goal.x, world.feet.z - goal.z)
    while (Math.hypot(world.feet.x - goal.x, world.feet.z - goal.z) > 0.12) {
      state.drive = goal.clone().add(goal.clone().sub(world.feet).setY(0).normalize())
      // Doors on the way are opened as a visitor would.
      for (const e of zones.active.values()) for (const d of e.doors) if (!d.open && d.centre.distanceTo(world.feet) < 2.2) d.toggle()
      const fell = world.feet.y < Math.min(goal.y, from.y) - 0.5
      if (fell || now() - start > limit) { stuck++; missed.push([...p, fell ? 'fell at' : 'stopped at', world.feet.x.toFixed(2), (-world.feet.z).toFixed(2), world.feet.y.toFixed(2)]); break }
      await new Promise(requestAnimationFrame)
    }
  }
  state.drive = undefined
  return {stuck,missed}
}
