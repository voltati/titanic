// SPDX-License-Identifier: GPL-3.0-or-later
// node src/hull/export.mjs [--out parts/exterior-top/export]   Writes <zone>-{full,light,collision}.glb and hull-manifest.json. Without --out it writes export/hull, which only release writes.
import {checkBores} from './cuts.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { exterior, EXT_MATS } from './ext.mjs'; import { build, MATS, ROOT, log, S, TIERS, UPOF, OP, CREW_LADDERS, sidelightSides } from './model.mjs'; import { glb } from '../lib/glb.js'; import { Mesh, circle } from '../lib/panel.js';
const oi = process.argv.indexOf('--out'), odd = process.argv.slice(2).filter((v, i, L) => v !== '--out' && L[i - 1] !== '--out'); if (odd.length || (oi > 0 && !process.argv[oi + 1])) throw Error('Usage: export.mjs [--out FOLDER], folder from the project root or absolute');
const dir = oi > 0 ? resolve(ROOT, process.argv[oi + 1]) + '/' : ROOT + 'export/hull/'; mkdirSync(dir, { recursive: true }); const R = { full: build('full') }; const dropped = [...new Set(log.dropped)]; R.light = build('light'); R.collision = build('coll');
const skel = new Map([...R.full].map(([k, v]) => [k, v.slice()])), IMG = Object.fromEntries(['planks.jpg', 'laps.png', 'letters.png', 'house.png'].map(f => [f, readFileSync(ROOT + 'parts/hull/tex/' + f)]));
for (const [k, l] of [['full', 'full'], ['light', 'light'], ['collision', 'coll']]) { const e = exterior(l); if (e.lost.length || e.drops) console.log('exterior', l, 'not placed:', e.lost.join(' | '), e.drops); for (const [id, ns] of e.zones) R[k].has(id) ? R[k].get(id).push(...ns) : R[k].set(id, ns); }
const UP = { boat: 60, A: 9.5, B: 25, C: 12 }; const Z = [], sum = { full: [0, 0, 0], light: [0, 0, 0], collision: [0, 0, 0] };
for (const [id, nodes] of R.full) { const [, s, t] = id.split('-'), sn = +s[1]; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const n of skel.get(id)) for (const m in n.mesh.parts) { const p = n.mesh.parts[m].pos; for (let i = 0; i < p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], p[i]); hi[i % 3] = Math.max(hi[i % 3], p[i]); } }
  if (UP[t]) { const x = (lo[0] + hi[0]) / 2; lo[2] = Math.min(lo[2], S.deckSide(t, x) - 1); hi[2] = Math.max(hi[2], S.deckSide(t, x) + (t === 'B' && sn > 1 && sn < 5 ? 9 : UP[t])); }
  for (const k in R) { let ns = R[k].get(id) || []; if (k === 'collision') { const M = new Mesh(); for (const n of ns) { for (const m in n.mesh.parts) { const o = new Mesh(); o.parts.collision = n.mesh.parts[m]; M.add(o); } } ns = [{ name: id + '-collision', mesh: M, extras: { collision: true } }]; } const r = glb(`${dir}${id}-${k}.glb`, ns, { ...MATS, ...EXT_MATS, ...(k === 'light' ? { planking: { ...EXT_MATS.planking, color: [.5, .39, .25], tex: null }, 'pitch pine': { ...EXT_MATS['pitch pine'], color: [.42, .28, .15], tex: null } } : {}), collision: { color: [1, 0, 1], double: true } }, k === 'light' ? { 'letters.png': IMG['letters.png'] } : IMG); sum[k][0] += r.tris; sum[k][1] += r.bytes; sum[k][2] += r.primitives; }
  const i = TIERS.indexOf(t), nb = [`hull-S${sn - 1}-${t}`, `hull-S${sn + 1}-${t}`, `hull-S${sn}-${TIERS[i - 1]}`, `hull-S${sn}-${TIERS[i + 1]}`, ...[-1, 1].flatMap(a => [-1, 1].map(b => `hull-S${sn + a}-${TIERS[i + b]}`))].filter(k => R.full.has(k)); const m = v => v.map(q => +(q * .3048).toFixed(2));
  Z.push({ id, deck: t === 'T' ? 'orlop' : t, bounds: [m(lo), m(hi)], neighbours: nb, full: `hull/${id}-full.glb`, light: `hull/${id}-light.glb`, collision: `hull/${id}-collision.glb` }); }
