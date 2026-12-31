// SPDX-License-Identifier: GPL-3.0-or-later
// Stairs between decks, read off the 1911 plates by laying the plans of all decks side by side. Feet, ship axes.
//   X or Y: axis of the run. Then lower deck, box, direction of the climb (+1 aft or to starboard), note
// Place and box: B, drawn on both decks. Direction: from the lobbies and doors at the ends, D. Number of steps, railing: D
const X = (lo, x0, x1, y0, y1, dir, n = '') => ({ lo, ax: 0, r: [x0, x1, y0, y1], dir, n }), Y = (lo, x0, x1, y0, y1, dir, n = '') => ({ lo, ax: 1, r: [x0, x1, y0, y1], dir, n });
export const UPK = { A: 'BOAT', B: 'A', C: 'B', D: 'C', E: 'D', F: 'E', G: 'F', O: 'G', T: 'O' };
export const FLIGHTS = [
  X('A', 476.8, 484.2, -19.4, -16.5, -1, 'port, to the Boat Deck'), X('A', 476.6, 484, 20.3, 23.8, -1, 'starboard, to the Boat Deck'),
  Y('C', 501.7, 505.1, -4.6, 4.2, -1, 'stewards, beside the fan trunk'), Y('D', 501.2, 503.9, -4.8, 5, -1, 'stewards, beside the fan trunk'), Y('E', 504, 506.8, -4, 5, -1, 'stewards, beside the fan trunk'),
  X('D', 109.3, 119, 15.6, 23.4, 1, '3rd class forward, starboard'), X('D', 109.4, 119, -23.2, -15.4, 1, '3rd class forward, port'),
  X('D', 92.5, 101.5, -16.8, -13, 1, 'crew, port'), X('D', 91.9, 99.8, 13.5, 17.6, 1, 'crew, starboard'), Y('D', 104.2, 107.6, -4.5, 2.6, -1, 'crew, centre'), Y('E', 100.1, 103.3, -4.7, 2.3, 1, 'crew, centre'),
  X('D', 618.2, 629, 28.8, 32.2, 1, 'pantry'), X('D', 792, 802.6, -8.7, 9, -1, '3rd class aft'), X('E', 792, 802.6, -7, 9, -1, '3rd class aft'), X('F', 792.8, 800.5, 2.7, 5.6, -1, '3rd class aft'),
  X('E', 112, 119.6, 17.2, 23.6, 1, '3rd class forward'), X('E', 162.3, 170.6, -24.1, -17.7, -1, '3rd class, port'), X('E', 162.3, 170.6, 17.3, 25.3, -1, '3rd class, starboard'), X('E', 200.3, 208.2, 15.2, 18.1, 1, '1st class'), X('E', 298, 306.4, -22.3, -19, -1, 'stewards, port'), {...X('E', 631.4, 641, -34.4, -31.7, -1, 'stewards, port'), landing: .95}, Y('E', 637.6, 640.9, 1, 10.2, -1, 'stewards, 2nd class'),
  X('F', 114.3, 122.5, 15.6, 23.2, 1, '3rd class forward'), X('F', 161.6, 169.5, -22.7, -19.2, -1, '3rd class, port'), X('F', 180.5, 188.3, -23.6, -19.4, -1, '3rd class, port'), X('F', 186.8, 195, 10.6, 13.9, 1, 'beside the squash court'), X('F', 248, 257, -21.2, -17.7, -1, '3rd class, port'), X('F', 356.8, 364.6, -22.7, -19, 1, 'port'), X('F', 487, 495, -23.5, -19.9, 1, 'port'),
  X('F', 417.3, 425.8, -9.6, -.1, 1, '3rd class dining saloon'), X('F', 417.3, 425.8, .3, 10, 1, '3rd class dining saloon'), X('F', 569.8, 577.2, -33.6, -30.2, 1, 'engineers, port'), X('F', 718.8, 726, -18.8, -14.9, -1, '3rd class aft'), X('F', 645.5, 653.5, -35.2, -31.6, -1, 'port'), Y('F', 638.2, 641.2, 29.2, 36.4, -1, 'starboard'),
  X('G', 115, 123.6, 15.4, 19.4, 1, '3rd class forward'), X('G', 162.5, 170.2, -19.2, -15.5, -1, 'port'), X('G', 171, 179.8, 10.9, 14.2, 1, 'mail'), Y('G', 195.4, 198.1, -9.2, -1.5, 1, 'squash court gallery'), X('G', 717, 725.7, -29.6, -26.3, 1, '3rd class aft'), X('G', 718.8, 728.4, -8.3, -4.2, -1, '3rd class aft'), X('G', 791.4, 800.2, -2.1, 2.1, -1, '3rd class aft, lowest'), X('G', 643, 652.4, -31.2, -28.4, 1, 'stores'),
  // ash places on E deck stand over the ash ejector trunks on F deck, with a steep ladder stair drawn on both decks (two of the four on one deck only)
  Y('F', 414.1, 416.9, -38.2, -32.6, 1, 'ash place, port, steep'), Y('F', 243, 245.6, -37.6, -32, 1, 'ash place, port forward, steep'), Y('F', 312.3, 315, 35.4, 41, 1, 'ash place, starboard forward, steep'), Y('F', 473.3, 476, 34.9, 40.5, -1, 'ash place, starboard, steep'),
  Y('F', 582.45, 584.75, 15.7, 23.7, -1, "engineers' quarters, from the passage behind the turbine casing"),
  X('O', 645.2, 653, -32.8, -29.4, 1, 'stores'), X('O', 174.8, 182.5, 14.8, 18.4, -1, 'mail'),
];
// two lanes and a half landing: lanes along X, entry at e, landing between l0 and l1. low and high: Y of the lanes
const DOG = (los, e, l0, l1, low, high, lift, n) => los.map(lo => ({ lo, e, l0, l1, low, high, lift, n }));
export const DOGS = [...DOG(['A', 'B', 'C', 'D', 'E', 'F'], 655.4, 642.3, 648.6, [-9.6, -3.9], [3.9, 9.8], [648.6, 655.4, -3.7, 3.7], '2nd class forward'), ...DOG(['C', 'D', 'E', 'F'], 720.2, 733.4, 727.2, [4, 9.6], [-9.2, -3.8], [720.2, 727.2, -3.6, 3.8], '2nd class aft')];
// aft 1st class: middle flight forward to a landing, then two short flights outboard
export const AFT = ['B', 'C'].map(lo => ({ lo, x0: 543, xm: 548.2, x1: lo === 'B' ? 559 : 557, ym: 4.6, y1: 9.55, yb: 7.6 }));
// 1st class. F to E: to port on X 311 to 317, then aft. E to D: forward to a landing under the D deck stair, then outboard
export const FWD = { lo: 'F', x0: 310.9, xm: 317.1, x1: 324, y0: 6.5, y1: -3.3, y2: -8.3 }, FWD2 = { lo: 'E', x0: 308.95, xm: 314.6, x1: 323.6, a: -2.8, b: 3.7, ym: 4.5, y1: 10.05 };
export const SPIRALS = [1, -1].flatMap(s => ['T', 'O', 'G', 'F', 'E'].map(lo => ({ lo, s, x: lo === 'T' && s < 0 ? 95.45 : 95.8, y: 5.75 * s, r: 2.36, box: [93.4, 98.2, s > 0 ? .3 : -8.2, s > 0 ? 8.2 : -.3], land: [93.4, 98.2, s > 0 ? .3 : -3.3, s > 0 ? 3.3 : -.3] })));
// wells in openings.json that do not agree with the plates, and are left out here
export const NOWELL = new Set(['stair-3rd-fwd-s-C', 'stair-3rd-fwd-p-C', 'stair-mail-G', 'stair-2nd-aft-F']);
// what a stair covers on its lower deck
export const foot = D => [...FLIGHTS.filter(f => f.lo === D).map(f => f.r), ...DOGS.filter(f => f.lo === D).map(f => [Math.min(f.e, f.l0), Math.max(f.e, f.l0), Math.min(f.low[0], f.high[0]), Math.max(f.low[1], f.high[1])]), ...AFT.filter(f => f.lo === D).map(f => [f.x0, f.x1, -f.y1, f.y1]), ...(D === 'F' ? [[FWD.x0, FWD.x1, FWD.y2, FWD.y1], [FWD.x0, FWD.xm, FWD.y1, FWD.y0]] : []), ...(D === 'E' ? [[FWD2.x0, FWD2.xm, -FWD2.y1, FWD2.y1], [FWD2.xm, FWD2.x1, FWD2.a, FWD2.b]] : []), ...SPIRALS.filter(f => f.lo === D).map(f => [f.box[0], f.box[1], f.s > 0 ? f.land[3] : f.box[2], f.s > 0 ? f.box[3] : f.land[2]])];
// where one steps on and off: { D, p: [x, y], up: arrives here, f: stair }
export const ENDS = []; { const add = (n, lo, p, q) => { const id = ENDS.length / 2; ENDS.push({ id, D: lo, p, up: false, n }, { id, D: UPK[lo], p: q, up: true, n }); }, g = 1.05;
  for (const f of FLIGHTS) { const [x0, x1, y0, y1] = f.r, m = f.ax ? (x0 + x1) / 2 : (y0 + y1) / 2, a = f.ax ? y0 : x0, b = f.ax ? y1 : x1, P = v => f.ax ? [m, v] : [v, m]; add(f.n, f.lo, P(f.dir > 0 ? a - g : b + g - (f.landing || 0)), P(f.dir > 0 ? b + g : a - g)); }
  for (const f of DOGS) { const s = f.e > f.l0 ? 1 : -1, x = f.e + s * g; add(f.n, f.lo, [x, (f.low[0] + f.low[1]) / 2], [x, (f.high[0] + f.high[1]) / 2]); }
  for (const f of AFT) add('aft 1st class staircase', f.lo, [f.x1 + g, 0], [(f.x0 + f.xm) / 2, f.y1 + g]);
  add('forward 1st class staircase, F to E', 'F', [(FWD.x0 + FWD.xm) / 2, FWD.y0 + g], [FWD.x1 + g, (FWD.y1 + FWD.y2) / 2]); add('forward 1st class staircase, E to D', 'E', [FWD2.x1 + g, .2], [(FWD2.x0 + FWD2.xm) / 2, FWD2.y1 + g]);
  for (const f of SPIRALS) add("firemen's spiral stair", f.lo, [f.x, 1.75 * f.s], [f.x, 1.75 * f.s]); }
