// SPDX-License-Identifier: GPL-3.0-or-later
// Curved sheets with real holes and no cracks. Pure JavaScript, feet in, feet out. Owner: hull.
// A sheet lives in (x, b). Columns run along x, every vertex on a column line belongs to the cells on both sides.
export class Mesh {                             // one vertex buffer per material
  constructor() { this.parts = {}; }
  part(m) { return this.parts[m] ||= { pos: [], nor: [], uv: [], idx: [] }; }
  vert(m, p, n, uv) { const q = this.part(m); q.pos.push(p[0], p[1], p[2]); q.nor.push(n[0], n[1], n[2]); q.uv.push(uv[0], uv[1]); return q.pos.length / 3 - 1; }
  tri(m, a, b, c) { this.part(m).idx.push(a, b, c); }
  quad(m, P, uv) {                              // flat polygon, counter-clockwise seen from its front
    let n = [0, 0, 0]; for (let i = 0; i < P.length; i++) { const q = P[i], r = P[(i + 1) % P.length]; n[0] += (q[1] - r[1]) * (q[2] + r[2]); n[1] += (q[2] - r[2]) * (q[0] + r[0]); n[2] += (q[0] - r[0]) * (q[1] + r[1]); }
    const l = Math.hypot(...n); if (l < 1e-9) return; n = n.map(v => v / l);
    const ax = Math.abs(n[2]) > .7 ? [0, 1] : Math.abs(n[1]) > .7 ? [0, 2] : [1, 2], id = P.map((p, i) => this.vert(m, p, n, uv ? uv[i] : [p[ax[0]] * .3048, p[ax[1]] * .3048]));
    for (let i = 1; i + 1 < id.length; i++) this.tri(m, id[0], id[i], id[i + 1]);
  }
  box(m, x0, x1, y0, y1, z0, z1, skip = '') {
    const P = (a, b, c) => [a ? x1 : x0, b ? y1 : y0, c ? z1 : z0], f = { b: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], t: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], p: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], s: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], f: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], a: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] };
    for (const k in f) if (!skip.includes(k)) this.quad(m, f[k].map(v => P(...v)));
  }
  add(o, f = p => p, flip = false) { for (const m in o.parts) { const q = o.parts[m], d = this.part(m), b = d.pos.length / 3; for (let i = 0; i < q.pos.length; i += 3) { d.pos.push(...f([q.pos[i], q.pos[i + 1], q.pos[i + 2]])); const a = f([0, 0, 0]), n = f([q.nor[i], q.nor[i + 1], q.nor[i + 2]]); d.nor.push(n[0] - a[0], n[1] - a[1], n[2] - a[2]); } d.uv.push(...q.uv); for (let i = 0; i < q.idx.length; i += 3) flip ? d.idx.push(b + q.idx[i], b + q.idx[i + 2], b + q.idx[i + 1]) : d.idx.push(b + q.idx[i], b + q.idx[i + 1], b + q.idx[i + 2]); } return this; }
  get tris() { let n = 0; for (const m in this.parts) n += this.parts[m].idx.length / 3; return n; }
}
const T = 1e-3;
// o: cuts [x], lo(x), hi(x), rows [f(x)], holes [{x0,x1,b0,b1,loop?}|{x0,x1,f0,f1,xs}], map(x,b) -> point, mat string|f(x,b), flip
// a row with .must = true (a paint line) is kept even where it runs very close to an edge
// loX/hiX: x values of vertices that the neighbouring sheet has on the lower/upper edge, so both share the same points. nx: [min,max] where map is valid, for normals
// loop: inner outline [[x,b]] counter-clockwise inside its box. Returns a list of holes that had to be left out.
export function panel(M, o) {
  const xa = o.cuts[0], xb = o.cuts[o.cuts.length - 1], drop = [], mat = typeof o.mat === 'function' ? o.mat : () => o.mat;
  let H = (o.holes || []).filter(h => h.x1 > xa + T && h.x0 < xb - T).map(h => ({ ...h }));
  // holes with an inner outline that overlap along x share one pair of cuts
  const L = H.filter(h => h.loop).sort((a, b) => a.x0 - b.x0), G = [];
  for (const h of L) { const g = G[G.length - 1]; if (g && h.x0 < g.x1 + .02) { g.x1 = Math.max(g.x1, h.x1); g.m.push(h); } else G.push({ x0: h.x0, x1: h.x1, m: [h] }); }
  for (const g of G) { g.x0 = Math.max(g.x0, xa); g.x1 = Math.min(g.x1, xb); g.m.sort((a, b) => a.b0 - b.b0); let top = -1e9; for (const h of g.m) { h.x0 = g.x0; h.x1 = g.x1; const lo = Math.max(o.lo(g.x0), o.lo(g.x1)), hi = Math.min(o.hi(g.x0), o.hi(g.x1)); if (h.b0 < top + .02 || h.b0 < lo + .02 || h.b1 > hi - .02) { drop.push(h); h.off = 1; } else top = h.b1; } }
  H = H.filter(h => !h.off);
  const must = new Set([xa, xb]); for (const x of o.keep || []) if (x > xa + T && x < xb - T) must.add(x); /* r7: stations that a step in the outline needs */ for (const h of H) { for (const x of h.xs || [h.x0, h.x1]) if (x > xa + T && x < xb - T) must.add(+x.toFixed(5)); }
  const X = [...must]; for (const c of o.cuts) if (!X.some(x => Math.abs(x - c) < .25) && !G.some(g => c > g.x0 && c < g.x1)) X.push(c);
  X.sort((a, b) => a - b); for (let i = X.length - 1; i > 0; i--) if (X[i] - X[i - 1] < T) X.splice(i, 1);
  if (o.report) o.report.push(...X);
  if (o.report) return drop;
  const EV = X.map(() => new Set()), K = b => Math.round(b * 1e6), cells = [];
  for (let i = 0; i + 1 < X.length; i++) {
    const a = X[i], c = X[i + 1], m = (a + c) / 2, lo = o.lo(m), hi = o.hi(m); if (hi - lo < 1e-4 && o.hi(a) - o.lo(a) < 1e-4 && o.hi(c) - o.lo(c) < 1e-4) continue;
    const h = H.filter(q => q.x0 < m && q.x1 > m).map(q => ({ q, f0: q.f0 || (() => q.b0), f1: q.f1 || (() => q.b1) }));
    const ln = [{ f: o.lo, v: lo }, { f: o.hi, v: hi }]; for (const e of h) for (const f of [e.f0, e.f1]) if (f(m) > lo + T && f(m) < hi - T) ln.push({ f, v: f(m) });
    const fixed = ln.map(l => l.v); for (const r of o.rows || []) { const v = r(m), g = r.must ? .002 : .04; if (v > lo + g && v < hi - g && !fixed.some(q => Math.abs(q - v) < 2 * g) && !h.some(e => v > e.f0(m) && v < e.f1(m))) { ln.push({ f: r, v }); fixed.push(v); } }
    ln.sort((p, q) => p.v - q.v); const at = x => { const l = o.lo(x), u = o.hi(x); let p = l; // A fractional row can cross a paint line inside the cell. Collapse the
      // optional row onto the paint line at that end, never the reverse.
      const fixed = ln.filter(q => q.f.must);
      return ln.map(q => {
        let v = q.f(x);
        for (const r of fixed) if (q.v < r.v) v = Math.min(v, r.f(x));
        return p = Math.min(u, Math.max(p, v));
      }); }, A = at(a), C = at(c);
    A.forEach(b => EV[i].add(K(b))); C.forEach(b => EV[i + 1].add(K(b)));
    for (let j = 0; j + 1 < ln.length; j++) { const bm = (ln[j].v + ln[j + 1].v) / 2, e = h.find(e => bm > e.f0(m) && bm < e.f1(m)); if (e && !e.q.loop) continue; cells.push({ i, a0: K(A[j]), a1: K(A[j + 1]), c0: K(C[j]), c1: K(C[j + 1]), m: mat(m, bm), bot: j === 0, top: j + 2 === ln.length, loop: e && e.q.loop, h: e && e.q }); }
  }
  // ends: b values that the neighbouring sheets have on the first and last column
  if (o.ends) for (const [k, x] of [[0, xa], [X.length - 1, xb]]) for (const b of o.ends[k ? 1 : 0]) if (b > o.lo(x) + T && b < o.hi(x) - T) EV[k].add(K(b));
  const ev = EV.map(s => [...s].sort((p, q) => p - q)), cache = new Map(), sg = o.flip ? -1 : 1;
  const V = (mt, x, b) => { const k = mt + '|' + Math.round(x * 1e4) + '|' + Math.round(b * 1e6); let v = cache.get(k); if (v !== undefined) return v;
    const e = .05, x0 = Math.max(o.nx ? o.nx[0] : xa, x - e), x1 = Math.min(o.nx ? o.nx[1] : xb, x + e), lo = o.lo(x), hi = o.hi(x), p = o.map(x, b), px = o.map(x1, b), mx = o.map(x0, b); let pb = o.map(x, b + e), mb = o.map(x, b - e);
    const u = [px[0] - mx[0], px[1] - mx[1], px[2] - mx[2]], w = [pb[0] - mb[0], pb[1] - mb[1], pb[2] - mb[2]]; let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => sg * q / l);
    v = M.vert(mt, p, n, o.uv ? o.uv(x, b, p) : [x * .3048, b * .3048]); cache.set(k, v); return v; };
  if (o.reportEnds) { o.reportEnds.push(ev[0].map(b => b / 1e6), ev[X.length - 1].map(b => b / 1e6)); return drop; }
  const same = (m, a, b) => { const p = M.parts[m].pos; return Math.abs(p[3 * a] - p[3 * b]) + Math.abs(p[3 * a + 1] - p[3 * b + 1]) + Math.abs(p[3 * a + 2] - p[3 * b + 2]) < 2e-4; };
  const tri = (m, a, b, c) => { if (a === b || b === c || a === c || same(m, a, b) || same(m, b, c) || same(m, a, c)) return;
    { const p = M.parts[m].pos, u = [0, 1, 2].map(i => p[3 * b + i] - p[3 * a + i]), w = [0, 1, 2].map(i => p[3 * c + i] - p[3 * a + i]); if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) < 1e-7) return; } o.flip ? M.tri(m, a, c, b) : M.tri(m, a, b, c); };
  // A contour on another row may insert columns through a framed
  // opening. Triangulate its ring once against the whole box. Keep each
  // intermediate vertex on both horizontal edges for the adjacent rows.
  const rings=new Map();
  for(const c of cells)if(c.loop){
    const first=rings.get(c.h);
    if(!first){rings.set(c.h,c);continue;}
    if(!first.splits)first.splits=[];
    first.splits.push([X[c.i],c.a0/1e6],[X[c.i],c.a1/1e6]);
    first.last=c.i+1;first.c0=c.c0;first.c1=c.c1;
  }
  for (const c of cells) {
    if(c.loop && rings.get(c.h)!==c)continue;
    const end=c.last??c.i+1;
    const xl = X[c.i], xr = X[end], Ls = ev[c.i].filter(b => b >= c.a0 && b <= c.a1), Rs = ev[end].filter(b => b >= c.c0 && b <= c.c1);
    if (c.loop) {
      const out = [...Ls.slice().reverse().map(b => [xl, b / 1e6]), ...Rs.map(b => [xr, b / 1e6]), ...(c.splits||[])], cx = c.h.centreX ?? (xl + xr) / 2, cb = (c.a0 + c.a1) / 2e6, an = p => Math.atan2(p[1] - cb, p[0] - cx), so = l => l.map(p => ({ p, a: an(p) })).sort((p, q) => p.a - q.a), O = so(out), I = so(c.loop);
      // best triangle ring: try every start on the inner loop, no folded triangle, shortest spokes
      const n = O.length, k = I.length, po = q => O[q % n].p, pi = q => I[q % k].p, area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), W = n + 1, len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); let best = null;
      for (let s0 = 0; s0 < k; s0++) { const D = new Float64Array(W * (k + 1)).fill(1e99), F = new Uint8Array(W * (k + 1)); D[0] = 0;
        for (let q = 0; q <= k; q++) for (let p = 0; p <= n; p++) { const v = D[q * W + p]; if (v > 1e98) continue; const sp = (a, b) => len(po(a), pi(s0 + b)), pen = a => a > 1e-7 ? 0 : 1e6; if (p < n) { const c = v + sp(p + 1, q) + pen(area(po(p), po(p + 1), pi(s0 + q))); if (c < D[q * W + p + 1]) { D[q * W + p + 1] = c; F[q * W + p + 1] = 1; } } if (q < k) { const c = v + sp(p, q + 1) + pen(area(po(p), pi(s0 + q + 1), pi(s0 + q))); if (c < D[(q + 1) * W + p]) { D[(q + 1) * W + p] = c; F[(q + 1) * W + p] = 2; } } }
        if (!best || D[k * W + n] < best.c) best = { c: D[k * W + n], F, s0 }; }
      const P = q => V(c.m, ...po(q)), Q = q => V(c.m, ...pi(best.s0 + q)); let p = n, q = k; while (p || q) { if (best.F[q * W + p] === 1) { p--; tri(c.m, P(p), P(p + 1), Q(q)); } else { q--; tri(c.m, P(p), Q(q + 1), Q(q)); } }
      continue;
    }
    let i = 0, j = 0, n = Ls.length - 1, k = Rs.length - 1; const P = q => V(c.m, xl, Ls[q] / 1e6), Q = q => V(c.m, xr, Rs[q] / 1e6), ex = l => (l || []).filter(x => x > xl + 2 * T && x < xr - 2 * T).sort((p, q) => p - q).filter((x, i, A) => !i || x > A[i - 1] + T);
    const eb = c.bot && n > 0 ? ex(o.loX) : [], et = c.top && k > 0 ? ex(o.hiX) : [];
    if (eb.length) { const B = [P(0), ...eb.map(x => V(c.m, x, o.lo(x))), Q(0)]; for (let q = 0; q + 1 < B.length; q++) tri(c.m, P(1), B[q], B[q + 1]); i = 1; }
    if (et.length) { const B = [P(n), ...et.map(x => V(c.m, x, o.hi(x))), Q(k)]; for (let q = 0; q + 1 < B.length; q++) tri(c.m, Q(k - 1), B[q + 1], B[q]); k--; }
    if (c.top && k === 0 && n > 0 && !eb.length && !et.length) { const w = ex(o.hiX); if (w.length) { const B = [P(n), ...w.map(x => V(c.m, x, o.hi(x))), Q(0)]; for (let q = 0; q + 1 < B.length; q++) tri(c.m, P(n - 1), B[q + 1], B[q]); n--; } }
    if (c.bot && n === 0 && k > 0) { const w = ex(o.loX); if (w.length) { const B = [P(0), ...w.map(x => V(c.m, x, o.lo(x))), Q(0)]; for (let q = 0; q + 1 < B.length; q++) tri(c.m, B[q], B[q + 1], Q(1)); j = 1; } }
    // Optional diagonal selection in physical coordinates. Keep the
    // regular zipper for unequal columns and subdivided edge fans.
    if (o.otherDiagonal && n===k && i===0 && j===0 && !eb.length && !et.length) {
      for (;i<n;i++,j++){
        const a=P(i), b=Q(j), u=P(i+1), v=Q(j+1), p=M.parts[c.m].pos;
        const centre=d=>(p[3*a+d]+p[3*b+d]+p[3*u+d]+p[3*v+d])/4;
        if(o.otherDiagonal(centre(0),centre(2))){
          tri(c.m,a,b,v); tri(c.m,a,v,u);
        } else {
          tri(c.m,a,b,u); tri(c.m,u,b,v);
        }
      }
    }
    while (i < n || j < k) { if (j >= k || (i < n && (i + 1) / n <= (j + 1) / k)) { tri(c.m, P(i), Q(j), P(i + 1)); i++; } else { tri(c.m, P(i), Q(j), Q(j + 1)); j++; } }
  }
  return drop;
}
// the column lines a sheet will get, for its neighbours
export const columns = o => { const X = []; panel(new Mesh(), { ...o, report: X, loX: null, hiX: null }); return X; };
export const circle = (x, b, r, n = 12, rb = r) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 2 * Math.PI; return [x + r * Math.cos(a), b + rb * Math.sin(a)]; });
export const endRows = o => { const r = []; panel(new Mesh(), { ...o, reportEnds: r, loX: null, hiX: null }); return r; };
