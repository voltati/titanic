// SPDX-License-Identifier: GPL-3.0-or-later
// Ship's levels from records/datum.json, or the flat levels of a test manifest. Metres.
const FT = 0.3048
export type Datum = {
  version: string
  decks: Record<string, number[]>
  tankTop: number
  sheer: Record<'CBA' | 'DEFG', { fwd: number; aft: number }>
  length: number
}
export type Rows = { id: string; z: (x: number) => number }[]
export function rows(datum: Datum | undefined, flat: Record<string, number>): Rows {
  if (!datum) return Object.entries(flat).sort((a, b) => a[1] - b[1]).map(([id, z]) => ({ id, z: () => z }))
  const at = (z: number, group: 'CBA' | 'DEFG') => (x: number) => {
    const d = (x / FT - 426) / 425,
      k = datum.sheer[group]
    return (z + (d < 0 ? k.fwd : k.aft) * d * d) * FT
  }
  const side = (k: string) => datum.decks[k][0]
  const boat = side('boat')
  // Same rows as tools/grid.py: keel, tank top, orlop, decks, house, then every 10 ft.
  return [
    { id: 'K', z: () => 0 },
    { id: 'T', z: () => datum.tankTop * FT },
    { id: 'O', z: at(side('orlop'), 'DEFG') },
    ...[...'GFED'].map((id) => ({ id, z: at(side(id), 'DEFG') })),
    ...[...'CBA'].map((id) => ({ id, z: at(side(id), 'CBA') })),
    ...Array.from({ length: 14 }, (_, i) => ({ id: i ? 'R' + i : 'H', z: at(boat + i * 10, 'CBA') })),
  ]
}
export const deckOrder = ['boat', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'O', 'T']
export const deckKey = (d: string) => (/^boat/i.test(d) ? 'boat' : /^orlop/i.test(d) ? 'O' : /^tank/i.test(d) ? 'T' : d)
export const deckName = (d: string) => {
  const k = deckKey(d)
  return k === 'boat' ? 'Boat deck' : k === 'O' ? 'Orlop deck' : k === 'T' ? 'Tank top' : k + ' deck'
}
