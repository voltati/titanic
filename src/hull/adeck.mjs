// SPDX-License-Identifier: GPL-3.0-or-later
// Windows and doors of the A deck public rooms, once for the house wall (super.mjs) and once for records/openings.json (openings.mjs). Feet. Owner: hull.
// No photograph of these walls on Titanic is known. The Cobh photograph shows only black behind the promenade posts.
export const LOPLAN = [[422.9, 28.7], [425.9, 32.4], [437.4, 32.4], [440.6, 28.7], [443.5, 28.7], [446.6, 32.4], [458, 32.4], [461.3, 28.8]];
const L79 = 'The Shipbuilder 1911, figures 79 and 80 (Olympic), parts/adeck/inventory-lounge.md', R81 = 'The Shipbuilder 1911, figures 80 and 81 (Olympic), parts/adeck/inventory-reading.md', S83 = 'The Shipbuilder 1911, figures 83 and 84 (Olympic)';
const TOP = 9.1;                                              // the Boat Deck plating stands at 9.4, so a window seen higher inside ends here
// bow of the reading room in flat faces: pier, window, pier, middle window, pier, window, pier (circle of src/adeck/reading.js, .5 ft outside it)
export const BOW = (() => { const c = 397.95, s = 8.55, g = 3.35, R = (s * s + g * g) / (2 * g), y0 = -28 - g + R, am = Math.asin(s / R); return [[389.1, -28.7], ...[-.87, -.43, -.36, .36, .43, .87].map(k => [c + (R + .5) * Math.sin(k * am), y0 - (R + .5) * Math.cos(k * am)]), [406.8, -28.7]].map(p => p.map(v => +v.toFixed(3))); })();
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = [];
const add = (room, x, y, ax, w, b0, b1, form, conf, src) => r.push({ room, x, y, ax, w, b0, b1, form, conf, src });
for (const s of [-1, 1]) {
  const P = LOPLAN; for (const x of [429.07, 434.13, 449.77, 454.83]) add('lounge', x, 32.4 * s, 'x', 3.24, 3.42, TOP, 'front', 'B', L79);
  for (const i of [0, 2, 4, 6]) { const m = mid(P[i], P[i + 1]); add('lounge', m[0], m[1] * s, 's', 2.36, 3.42, TOP, 'arch', 'B', L79); }
  for (const x of [s < 0 ? 416 : 416.4, 467.3]) add('lounge', x, 28.7 * s, 'x', 3.24, 3.42, TOP, 'front', 'B', L79);
}
add('lounge', 411, 23.9, 'y', 2.36, 3.42, TOP, 'arch', 'B', L79);
add('reading and writing room', 379.9, -28.7, 'x', 6.2, 3.45, TOP, 'wide', 'B', R81 + '. Place uncertain by 2 ft'); add('reading and writing room', 371, -19.1, 'y', 8, 3.45, TOP, 'wide', 'C', R81);
for (const [i, w] of [[1, 3.7], [3, 6.1], [5, 3.7]]) { const m = mid(BOW[i], BOW[i + 1]); add('reading and writing room', +m[0].toFixed(2), +m[1].toFixed(2), 's', w, 3.45, TOP, 'bow', 'B', R81); }
for (const [s, B] of [[-1, [[577, 29], [581, 32.6], [594, 32.6], [598.5, 28.9], [610.5, 28.9], [614.5, 32.7], [627, 32.7], [631, 28.7]]], [1, [[577, 28.2], [581, 31.9], [593, 31.9], [597.5, 28.2], [610, 28.2], [614, 31.5], [626, 31.5], [630.5, 28]]]]) for (const k of [0, 4]) {
  const [a, b, c, d] = B.slice(k, k + 4), m = mid(b, c), at = [k ? (s < 0 ? 620.75 : 620) : (s < 0 ? 587.55 : 587), m[1]], sr = S83 + '. Places after src/adeck/smoking.js';
  for (const e of [-2.3, 2.3]) add('smoking room', at[0] + e, at[1] * s, 'x', 4, 3.65, 8, 'smoke', 'B', sr); for (const [p, q] of [[a, b], [c, d]]) { const n = mid(p, q); add('smoking room', n[0], n[1] * s, 's', 2.7, 3.65, 8, 'smoke', 'B', sr); }
}
export const ROOMWIN = r;
export const SMOKERAIL = [-1, 1].flatMap(s => [[577, 598.2], [610.6, 631]].map(q => [s, ...q]));
// doorways inside the house: [room, joins, x0, x1, y0, y1, height, conf, source]
const SMOKE_ENTRY = 'PLAN-A, Shipbuilder Plate III p317. Both swings visible in parts/adeck/smoke-entry.png. X572.2 at the stair, X572.8 inside the smoking room.';
export const ROOMDOOR = [['lounge', 'A deck corridor', 412.4, 412.4, 11, 15.5, 7.25, 'B', L79], ['lounge', 'after lobby, port', 471.8, 471.8, -14.6, -11.6, 8.15, 'B', 'Robert Welch H1546, Olympic, 1911. Port arch, shared lounge design. See parts/adeck/inventory-lounge.md.', 6.85], ['lounge', 'after lobby, starboard', 471.8, 471.8, 11.6, 14.6, 8.15, 'C', 'Figure 80 shows the opening. The arch repeats the port door in Robert Welch H1546, Olympic, 1911. See parts/adeck/inventory-lounge.md.', 6.85], ['reading and writing room', 'A deck corridor', 392.85, 395.65, 10, 10, 6.85, 'B', R81], ['smoking room', 'after first class entrance, port', 572.2, 572.2, -15.1, -11.3, 7, 'B', SMOKE_ENTRY, null, 572.8], ['smoking room', 'after first class entrance, starboard', 572.2, 572.2, 11.4, 15.2, 7, 'B', SMOKE_ENTRY, null, 572.8], ['smoking room', 'verandah, port, revolving door', 637.2, 637.2, -18.45, -12.55, 7.3, 'B', S83], ['smoking room', 'lavatory, port', 578.15, 580.65, -10.9, -10.9, 6.8, 'C', S83], ['smoking room', 'lavatory, starboard', 578.15, 580.65, 10, 10, 6.8, 'C', S83]];
// openings in the Boat Deck plating under the raised roofs, convex pieces that touch
const bow = Array.from({ length: 9 }, (_, i) => [389 + 17.5 * i / 8, -28.45 - 3.2 * Math.sin(Math.PI * i / 8) ** .8]);
const bays = (s, y) => LOPLAN.map(([x, v]) => [x, s * (v - 28.7 + y)]);
export const RAISED = [['reading-recess', [[371.2, -28.45], [385.62, -28.45], [385.62, -10.6], [371.2, -10.6]]], ['reading-room', [[385.62, -28.45], ...bow, [411.02, -28.45], [411.02, 16], [385.62, 16]]], ['lounge', [[411.02, -28.6], ...bays(-1, 28.6), [471.8, -28.5], [471.8, 28.5], ...bays(1, 28.6).reverse(), [411.02, 28.6]]], ['smoking-room', [[571.75, -28.25], [636.75, -28.25], [636.75, 27.95], [571.75, 27.95]]]];
