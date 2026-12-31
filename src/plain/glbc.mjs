// SPDX-License-Identifier: GPL-3.0-or-later
// Binary glTF with vertex colours. Ship feet in, metres out, axes as Blender's exporter: (x, y, z) -> (x, z, -y).
//   nodes: [{ name, mesh: Buf, mat, extras, at?: [x,y,z] ft, rotZ? }]   Nodes that share a Buf share its data, so the viewer can draw them in one call.
import { writeFileSync } from 'node:fs';
const F = .3048;
export class Buf {                              // one triangle list with a colour per vertex
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  get tris() { return this.i.length / 3; }
  quad(P, col) { // flat polygon, counter-clockwise seen from its front
    let a = 0, b = 0, c = 0; const m = P.length; for (let i = 0; i < m; i++) { const q = P[i], r = P[(i + 1) % m]; a += (q[1] - r[1]) * (q[2] + r[2]); b += (q[2] - r[2]) * (q[0] + r[0]); c += (q[0] - r[0]) * (q[1] + r[1]); }
    const l = Math.hypot(a, b, c); if (l < 1e-6) return; const k = this.p.length / 3; for (const v of P) { this.p.push(v[0], v[1], v[2]); this.n.push(a / l, b / l, c / l); this.c.push(col); } for (let i = 1; i + 1 < m; i++) this.i.push(k, k + i, k + i + 1);
  }
  add(M, [x, y, z]) { const k = this.p.length / 3; for (let i = 0; i < M.p.length; i += 3) { this.p.push(M.p[i] + x, M.p[i + 1] + y, M.p[i + 2] + z); this.n.push(M.n[i], M.n[i + 1], M.n[i + 2]); } for (const c of M.c) this.c.push(c); for (const i of M.i) this.i.push(k + i); }
  box(x0, x1, y0, y1, z0, z1, col, skip = '') { const f = { b: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], t: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], p: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], s: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], f: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], a: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] }; for (const k in f) if (!skip.includes(k)) this.quad(f[k].map(([a, b, c]) => [a ? x1 : x0, b ? y1 : y0, c ? z1 : z0]), col); }
  cyl(axis, a, b, u, v, r, n, col, caps = true) { // axis 0,1,2; from a to b; centre u,v on the other two axes in order
    const o = [[1, 2], [2, 0], [0, 1]][axis], P = (t, k) => { const q = [0, 0, 0], w = k / n * 2 * Math.PI; q[axis] = t; q[o[0]] = u + r * Math.cos(w); q[o[1]] = v + r * Math.sin(w); return q; };
    for (let k = 0; k < n; k++) this.quad([P(a, k), P(a, k + 1), P(b, k + 1), P(b, k)], col); if (caps) { this.quad(Array.from({ length: n }, (_, k) => P(b, k)), col); this.quad(Array.from({ length: n }, (_, k) => P(a, n - k)), col); } }
}
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
export function glb(file, nodes, mats) {
  const bufs = [], views = [], acc = [], meshes = [], cache = new Map(), out = [], mlist = [], mid = {}; let off = 0, tris = 0;
  const push = (a, target) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4; views.push({ buffer: 0, byteOffset: off, byteLength: b.length, target }); bufs.push(b); off += b.length; if (pad) { bufs.push(Buffer.alloc(pad)); off += pad; } return views.length - 1; };
  const A = o => { acc.push(o); return acc.length - 1; }, mat = n => mid[n] ??= mlist.push({ name: n, ...mats[n] }) - 1;
  const mesh = (M, m, name) => { const key = M, hit = cache.get(key); if (hit !== undefined) return hit;
    // weld equal corners
    const seen = new Map(), re = [], P = [], N = [], C = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < M.c.length; i++) { const p = [M.p[3 * i] * F, M.p[3 * i + 2] * F, -M.p[3 * i + 1] * F], n = [M.n[3 * i], M.n[3 * i + 2], -M.n[3 * i + 1]], k = p.map(v => Math.round(v * 2e3)).join() + '/' + n.map(v => Math.round(v * 100)).join() + '/' + M.c[i]; let v = seen.get(k); if (v === undefined) { v = C.length; seen.set(k, v); P.push(...p); N.push(...n); C.push(M.c[i]); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p[a]); hi[a] = Math.max(hi[a], p[a]); } } re.push(v); }
    const n = C.length, col = new Uint16Array(n * 4); C.forEach((c, i) => { for (let k = 0; k < 3; k++) col[4 * i + k] = Math.round(lin((c >> (16 - 8 * k)) & 255) * 65535); col[4 * i + 3] = 65535; });
    const I = []; for (let i = 0; i < M.i.length; i += 3) { const a = re[M.i[i]], b = re[M.i[i + 1]], c = re[M.i[i + 2]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); }
    const f32 = a => Math.fround(a), at = { POSITION: A({ bufferView: push(new Float32Array(P), 34962), componentType: 5126, count: n, type: 'VEC3', min: lo.map(f32), max: hi.map(f32) }), NORMAL: A({ bufferView: push(new Float32Array(N), 34962), componentType: 5126, count: n, type: 'VEC3' }) }; if (m !== 'collision') at.COLOR_0 = A({ bufferView: push(col, 34962), componentType: 5123, normalized: true, count: n, type: 'VEC4' });
    const big = n > 65534; meshes.push({ name, primitives: [{ attributes: at, indices: A({ bufferView: push(big ? new Uint32Array(I) : new Uint16Array(I), 34963), componentType: big ? 5125 : 5123, count: I.length, type: 'SCALAR' }), material: mat(m) }] }); cache.set(key, meshes.length - 1); return meshes.length - 1; };
  for (const n of nodes) { if (!n.mesh.i.length) continue; tris += n.mesh.tris; const e = { name: n.name, mesh: mesh(n.mesh, n.mat, n.name), extras: n.extras || {} }; if (n.at) e.translation = [n.at[0] * F, n.at[2] * F, -n.at[1] * F]; if (n.rotZ) e.rotation = [0, Math.sin(n.rotZ / 2), 0, Math.cos(n.rotZ / 2)]; out.push(e); }
  const j = { asset: { version: '2.0', generator: 'titanic src/plain' }, scene: 0, scenes: [{ nodes: out.map((_, i) => i) }], nodes: out, meshes, materials: mlist, accessors: acc, bufferViews: views, buffers: [{ byteLength: off }] };
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]); const h = Buffer.alloc(20); h.write('glTF'); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + off, 8); h.writeUInt32LE(js.length, 12); h.write('JSON', 16); const b = Buffer.alloc(8); b.writeUInt32LE(off); b.write('BIN\0', 4);
  writeFileSync(file, Buffer.concat([h, js, b, ...bufs])); return { tris, bytes: 28 + js.length + off, nodes: out.length };
}
