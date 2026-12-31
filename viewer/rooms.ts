// SPDX-License-Identifier: GPL-3.0-or-later
// What a room is called on screen, and whether it is finished.
import type { Zone } from './zones.ts'

/** The smallest listed room round a point in ship coordinates. Passages have wide boxes, so the smallest one names the room. */
export function roomAt(z: Zone, c: number[], skip?: (s: Space) => boolean) {
  let tight = Infinity, room: Space | undefined
  for (const s of z.spaces ?? []) {
    const [a, b] = s.box, size = (b[0] - a[0]) * (b[1] - a[1])
    if (size < tight && c.every((v, k) => v > a[k] - 0.2 && v < b[k]) && !skip?.(s)) { tight = size; room = s }
  }
  return room
}
type Space = NonNullable<Zone['spaces']>[number]

/** Boxes over the whole beam are leftovers of the plan, and promenades and decks are open air. They cannot say that somebody is indoors. */
const openAir = (z: Zone) => (s: Space) =>
  (/^(boat|A|B|C)$/i.test(z.deck) && s.box[1][1] - s.box[0][1] >= 25) || /promenade|boat deck|well deck/i.test(s.name)

/** Is this a plain room, with nothing but walls, floor, doors and a lamp? The open decks beside such rooms are finished.
 * sky: the share of open sky that the light grid has at eye height. roofed: is anything overhead? */
export function unfinished(z: Zone | undefined, c: number[], sky: number, roofed: boolean) {
  if (z?.detail !== 'plain') return false
  return !!roomAt(z, c, openAir(z)) || (roofed && sky < 0.03)
}

const capital = (s: string) => s && s[0].toUpperCase() + s.slice(1)
/** "passage, not named in the records" is a note for research. A visitor reads "Passage". */
export const tidy = (name: string) => capital(name.replace(/, not named in the records$/, '').replace(/^space not named$/, 'Unnamed room'))
/** "C deck, aft of amidships: passage" becomes "Passage, aft of amidships", because the deck is already chosen. */
export function placeLabel(name: string) {
  const m = /^(?:[A-G] deck|Boat Deck|Orlop deck|Tank top)(?:, (?:the )?([^:]+))?: (.+)$/.exec(name)
  return m ? tidy(m[2]) + (m[1] ? ', ' + m[1] : '') : tidy(name)
}
