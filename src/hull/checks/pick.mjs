// SPDX-License-Identifier: GPL-3.0-or-later
// node src/hull/checks/pick.mjs CAMERA Q u,v [u,v ...]   Names the model parts behind photograph pixels, nearest first: distance, point (ft), object, material.
import { readFileSync } from 'node:fs'; import { rot } from './camera.mjs'; import { build, ROOT } from '../model.mjs'; import { exterior } from '../ext.mjs';
const [cam, qn, ...px] = process.argv.slice(2), c = JSON.parse(readFileSync(ROOT + 'parts/hull/cameras.json'))[cam], q = c[qn], [w, h] = c.size, f = Math.exp(q[6]) * w, M = rot(q.slice(3, 6));
const nodes = [...[...build('full').values()].flat(), ...[...exterior('full').zones.values()].flat()], O = q.slice(0, 3);
for (const s of px) { const [u, v] = s.split(',').map(Number), x = (u - w / 2 - q[7] * w) / f, y = -(v - h / 2 - q[8] * w) / f, d = [0, 1, 2].map(i => M[i][0] * x + M[i][1] * y - M[i][2]), hit = [];
  for (const n of nodes) for (const m in n.mesh.parts) { const p = n.mesh.parts[m], P = p.pos, I = p.idx || p.index || p.ind; const N = I ? I.length : P.length / 3;
    for (let i = 0; i < N; i += 3) { const a = 3 * (I ? I[i] : i), b = 3 * (I ? I[i + 1] : i + 1), k = 3 * (I ? I[i + 2] : i + 2);
      const e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[k] - P[a], P[k + 1] - P[a + 1], P[k + 2] - P[a + 2]], h1 = d[1] * e2[2] - d[2] * e2[1], h2 = d[2] * e2[0] - d[0] * e2[2], h3 = d[0] * e2[1] - d[1] * e2[0], D = e1[0] * h1 + e1[1] * h2 + e1[2] * h3; if (Math.abs(D) < 1e-12) continue;
      const t0 = O[0] - P[a], t1 = O[1] - P[a + 1], t2 = O[2] - P[a + 2], U = (t0 * h1 + t1 * h2 + t2 * h3) / D; if (U < 0 || U > 1) continue;
      const r0 = t1 * e1[2] - t2 * e1[1], r1 = t2 * e1[0] - t0 * e1[2], r2 = t0 * e1[1] - t1 * e1[0], V = (d[0] * r0 + d[1] * r1 + d[2] * r2) / D; if (V < 0 || U + V > 1) continue;
      const t = (e2[0] * r0 + e2[1] * r1 + e2[2] * r2) / D; if (t > 0) hit.push([t, O.map((o, i) => +(o + d[i] * t).toFixed(2)), n.name, m, D > 0 ? 'front' : 'back']); } }
  hit.sort((a, b) => a[0] - b[0]); console.log(s); for (const r of hit.slice(0, 5)) console.log('  ', r[0].toFixed(1), JSON.stringify(r[1]), r[2], '|', r[3], '|', r[4]); }