// ash hoists, drawn as circles in the ash places of E deck: [deck, x, y, radius]
export const HOISTS = [['E', 409.7, -34.6, .95], ['E', 238.5, -26, .95]];
// ground in front of the foot and the head of each stair on deck D: [x0, x1, y0, y1, axis of the climb]. A partition line drawn there is the end of the stair, no wall
const front = (ax, a, sg, lo, hi, n = 1.4) => { const p = Math.min(a, a + sg * n) - (sg < 0 ? 0 : .3), q = Math.max(a, a + sg * n) + (sg < 0 ? .3 : 0); return ax ? [lo + .3, hi - .3, p, q, 1] : [p, q, lo + .3, hi - .3, 0]; };
export const fronts = D => { const o = []; for (const f of FLIGHTS) { const [x0, x1, y0, y1] = f.r, a = f.ax ? y0 : x0, b = f.ax ? y1 : x1, lo = f.ax ? x0 : y0, hi = f.ax ? x1 : y1; if (f.lo === D) o.push(front(f.ax, f.dir > 0 ? a : b, -f.dir, lo, hi)); if (UPK[f.lo] === D) o.push(front(f.ax, f.dir > 0 ? b : a, f.dir, lo, hi)); }
  for (const f of DOGS) for (const [d, l] of [[f.lo, f.low], [UPK[f.lo], f.high]]) if (d === D) o.push(front(0, f.e, Math.sign(f.e - f.l0), l[0], l[1])); return o; };

// Estimated turn, D. Port centre on PLAN-T at column 7925.5, starboard kept on the common upper axis within the 0.61 ft plate error.
export const TURN = h => h > 12 ? 630 : 270;
