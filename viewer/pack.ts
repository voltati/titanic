// SPDX-License-Identifier: GPL-3.0-or-later
// Merge opaque, untextured surfaces in one distant hull zone. Each zone keeps
// its exact light grid. Glass, alpha masks, wires and moving parts stay separate.
import * as T from 'three'
import { certainty } from './light.ts'

// Full hull exports tag individual lines RW. The simplified export groups
// those lines by steel and rope, which have other uses in the full model.
export function rigging(name: string) {
  return /-RW-|rigging|falls/.test(name)
}

type Plain = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
function eligible(o: T.Object3D): o is Plain {
  if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh || o instanceof T.SkinnedMesh ||
    o.morphTargetInfluences || o.children.length || o.matrixWorld.determinant() <= 0 ||
    o.geometry.groups.length || !o.geometry.attributes.normal || o.geometry.attributes.color) return false
  const m = o.material
  if (!(m instanceof T.MeshStandardMaterial) || m instanceof T.MeshPhysicalMaterial ||
    m.side !== T.DoubleSide || m.transparent || m.opacity !== 1 || m.alphaTest || m.flatShading ||
    m.emissive.getHex() || m.vertexColors || Object.values(m).some(v => v instanceof T.Texture)) return false
  if (rigging(o.name) || /^(steel|rope|glass)$/.test(m.name)) return false
  for (let q: T.Object3D | null = o; q; q = q.parent)
    if (!q.visible || q.userData.lift || q.userData.door) return false
  return true
}

export function pack(root: T.Group) {
  root.updateMatrixWorld(true)
  const list: Plain[] = []
  root.traverse(o => { if (eligible(o)) list.push(o) })
  if (list.length < 2) return
  const count = list.reduce((n,m)=>n+m.geometry.attributes.position.count,0)
  const total = list.reduce((n,m)=>n+(m.geometry.index?.count ?? m.geometry.attributes.position.count),0)
  const pos = new Float32Array(count*3), normal = new Float32Array(count*3), colour = new Float32Array(count*3)
  const finish = new Float32Array(count*2), proof = new Float32Array(count*4)
  const index = count < 65535 ? new Uint16Array(total) : new Uint32Array(total)
  const ranges = [], inv = root.matrixWorld.clone().invert()
  let vertex = 0, at = 0
  const v = new T.Vector3()
  for (const mesh of list) {
    const { geometry:g, material:m } = mesh
    const toRoot = new T.Matrix4().multiplyMatrices(inv, mesh.matrixWorld)
    const normals = new T.Matrix3().getNormalMatrix(toRoot)
    const data: Record<string, any> = { ...mesh.userData, name:mesh.name }
    for (let q=mesh.parent; q; q=q.parent)
      for (const k of ['conf','src','label']) data[k] ??= q.userData[k]
    const tint = new T.Color(certainty[data.conf]?.colour ?? '#9a9a9a').convertLinearToSRGB()
    const n = g.attributes.position.count
    for (let i=0;i<(g.index?.count ?? n);i++) index[at++]=vertex+(g.index?g.index.getX(i):i)
    ranges.push({ end:at/3, data })
    for(let i=0;i<n;i++,vertex++) {
      v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(toRoot).toArray(pos,vertex*3)
      v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normals).toArray(normal,vertex*3)
      m.color.toArray(colour,vertex*3)
      finish[vertex*2]=m.roughness
      finish[vertex*2+1]=m.metalness
      tint.toArray(proof,vertex*4)
      proof[vertex*4+3]=data.conf==='D'?1:0
    }
    mesh.removeFromParent()
  }
  const g = new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(index,1))
  for (const [k,a,n] of [['position',pos,3],['normal',normal,3],['color',colour,3],['finish',finish,2],['proof',proof,4]] as const)
    g.setAttribute(k,new T.BufferAttribute(a,n))
  const m = new T.MeshStandardMaterial({side:T.DoubleSide, vertexColors:true})
  const merged = new T.Mesh(g,m)
  merged.userData = { ranges, conf:ranges.every(r=>r.data.conf) ? ranges[0].data.conf : undefined }
  root.add(merged)
}
