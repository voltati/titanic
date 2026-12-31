// SPDX-License-Identifier: GPL-3.0-or-later
// Put the same piece of a photograph and a render above each other, enlarged, with a pixel grid.
// tools/ship pair PHOTO RENDER OUT.png [--crop WxH+X+Y] [--scale 3] [--step 50] [--side]
// tools/ship pair PAIR.png OUT.png ...      PAIR.png is what viewer/shot.mjs --pair writes: photograph above, render below
//   --crop and the grid numbers are pixels of the photograph. The render is first brought to the photograph's size. --side puts them side by side.
//   For outlines of the render over the photograph use tools/overlay.
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { args, magick, number, size, stop } from './lib.mjs'
const { plain, opt } = args(['side'], ['crop', 'scale', 'step']), t = mkdtempSync(join(tmpdir(), 'pair-'))
process.on('exit', () => rmSync(t, { recursive: true, force: true }))
let [photo, render, out] = plain
if (plain.length === 2) {
  const [w, h] = size(photo); out = render
  if (h % 2) stop('a pair has an even height, this one is ' + h)
  magick(photo, '-crop', `${w}x${h / 2}+0+0`, '+repage', t + '/a.png'); magick(photo, '-crop', `${w}x${h / 2}+0+${h / 2}`, '+repage', t + '/b.png'); photo = t + '/a.png'; render = t + '/b.png'
} else if (plain.length !== 3) stop('needs PHOTO RENDER OUT or PAIR OUT')
const [W, H] = size(photo), [rw, rh] = size(render)
if (Math.abs(rw / rh / (W / H) - 1) > 0.01) stop(`different shapes: photograph ${W}x${H}, render ${rw}x${rh}`)
const m = /^(\d+)x(\d+)\+(\d+)\+(\d+)$/.exec(opt.crop ?? `${W}x${H}+0+0`) ?? stop('--crop is WxH+X+Y'), [w, h, x, y] = m.slice(1).map(Number)
if (!w || !h || x + w > W || y + h > H) stop(`the piece leaves the photograph, which is ${W}x${H}`)
const k = number(opt.scale ?? (opt.crop ? 3 : 1), '--scale'), step = number(opt.step ?? (w > 800 ? 100 : 50), '--step'), draw = []
if (!(k > 0 && step > 0)) stop('--scale and --step must be above 0')
for (let i = Math.ceil(x / step) * step; i < x + w; i += step) draw.push('-draw', `line ${(i - x) * k},0 ${(i - x) * k},${h * k}`, '-draw', `text ${(i - x) * k + 3},13 '${i}'`)
for (let i = Math.ceil(y / step) * step; i < y + h; i += step) draw.push('-draw', `line 0,${(i - y) * k} ${w * k},${(i - y) * k}`, '-draw', `text 3,${(i - y) * k - 3} '${i}'`)
for (const [f, o] of [[photo, 'p'], [render, 'r']]) magick(f, '-resize', `${W}x${H}!`, '-crop', `${w}x${h}+${x}+${y}`, '+repage', '-resize', `${k * 100}%`, '-colorspace', 'sRGB', '-type', 'TrueColor', '-stroke', 'none', '-fill', '#ffd000a0', '-pointsize', '13', ...draw, `${t}/${o}.png`)
magick(`${t}/p.png`, '(', '-size', opt.side ? `4x${Math.round(h * k)}` : `${Math.round(w * k)}x4`, 'xc:red', ')', `${t}/r.png`, opt.side ? '+append' : '-append', out)
console.log(out, size(out).join('x'))
