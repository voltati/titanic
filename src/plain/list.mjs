// SPDX-License-Identifier: GPL-3.0-or-later
// spaces of a deck: list.mjs G [x0 x1] [min area]
import { rooms } from './rooms.mjs'; const [D, x0 = 0, x1 = 900, A = 0] = process.argv.slice(2), R = rooms(D); for (const r of R.sp.filter(r => r.rings && r.i && r.bb[1] > +x0 && r.bb[0] < +x1 && r.A >= +A).sort((a, b) => a.bb[0] - b.bb[0])) console.log(r.id, r.cat[0] + '/' + r.kind.slice(0, 7), r.name.slice(0, 34), r.A | 0, r.bb.map(v => Math.round(v)).join(' '), R.seen.has(r.i) ? '' : r.cat === 'room' ? '!' : '');
