// SPDX-License-Identifier: GPL-3.0-or-later
// Building blocks of the exterior. Feet, x aft of the stem, y to starboard, z above base. Owner: hull.
import { S, BX, TIERS } from './model.mjs'; import { PLATE_DROP } from '../lib/ship.js'; import { Mesh, panel, circle } from '../lib/panel.js';
export const Z = (d, x, y = 0) => S.deckZ(d, x, y), DROP = PLATE_DROP, sub = (a, b) => a.map((v, i) => v - b[i]), addv = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, mirror = P => P.map(([x, y, ...r]) => [x, -y, ...r]);
export const secOf = x => { for (let i = 0; i < 8; i++) if (x < BX[i + 1]) return i; return 7; };
const LIM = { boat: [1, 6], A: [1, 6] };
export class Kit {
  constructor(lod) { this.lod = lod; this.full = lod === 'full'; this.light = lod === 'light'; this.coll = lod === 'coll'; this.map = new Map(); this.inst = []; }
  id(x, d) { const [a, b] = LIM[d] || [0, 7]; return `hull-S${Math.min(b, Math.max(a, secOf(x)))}-${d}`; }
  // mesh that collects one group of parts of one zone. In the light and collision versions only the confidence keeps groups apart
  m(x, d, g, conf, src, label) { const id = this.id(x, d), k = this.full ? g : 'ext', key = [id, k, conf].join('|'); let e = this.map.get(key); if (!e) this.map.set(key, e = { id, name: `${id}-${k}-${conf}`, mesh: new Mesh(), extras: { conf, src: this.full ? src : 'records/exterior-spec.md', label: this.full ? label || g : 'exterior' } }); return e.mesh; }
  // repeated object. Shares its mesh in the full version, is merged in the others. rz turns about the vertical
  put(mesh, at, o) { const { d, g, conf, src, label, rz = 0, zx } = o; if (this.full) { const id = this.id(zx ?? at[0], d); this.inst.push({ id, name: `${id}-${g}-${this.inst.length}`, mesh, at, rotZ: rz, extras: { conf, src, label: label || g } }); } else { const c = Math.cos(rz), s = Math.sin(rz); this.m(zx ?? at[0], d, g, conf, src, label).add(mesh, p => [at[0] + c * p[0] - s * p[1], at[1] + s * p[0] + c * p[1], at[2] + p[2]]); } }
  nodes() { const Z = new Map(), put = n => { if (!Z.has(n.id)) Z.set(n.id, []); Z.get(n.id).push(n); }; for (const e of this.map.values()) if (e.mesh.tris) put(e); this.inst.forEach(put); return Z; }
}
// ---- rods, tubes, turned parts
const frame = t => { const u = Math.abs(t[2]) > .9 ? [1, 0, 0] : [0, 0, 1], a = norm(cross(u, t)); return [a, cross(t, a)]; };
export function tube(M, m, P, r, n = 6, cap = 0) {        // r number or one radius per point
  const R = i => Array.isArray(r) ? r[i] : r, ring = []; let fr = null;
  P.forEach((p, i) => { const t = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])); if (!fr) fr = frame(t); else { const a = norm(addv(fr[0], t, -dot(fr[0], t))); fr = [a, cross(t, a)]; } const c = []; for (let k = 0; k <= n; k++) { const w = k / n * 2 * Math.PI, d = addv(fr[0].map(v => v * Math.cos(w)), fr[1], Math.sin(w)); c.push(M.vert(m, addv(p, d, R(i)), d, [k / n, i])); } ring.push(c); });
  for (let i = 0; i + 1 < ring.length; i++) for (let k = 0; k < n; k++) { const [a, b, c, d] = [ring[i][k], ring[i][k + 1], ring[i + 1][k + 1], ring[i + 1][k]]; M.tri(m, a, b, c); M.tri(m, a, c, d); }
  if (cap) for (const [i, s] of [[0, -1], [P.length - 1, 1]]) { const pos = M.parts[m].pos, pts = ring[i].slice(0, n).map(v => pos.slice(3 * v, 3 * v + 3)); M.quad(m, s > 0 ? pts : pts.reverse()); }
}
export const rod = (M, m, a, b, r = .06, n = 4, cap = 0) => tube(M, m, [a, b], r, n, cap);
// turned part: prof [[radius, z], ...] from bottom to top, at the origin or moved by f. ry: half breadth over half length
export function lathe(M, m, prof, n = 16, f = p => p, ry = 1) {
  const o = f([0, 0, 0]), nr = (i, w) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], d = [b[1] - a[1], -(b[0] - a[0])]; return norm([d[0] * Math.cos(w), d[0] * Math.sin(w) / ry, d[1]]); };
  const g = prof.map(([r, z], i) => { const c = []; for (let k = 0; k <= n; k++) { const w = k / n * 2 * Math.PI, q = nr(i, w); c.push(M.vert(m, f([r * Math.cos(w), r * ry * Math.sin(w), z]), sub(f(q), o), [k / n * r * 2, z * .3])); } return c; });
  const ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => sub(f(e), o)), c0 = cross(ax[0], ax[1]), mir = c0[0] * ax[2][0] + c0[1] * ax[2][1] + c0[2] * ax[2][2] < 0, T = (a, b, c) => mir ? M.tri(m, a, c, b) : M.tri(m, a, b, c); // a mirrored placement turns the faces
  for (let i = 0; i + 1 < g.length; i++) for (let k = 0; k < n; k++) { if (prof[i][0] > 1e-4) T(g[i][k], g[i][k + 1], g[i + 1][k + 1]); if (prof[i + 1][0] > 1e-4) T(g[i][k], g[i + 1][k + 1], g[i + 1][k]); }
}
export const move = (at, rz = 0, k = 1) => { const c = Math.cos(rz), s = Math.sin(rz); return p => [at[0] + k * (c * p[0] - s * p[1]), at[1] + k * (s * p[0] + c * p[1]), at[2] + k * p[2]]; };
export function ribbon(M, m, P, h) { for (let i = 0; i + 1 < P.length; i++) M.quad(m, [P[i], P[i + 1], addv(P[i + 1], [0, 0, h]), addv(P[i], [0, 0, h])]); }
// box between two points, w wide (horizontal, across), h high (upward from the line)
export function beam(M, m, a, b, w, h) { const t = norm(sub(b, a)), s = norm(cross(t, [0, 0, 1])).map(v => v * w / 2), u = norm(cross(s, t)).map(v => v * h), A = [addv(a, s, -1), addv(a, s), addv(addv(a, s), u), addv(addv(a, s, -1), u)], B = [addv(b, s, -1), addv(b, s), addv(addv(b, s), u), addv(addv(b, s, -1), u)]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; M.quad(m, [A[j], A[i], B[i], B[j]]); } M.quad(m, A); M.quad(m, B.slice().reverse()); }
export const obox = (M, m, f, x0, x1, y0, y1, z0, z1, skip) => { const t = new Mesh(); t.box(m, x0, x1, y0, y1, z0, z1, skip); const o = f([0, 0, 0]), [a, b, c] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => sub(f(e), o)), q = cross(a, b); M.add(t, f, q[0] * c[0] + q[1] * c[1] + q[2] * c[2] < 0); }; // a mirrored placement turns the faces
// ---- openings. at(s, b, depth) gives points, loop runs counter-clockwise seen from outside
export const archLoop = (s, w, b0, b1, rise = 1.25) => [[s - w / 2, b0], [s + w / 2, b0], ...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [s + w / 2 * Math.cos(a), b1 - rise + rise * Math.sin(a)]; })];
export const rectLoop = (s, w, b0, b1) => [[s - w / 2, b0], [s + w / 2, b0], [s + w / 2, b1], [s - w / 2, b1]];
// The gymnasium print shows rounded sill corners below a half-round head.
function gymLoop(o){
  const {s,w,b0,b1}=o,r=.19, L=[];
  const arc=(x,y,u,v,a,b,n)=>{for(let i=0;i<=n;i++){
    const t=a+(b-a)*i/n;L.push([x+u*Math.cos(t),y+v*Math.sin(t)]);
  }};
  arc(s-w/2+r,b0+r,r,r,Math.PI,1.5*Math.PI,6);
  arc(s+w/2-r,b0+r,r,r,1.5*Math.PI,2*Math.PI,6);
  arc(s,b1-1.25,w/2,1.25,0,Math.PI,32);
  return L;
}
export const loopOf = o => o.gym ? gymLoop(o) : o.kind === 'arch' ? archLoop(o.s, o.w, o.b0, o.b1, o.rise) : o.kind === 'port' ? circle(o.s, (o.b0 + o.b1) / 2, o.w / 2, o.segments || 12, (o.b1 - o.b0) / 2) : rectLoop(o.s, o.w, o.b0, o.b1);
// moulding round an opening. prof: [[inset from the loop, depth], ...] from the outer edge inwards, depth negative is in front of the wall
const inset = (loop, k) => { const S = loop.map(p => p[0]), B = loop.map(p => p[1]), s0 = Math.min(...S), s1 = Math.max(...S), b0 = Math.min(...B), b1 = Math.max(...B), sm = (s0 + s1) / 2, bm = (b0 + b1) / 2, a = 1 - 2 * k / (s1 - s0), c = 1 - 2 * k / (b1 - b0); return loop.map(([s, b]) => [sm + (s - sm) * a, bm + (b - bm) * c]); };
export function mould(M, m, at, loop, prof) { const R = prof.map(([k, d]) => inset(loop, k).map(p => at(...p, d))), n = loop.length; for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; M.quad(m, [R[j][i], R[j][k], R[j + 1][k], R[j + 1][i]]); } }
// box on a wall: front and the four sides
export const slab = (M, m, at, s0, s1, b0, b1, d0, d1) => mould(M, m, at, [[s0, b0], [s1, b0], [s1, b1], [s0, b1]], [[0, d1], [0, d0], [Math.min(s1 - s0, b1 - b0) / 2 - 1e-3, d0]]);
// window: frame plate in front of the wall, lined opening, sash with real thickness, glass behind it, bars, sill. bars [across, up] or split: height share of the lower light
export function fitting(M, at, loop, o = {}) {
  const { frame = 'teak', wall = 'white paint', fw = .16, reveal = .3, set = .12, bars = [1, 1], glass = 'glass', split, sill, plate = .1, kind } = o, S = loop.map(p => p[0]), B = loop.map(p => p[1]), s0 = Math.min(...S), s1 = Math.max(...S), b0 = Math.min(...B), b1 = Math.max(...B), sm = (s0 + s1) / 2, bm = (b0 + b1) / 2;
  if (!glass) { mould(M, wall, at, loop, [[0, 0], [0, reveal]]); return; }
  if (o.simple) { mould(M, wall, at, loop, [[0, 0], [0, set]]); mould(M, frame, at, loop, [[0, set], [fw, set]]); M.quad(glass, inset(loop, fw).map(p => at(...p, set + .03))); return; }
  mould(M, frame, at, loop, plate ? [[-plate, 0], [-plate, -.035], [-plate + .025, -.055], [0, -.055], [0, set]] : [[0, 0], [0, set]]); mould(M, wall, at, loop, [[0, set], [0, reveal]]);
  if(o.leafAngle){
    // Leave the transom in its rebate. Swing the lower sash around the
    // vertical jamb nearest the camera in the 10 April deck photograph.
    const bottom=b0+.08, splitZ=b0+(b1-b0)*split, left=s0+.16;
    const theta=o.leafAngle*Math.PI/180, ca=Math.cos(theta),sa=Math.sin(theta);
    const leaf=(s,b,d)=>at(left+(s-left)*ca+d*sa,b,-.045-(s-left)*sa+d*ca);
    const l=rectLoop(sm,s1-s0-.32,bottom,splitZ-.06);
    mould(M,frame,at,loop,[[0,set],[.08,set],[.08,set+.08]]);
    mould(M,frame,leaf,l,[[0,.085],[0,0],[.09,0],[.09,.085]]);
    M.quad(glass,inset(l,.09).map(v=>leaf(...v,.05)));
    slab(M,frame,leaf,sm-.034,sm+.034,bottom+.09,splitZ-.15,.003,.075);
    slab(M,frame,at,s0,s1,splitZ-.06,splitZ+.06,.02,set+.08);
    M.quad(glass,rectLoop(sm,s1-s0-.16,splitZ+.06,b1-.08).map(v=>at(...v,set+.05)));
    for(const z of [bottom+.24,splitZ-.3])
      rod(M,'brass',at(left,z-.105,-.045),at(left,z+.105,-.045),.039,8);
    return;
  }
  mould(M, frame, at, loop, [[0, set], [fw - .03, set], [fw, set + .03], [fw, set + .09]]); const inn = inset(loop, fw); M.quad(glass, inn.map(p => at(...p, set + .07))); if (o.outer) M.quad(o.outer, inn.map(p => at(...p, set + .06)));
  const a0 = s0 + fw, a1 = s1 - fw, c0 = b0 + fw, c1 = b1 - fw, t = .04, top = s => { let v = c1; for (let i = 0; i < inn.length; i++) { const a = inn[i], b = inn[(i + 1) % inn.length]; if ((a[0] - s) * (b[0] - s) <= 0 && a[0] !== b[0]) { const q = a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); if (q > bm) v = Math.min(v, q); } } return v; };
  if (o.cross) { // three panes across and three down, transom at the spring, two bars curving to the middle of the head and out again
    const tb = b0 + (b1 - b0) * .745, hh = c1 - tb, w6 = (a1 - a0) / 6, rows = 3, k = .055; for (const q of [-1, 1]) slab(M, frame, at, sm + q * w6 - k, sm + q * w6 + k, c0, tb, set + .01, set + .07); for (let i = 1; i < rows; i++) { const b = c0 + (tb - c0) * i / rows; slab(M, frame, at, a0, a1, b - .05, b + .05, set + .01, set + .07); } slab(M, frame, at, a0, a1, tb - .06, tb + .06, set, set + .07);
    for (const q of [-1, 1]) { const P = [[w6, 0], [w6 * .92, .17], [w6 * .55, .36], [o.gym?0:.07, .5], [w6 * .5, .66], [w6 * 1.15, .97]].map(([s, h]) => [sm + q * s, o.gym && h===.97 ? top(sm + q*s)+.012 : tb + h * hh]); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * k, (b[0] - a[0]) / l * k], R = [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]].reverse(); M.quad(frame, R.map(v => at(...v, set + (o.gym && q>0?.006:.01))).reverse()); } }
    return; }
  for (let i = 1; i < bars[0]; i++) { const s = a0 + (a1 - a0) * i / bars[0]; slab(M, frame, at, s - t, s + t, c0, top(s), set + .01, set + .07); }
  for (let i = 1; i < bars[1]; i++) { const b = c0 + (c1 - c0) * i / bars[1]; slab(M, frame, at, a0, a1, b - t, b + t, set + .01, set + .07); }
  if (split) { const b = b0 + (b1 - b0) * split; const sp = o.thin || .14; slab(M, frame, at, s0 + .02, s1 - .02, b - sp, b + sp, set - (o.thin ? .02 : .08), set + .07); if (o.head) for (let i = 1; i < o.head; i++) { const s = a0 + (a1 - a0) * i / o.head; slab(M, frame, at, s - .03, s + .03, b, c1, set + .01, set + .07); } }
  if (sill) slab(M, sill === true ? wall : sill, at, s0 - .22, s1 + .22, b0 - .3, b0 - .14, -.16, 0);
}
export function door(M, at, e, lo, mat, K, d) {
  const D = e.mat || 'teak', w = e.w, s0 = e.s - w / 2, s1 = e.s + w / 2, y = .2, h = e.b1; mould(M, e.frame || D, at, [[s0, lo], [s1, lo], [s1, h], [s0, h]], [[-.2, 0], [-.2, -.06], [-.16, -.09], [0, -.09], [0, y]]); if (e.moving) {
    // The jamb stays on the house. Wood, glazing and fittings share a local hinge.
    const base=at(s0,0,y), world=at;
    at=(u,v,t)=>sub(world(u,v,t),base);
    M=new Mesh();
    K.inst.push({id:K.id(base[0],d),name:'house-door-'+d+'-'+K.inst.length,at:base,mesh:M,
      extras:{door:'hinge',swing:95,conf:'D',src:'Shipbuilder Plate III. Hinge side and swing inferred.',label:'deckhouse door'}});
    lo=0;
  }
  M.quad(D, rectLoop(e.s, w, lo, h).map(v => at(...v, y)));
  if(e.flush){
    mould(M,D,at,rectLoop(e.s,w-.12,e.sill?e.sill+.13:.13,h-.12),[[0,y],[.055,y-.035],[.11,y-.035],[.12,y]]);
    if(!e.browne) slab(M,'black paint',at,e.s-.11,e.s+.11,h-.22,h-.14,y-.07,y);
  }else for (const [a, b, g] of [[.5, h * .43, 0], [h * .5, h - .45, e.lite !== 0]]) { const l = rectLoop(e.s, w - .8, a, b); mould(M, D, at, l, [[-.05, y], [-.05, y - .05], [.02, y - .05], [.08, y - .01]]); if (g) M.quad('dark glass', inset(l, .08).map(v => at(...v, y - .012))); }
  if(e.browne){
    // aft-a-deck-titanic.jpg, solved camera: two hinges on the starboard jamb, a dark
    // rounded upright plate on the port jamb, a small dark tab over the head. No brass.
    for(const b of [1.57,6.37]) slab(M,'black paint',at,s1-.1,s1,b-.22,b+.22,y-.1,y);
    for(const [hw,b0,b1] of [[.27,2.5,4.15],[.19,2.3,4.35]]) slab(M,'black paint',at,s0+.02-hw,s0+.02+hw,b0,b1,-.12-(.27-hw)*.1,.02);
    slab(M,'black paint',at,e.s-.19,e.s+.23,h+.08,h+.23,-.06,.02);
    return;
  }
  const fit = mat === 'white plate' ? 'white paint' : mat; // r9b, D: fittings painted as the wall, no kick plate. No photograph shows brass on a hull door
  for (const b of [h * .14, h * .5, h * .86]) slab(M, fit, at, s0 + .01, s0 + .1, b - .18, b + .18, y - .1, y); slab(M, fit, at, s1 - .36, s1 - .22, 2.9, 3.6, y - .03, y); slab(M, fit, at, s1 - .62, s1 - .25, 3.27, 3.35, y - .19, y - .12);
}
// moulding along a path in space. prof [[outward, up], ...] from the outer foot over the top to the inner foot. Outside is on the right hand of the way
export function sweep(K, d, P, prof, m, g, conf, src, label) {
  const n = P.length - 1, N = []; for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; N.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); }
  const J = i => { const a = N[Math.max(0, i - 1)], b = N[Math.min(n - 1, i)], q = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...q) || 1, u = [q[0] / l, q[1] / l], c = Math.max(.35, u[0] * a[0] + u[1] * a[1]); return { u, k: 1 / c, soft: a[0] * b[0] + a[1] * b[1] > .87 }; }, X = P.map((_, i) => J(i));
  for (let i = 0; i < n; i++) { const M = K.m((P[i][0] + P[i + 1][0]) / 2, d, g, conf, src, label); for (let j = 0; j + 1 < prof.length; j++) { const [a, b] = [prof[j], prof[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = (b[1] - a[1]) / l, u = -(b[0] - a[0]) / l, V = [i, i + 1].flatMap(k => [a, b].map(q => { const x = X[k], nn = x.soft ? x.u : N[i]; return M.vert(m, [P[k][0] + x.u[0] * x.k * q[0], P[k][1] + x.u[1] * x.k * q[0], P[k][2] + q[1]], [nn[0] * o, nn[1] * o, u], [i, j]); })); M.tri(m, V[0], V[2], V[3]); M.tri(m, V[0], V[3], V[1]); } }
}
export const CAP = [[.27, 0], [.27, .08], [.21, .15], [-.21, .15], [-.27, .08], [-.27, 0], [.27, 0]];
// curve through points, monotone in the first value (Fritsch and Carlson)
export function spline(P, step) { const n = P.length, d = [], m = []; for (let i = 0; i + 1 < n; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])); const r = []; for (let i = 0; i + 1 < n; i++) { const h = P[i + 1][0] - P[i][0], k = Math.max(1, Math.round(h / step)); for (let j = 0; j < k; j++) { const t = j / k, a = t * t, b = a * t; r.push([P[i][0] + h * t, (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]]); } } r.push(P[n - 1].slice()); return r; }
// ---- walls. Outside is on the right hand of the way from p to q. ops: {s, w, b0, b1, kind: win arch port door open, bars, frame}
export function wall(K, M, o) {
  const { p, q, zf, h, mat = 'white paint', lo = -DROP } = o, L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < .02) return; const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [u[1], -u[0]], at = (s, b, d = 0) => { const x = p[0] + u[0] * s, y = p[1] + u[1] * s; return [x - n[0] * d, y - n[1] * d, zf(x, y) + b]; };
  const ops = (o.ops || []).slice().sort((a, b) => a.s - b.s), H = typeof h === 'function' ? s => h(p[0] + u[0] * s, p[1] + u[1] * s) : () => h, holes = [];
  for(const e of ops){
    const thru=e.kind==='open'||e.kind==='door', l=loopOf(e);
    const x0=e.s-e.w/2,x1=e.s+e.w/2;
    const foot=e.sill??lo;
    const E=[[x0,foot],[x0,e.b1],[x1,e.b1],[x1,foot]];
    const gap={x0,x1,b0:e.sill??-1,b1:e.b1,id:'door'};
    if(e.corner && K.full){
      const r=e.corner, cap=[];
      for(const sign of [-1,1])for(let i=0;i<=10;i++){
        const a=Math.PI*(sign<0?1-i/20:.5-i/20);
        cap.push([e.s+sign*(e.w/2-r)+r*Math.cos(a),e.b1-r+r*Math.sin(a)]);
      }
      E.splice(1,2,...cap);
      gap.xs=cap.map(q=>q[0]);
      gap.f1=x=>e.b1-r+Math.sqrt(Math.max(0,r*r-Math.max(0,Math.abs(x-e.s)-e.w/2+r)**2));
    }
    if(K.coll?e.kind==='open'||e.moving:K.full||e.plainLeaf)
      holes.push(thru?gap:{x0:x0-.04,x1:x1+.04,b0:e.b0-.05,b1:e.b1+.05,loop:l,centreX:e.simple?e.s:undefined,id:'win'});
    if (K.full) { if (thru) {
      for(let i=0;i+1<E.length;i++)M.quad(mat,[at(...E[i],0),at(...E[i+1],0),at(...E[i+1],.3),at(...E[i],.3)]);
        if (e.kind === 'door') door(M, at, e, foot, mat, K, o.deck); }
      else fitting(e.group ? K.m(e.at[0],o.deck,e.group,'D',e.src,e.group) : M, at, l, { ...e, wall: mat === 'white plate' ? 'white paint' : mat, plate: e.kind === 'port' ? .06 : e.plate }); }
    else if (K.light && !e.plainLeaf) M.quad(e.kind === 'door' ? e.mat || 'teak' : 'dark glass', (e.kind === 'port' ? circle(e.s, (e.b0 + e.b1) / 2, e.w / 2, 6, (e.b1 - e.b0) / 2) : e.kind === 'arch' ? [...rectLoop(e.s, e.w, e.b0, e.b1 - .7).slice(0, 3), [e.s + e.w / 4, e.b1], [e.s - e.w / 4, e.b1], [e.s - e.w / 2, e.b1 - .7]] : rectLoop(e.s, e.w, Math.max(0, e.b0), e.b1)).map(v => at(...v, -.1))); }
  const cuts = [0]; for (let s = 25; s < L - 5; s += 25) cuts.push(s); cuts.push(L);
  const part = M.part(mat), v0 = part.pos.length, S0 = o.s0 || 0, dr = panel(M, { cuts, lo: () => lo, hi: H, holes, map: (s, b) => at(s, b),
    rows: o.band && !K.coll ? [() => o.band.h] : [],
    mat: o.band && !K.coll ? (s,b) => b < o.band.h ? o.band.mat : mat : mat, uv: mat === 'white plate' ? (s, b) => [(S0 + s) / 24, b / 9] : (s, b) => [s * .3048, b * .3048] }); if (o.nA || o.nB) for (let i = v0; i < part.pos.length; i += 3) { const A = o.nA || n, B = o.nB || n, t = Math.min(1, Math.max(0, ((part.pos[i] - p[0]) * u[0] + (part.pos[i + 1] - p[1]) * u[1]) / L)), q = norm([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0]); part.nor[i] = q[0]; part.nor[i + 1] = q[1]; part.nor[i + 2] = 0; } if (dr.length) K.drops = (K.drops || 0) + dr.length;
}
// a run of walls along points. ops are given by a place [x, y] on the run
export function run(K, d, P, o) {
  const G = o.g || 'walls', ops = (o.ops || []).map(e => {
    const [x,y]=e.at;
    const occupied = {boat:[214.1,261.5,264.5,484.5,488.5,529,534.5,658.4],A:[281,484.6,506,518,673.2,676.8],B:[650,703.1,715.5],C:[719]};
    return {...e,moving:e.kind==='door' && occupied[d]?.includes(x) && (x!==650||Math.abs(y)===40)};
  }), zf = o.zf || ((x, y) => Z(d, x, y));
  const seg = P.slice(1).map((q, i) => { const p = P[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { L, n: [(q[1] - p[1]) / L, -(q[0] - p[0]) / L] }; }), ring = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6, bend = (i, j) => { if (ring) j = (j + seg.length) % seg.length; const a = seg[i], b = seg[j]; if (!b || a.L > 4 || b.L < .05 || a.n[0] * b.n[0] + a.n[1] * b.n[1] < .85) return null; return b.L > 4 ? b.n : norm([a.n[0] + b.n[0], a.n[1] + b.n[1], 0]).slice(0, 2); }; let run0 = 0;
  for (let i = 0; i + 1 < P.length; i++) { const p = P[i], q = P[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < .05) continue; const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], mine = [], J = (e, sg) => { const j = (o.join || []).find(j => Math.hypot(j.at[0] - e[0], j.at[1] - e[1]) < .15); if (!j) return null; const k = j.n[0] * sg.n[0] + j.n[1] * sg.n[1] < 0 ? -1 : 1; return j.n.map(v => v * k); }, NA = J(p, seg[i]) || bend(i, i - 1), NB = J(q, seg[i]) || bend(i, i + 1), sA = run0; run0 += L;
    for (const e of ops) { if (e.done) continue; const dx = e.at[0] - p[0], dy = e.at[1] - p[1], s = dx * u[0] + dy * u[1]; if (Math.abs(dx * u[1] - dy * u[0]) < .75 && s - e.w / 2 > .02 && s + e.w / 2 < L - .02) { mine.push({ ...e, s }); e.done = 1; } }
    const cut = [0, ...BX.map(b => u[0] ? (b - p[0]) / u[0] : -1).filter(s => s > .3 && s < L - .3), L].sort((a, b) => a - b).map(s => { const e = mine.find(e => s > e.s - e.w / 2 - .1 && s < e.s + e.w / 2 + .1); return e && s > 0 && s < L ? e.s + e.w / 2 + .15 : s; });
    for (let k = 0; k + 1 < cut.length; k++) { const a = cut[k], b = cut[k + 1], A = [p[0] + u[0] * a, p[1] + u[1] * a], B = [p[0] + u[0] * b, p[1] + u[1] * b]; wall(K, K.m((A[0] + B[0]) / 2, d, G, o.conf || 'C', o.src, o.label || 'deckhouse walls'), { deck:d, p: A, q: B, zf, h: o.h, mat: o.mat, lo: o.lo, band:o.band, s0: sA + a, ...(L <= 4 && cut.length === 2 && (NA || NB) ? { nA: NA, nB: NB } : {}), ops: mine.filter(e => e.s > a && e.s < b).map(e => ({ ...e, s: e.s - a })) }); } }
  const left = ops.filter(e => !e.done); if (left.length) (K.lost ||= []).push(...left.map(e => `${d} ${e.at.map(v => v.toFixed(1))} ${e.kind}`));
}
// ---- flat areas between two edges
export const fn = P => x => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; if (x >= a[0] && x <= b[0] && b[0] - a[0] > 1e-6) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return x < P[0][0] ? P[0][1] : P[P.length - 1][1]; };
export const uvPlank = (x, y) => [x / 26.667, y / 6.6667];
export function area(K, d, o) {                  // o: x0, x1, lo, hi (functions), br, zf, mat, holes, step, flip, g, conf, src, label
  const br = [o.x0, o.x1, ...BX, ...(o.br || [])].filter(x => x >= o.x0 - 1e-6 && x <= o.x1 + 1e-6).sort((a, b) => a - b).filter((x, i, A) => !i || x > A[i - 1] + .03), st = o.step || (K.full ? 8 : 24);
  for (let i = 0; i + 1 < br.length; i++) { const a = br[i], b = br[i + 1], cl = x => Math.min(b - .025, Math.max(a + .025, x)), lo = x => o.lo(cl(x)), hi = x => o.hi(cl(x)), n = Math.max(1, Math.round((b - a) / st)); if (hi((a + b) / 2) - lo((a + b) / 2) < .05) continue;
    panel(K.m((a + b) / 2, d, o.g, o.conf || 'C', o.src, o.label), { cuts: Array.from({ length: n + 1 }, (_, k) => a + (b - a) * k / n), lo, hi, rows: [() => 0], holes: o.holes, map: (x, y) => [x, y, o.zf(x, y)], mat: o.mat, uv: o.uv || ((x, y) => uvPlank(x, y)), flip: o.flip }); }
}
// roof plate over a house, with a rim. over: overhang
export function roof(K, d, lo, hi, h, o = {}) {
  const ov = o.over ?? .5, th = o.th ?? .35, zf = o.zf || ((x, y) => Z(d, x, y) + h + th), x0 = lo[0][0], x1 = lo[lo.length - 1][0], base = { ...o, x0, x1, br: [...lo, ...hi].map(p => p[0]), lo: x => fn(lo)(x) - ov, hi: x => fn(hi)(x) + ov, step: 24 }; if (K.coll) { area(K, d, { ...base, zf, mat: 'roof', g: o.g || 'roofs' }); return; }
  area(K, d, { ...base, zf, mat: o.mat || 'roof', g: o.g || 'roofs', label: 'deckhouse roofs' }); if (K.full) area(K, d, { ...base, zf: (x, y) => zf(x, y) - th, mat: 'white paint', flip: true, g: o.g || 'roofs', label: 'deckhouse roofs' });
  const L = lo.map(p => [p[0], p[1] - ov]), H = hi.map(p => [p[0], p[1] + ov]).reverse(); run(K, d, [...L, ...H, L[0]], { h: 0, lo: -th, zf, g: o.g || 'roofs', conf: o.conf, src: o.src, label: 'deckhouse roofs' });
}
export function house(K, d, lo, hi, h, o = {}) { run(K, d, [...lo, ...hi.slice().reverse(), lo[0]], { ...o, h }); if (o.roof !== 0) roof(K, d, lo, hi, h, { conf: o.conf, src: o.src, holes: o.holes, ...(o.roofO || {}) }); }
// ---- rails
export function rail(K, d, P, o = {}) {
  const h = o.h || 3.6, nb = o.bars || 4, zf = o.zf || ((x, y) => Z(d, x, y)), st = o.step || 5, conf = o.conf || 'C', src = o.src || 'records/exterior-spec.md, photographs of the Boat Deck and the poop; bar count and post pitch read from them';
  for (let i = 0; i + 1 < P.length; i++) { const p = P[i], q = P[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < .1) continue; const n = Math.max(1, Math.round(L / (K.full ? 10 : 20))), at = (s, b) => { const x = p[0] + (q[0] - p[0]) * s, y = p[1] + (q[1] - p[1]) * s; return [x, y, zf(x, y) + b]; };
    for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, M = K.m(at((a + b) / 2, 0)[0], d, 'rails', conf, src, 'rails');
      if (K.coll) { M.quad('w', [at(a, 0), at(b, 0), at(b, h), at(a, h)]); continue; }
      /* r7: o.toe stands the bars on a coaming plate with a moulding on deck */ /* r8d: o.bz gives measured bar heights; o.bend draws the teak cap of a corner as one tube */ const t0 = o.toe || 0; if (t0) { beam(M, 'white paint', at(a, 0), at(b, 0), .08, t0); beam(M, 'white paint', at(a, 0), at(b, 0), .45, .15); } for (let j = 1; j <= nb; j++) { const z = o.bz ? o.bz[j - 1] : t0 + (h - t0) * j / nb, top = j === nb && o.cap; if (top && o.bend) continue; if (K.full) rod(M, top ? o.capMat || 'teak' : 'white paint', at(a, z), at(b, z), top ? o.capR || .13 : .05, top ? 6 : 4); else M.quad(top ? o.capMat || 'teak' : 'white paint', [at(a, z - .07), at(b, z - .07), at(b, z + .07), at(a, z + .07)]); } }
    if (o.bend && o.cap && !K.coll && i === P.length - 2) { const M = K.m(P[0][0], d, 'rails', conf, src, 'rails'); tube(M, o.capMat || 'teak', P.map(([x, y]) => [x, y, zf(x, y) + h]), o.capR || .13, K.full ? 10 : 4); }
    const m = Math.max(1, Math.round(L / st)); if (!K.coll && !o.noPost) for (let k = i || o.skipFirst ? 1 : 0; k <= m - (o.skipLast && i === P.length-2 ? 1 : 0); k++) { const a = at(k / m, 0), b = at(k / m, h), M = K.m(a[0], d, 'rails', conf, src, 'rails'); if (K.full) rod(M, 'white paint', a, b, .065, 4); else { const w = .07; M.quad('white paint', [addv(a, [-w, -w, 0]), addv(a, [w, w, 0]), addv(b, [w, w, 0]), addv(b, [-w, -w, 0])]); } } }
}
// ladder or stair between two points, w wide. s: sideways direction in plan
export function steps(K, d, a, b, w, o = {}) {
  const M = K.m(a[0], d, 'ladders', o.conf || 'C', o.src, 'deck ladders'), t = norm([b[0] - a[0], b[1] - a[1], 0]), s = [-t[1] * w / 2, t[0] * w / 2, 0], L = addv(a, s, -1), R = addv(a, s), d3 = sub(b, a);
  if (K.coll) { // r8c: level treads at the height of the drawn ones. One steep plate has no face a foot can stand on.
    const n = Math.ceil(d3[2] / .75); for (let i = 0; i <= n; i++) { const p = (j, e) => { const c = addv(a, d3, j / n); return [c[0] + e * s[0], c[1] + e * s[1], a[2] + i * d3[2] / n + (i && i < n ? .002 : 0)]; }, l = Math.max(0, i - .5), h = Math.min(n, i + .5); M.quad('w', [p(l, -1), p(h, -1), p(h, 1), p(l, 1)]); } return; } const mat = o.mat || 'black paint';
  if (K.light) { M.quad(mat, [L, R, addv(R, d3), addv(L, d3)]); return; }
  for (const p of [L, R]) { beam(M, mat, p, addv(p, d3), .12, .6); rod(M, 'white paint', addv(p, [0, 0, 3]), addv(addv(p, d3), [0, 0, 3]), .06, 5); for (const k of [.05, .95]) { const q = addv(p, d3, k); rod(M, 'white paint', q, addv(q, [0, 0, 3]), .05, 4); } }
  const n = Math.round(d3[2] / .75); for (let i = 1; i < n; i++) { const c = addv(a, d3, i / n), q = t.map(v => v * .35); M.quad('teak', [addv(addv(c, s, -1), q, -1), addv(addv(c, s, -1), q), addv(addv(c, s), q), addv(addv(c, s), q, -1)]); }
}