// The boxes overlap because of the sheer. The viewer takes the first zone that holds the feet, so the upper deck comes first.
Z.sort((p, q) => TIERS.indexOf(q.id.split('-')[2]) - TIERS.indexOf(p.id.split('-')[2]));
const metres = a => a.map(x=>+(x*.3048).toFixed(5));
const links=CREW_LADDERS.map(({bottom,top})=>({id:'hull-crew-'+(bottom[1]<0?'port':'starboard'),type:'ladder',bottom:metres(bottom),top:metres(top)}));
links.push(JSON.parse(readFileSync(ROOT+'parts/exterior-rigging/ladder.json','utf8')));
// Roof ladder positions in metres, including the handhold above each landing.
links.push({"id":"hull-tank-ladder","type":"ladder","bottom":[165.51859,-3.51739,28.28001],"top":[164.92118,-3.51739,31.21515],"path":[[165.51859,-3.51739,28.28001],[165.51859,-3.51739,31.27015]],"face":[-1,0]});
links.push({"id":"hull-turbine-ladder","type":"ladder","bottom":[188.21705,2.22504,29.25775],"top":[187.51906,2.22504,31.43526],"path":[[188.21705,2.22504,29.25775],[188.21705,2.22504,31.47126]],"face":[-1,0]});
writeFileSync(dir + 'hull-manifest.json', JSON.stringify({ zones: Z, links, deckLevels: Object.fromEntries(Object.keys(S.datum.decks_amidships).map(d => [d, +(S.deckZ(d, 426, 0) * .3048).toFixed(3)])) }, null, 1));
console.log('zones', Z.length); for (const k in sum) console.log(k, 'triangles', sum[k][0], 'MB', (sum[k][1] / 1e6).toFixed(2), 'primitives', sum[k][2]); // strict count: every opening of the hull must have its whole loop as edge points in the plating of the full model
{ const pts = new Set(), key = (x, z) => Math.round(x * 50) + ',' + Math.round(z * 50); for (const ns of skel.values()) for (const n of ns) if (n.name.endsWith('-shell')) for (const m in n.mesh.parts) { const p = n.mesh.parts[m].pos; for (let i = 0; i < p.length; i += 3) if (p[i + 1]) pts.add((p[i + 1] > 0 ? 's' : 'p') + key(p[i], p[i + 2])); }
  const has = (s, x, z) => { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (pts.has(s + key(x + i * .02, z + j * .02))) return true; return false; }; let n = 0;
  for (const o of OP) { if (o.owner !== 'hull' || !o.side || !o.width_ft) continue; n++; const w = (o.along_ft || o.width_ft) / 2, h = (o.rise_ft || o.height_ft) / 2, L = o.shape === 'rect' ? [[-w, -h], [w, -h], [w, h], [-w, h]] : circle(0, 0, w, sidelightSides(o), h).map(([x, z]) => [x + (o.skew || 0) * z, z]), miss = L.filter(([x, z]) => !has(o.side === 'port' ? 'p' : 's', o.x_ft + x, o.z_ft + z)).length; if (miss) dropped.push(o.id + '(' + miss + ' of ' + L.length + ' points missing)'); }
  const bores=checkBores(OP,skel);
  dropped.push(...bores.bad);
  console.log('openings checked', n+bores.checked); if (dropped.length) process.exitCode = 1; }
console.log('openings left out', dropped.length, dropped.join(' ')); console.log([...new Set(log.notes)].join('\n'));
