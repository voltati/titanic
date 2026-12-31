// SPDX-License-Identifier: GPL-3.0-or-later
// Boat Deck details round the entrance, the gymnasium and the raised roofs. Feet, x aft of the stem, y to starboard. Owner: top.
// Measured on titanic-outdoor-gym.jpg (src/hull/checks/gymfit.mjs, 1.1 px): Titanic, starboard side, looking forward.
import { Z, DROP, sweep, beam, rod, tube, lathe, rail, run, steps, fn, mirror } from './kit.mjs';
const GY = 'photograph titanic-outdoor-gym, measured with src/hull/checks/gymfit.mjs', AB = 'photographs boat-deck-of-titanic and titanic-portside-second-class-boat-deck', PL = 'Shipbuilder 1911 Boat Deck plan', OL = 'photograph olympic-1911-boat-deck-roofs (Olympic); not seen on Titanic';
// hood over the two doors: straight outer edge, curved after end
export const HOOD = [[346.9, 28.6], [346.95, 29.4], [346.8, 30], [346.4, 30.65], [345.6, 31.2], [344.6, 31.6], [343.2, 31.85], [341.5, 31.95], [334.6, 31.95], [334.6, 28.6]];
const UN = 8.87, TOP = 9.5;
const ROLL = [[.02, -.45], [.3, -.45], [.34, -.38], [.34, -.08], [.22, -.05], [.22, 0], [.5, 0], [.58, .08], [.58, .4], [.5, .5], [.1, .5]];
export function build(K, o) {
  const z = (x, y = 28.6) => Z('boat', x, y), F = K.full, W = 'white paint', G = (x, g, conf, src, label) => K.m(x, 'boat', g, conf, src, label);
  const box = (M, m, x0, x1, y0, y1, h0, h1, s) => { const b = z((x0 + x1) / 2, (y0 + y1) / 2); M.box(K.coll ? 'w' : m, x0, x1, Math.min(y0, y1), Math.max(y0, y1), b + h0, b + h1, s); };
  // ---- shelter: hood, two partitions, open towards the ship's side
  { const S = G(341, 'shelter', 'A', GY, 'door shelter'), R = P => P.slice().reverse(), at = h => HOOD.map(([x, y]) => [x, y, z(341) + h]);
    S.quad(K.coll ? 'w' : 'roof', at(TOP)); if (!K.coll) S.quad(W, R(at(UN)));
    if (F) sweep(K, 'boat', at(UN), [[-.35, 0], [-.3, -.08], [-.05, -.08], [0, 0], [0, .15], [-.12, .19], [-.12, .26], [.06, .28], [.16, .36], [.16, .53], [.06, .63], [-.2, .65]], W, 'shelter', 'A', GY, 'door shelter'); else if (!K.coll) for (let i = 0; i + 1 < HOOD.length; i++) { const [a, b] = [HOOD[i], HOOD[i + 1]]; S.quad(W, [[...a, z(341) + UN], [...b, z(341) + UN], [...b, z(341) + TOP], [...a, z(341) + TOP]]); }
    box(S, W, 340.3, 340.42, 28.6, 31.4, 0, UN, 'b'); box(S, W, 334.7, 334.82, 28.6, 31.4, 0, UN, 'b');
    if (F) { for (const x of [340.36, 334.76]) rod(S, W, [x, 31.42, z(x, 31)], [x, 31.42, z(x, 31) + UN], .11, 8); box(S, W, 340.42, 340.68, 28.62, 31.5, 0, .22, 'b'); box(S, W, 334.82, 335.08, 28.62, 31.5, 0, .22, 'b');
      box(G(335, 'shelter', 'B', GY + ': white board at the forward partition; its use is not known', 'white board'), W, 334.84, 335.1, 30.62, 32.2, 7.5, 8.02);
      const L = G(343, 'lamps', 'A', GY, 'lamp under the hood'), c = p => [343.3 + p[0], 29.8 + p[1], z(343) + UN - p[2]]; lathe(L, W, [[.42, 0], [.42, .08], [.3, .12]], 14, c); lathe(L, 'lamp glass', [[.3, .1], [.28, .24], [.17, .34], [.01, .37]], 14, c); } }
  // ---- gymnasium door: leaf standing open against the partition, sill
  { const M = G(343, 'doors', 'A', GY, 'gymnasium door'), x0 = 342.82, x1 = 342.99; box(M, 'teak', x0, x1, 28.72, 30.9, .66, 6.65);
    // The full, light and collision models share the two walkable sill levels.
    box(M, 'teak', 342.95, 345.15, 28.35, 28.82, 0, .6, 'b'); box(M, 'brass', 342.97, 345.13, 28.45, 28.8, .6, .63, 'b');
    if (F) {
      for (const [a, b] of [[1.1, 2.7], [3.75, 6.1]]) for (const q of [0, 1]) { const X = q ? x1 : x0, s = q ? 1 : -1, e = [[X, X + s * .035]].map(v => v.sort((a, b) => a - b))[0]; box(M, 'teak', ...e, 28.98, 29.1, a, b); box(M, 'teak', ...e, 30.42, 30.54, a, b); box(M, 'teak', ...e, 29.1, 30.42, a, a + .12); box(M, 'teak', ...e, 29.1, 30.42, b - .12, b); }
      box(M, 'brass', x1, x1 + .02, 30.38, 30.72, 2.95, 3.6); box(M, 'brass', x0 - .02, x0, 30.38, 30.72, 2.95, 3.6); for (const s of [1, -1]) lathe(M, 'lamp glass', [[.05, 0], [.05, .1], [.12, .15], [.14, .24], [.09, .32], [.01, .34]], 12, p => [(s > 0 ? x1 : x0) + s * p[2], 30.55 + p[0], z(343) + 3.3 + p[1]]);
      for (const h of [1.43, 6.0]) { rod(M, 'brass', [343.02, 28.7, z(343) + h - .22], [343.02, 28.7, z(343) + h + .22], .055, 8, 1); box(M, 'brass', x1, x1 + .015, 28.74, 29, h - .2, h + .2); } } }
  // r8: the waterways belong to the light level too. Without them light showed planking on about 200 sq ft where full shows the strip.
  const wat = (P, w, conf, src, group = 'waterway') => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], k = Math.max(1, Math.round(l / 20)); for (let j = 0; j < k; j++) { const q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = q(j / k), r = q((j + 1) / k), v = (c, d, h) => { const x = c[0] + n[0] * d, y = c[1] + n[1] * d; return [x, y, z(x, y) + h]; }, M = G((p[0] + r[0]) / 2, group, conf, src, 'waterway along the house'); M.quad('waterway', [v(p, 0, .035), v(p, w, .035), v(r, w, .035), v(r, 0, .035)]); M.quad('waterway', [v(p, w, 0), v(r, w, 0), v(r, w, .035), v(p, w, .035)]); } } };
  const strip = GY + ', the copied waterway width is unconfirmed';
  if (!K.coll) { wat([[385.6, 28.6], [346.2, 28.6]], 1.2, 'A', GY + ', observed strip with provisional width 1.2 ft graded D'); wat([[334.6, 28.6], [308.3, 28.6]], 1.2, 'D', strip); wat([[308.3, -28.6], [340.6, -28.6]], 1.2, 'D', strip); wat([[220.5, -23.2], [308.3, -23.2]], 1.2, 'D', strip); wat([[308.3, 23.2], [220.5, 23.2]], 1.2, 'D', strip); }
  if (!F) return raised(K, o, z, G, box, wat);
  // ---- hand rails and lamp on the gymnasium wall
  { const M = G(360, 'hand-rails', 'A', GY, 'hand rail'); for (const [a, b] of [[362.95, 366.05], [356.9, 360.1], [346.05, 347.2]]) { /* r9: pale and about .1 ft thick in the print, grade C */ rod(M, W, [a, 28.9, z(a) + 3.22], [b, 28.9, z(b) + 3.22], .05, 8, 1); for (const x of [a + .15, b - .15]) { rod(M, 'brass', [x, 28.6, z(x) + 3.22], [x, 28.9, z(x) + 3.22], .05, 6); } } }
  const lamp = (x, y, s, h, conf, src) => { const M = G(x, 'lamps', conf, src, 'wall lamp'), Y = y + s * .72, c = p => [x + .1 - p[2], Y + s * p[0], z(x, y) + h + p[1]]; box(M, 'dark frame', x - .28, x + .28, y, y + s * .08, h - .5, h + .55); box(M, 'dark frame', x - .1, x + .1, y + s * .05, Y - s * .38, h - .1, h + .1); lathe(M, W, [[.3, 0], [.44, .02], [.44, .78], [.3, .9], [.01, .92]], 18, c); lathe(M, 'dark frame', [[.33, -.06], [.48, -.06], [.48, .1], [.44, .1]], 18, c); lathe(M, 'lamp glass', [[.01, -.09], [.2, -.06], [.33, -.02]], 18, c); };
  lamp(357.6, 28.6, 1, 6.4, 'A', GY);
  // ---- rolled roof edge, plinth plates with butt joints, waterway
  const cor = (P, conf, src) => sweep(K, 'boat', P.map(([x, y]) => [x, y, z(x, y) + 9.45]), ROLL, W, 'cornice', conf, src, 'rolled roof edge'); cor([[385.6, 28.6], [346.9, 28.6]], 'A', GY); cor([[334.6, 28.6], [308.3, 28.6], [308.3, 23.8]], 'D', GY + ', roll copied beyond the photographed gym wall'); cor([[308.3, -23.8], [308.3, -28.6], [340.6, -28.6], [340.6, -10.6], [385.6, -10.6], [385.6, 28.6]], 'D', GY + ', roll copied beyond the photographed gym wall');
  // plates along x at the side y (s: outward) between joints
  const plinth = (xs, y, s, conf, src) => { for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i] + .02, b = xs[i + 1] - .02, M = G((a + b) / 2, 'plinth', conf, src, 'plinth plate'); box(M, W, a, b, y, y + s * .045, -DROP, 1.14, 'b'); } }, ath = (x, ys, s, conf, src) => { const M = G(x, 'plinth', conf, src, 'plinth plate'); for (let i = 0; i + 1 < ys.length; i++) box(M, W, Math.min(x, x + s * .045), Math.max(x, x + s * .045), ys[i] + .02, ys[i + 1] - .02, -DROP, 1.14, 'b'); };
  const pl = GY + ', joint stations and gaps outside the observed run are estimates'; plinth([346, 351, 353.5, 365.05, 365.83, 372.3, 385.6], 28.6, 1, 'A', GY); plinth([308.3, 316, 324, 332, 334.6], 28.6, 1, 'D', pl); plinth([308.3, 316, 324, 332, 340.6], -28.6, -1, 'D', pl); plinth([340.6, 352, 364, 370.4], -10.6, -1, 'D', pl); ath(385.6, [16.3, 22, 28.6], 1, 'D', pl);
  // ---- second class entrance, form of the wall furniture from Olympic
  for (const s of [1, -1]) { const y = s > 0 ? 9.8 : -10.3; lamp(646.6, y, s, 6.4, 'C', OL); const M = G(646, 'hand-rails', 'C', OL, 'hand rail'); for (const [a, b] of [[645.2, 648], [651, 656.2]]) { rod(M, 'teak', [a, y + s * .3, z(a, y) + 3.22], [b, y + s * .3, z(b, y) + 3.22], .075, 8, 1); for (const x of [a + .15, b - .15]) rod(M, 'brass', [x, y, z(x, y) + 3.22], [x, y + s * .3, z(x, y) + 3.22], .05, 6); } }
  raised(K, o, z, G, box, wat);
}
// raised roofs over the lounge and the smoking room: separate coaming profiles, planked top, rails with gaps at the ladders
function raised(K, { LOUNGE, SMOKE, ROOFH }, z, G, box, wat) {
  const DL = ROOFH.lounge, DS = ROOFH.smoke, Dof = x => x > 520 ? DS : DL, src = AB + '; ' + PL + ' for the outline';
  const inferred = src + '. r8b: two Barker prints solved apart give the white edge at 2.3 to 3.2 ft, a dark line under it and the rail top at 6.05 ft. Projection, waterway width and continuation around hidden sides inferred.';
  const ring = R => [...R.lo, ...R.hi.slice().reverse(), R.lo[0]];
  const odell = 'Odell, Titanic 11 April 1912, port lounge. Lip and base line about 3 and 5 px against 95 px of wall. Lip centre 2.65 ft above deck from seven base-relative samples, 2.51 to 2.76 ft. Section, projection, rail pitch and continuation beyond the photograph inferred.';
  if (!K.coll) wat(ring(SMOKE), .9, 'D', inferred, 'roof-waterway');
  if (K.full) {
    // Close both sweeps on the straight transverse wall. This leaves the curved corner with a mitre at each joint.
    const edge = [...LOUNGE.lo, ...LOUNGE.hi.slice().reverse()];
    const seam = [edge[0][0], (edge[0][1] + edge.at(-1)[1])/2];
    const path = [seam, ...edge, seam].map(([x,y]) => [x,y,z(x,y)]);
    // Odell shows a separate white fascia above the lip. Keep the 3.55 ft planked roof. The dark line sits below the sills.
    sweep(K, 'boat', path.map(([x,y,h]) => [x,y,h+2.65]),
      [[-.01,-.05],[.085,-.05],[.105,-.03],[.105,.03],[.085,.05],[-.01,.05]],
      'white paint', 'lounge-lip', 'D', odell, 'raised lounge roof lip');
    sweep(K, 'boat', path, [[.035,0],[.035,.15],[-.01,.15]],
      'waterway', 'lounge-base', 'D', odell, 'dark strip at foot of lounge');
  }
  // r8b: the white edge of the raised smoking room roof stands .5 ft above the planking, with a gap at each ladder. Below it a shadow line, then a thin roll.
  const CO = .5, GAP = 1.2, GAPA = 1.05; // r8c: the after ladders are 2 ft wide
  if (!K.coll) {
    const E = AB + ': edge 2.3 to 3.2 ft above the Boat Deck in both, gap at the ladder. Projection .2 ft and inner thickness inferred. ' + PL + ' for the rounded corners';
    const R = ring(SMOKE), up = P => P.map(([x, y]) => [x, y, z(x, y)]);
    sweep(K, 'boat', up(R), [[.02, 1.78], [.13, 1.81], [.17, 1.91], [.13, 2.01], [.02, 2.05]], 'white paint', 'roof-roll', 'B', E, 'roll under the edge of the raised roof');
    sweep(K, 'boat', up(R), [[0, 2.3], [.2, 2.3], [.2, DS], [-.15, DS]], 'white paint', 'roof-edge', 'B', E, 'edge of the raised roof');
    // start at the after starboard ladder and go round: aft starboard, forward side, port, back
    const lo = SMOKE.lo, hi = SMOKE.hi.slice().reverse(), x0 = 571.5, x1 = 637;
    for (const [P, conf] of [[[[x0, 16.2 - GAP], [x0, -17.2 + GAP]], 'D'], [[[x0, -17.2 - GAP], ...lo, [x1, -16.25 - GAPA]], 'B'], [[[x1, -16.25 + GAPA], [x1, 15.8 - GAPA]], 'A'], [[[x1, 15.8 + GAPA], ...hi, [x0, 16.2 + GAP]], 'A']]) {
      const prof = [[.2, DS], [.2, DS + CO], [-.15, DS + CO], [-.15, DS]];
      sweep(K, 'boat', up(P), prof, 'white paint', 'roof-coaming', conf, E, 'raised edge round the smoking room roof');
      for (const [a, b] of [[P[0], P[1]], [P.at(-1), P.at(-2)]]) { // close the two ends
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], out = a[0] === x1 ? 1 : -1, y0 = a[1], M = G(a[0], 'roof-coaming', conf, E, 'raised edge round the smoking room roof');
        const q = [[-.15, DS], [.2, DS], [.2, DS + CO], [-.15, DS + CO]].map(([d, h]) => [a[0] + out * d, y0, z(a[0], y0) + h]); M.quad('white paint', (t[1] < 0) === (out > 0) ? q : q.reverse());
      }
    }
  }
  // ladders: [x at the deck, x at the top, y] fore and aft, or athwart
  const lad = [[568.7, 571.5, 16.2], [568.7, 571.5, -17.2], [639.9, 637, 15.8], [639.9, 637, -16.25], [408.4, 411, 22]], base = { src: PL + '; form from ' + AB, conf: 'B' };
  // PS right stringer pin (3438,1790), corrected .45 ft port after the overlay. Half width 1.15 ft.
  for (const [a, b, y] of lad) {
    const D = Dof(a), hw = a > 600 ? 1 : 1.15; // r8c: after ladders 2.00 ft between stringer centres at the foot, 1.92 at the top (boat-deck-of-titanic). The forward pair reads 2.16 and 2.24, kept at 2.3
    if (!K.full) { steps(K, 'boat', [a, y, z(a, y)], [b, y, z(b, y) + D], 2 * hw, base); continue; }
    // steps() would add a second, straight set of rails through the bent rails.
    const M = G(a, 'ladders', 'B', base.src, 'roof ladder with bent hand rails'), s = Math.sign(a - b);
    for (const q of [-hw, hw]) {
      const p = (x, h) => [x, y + q, z(x, y + q) + h];
      beam(M, 'black paint', p(a, 0), p(b, D - .06), .12, .32);
      // r8b: both Barker prints show the smoking room roof hand rails leave the top of the rail post, darker than the white rails. Curve read with cam.json.
      if (a > 520) tube(M, 'steel', [p(b - s * .2, D + 3.35), p(b + s * .1, D + 3.3), p(b + s * .4, D + 2.85), p(b + s * 1.2, D + 1.55), p(a - s * .15, 2.95), p(a + s * .12, 2.45), p(a + s * .1, 1.8), p(a - s * .2, 1.3), p(a - s * .75, 1.02)], .07, 8);
      else tube(M, 'white paint', [p(b - s * .1, D), p(b - s * .1, D + 2.7), p(b + s * .1, D + 3.1), p(b + s * .45, D + 3.15), p(a, 2.4), p(a + s * .3, 1.5), p(a + s * .15, .8), p(a - s * .45, .36)], .07, 6);
    }
    const count = 5; // r8b: four treads on both, from both Barker prints
    for (let j = 1; j < count; j++) {
      const t = j / count, x = a + t * (b - a), h = z(x,y) + t * D;
      M.box('teak', x - .35, x + .35, y - hw, y + hw, h - .1, h);
    }
  }
  steps(K, 'boat', [469.5, -31.2, z(469.5, 31)], [469.5, -28.6, z(469.5, 28.6) + DL], 2.3, base); // to starboard the plan shows one too, the photograph of Titanic shows none.
  const roofRails = { full: K.full, coll: K.coll, m: (x,d,g,...args) => K.m(x,d,'roof-rails',...args) };
  // The roof triangles bridge the camber by up to .0234 ft. Seat the posts while keeping the rail top fixed.
  const i = .25, r = (P, src = inferred, ends = {}) => {
    const smoke = P[0][0]>520, seat = smoke ? -CO : .026;
    rail(roofRails, 'boat', P, { h: smoke ? 2.85 : 3.6+seat, bars: 3, step: 6,
      zf: (x,y) => z(x,y)+Dof(x)-seat, conf:'D', src, ...ends });
  };
  { // r8b: rounded corners, and the after starboard posts at the stations of boat-deck-of-titanic
    const x0 = 571.5 + i, x1 = 637 - i, y0 = -28.5 + i, y1 = 28.2 - i, g = 1.25, ga = 1.1, R = 1.3 - i, arc = (cx, cy, a) => r(Array.from({ length: 7 }, (_, k) => { const t = a + k / 6 * Math.PI / 2; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; }), inferred, { noPost: true });
    r([[x0, 16.2 - g], [x0, -17.2 + g]]); r([[x0, -17.2 - g], [x0, y0 + R]]); arc(x0 + R, y0 + R, Math.PI); r([[x0 + R, y0], [x1 - R, y0]]); arc(x1 - R, y0 + R, -Math.PI / 2); r([[x1, y0 + R], [x1, -21.7], [x1, -16.25 - ga]]);
    r([[x1, -16.25 + ga], [x1, 15.8 - ga]]); r([[x1, 15.8 + ga], [x1, 21.7], [x1, y1 - R]]); arc(x1 - R, y1 - R, 0); r([[x1 - R, y1], [x0 + R, y1]]); arc(x0 + R, y1 - R, Math.PI / 2); r([[x0, y1 - R], [x0, 16.2 + g]]); }
  {
    // Offset the forward transverse wall and port bow of the lounge together.
    const inner = ([x,y],[u,v]) => { const length = Math.hypot(u-x,v-y); return [(y-v)/length,(u-x)/length]; };
    const [x0,y0] = LOUNGE.lo[0], radius = y0 - LOUNGE.lo[4][1];
    const rounded = radius > i && Math.abs(LOUNGE.lo[4][0]-x0-radius)<.001;
    const lo = LOUNGE.lo.map(([x,y],j,P) => {
      if (rounded && j<=4) {
        const f = (radius-i)/radius;
        return [x0+radius+(x-x0-radius)*f, y0+(y-y0)*f];
      }
      if (x>=406.5) return [x,y+i];
      const a = inner(j ? P[j-1] : LOUNGE.hi[0], P[j]), b = inner(P[j], P[j+1]);
      const k = i / (1 + a[0]*b[0] + a[1]*b[1]);
      return [x+k*(a[0]+b[0]), y+k*(a[1]+b[1])];
    });
    const front = LOUNGE.lo[0][0]+i;
    const hi = LOUNGE.hi.slice(5,-1).map(([x,y]) => [x,y-i]);
    const edge = fn(lo), aft = LOUNGE.lo.at(-1)[0]-i;
    const before = 469.5-1.25, after = 469.5+1.25;
    r([[front,-10.8],[front,-13.45]],odell);
    // The survey points on each bend describe the bars. Do not add a post at every sample.
    const port = [[front,-15.95], ...lo.filter(([x])=>x<before), [before,edge(before)]];
    let span = 0;
    for (let j=1; j<port.length; ++j) {
      const [x,y] = port[j], [u,v] = port[j-1];
      span += Math.hypot(x-u,y-v);
      const post = span>=5 || x>=406.5 || (span>3 && port[j+1][0]-x>6);
      r([port[j-1],port[j]],odell,{skipFirst:j>1,skipLast:!post});
      if (post) span=0;
    }
    r([[after,edge(after)],[aft,edge(aft)],[aft,-20.2]],odell);
    r([[385.8,16],[411.25,16],[411.25,20.75]],odell);
    r([[411.25,23.25], [411.25,28.4-i], ...hi, [aft,27.9],[aft,24.7]],odell);
  }
}
