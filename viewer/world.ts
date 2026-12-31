// SPDX-License-Identifier: GPL-3.0-or-later
// Loads every zone's collision shape in Node, with all doors open.
import { readFileSync } from 'node:fs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { World, collider, doorPose } from './physics.ts'
const loader = new GLTFLoader()
/** Clear panes in a mesh whose last glass is another kind, such as the shades of the A deck screen. */
export function hiddenPanes(json: any, mesh: any) {
  const kinds = mesh.primitives.map((p: any) => json.materials?.[p.material]?.name ?? '').filter((n: string) => /glass$/.test(n))
  return kinds.includes('glass') && kinds.at(-1) !== 'glass'
}
/** Loads a GLB without its pictures. Parts of glass get the mark userData.glass, with the material's name. */
export async function load(file: string) {
  // Only shapes matter here, and Node cannot decode pictures: drop the materials.
  const buf = readFileSync('public/' + file),
    size = buf.readUInt32LE(12)
  const json = JSON.parse(buf.toString('utf8', 20, 20 + size))
  for (const mesh of json.meshes ?? []) {
    const hidden = hiddenPanes(json, mesh)
    for (const part of mesh.primitives) {
      const name = json.materials?.[part.material]?.name
      // One mark for the whole mesh is lost when shade glass follows clear glass. There each part gets its own.
      if (/glass$/.test(name ?? '')) {
        if (hidden) part.extras = { ...part.extras, glass: name }
        else mesh.extras = { ...mesh.extras, glass: name }
      }
      delete part.material
    }
  }
  for (const key of ['materials', 'textures', 'images', 'samplers'])
    delete json[key]
  // GLB chunk lengths count UTF-8 bytes. A source may contain accents or
  // measurement marks. Keep the binary chunk aligned even if glass tags grow.
  const text = Buffer.from(JSON.stringify(json), 'utf8')
  const length = Math.max(size, Math.ceil(text.length / 4) * 4)
  const result = length === size ? buf : Buffer.concat([buf.subarray(0, 20), Buffer.alloc(length), buf.subarray(20 + size)])
  result.writeUInt32LE(result.length, 8)
  result.writeUInt32LE(length, 12)
  text.copy(result, 20)
  result.fill(0x20, 20 + text.length, 20 + length)
  return (await loader.parseAsync(Uint8Array.from(result).buffer, '')).scene
}
export async function loadWorld(file: string) {
  const world = new World(), manifest = JSON.parse(readFileSync(file, 'utf8'))
  for (const zone of manifest.zones) {
    world.solids.add(collider(await load(zone.collision)))
    const scene = await load(zone.full)
    scene.traverse((o) => {
      if (o.userData.door) {
        doorPose(o, 1)
        world.solids.add(collider(o))
      }
    })
  }
  return world
}
