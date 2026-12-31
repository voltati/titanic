// SPDX-License-Identifier: GPL-3.0-or-later
// Shared by top.mjs, ends.mjs, shellwork.mjs, sides.mjs: constants, wires, and the small objects that stand on more than one deck. Owner: hull, ask before changing.
import { S, OP, hullY } from './model.mjs'; import { Z, DROP, tube, rod, lathe, beam, fitting, loopOf, obox, slab, move, rail, run, roof, mirror, addv, sub, norm, cross, steps, secOf } from './kit.mjs'; import { Mesh, panel } from '../lib/panel.js';
export const SP = 'records/exterior-spec.md', P3 = 'Shipbuilder 1911 Plates III and IV';
export const rakeAt = (x0, z0, k = 1 / 6) => { const c = 1 / Math.hypot(1, k), s = k * c; return p => [x0 + p[0] * c + p[2] * s, p[1], z0 - p[0] * s + p[2] * c]; };
export const hullP = (x, z, s) => [x, s * hullY(x, z), z], hullN = (x, z, s) => { const e = .3, a = hullP(x - e, z, s), b = hullP(x + e, z, s), c = hullP(x, z - e, s), d = hullP(x, z + e, s); let n = norm(cross(sub(b, a), sub(d, c))); return n[1] * s < 0 ? n.map(v => -v) : n; };
export const face = (x, z, s) => { const n = hullN(x, z, s), t = norm([-n[1] * s, n[0] * s, 0]).map(v => v), u = norm(cross(n, t)), up = u[2] < 0 ? u.map(v => -v) : u, o = hullP(x, z, s); return p => [0, 1, 2].map(i => o[i] + t[i] * p[0] + up[i] * p[1] + n[i] * p[2]); }; // local: along, up, out
export const tools = K => {
  const F = K.full, L = K.light, C = K.coll, n = (a, b, c = 6) => F ? a : L ? b : c, G = (x, d, g, conf, src, label) => K.m(x, d, g, conf, src, label), zb = (d, x, y = 0) => Z(d, x, y);
  const wire = (x, d, a, b, r = .06, conf = 'C', sag = 0) => { if (C) return; const M = G(x, d, 'rigging', conf, 'TRMA rigging article and sizes; run of the lines from Plate III and photographs', 'rigging'), k = sag ? 8 : 1, P = Array.from({ length: k + 1 }, (_, i) => { const t = i / k; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t)]; }); tube(M, 'steel', P, F ? r : r * 1.3, 3); };
  return { F, L, C, n, G, zb, wire };
};
// steam and electric winches
export function winches(K) {
  const { F, L, C, n, G, zb } = tools(K);
  const winch = el => { const M = new Mesh(); if (C) { M.box('w', -2.6, 2.6, -3, 3, 0, 3.4); return M; } const b = el ? 'green paint' : 'black paint'; M.box('black paint', -2.6, 2.6, -2.2, 2.2, 0, .5, 'b'); const y = (r, y0, y1, x, z, m, k = n(14, 6)) => lathe(M, m, [[.01, y0], [r, y0], [r, y1], [.01, y1]], k, p => [x + p[0], p[2], z + p[1]]); y(.85, -1.7, 1.7, -.6, 2, 'black paint'); y(.6, -3.2, -2.2, -.6, 2, 'black paint'); y(.6, 2.2, 3.2, -.6, 2, 'black paint'); if (L) { M.box(b, .6, 2.4, -1.6, 1.6, .5, 2.8, 'b'); return M; } y(1.25, -1.95, -1.7, -.6, 2, 'black paint'); y(1.25, 1.7, 1.95, -.6, 2, 'black paint'); if (el) { M.box(b, .8, 2.4, -1.5, 1.5, .5, 2.9, 'b'); y(.9, -1.2, 1.2, 1.6, 2.6, b); } else for (const q of [-1.5, 1.5]) lathe(M, 'black paint', [[.5, 0], [.5, 2.4], [.01, 2.5]], 10, p => [.6 + p[2] * .8, q + p[1], 1.3 + p[0] - p[2] * .1]); for (const q of [-2.1, 2.1]) M.quad('black paint', [[-1.8, q, .5], [.8, q, .5], [.2, q, 2.8], [-1.2, q, 2.8]]); return M; }, eW = winch(1), sW = winch(0);
  return { eW, sW };
}
// plain skylight
export function skylights(K) {
  const { F, L, C, n, G, zb } = tools(K);
  const skylight = (d, x0, x1, y0, y1, h, rise, g, conf = 'C', m = 'white paint', z0 = 0) => { const M = G((x0 + x1) / 2, d, 'skylights', conf, P3, 'skylight'), z = zb(d, (x0 + x1) / 2) + z0, zt = z + h; if (C) { M.box('w', x0, x1, y0, y1, z - .3, zt + rise, 'b'); return; } M.box(m, x0, x1, y0, y1, z - .3, zt, 'bt'); const long = x1 - x0 >= y1 - y0, c = long ? (y0 + y1) / 2 : (x0 + x1) / 2, r = zt + rise, gl = L ? 'dark glass' : 'glass', sides = long ? [[[x0, y0], [x1, y0], [x1, c], [x0, c]], [[x1, y1], [x0, y1], [x0, c], [x1, c]]] : [[[x0, y1], [x0, y0], [c, y0], [c, y1]], [[x1, y0], [x1, y1], [c, y1], [c, y0]]]; for (const Q of sides) { const P = Q.map((p, i) => [...p, i < 2 ? zt : r]); M.quad(gl, P); if (F) { const nb = Math.max(2, Math.round(Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) / 1.8)); for (let i = 0; i <= nb; i++) { const t = i / nb, a = P[0].map((v, k) => v + (P[1][k] - v) * t), b = P[3].map((v, k) => v + (P[2][k] - v) * t); beam(M, m, a, b, .16, .08); } for (const [a, b] of [[P[0], P[1]], [P[3], P[2]]]) beam(M, m, a, b, .3, .12); } } const tri = long ? [[[x0, y1, zt], [x0, y0, zt], [x0, c, r]], [[x1, y0, zt], [x1, y1, zt], [x1, c, r]]] : [[[x0, y0, zt], [x1, y0, zt], [c, y0, r]], [[x1, y1, zt], [x0, y1, zt], [c, y1, r]]]; for (const t of tri) M.quad(m, t); };
  return { skylight };
}
// cowl ventilators, mushroom heads, the hood beside funnel 1; V places one
export function cowls(K) {
  const { F, L, C, n, G, zb } = tools(K);
  // ventilators: cowls and mushroom heads. Places are estimates from the 1911 boat plan and photographs
  const cowl = (r, h) => { const M = new Mesh(), w = 'white paint', k = n(16, 6); if (C) { lathe(M, 'w', [[r, 0], [r, h]], 6); return M; } const P = [[0, 0, 0], [0, 0, h - 1.6 * r], [-.12 * r, 0, h - .7 * r], [-.55 * r, 0, h], [-1.25 * r, 0, h + .3 * r], [-1.75 * r, 0, h + .35 * r]]; tube(M, w, P, [r, r, r * 1.06, r * 1.25, r * 1.55, r * 1.75], k); if (F) { tube(M, w, P.slice(2).map(p => [p[0] + .02, 0, p[2]]), [.8, 1.1, 1.45, 1.7].map(v => v * r), k); lathe(M, 'dark glass', [[.01, 0], [r, 0]], 10, p => [-.75 * r, p[0], h + .1 * r + p[1]]); lathe(M, w, [[r * 1.3, 0], [r * 1.3, .3], [r, .35]], k); } else lathe(M, 'dark glass', [[.01, 0], [r * 1.5, 0]], 6, p => [-1.6 * r, p[0], h + .3 * r + p[1]]); return M; }, vS = cowl(.75, 5.5), vM = cowl(1.15, 8), vL = cowl(1.6, 11), mush = (() => { const M = new Mesh(); lathe(M, C ? 'w' : 'white paint', C ? [[.8, 0], [.8, 3]] : [[.6, 0], [.6, 2.1], [1.15, 2], [1.1, 2.45], [.01, 2.9]], n(12, 6)); return M; })(), hood = (() => { const M = new Mesh(), W = 'white paint'; if (C) { M.box('w', -2, 2, -3.5, 3.5, 0, 9); return M; } // forward face is -x. Rounded top corners, spread foot, slot with a sloping floor, all from the starboard bow photograph
    // left of the picture is starboard: foot spread only. Port side has a second, lower shoulder beside the slot
    const arcs = F ? 6 : 2, arc = Array.from({ length: arcs + 1 }, (_, i) => { const a = i / arcs * Math.PI / 2; return [2.35 + Math.cos(a), 7.9 + Math.sin(a)]; }), SB = [[4.3, 0], [4, 1.2], [3.6, 3], [3.35, 5], ...arc], PT = [[4.75, 0], [4.7, 3.2], [4.55, 4.2], [4.2, 5], [3.75, 5.6], [3.45, 6.1], [3.35, 6.6], ...arc], X = [-2.1, 2.1], sl = [-2.95, 2.95, 4.75, 7.05];
    const wd = (H, z) => { for (let i = 0; i + 1 < H.length; i++) if (z >= H[i][1] && z <= H[i + 1][1]) return H[i][0] + (H[i + 1][0] - H[i][0]) * (z - H[i][1]) / (H[i + 1][1] - H[i][1] || 1); return H[H.length - 1][0]; }, lv = [...new Set([...SB, ...PT].map(h => h[1]).concat(sl[2], sl[3]))].sort((a, b) => a - b), O = [...lv.map(z => [wd(SB, z), z]), ...lv.slice().reverse().map(z => [-wd(PT, z), z])];
    for (let i = 0; i + 1 < O.length; i++) { const [a, b] = [O[i], O[i + 1]]; M.quad(W, [[X[0], a[0], a[1]], [X[1], a[0], a[1]], [X[1], b[0], b[1]], [X[0], b[0], b[1]]]); }
    const face = (x, q) => (y0, z0, y1, z1, y2, z2, y3, z3) => M.quad(W, q > 0 ? [[x, y0, z0], [x, y1, z1], [x, y2, z2], [x, y3, z3]] : [[x, y3, z3], [x, y2, z2], [x, y1, z1], [x, y0, z0]]), fb = face(X[1], 1), ff = face(X[0], -1);
    for (let i = 0; i + 1 < lv.length; i++) { const [a, b] = [lv[i], lv[i + 1]], [p, q, r, t] = [wd(SB, a), wd(SB, b), -wd(PT, a), -wd(PT, b)]; fb(r, a, p, a, q, b, t, b); if (a >= sl[2] - 1e-6 && b <= sl[3] + 1e-6) { ff(r, a, sl[0], a, sl[0], b, t, b); ff(sl[1], a, p, a, q, b, sl[1], b); } else ff(r, a, p, a, q, b, t, b); }
    const [y0, y1, z0, z1] = sl, B = -.6; M.quad(W, [[X[0], y0, z0], [X[0], y1, z0], [B, y1, z0 + .7], [B, y0, z0 + .7]].reverse()); M.quad('black paint', [[B, y0, z0 + .7], [B, y0, z1], [B, y1, z1], [B, y1, z0 + .7]]); M.quad('black paint', [[X[0], y0, z1], [X[0], y1, z1], [B, y1, z1], [B, y0, z1]]); for (const y of [y0, y1]) M.quad('grey paint', y < 0 ? [[X[0], y, z0], [X[0], y, z1], [B, y, z1], [B, y, z0 + .7]] : [[X[0], y, z1], [X[0], y, z0], [B, y, z0 + .7], [B, y, z1]]);
    return M; })(), V = (m, d, x, y, up = 0, rz = 0) => K.put(m, [x, y, zb(d, x, y) + up], { g: 'ventilators', conf: 'D', src: '1911 boat plan and photographs FBD, FPO; number and exact places not confirmed', label: 'ventilator', d, rz });
  return { cowl, vS, vM, vL, mush, hood, V };
}
// deck bench; BE places one
export function benches(K) {
  const { F, L, C, n, G, zb } = tools(K);
  /* r7: the ship's deck bench (aft-a-deck, poop-deck-from-boat-deck, boat-deck-of-titanic): dark cast ends, one unbroken arm rolling over into the front spiral, a second mirrored spiral joined to it on the seat frame, seat rolled down at the front and curving on into the back, S legs with a bow and flat feet. 7.6 ft. Front toward -y. Wood colour grade C. */
  const bench = (() => { const M = new Mesh(), H = 3.8, I = 'black paint', W = 'boat brown';
    if (C) { M.box('w', -H, H, -.95, 1.2, 0, 1.5); return M; }
    const plank = ([y0, z0], [y1, z1], t = .06) => { const l = Math.hypot(y1 - y0, z1 - z0), ny = -(z1 - z0) / l * t, nz = (y1 - y0) / l * t, c = x => [[x, y0, z0], [x, y1, z1], [x, y1 + ny, z1 + nz], [x, y0 + ny, z0 + nz]], a = c(-H), b = c(H); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; M.quad(W, [a[k], a[n], b[n], b[k]]); } M.quad(W, a.slice().reverse()); M.quad(W, b); };
    if (L) { for (const [a, b] of [[[-1, 1.24], [-.8, 1.4]], [[-.8, 1.4], [.55, 1.42]], [[.6, 1.5], [1.14, 3.12]]]) plank(a, b); for (const x of [-H, H]) for (const [a, b] of [[[-.9, 0], [-.7, 2.1]], [[.9, 0], [1.2, 3.15]]]) M.quad(I, [[x, a[0], a[1]], [x, a[0] + .2, a[1]], [x, b[0] + .2, b[1]], [x, b[0], b[1]]]); return M; }
    for (const [a, b] of [[[-1.04, 1.2], [-.97, 1.34]], [[-.95, 1.37], [-.8, 1.45]], [[-.72, 1.43], [-.47, 1.42]], [[-.39, 1.41], [-.14, 1.41]], [[-.06, 1.41], [.19, 1.42]], [[.27, 1.43], [.5, 1.48]], [[.57, 1.53], [.7, 1.72]], [[.73, 1.8], [.83, 2.08]], [[.85, 2.16], [.93, 2.44]], [[.95, 2.52], [1.03, 2.8]], [[1.05, 2.87], [1.14, 3.13]]]) plank(a, b);
    const at = (P, u) => { const k = Math.min(P.length - 2, Math.floor(u)), t = u - k, p = P[Math.max(0, k - 1)], a = P[k], b = P[k + 1], c = P[Math.min(P.length - 1, k + 2)]; return a.map((v, d) => .5 * (2 * v + (b[d] - p[d]) * t + (2 * p[d] - 5 * v + 4 * b[d] - c[d]) * t * t + (3 * v - p[d] - 3 * b[d] + c[d]) * t * t * t)); };
    const curve = (P, n) => Array.from({ length: n + 1 }, (_, i) => at(P, i / n * (P.length - 1)));
    const spiral = (cy, cz, r, a0, turns, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = a0 + u * turns * 2 * Math.PI, q = r * (1 - .7 * u); return [cy + q * Math.cos(a), cz + q * Math.sin(a)]; });
    const run = (x, P, r, n = 8) => tube(M, I, P.map(([y, z]) => [x, y, z]), r, n);
    for (const x of [-H + .06, H - .06]) {
      run(x, curve([[1.2, 3.2], [1.0, 2.7], [.75, 2.18], [.35, 1.96], [-.15, 1.98], [-.66, 2.16]], 9).concat(spiral(-.66, 1.81, .35, Math.PI / 2, 1.3, 13).slice(1)), .058);
      run(x, [[-.66, 1.46], [-.34, 1.45]].concat(spiral(-.04, 1.71, .26, -Math.PI / 2, 1.15, 11)), .048);
      run(x, curve([[-.86, 1.4], [-.6, .95], [-.6, .6], [-.86, .08]], 4).concat([[-1.06, .06]]), .065, 5);
      run(x, curve([[.66, 1.5], [.82, 1.05], [.7, .6], [.98, .08]], 4).concat([[1.18, .06]]), .065, 5);
      run(x, curve([[-.62, .55], [.06, .9], [.73, .55]], 4), .045, 5);
    }
    for (const P of [[[-.82, 1.4], [-.62, .75], [-.86, .06], [-1.0, .06]], [[.64, 1.5], [.76, .75], [.98, .06], [1.12, .06]]]) run(0, P, .06, 5);
    return M; })(), BE = (d, x, y, rz) => K.put(bench, [x, y, zb(d, x, y)], { g: 'benches', conf: 'D', src: 'form from FBD; places assumed', label: 'deck bench', d, rz });
  return { bench, BE };
}
// places a piece of deck gear
export const onDeck = K => { const GR = { g: 'deck-gear', conf: 'C', src: P3 + ', Fig. 33 and the forecastle photograph', label: 'deck gear' }, zb = (d, x, y = 0) => Z(d, x, y); return (m, d, x, y, o = {}) => K.put(m, [x, y, zb(d, x, y)], { ...GR, d, ...o }); };
