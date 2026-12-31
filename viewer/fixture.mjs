// SPDX-License-Identifier: GPL-3.0-or-later
// A long closed corridor of heavy zones, for measuring zone loading. Not part of Titanic and not shipped by default.
// node fixture.mjs, then sky.mjs public/bench-manifest.json. Open with ?data=bench-manifest
import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync, crc32 } from 'node:zlib'
globalThis.FileReader = class { async readAsArrayBuffer(b) { this.result = await b.arrayBuffer(); this.onloadend() } }
mkdirSync('public/bench', { recursive: true })
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b }
const chunk = (t, d) => { const r = Buffer.concat([Buffer.from(t), d]); return Buffer.concat([u32(d.length), r, u32(crc32(r))]) }
function png(size, seed) {
  const raw = Buffer.alloc(size * (size * 3 + 1))
  for (let y = 0, k = 0; y < size; y++) { k++; for (let x = 0; x < size; x++) { const g = 110 + 40 * Math.sin((x + seed * 90) / 17) + 25 * Math.sin(y / 5 + x / 90); raw[k++] = g + 40; raw[k++] = g + 12; raw[k++] = g * 0.8 } }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', Buffer.concat([u32(size), u32(size), Buffer.from([8, 2, 0, 0, 0])])), chunk('IDAT', deflateSync(raw, { level: 1 })), chunk('IEND', Buffer.alloc(0))])
}
const pngs = Array.from({ length: 3 }, (_, i) => png(2048, i))
// Puts images into an exported GLB, since the exporter needs a browser for that.
function withImages(buf, images) {
  const jl = buf.readUInt32LE(12), j = JSON.parse(buf.subarray(20, 20 + jl)), bin = buf.subarray(28 + jl)
  let parts = [bin], at = bin.length
  j.images = []; j.textures = []; j.samplers = [{ magFilter: 9729, minFilter: 9987 }]
  images.forEach((p, i) => { const pad = Buffer.alloc((4 - (p.length % 4)) % 4); j.bufferViews.push({ buffer: 0, byteOffset: at, byteLength: p.length }); j.images.push({ bufferView: j.bufferViews.length - 1, mimeType: 'image/png' }); j.textures.push({ source: i, sampler: 0 }); parts.push(p, pad); at += p.length + pad.length })
  j.materials.forEach((m, i) => { if (i < images.length) m.pbrMetallicRoughness.baseColorTexture = { index: i } })
  j.buffers[0].byteLength = at
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)])
  const body = Buffer.concat(parts), head = Buffer.alloc(12), a = Buffer.alloc(8), b = Buffer.alloc(8)
  head.write('glTF'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + body.length, 8)
  a.writeUInt32LE(js.length, 0); a.write('JSON', 4); b.writeUInt32LE(body.length, 0); b.write('BIN\0', 4)
  return Buffer.concat([head, a, js, b, body])
}
const L = 12, W = 6, H = 2.7, N = 7, zones = [], lights = []
for (let i = 0; i < N; i++) {
  const x0 = i * L, id = 'bay' + (i + 1)
  const mats = [0xffffff, 0xffffff, 0xffffff].map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.55 }))
  const zone = { id, name: 'Bay ' + (i + 1), deck: 'C', bounds: [[x0, -W / 2, 0], [x0 + L, W / 2, H]], neighbours: [i && 'bay' + i, i < N - 1 && 'bay' + (i + 2)].filter(Boolean) }
  for (const mode of ['full', 'light', 'collision']) {
    const g = new T.Group()
    const box = (x, y, z, w, d, h, m, n = 1) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d, n, n, n), mats[m]); o.position.set(x0 + x, z, -y); o.userData = { conf: 'ABCD'[m], src: 'Bench fixture', label: 'Bench panel' }; g.add(o) }
    box(L / 2, 0, -0.1, L, W, 0.2, 0); box(L / 2, 0, H + 0.1, L, W, 0.2, 1)
    for (const s of [-1, 1]) box(L / 2, s * (W / 2 + 0.1), H / 2, L, 0.2, H, 2)
    for (const s of [-1, 1]) box(L, s * 1.95, H / 2, 0.12, 2.1, H, 2)
    box(L, 0, 2.4, 0.12, 1.8, 0.6, 2)
    if (!i) box(0, 0, H / 2, 0.12, W, H, 2)
    if (i === N - 1) box(L - 0.2, 0, H / 2, 0.12, W, H, 2)
    if (mode !== 'light')
      // 120 separate objects of 720 triangles: 86,400 per zone, none of them shared.
      for (let k = 0; k < 120; k++) {
        const side = k % 2 ? 1 : -1, x = 0.4 + Math.floor(k / 2) * (L - 0.8) / 60
        if (mode === 'collision') { if (k < 2) box(L / 2, side * 2.6, 0.6, L - 1.2, 0.5, 1.2, 0); continue }
        const o = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 1.2, 60, 5), mats[k % 3])
        o.position.set(x0 + x, 0.6, -side * 2.6); o.userData = { conf: 'ABCD'[k % 4], src: 'Bench fixture', label: 'Bench post ' + k }; g.add(o)
      }
    let out = Buffer.from(await new GLTFExporter().parseAsync(g, { binary: true }))
    if (mode === 'full') out = withImages(out, pngs)
    zone[mode] = `bench/${id}-${mode}.glb`
    writeFileSync('public/' + zone[mode], out)
  }
  lights.push([x0 + 3, 0, 2.45], [x0 + 9, 0, 2.45])
  zones.push(zone)
}
writeFileSync('public/bench-manifest.json', JSON.stringify({ mock: true, notice: 'Bench fixture', deckLevels: { C: 0 }, zones, lights, places: zones.map((z, i) => ['C', z.name, i * L + 1.5, 0, 0]), links: [], plans: { 'ROOM-bay2/PLAN': [12, -3, 24, 3, 2.5] } }))
