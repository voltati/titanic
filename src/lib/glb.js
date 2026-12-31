// SPDX-License-Identifier: GPL-3.0-or-later
// Writes binary glTF from plain meshes in ship feet. Same axes as Blender's exporter: (x, y, z) -> (x, z, -y), metres.
// nodes: [{name, mesh: Mesh, extras, at?: [x,y,z] ft, rotZ?}]   Nodes that share one Mesh object share its buffers.
// mats: {name: {color:[r,g,b], metal, rough, double, alpha, tex: 'file.png' | null, normal: 'file.png' | null, nscale, emissive}}   images: {file: Buffer}
import { writeFileSync } from 'node:fs';
export function glb(file, nodes, mats, images = {}) {
  const F = .3048, bufs = [], views = [], acc = [], meshes = [], mlist = [], mid = {}, texs = [], imgs = [], tid = {}, cache = new Map(); let off = 0;
  const push = (b, target) => { views.push({ buffer: 0, byteOffset: off, byteLength: b.length, ...(target ? { target } : {}) }); bufs.push(b); off += b.length; const p = (4 - off % 4) % 4; if (p) { bufs.push(Buffer.alloc(p)); off += p; } return views.length - 1; };
  const buf = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
  const tex = f => tid[f] ??= (imgs.push({ bufferView: push(images[f]), mimeType: f.endsWith('.jpg') ? 'image/jpeg' : 'image/png' }), texs.push({ source: imgs.length - 1, sampler: 0 }), texs.length - 1);
  const mat = n => mid[n] ??= (() => { const m = mats[n]; if (!m) throw Error('no material ' + n); mlist.push({ name: n, doubleSided: !!m.double, ...(m.alpha !== undefined ? { alphaMode: m.mask ? 'MASK' : 'BLEND' } : {}), ...(m.emissive ? { emissiveFactor: m.emissive } : {}), ...(m.normal && images[m.normal] ? { normalTexture: { index: tex(m.normal), scale: m.nscale ?? 1 } } : {}), pbrMetallicRoughness: { baseColorFactor: [...m.color, m.alpha ?? 1], metallicFactor: m.metal ?? 0, roughnessFactor: m.rough ?? .6, ...(m.tex && images[m.tex] ? { baseColorTexture: { index: tex(m.tex) } } : {}) } }); return mlist.length - 1; })();
  const mesh = (M, name) => { if (cache.has(M)) return cache.get(M); const primitives = [];
    for (const m in M.parts) { const p = M.parts[m], n = p.pos.length / 3; if (!p.idx.length) continue; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (let i = 0; i < n; i++) { const a = [p.pos[3 * i] * F, p.pos[3 * i + 2] * F, -p.pos[3 * i + 1] * F]; P.set(a, 3 * i); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[3 * i + k]); hi[k] = Math.max(hi[k], P[3 * i + k]); } N.set([p.nor[3 * i], p.nor[3 * i + 2], -p.nor[3 * i + 1]], 3 * i); U[2 * i] = p.uv[2 * i]; U[2 * i + 1] = 1 - p.uv[2 * i + 1]; }
      const A = (v, type, ct, count, x) => { acc.push({ bufferView: v, componentType: ct, count, type, ...x }); return acc.length - 1; }, I = n < 65535 ? Uint16Array.from(p.idx) : Uint32Array.from(p.idx);
      primitives.push({ attributes: { POSITION: A(push(buf(P), 34962), 'VEC3', 5126, n, { min: lo, max: hi }), NORMAL: A(push(buf(N), 34962), 'VEC3', 5126, n), TEXCOORD_0: A(push(buf(U), 34962), 'VEC2', 5126, n) }, indices: A(push(buf(I), 34963), 'SCALAR', n < 65535 ? 5123 : 5125, I.length), material: mat(m) }); }
    if (!primitives.length) return null; meshes.push({ name, primitives }); cache.set(M, meshes.length - 1); return meshes.length - 1; };
  const out = []; let tris = 0;
  for (const n of nodes) { const k = mesh(n.mesh, n.name); if (k === null) continue; tris += n.mesh.tris; const e = { name: n.name, mesh: k, extras: n.extras || {} }; if (n.at) e.translation = [n.at[0] * F, n.at[2] * F, -n.at[1] * F]; if (n.q) e.rotation = n.q; if (n.rotZ) e.rotation = [0, Math.sin(n.rotZ / 2), 0, Math.cos(n.rotZ / 2)]; if (n.scale) e.scale = [n.scale[0], n.scale[2], n.scale[1]]; out.push(e); }
  const j = { asset: { version: '2.0', generator: 'titanic src/lib/glb.js' }, scene: 0, scenes: [{ nodes: out.map((_, i) => i) }], nodes: out, meshes, materials: mlist, accessors: acc, bufferViews: views, buffers: [{ byteLength: off }], ...(texs.length ? { textures: texs, images: imgs, samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }] } : {}) };
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
  const h = Buffer.alloc(20); h.write('glTF'); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + off, 8); h.writeUInt32LE(js.length, 12); h.write('JSON', 16); const b = Buffer.alloc(8); b.writeUInt32LE(off); b.write('BIN\0', 4);
  writeFileSync(file, Buffer.concat([h, js, b, ...bufs])); return { file, tris, bytes: 28 + js.length + off, meshes: out.length, primitives: meshes.reduce((s, m) => s + m.primitives.length, 0) };
}
