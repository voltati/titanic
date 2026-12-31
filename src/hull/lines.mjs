// SPDX-License-Identifier: GPL-3.0-or-later
// Model outlines for overlays: writes renders/hull/lines.json {profile:[{c,p:[[x,z]]}], plan:{deck:[...]}, section:[...]}
import { writeFileSync } from 'node:fs'; import { S, PLATES, edgeY, deckHoles, bulkheadPieces, UPOF, OP, APERTURE, ROOT } from './model.mjs'; import { PLATE_DROP } from '../lib/ship.js';
const R = (a, b, s) => { const r = []; for (let x = a; x < b; x += s) r.push(x); r.push(b); return r; }, prof = [], plan = {}, sec = [], B = z => R(0, z, 1);
prof.push({ c: 'red', p: B(S.deckSide('B', 0)).map(z => [S.stemX(z), z]) }, { c: 'red', p: R(60, 77.7, .5).map(z => [S.sternX(z), z]) }, { c: 'red', p: [...APERTURE, APERTURE[0]].map(([z, x]) => [x, z]) });
for (const d in PLATES) for (const [a, b] of PLATES[d]) { prof.push({ c: 'blue', p: R(a, Math.min(b, d === 'D' ? 851 : 882.7), 5).map(x => [x, S.deckSide(d, x)]) }); (plan[d] ||= []); const xs = R(a, Math.min(b, d === 'D' ? 851 : 882.75), 2); for (const s of [1, -1]) plan[d].push({ c: 'red', p: xs.map(x => [x, s * edgeY(d, x)]) }); }
for (const d in plan) for (const h of deckHoles(d)) plan[d].push({ c: 'blue', p: [...h.poly, h.poly[0]] });
for (const b of bulkheadPieces()) { const z = [b.t === 'T' ? 5.25 : S.deckZ(b.t, b.x, 0), S.deckZ(UPOF[b.t], b.x, 0)]; prof.push({ c: 'green', p: [[b.x, z[0]], [b.x, z[1]]] }); const d = b.t === 'T' ? 'orlop' : b.t; if (plan[d]) { const y = S.hb(b.x, S.deckSide(d, b.x)); plan[d].push({ c: 'green', p: [[b.x, b.y0 ?? -y], [b.x, b.y1 ?? y]] }); } }
for (const o of OP) if (o.owner === 'hull' && o.side === 'starboard') { const w = o.width_ft / 2, h = o.height_ft / 2; prof.push({ c: 'orange', p: [[o.x_ft - w, o.z_ft - h], [o.x_ft + w, o.z_ft - h], [o.x_ft + w, o.z_ft + h], [o.x_ft - w, o.z_ft + h], [o.x_ft - w, o.z_ft - h]] }); }
for (const s of [1, -1]) { sec.push({ c: 'red', p: R(0, 82, .5).map(z => [s * S.hb(426, z), z]) }); for (const d in S.datum.decks_amidships) sec.push({ c: 'blue', p: R(0, 46, 2).map(y => [s * y, S.deckZ(d, 426, y)]) }); sec.push({ c: 'green', p: [[0, 5.25], [s * S.hb(426, 5.25), 5.25]] }); }
writeFileSync(ROOT + 'renders/hull/lines.json', JSON.stringify({ profile: prof, plan, section: sec }));
