// SPDX-License-Identifier: GPL-3.0-or-later
// Nearest-hit rays use the whole collision tree, with its original triangle order.
// Sun visibility only asks if *any* mesh blocks the sun. Those meshes change
// by zone, so store a separate search tree for each shape and reuse it.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { deserialize, serialize } from 'node:v8'
import { Rays } from './rays.mjs'
const folder = 'cache/light-trees/'
mkdirSync(folder,{recursive:true})
const version = readFileSync(new URL('./rays.mjs',import.meta.url))
export function cached(tri) {
  if (tri.length < 900) return new Rays(tri)
  const key = createHash('sha256').update(version).update(Float64Array.from(tri)).digest('hex')
  const file = folder + key
  try {
    const data = deserialize(readFileSync(file))
    if (data.size === tri.length/9) return Object.assign(new Rays([]),data)
  } catch { /* No entry yet, or a cache from another Node version. */ }
  const tree = new Rays(tri)
  const tmp = file + '.' + process.pid
  writeFileSync(tmp,serialize(tree))
  renameSync(tmp,file)
  return tree
}
export function sunSearch(groups,d) {
  const sources=groups.map(tri=>cached(tri)).filter(tree=>tree.size)
  // Sun rays are parallel. Reuse the reciprocal and test the root bounds
  // before entering any one tree.
  const ix=1/(d.x||1e-30),iy=1/(d.y||1e-30),iz=1/(d.z||1e-30)
  return p=>{
    for(const tree of sources) {
      const b=tree.box
      const x0=(b[0]-p.x)*ix,x1=(b[3]-p.x)*ix,y0=(b[1]-p.y)*iy,y1=(b[4]-p.y)*iy,z0=(b[2]-p.z)*iz,z1=(b[5]-p.z)*iz
      const near=Math.max(Math.min(x0,x1),Math.min(y0,y1),Math.min(z0,z1),0)
      const far=Math.min(Math.max(x0,x1),Math.max(y0,y1),Math.max(z0,z1),200)
      if(near<=far*1.000001+1e-6 && tree.cast(p,d,200,true))return true
    }
    return false
  }
}
