// SPDX-License-Identifier: GPL-3.0-or-later
// Curves and posts of the two forward openings, starboard, in feet, from rms-titanic-3 (sb) and titanic-at-cobh (cb).
// sb pixels: crop 260x210+2310+1870 at 600 percent. cb pixels: crop 220x90+3070+935 at 700 percent. Heights from the rail line of the same picture. The X scale of each row is that of the A deck screen or the B deck windows beside it.
// node edges.mjs sbA sbB sbC cbA cbB cbC
import { at, raw } from './twoview.mjs'; import { S } from '../model.mjs';
const U = { sb: a => 2310 + a / 6, cb: a => 3070 + a / 7 }, F = { sb: 6, cb: 7 }, off = { sb: { A: 224.6 - at('sb', 2306.4, 47, x => S.deckSide('A', x) + 5.6), B: 220.7 - at('sb', 2346.7, 45.35, x => S.deckSide('B', x) + 5.5) }, cb: { A: 224.6 - at('cb', 3083.9, 47, x => S.deckSide('A', x) + 5.6), B: 220.7 - at('cb', 3094.4, 45.35, x => S.deckSide('B', x) + 5.5) } }; console.log('=====', JSON.stringify(off));
const vs = (k, x, y, d) => (raw(k, [x, y, S.deckSide(d, x) + 4])[1] - raw(k, [x, y, S.deckSide(d, x) + 8])[1]) / 4 * F[k];
const rail = { sb: { A: a => 525 - .115 * (a - 430), B: a => 1185 - .083 * (a - 860) }, cb: { A: a => 262, B: a => 530 } };
const C = { A: { y: 47, sb: [[97, 165], [120, 300], [240, 465], [400, 505]], cb: [[165, 110], [215, 190], [320, 243], [430, 260]] }, B: { y: 45.7, sb: [[552, 885], [570, 960], [600, 1040], [660, 1110], [740, 1160], [850, 1183]], cb: [[385, 402], [420, 470], [500, 515], [600, 530]] } };
for (const d of ['A', 'B']) for (const k of ['sb', 'cb']) console.log(d, 'curve', k, C[d][k].map(([a, b]) => { const h = 3.6 + (rail[k][d](a) - b) / vs(k, 212, C[d].y, d); return (at(k, U[k](a), C[d].y, x => S.deckSide(d, x) + h) + off[k][d]).toFixed(1) + '/' + h.toFixed(1); }).join('  '));
for (const [d, y, L] of [['A', 46.65, [452, 797, 1030]], ['B', 45.4, [880, 1118, 1505]]]) console.log(d, 'posts sb', L.map(a => (at('sb', U.sb(a), y, x => S.deckSide(d, x) + 6) + off.sb[d]).toFixed(1)).join(' '));
