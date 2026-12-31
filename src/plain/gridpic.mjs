// SPDX-License-Identifier: GPL-3.0-or-later
// Text picture of the walk grid of a deck: node src/plain/gridpic.mjs T x0 x1 y0 y1 [step x] [step y]
import { build } from './gen.mjs'; import { grid } from './grid.mjs'; import { plan as P } from './stairs.mjs'; const [D, x0, x1, y0, y1, sx = 1, sy = .5] = process.argv.slice(2), pl = P(), g = grid(build(D, pl), pl, D);
for (let x = +x0; x < +x1; x += +sx) { let s = ''; for (let y = +y0; y < +y1; y += +sy) { const i = Math.floor((y - g.Y0) / g.st) * g.W + Math.floor((x - g.X0) / g.st); s += g.room[i] < 0 ? ' ' : g.dist[i] < 0 ? '#' : !g.ok(i) ? 'x' : g.from[i] === -2 ? 'o' : '.'; } console.log(String(x).padStart(6), s); }
