// SPDX-License-Identifier: GPL-3.0-or-later
/** Choose drawing detail separately from the collision and door activation radius.
 * Coordinates are metres over keel. The staircase meshes overlap at landings
 * and extend above their own floor because the next flight is visible through the well. */
export function stairFloor(z: number) {
  return z >= 27.38 ? 'stair-boat' : z >= 24.63 ? 'stair-A' : z >= 19.01 ? 'stair-BC' : 'stair-D'
}

// The part of a group name before -seats- is the zone owning its furniture.
export function seatRoom(id: string) {
  const end = id.indexOf('-seats-')
  return end > 0 ? id.slice(0, end) : undefined
}

export function useFine(id: string, distance: number, floor: string, inside: boolean, wasFine: boolean, openDoor: boolean) {
  if (/^(after-[ABC]|forward-[A-F]|aft-[C-G])$/.test(id)) return distance < (wasFine ? 2 : 1) || openDoor
  if (id === 'stair-lifts') return true
  if (id.startsWith('stair-')) return id === floor && (distance < (wasFine ? 2 : 1) || openDoor)
  if (seatRoom(id)) return inside && distance < (wasFine ? 3.25 : 2.25)
  if (id.startsWith('plain-') || id === 'ddeck-entrance') return distance < (wasFine ? 2.25 : 1.35) || openDoor
  if ((id === 'ddeck-saloon' || id === 'ddeck-reception') && floor !== 'stair-D') return false
  if (id === 'ddeck-saloon' || id === 'ddeck-reception' || id === 'adeck-lounge')
    return distance < (wasFine ? 1 : .35) || openDoor
  if (id.startsWith('hull-') && inside) return distance < (wasFine ? 1.5 : .6)
  return true
}

/** One landing on either side. Warm the saloon before the visitor opens the
 * reception door. The two rooms share a wall but only one owns the hinges. */
export function ahead(floor: string) {
  switch (floor) {
    case 'stair-boat': return ['stair-A']
    case 'stair-A': return ['stair-BC', 'stair-boat']
    case 'stair-BC': return ['stair-D', 'stair-A']
    default: return ['stair-BC', 'ddeck-reception']
  }
}
