// SPDX-License-Identifier: GPL-3.0-or-later
// wall lines in a box: segs.mjs E x0 x1 y0 y1
import { rooms } from './rooms.mjs'; const [D, ...b] = process.argv.slice(2), R = rooms(D), [x0, x1, y0, y1] = b.map(Number);
for (const s of R.segs) { const p = R.pts[s.p], q = R.pts[s.q]; if (Math.max(p[0], q[0]) < x0 || Math.min(p[0], q[0]) > x1 || Math.max(p[1], q[1]) < y0 || Math.min(p[1], q[1]) > y1) continue; const n = i => `${R.sp[i].id}:${R.sp[i].cat}:${(R.sp[i].name || R.sp[i].kind || '').slice(0, 24)}`; console.log(p.map(v => v.toFixed(1)).join('/'), q.map(v => v.toFixed(1)).join('/'), s.type, n(s.l), '|', n(s.r), s.ops.map(o => `${o.kind}${o.full ? '*' : ''} ${o.t0.toFixed(1)}-${o.t1.toFixed(1)}`).join(' ')); }
