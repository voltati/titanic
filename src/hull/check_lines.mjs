// SPDX-License-Identifier: GPL-3.0-or-later
// Compares the faired hull with the offsets, the published volume and coefficients. node src/hull/check_lines.mjs
import { readFileSync, writeFileSync } from 'node:fs'; import { makeShip } from '../lib/ship.js';
const R = new URL('../../', import.meta.url).pathname, J = f => JSON.parse(readFileSync(R + f)), o = J('records/exterior-hull-offsets.json'), S = makeShip(J('records/datum.json'), o);
let n = 0, ss = 0, worst = [], lines = [];
for (const k of Object.keys(o.half_breadth_ft)) { let m = 0, s2 = 0, c = 0, wz; o.z_ft.forEach((z, i) => { const x = o.station_x_ft[k]; if (z < 1 || x < 1.5 || (x > 850 && z < 61)) return; const d = S.hb(x, z) - o.half_breadth_ft[k][i]; n++; c++; ss += d * d; s2 += d * d; if (Math.abs(d) > Math.abs(m)) { m = d; wz = z; } }); if (c) { lines.push([k, +o.station_x_ft[k].toFixed(1), +Math.sqrt(s2 / c).toFixed(2), +m.toFixed(2), wz]); } }
const area = z => { let a = 0; for (let x = 0; x < 883; x += .5) a += S.hb(x + .25, z); return a; };   // ft2 (both sides, half step)
const vol = T => { let v = 0; for (let z = .125; z < T; z += .25) v += area(z) * .25; return v; };
const mid = T => { let a = 0; for (let z = .05; z < T; z += .1) a += S.hb(426, z) * .2; return a; };
const T = 34.583, V = vol(T), out = { rms_ft: Math.sqrt(ss / n), points: n, per_station: 'station, x, rms, worst, at z', stations: lines, waterplane_32_25: area(32.25), volume_34_58: V, tons: V / 35, block: V / (850 * 92 * T), midship_coeff: mid(T) / (92 * T), published: { waterplane: 59889, volume: 1830850, tons: 52310, block: .684, midship: .97 } };
console.log(lines.map(l => l.join(' ')).join('\n')); delete out.stations; console.log(out); out.stations = lines; writeFileSync(R + 'renders/hull/check-lines.json', JSON.stringify(out, null, 1));
for (const z of [5, 20, 34, 50, 62, 70, 80]) console.log('z', z, [0, 5, 10, 20, 40, 60, 80, 100, 140, 180, 220, 260, 300, 340].map(x => S.hb(x, z).toFixed(1)).join(' '), '|', [550, 600, 650, 700, 750, 800, 830, 845, 851, 855, 860, 870, 878, 882].map(x => S.hb(x, z).toFixed(1)).join(' '));
