// SPDX-License-Identifier: GPL-3.0-or-later
import type { Place } from './plan.ts'

// On 021511 seven plan points fall through a floor or intersect a fitting.
// Match the old place and all three coordinates so a corrected export wins.
const replacements = new Map<string, [number, number, number]>([
  ["boat/127.559,0,28.195", [124.86221, 5.30376, 28.18806]],
  ["boat/199.588,-0.076,28.547", [199.888, -0.076, 28.55039]],
  ["B/95.259,0,22.805", [95.48337, -2.38949, 22.49489]],
  ["G/59.817,-1.621,9.996", [59.09997, -1.84094, 10.01908]],
  ["tank/120.437,-0.336,1.6", [120.63589, -1.97397, 1.6002]],
  ["tank/138.858,-0.713,1.6", [138.88295, -2.06277, 1.6002]],
  ["tank/244.543,3.812,1.6", [244.43084, 1.31452, 1.6002]],
])

export function landing(place: Place): Place {
  const [deck, name, x, y, z] = place
  const corrected = replacements.get(deck + '/' + [x, y, z].join(','))
  if (!corrected) return place
  const result: Place = [...place]
  result.splice(2, 3, ...corrected)
  return result
}
