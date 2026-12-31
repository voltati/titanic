// SPDX-License-Identifier: GPL-3.0-or-later
// Cut a piece out of a deck plan, enlarged, with a grid in ship feet.
// tools/ship plan DECK X0 X1 Y0 Y1 OUT.png [--scale 5] [--step 5]
//   DECK is BOAT A B C D E F G O T. X is feet aft of the stem, Y feet to starboard, port is minus. The bow is on the right, port on top.
//   --scale: pixels of the picture per pixel of the plan, which has 10 per foot. --step: feet between grid lines.
//   The 1911 plate has an error of about 0.6 ft before correction: read positions from it to about half a foot.
import { existsSync, readFileSync } from 'node:fs'
import { ROOT, args, magick, number, stop } from './lib.mjs'
const { plain: [deck, ...r], opt } = args([], ['scale', 'step']), out = r[4]
const [a, b, c, d] = ['X0', 'X1', 'Y0', 'Y1'].map((n, i) => number(r[i], n)), [x0, x1, y0, y1] = [Math.min(a, b), Math.max(a, b), Math.min(c, d), Math.max(c, d)]
const k = number(opt.scale ?? 5, '--scale'), step = number(opt.step ?? 5, '--step'), base = ROOT + 'refs/below/plans/PLAN-' + deck.toUpperCase()
if (!out || !existsSync(base + '.json')) stop(out ? 'no plan of deck ' + deck : 'no output file')
if (!(k > 0 && step > 0 && x1 > x0 && y1 > y0)) stop('empty piece, or scale or step not above 0')
const [p, q] = JSON.parse(readFileSync(base + '.json')).points
const sx = (q.px[0] - p.px[0]) / (q.ship[0] - p.ship[0]), sy = (q.px[1] - p.px[1]) / (q.ship[1] - p.ship[1])
const u = (x) => p.px[0] + sx * (x - p.ship[0]), v = (y) => p.px[1] + sy * (y - p.ship[1])
const left = Math.round(u(x1)), top = Math.round(v(y0)), w = Math.round(u(x0)) - left, h = Math.round(v(y1)) - top, draw = []
for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { const e = (u(x) - left) * k; draw.push('-draw', `line ${e},0 ${e},${h * k}`, '-draw', `text ${e + 3},14 'X ${x}'`) }
for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { const e = (v(y) - top) * k; draw.push('-draw', `line 0,${e} ${w * k},${e}`, '-draw', `text 3,${e - 3} 'Y ${y}'`) }
magick(base + '.png', '-crop', `${w}x${h}+${left}+${top}`, '+repage', '-resize', `${k * 100}%`, '-colorspace', 'sRGB', '-type', 'TrueColor', '-stroke', 'none', '-fill', '#0070ffb0', '-pointsize', '14', ...draw, out)
console.log(out, `${Math.round(w * k)}x${Math.round(h * k)}`)
