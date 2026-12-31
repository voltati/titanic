// SPDX-License-Identifier: GPL-3.0-or-later
// Joins manifests. A zone may name the zones it replaces, usually a detailed room in place of a plain one:
//   { "id": "a-lounge", "detail": "detailed", "replaces": ["plain-a-lounge"] }
// The replaced zone disappears, and its neighbours become neighbours of the new one.
export function compose(zones) {
  const by = new Map()
  for (const z of zones) {
    if (by.has(z.id)) throw Error('Two zones are called ' + z.id)
    if (z.detail && !['plain', 'detailed'].includes(z.detail)) throw Error(`${z.id}: detail is plain or detailed, not ${z.detail}`)
    by.set(z.id, z)
  }
  const heirs = new Map() // replaced id -> ids of the zones that take its place
  for (const z of zones) for (const id of z.replaces ?? []) heirs.set(id, [...(heirs.get(id) ?? []), z.id])
  const final = (id, seen = []) => {
    if (seen.includes(id)) throw Error('Zones replace each other: ' + [...seen, id].join(', '))
    return heirs.has(id) ? heirs.get(id).flatMap((h) => final(h, [...seen, id])) : [id]
  }
  const links = new Map(zones.flatMap((z) => final(z.id).map((id) => [id, new Set()])))
  for (const z of zones) for (const n of z.neighbours ?? []) if (by.has(n)) for (const a of final(z.id)) for (const b of final(n)) if (a !== b) { links.get(a).add(b); links.get(b).add(a) }
  return zones.filter((z) => !heirs.has(z.id)).map((z) => ({ ...z, neighbours: [...links.get(z.id)] }))
}
