// SPDX-License-Identifier: GPL-3.0-or-later
// Grid of a deck, quarter foot: distance to the nearest wall, room of each cell, and what can be reached on foot from the main passages and the stairs
export const LINE = .28; // lining of the ship's side
export const NEED = .245 / .3048 + .01;
export function grid(B, plan, D, extra) { const { R } = B, { pts, sp, segs } = R, leaves = []; for (const z of B.Z.values()) for (const n of z.nodes) if (n.extras.door) { const w = n.extras.width / .3048, a = n.rotZ + n.extras.swing * Math.PI / 180, p = n.at; leaves.push([p, [p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]]); }
  // ---- grid of the deck, quarter foot, distance to the nearest wall line
  const st = .25, X0 = -2, Y0 = -50, W = Math.ceil(888 / st), H = Math.ceil(100 / st), dist = new Float32Array(W * H).fill(9), room = new Int32Array(W * H).fill(-1); const near = (a, b, pad) => { const x0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - X0 - 2) / st)), x1 = Math.min(W - 1, Math.ceil((Math.max(a[0], b[0]) - X0 + 2) / st)), y0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - Y0 - 2) / st)), y1 = Math.min(H - 1, Math.ceil((Math.max(a[1], b[1]) - Y0 + 2) / st)), L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const x = X0 + (i + .5) * st, y = Y0 + (j + .5) * st, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / L)) : 0, d = Math.hypot(x - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1])) - pad; if (d < dist[j * W + i]) dist[j * W + i] = d; } };
  for (const s of segs) if (!(extra && s.type === 'bulkhead') && !['none', 'open'].includes(s.type)) { const a = pts[s.p], b = pts[s.q], P = t => [a[0] + (b[0] - a[0]) * t / s.len, a[1] + (b[1] - a[1]) * t / s.len]; let t = 0; for (const o of s.ops.slice().sort((p, q) => p.t0 - q.t0)) { if (o.t0 - .13 > t) near(P(t), P(o.t0 - .13), .13); t = o.t1 + .13; } if (t < s.len) near(P(t), P(s.len), s.type === 'bulkhead' ? .05 : .13); } for (const [p, q] of leaves) near([p[0] + (q[0] - p[0]) * .08, p[1] + (q[1] - p[1]) * .08], q, .07);
  // stairs and wells: no plain floor there. They are walked in route.mjs
  for (const h of [...(plan?.block?.[D] || []), ...B.holesF, ...R.clear]) for (let i = Math.max(0, Math.ceil((h[0] - X0) / st - .5)); i <= (h[1] - X0) / st - .5; i++) for (let j = Math.ceil((h[2] - Y0) / st - .5); j <= (h[3] - Y0) / st - .5; j++) dist[j * W + i] = -1;
  for (const h of plan?.block?.[D] || []) for (const e of [[0, 2, 1, 2], [1, 2, 1, 3], [1, 3, 0, 3], [0, 3, 0, 2]]) near([h[e[0]], h[e[1]]], [h[e[2]], h[e[3]]], .1);
  if (!extra) for (const h of R.BH) { let y = Math.max(-47, h.y0); for (const d of R.bhDoors.filter(d => Math.abs(d.x - h.x) < .1 && d.y0 > h.y0 - 1 && d.y1 < h.y1 + 1).sort((a, b) => a.y0 - b.y0)) { if (d.y0 - .05 > y) near([h.x, y], [h.x, d.y0 - .05], .05); y = d.y1 + .05; } near([h.x, y], [h.x, Math.min(47, h.y1)], .05); }
  for (const r of sp) if (r.rings && R.walk(r)) { for (let i = Math.max(0, Math.floor((r.bb[0] - X0) / st)); i <= (r.bb[1] - X0) / st; i++) { const x = X0 + (i + .5) * st, c = []; for (const q of r.rings) for (let k = 0; k < q.length; k++) { const a = pts[q[k]], b = pts[q[(k + 1) % q.length]]; if ((a[0] > x) !== (b[0] > x)) c.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } c.sort((a, b) => a - b); for (let k = 0; k + 1 < c.length; k += 2) for (let j = Math.max(0, Math.ceil((c[k] - Y0) / st - .5)); j <= Math.min(H - 1, (c[k + 1] - Y0) / st - .5); j++) room[j * W + i] = r.i; } }
  for (const q of R.portals) for (let i = Math.floor((q.r[0] - X0) / st); i <= (q.r[1] - X0) / st; i++) for (let j = Math.floor((q.r[2] - Y0) / st); j <= (q.r[3] - Y0) / st; j++) if (room[j * W + i] < 0) room[j * W + i] = q.a;
  for (const q of R.portals) { const [a, b, c, d] = q.r; for (const e of q.ax ? [[[a, c], [a, d]], [[b, c], [b, d]]] : [[[a, c], [b, c]], [[a, d], [b, d]]]) near(...e, .02); }
  for (const q of R.skins) { const P = t => [q.a[0] + (q.b[0] - q.a[0]) * t / q.len, q.a[1] + (q.b[1] - q.a[1]) * t / q.len]; let t=0
    for(const [a,b] of [...q.ops].sort((a,b)=>a[0]-b[0])){
      if(a>t)near(P(t),P(a),.02)
      t=Math.max(b,t)
    }
    if(t<q.len)near(P(t),P(q.len),.02); }
  // no floor outside the ship's side
  if (!['BOAT', 'A', 'B'].includes(D)) for (let i = 0; i < W; i++) { const x = X0 + (i + .5) * st; for (let j = 0; j < H; j++) { const k = j * W + i; if (room[k] < 0) continue; const y = Y0 + (j + .5) * st, d = R.hb(x, B.zf(x, y)) - Math.abs(y) - LINE; if (d < dist[k]) dist[k] = Math.max(-.5, d); } }
  // The joined stair has its own walls, landing, wells and thresholds.
  // Remove the provisional plan obstacles only within its footprint.
  const landing=D==='C'&&extra
  const cell=([x,y])=>Math.floor((y-Y0)/st)*W+Math.floor((x-X0)/st)
  if(landing){
    const lobby=sp.find(r=>r.id==='C-130').i
    for(const [a,b,c,d] of R.clear){
      for(let x=a-.75;x<b+.75;x+=st)for(let y=c-.75;y<d+.75;y+=st){
        const k=cell([x,y])
        if(B.holesF.some(([l,r,u,v])=>x>=l&&x<=r&&y>=u&&y<=v))continue
        room[k]=lobby
        dist[k]=9
      }
    }
  }
  const probeDist=extra ? dist.slice() : dist
  if(extra) extra(near)
  const ok = i => dist[i] > NEED && room[i] >= 0, xy = i => [X0 + (i % W + .5) * st, Y0 + (Math.floor(i / W) + .5) * st];
  // ---- flood from the main passages, room by room
  const best = new Int32Array(sp.length).fill(-1), from = new Int32Array(W * H).fill(-2), q = []; { const c = new Map(); for (let i = 0; i < W * H; i++) if (ok(i)) { const v = best[room[i]]; if (v < 0 || dist[i] > dist[v]) best[room[i]] = i; } } for (const s of [...(landing?[]:R.seeds), ...(landing?[[331.6,-4],...(plan.landings.C||[])]:plan?.landings?.[D] || []).map(p => { const c = Math.floor((p[1] - Y0) / st) * W + Math.floor((p[0] - X0) / st); return -2 - c; })]) { const i = s >= 0 ? best[s] : -2 - s; if (i >= 0 && ok(i) && from[i] === -2) { from[i] = -1; q.push(i); } } for (let a = 0; a < q.length; a++) { const i = q[a], x = i % W; for (const j of [x ? i - 1 : i, x < W - 1 ? i + 1 : i, i - W, i + W]) if (j >= 0 && j < W * H && from[j] === -2 && ok(j)) { from[j] = i; q.push(j); } }
  const target = new Int32Array(sp.length).fill(-1); for (const i of q) { const r = room[i]; if (target[r] < 0 || dist[i] > dist[target[r]]) target[r] = i; }
  return { cell, st, X0, Y0, W, H, dist, room, near, probeDist, ok, xy, best, from, q, target, leaves }; }
