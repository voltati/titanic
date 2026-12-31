// SPDX-License-Identifier: GPL-3.0-or-later
// Parses a collision GLB and builds its search tree away from the frame loop.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshBVH } from 'three-mesh-bvh'
import { collider } from './physics.ts'
const post = self.postMessage.bind(self) as (m: unknown, t?: Transferable[]) => void
self.onmessage = async ({ data: { id, url } }) => {
  try {
    const { scene } = await new GLTFLoader().loadAsync(url)
    const tree = collider(scene)
    const bvh = MeshBVH.serialize(tree, { cloneBuffers: false })
    const position = tree.geometry.attributes.position.array
    post({ id, bvh, position }, [
      position.buffer as ArrayBuffer,
      ...(bvh.index ? [bvh.index.buffer as ArrayBuffer] : []),
      ...(bvh.roots as ArrayBuffer[]),
    ])
  } catch (e) {
    post({ id, error: String(e) })
  }
}
