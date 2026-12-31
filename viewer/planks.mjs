// SPDX-License-Identifier: GPL-3.0-or-later
// Takes the deck plank picture out of the hull export for the light deck models: node planks.mjs [public folder]
// The light models have the same material names and UVs but no picture. Fails if the export starts to use more than one.
import { readFileSync, writeFileSync } from 'node:fs'
const at = process.argv[2] ?? 'public', kinds = new Map()
for (const z of JSON.parse(readFileSync(at + '/ship-manifest.json')).zones) {
  if (!z.outside) continue
  const b = readFileSync(at + '/' + z.full), n = b.readUInt32LE(12), g = JSON.parse(b.toString('utf8', 20, 20 + n))
  for (const m of g.materials ?? []) {
    const t = m.pbrMetallicRoughness?.baseColorTexture
    if (!/^(planking|pitch pine)$/.test(m.name) || !t) continue
    const v = g.bufferViews[g.images[g.textures[t.index].source].bufferView], o = 28 + n + (v.byteOffset ?? 0)
    const picture = b.subarray(o, o + v.byteLength), key = picture.toString('base64')
    if (!kinds.has(key)) kinds.set(key, { picture, tints: new Map() })
    kinds.get(key).tints.set(m.name, m.pbrMetallicRoughness.baseColorFactor)
  }
}
if (kinds.size !== 1) throw Error(kinds.size + ' plank pictures in the hull export, expected 1')
const [{ picture, tints }] = kinds.values()
writeFileSync(at + '/planks.jpg', picture)
console.log('planks.jpg', picture.length, 'bytes', JSON.stringify([...tints]))
