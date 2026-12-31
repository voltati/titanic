// SPDX-License-Identifier: GPL-3.0-or-later
// Draws the exterior's own textures from scratch: deck planks, hull plate laps (normal map) and lettering. Writes parts/hull/tex.
// Run: tools/bk --run node src/hull/textures.mjs
import { writeFileSync, unlinkSync, renameSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const D = new URL('../../parts/hull/tex/', import.meta.url).pathname, mk = (...a) => execFileSync('magick', a.map(String));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ppm = (f, w, h, px) => { writeFileSync(D + f, Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), px])); };
if (!process.argv.includes('--shell')) { // 16 planks of 5 in, 26.67 ft long. Tones vary per plank, dark caulking, staggered butts
  const W = 1024, H = 512, n = 16, p = H / n, B = Buffer.alloc(W * H * 3), pl = Array.from({ length: n }, () => ({ butt: Math.floor(rnd() * W), a: rnd(), b: rnd(), k: Array.from({ length: 5 }, () => [rnd() * 6.283, 1 + Math.floor(rnd() * 5), rnd()]) }));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = Math.floor(y / p), q = pl[i], v = y - i * p, side = (x - q.butt + W) % W < W * .5 ? q.a : q.b; let g = 1; for (const [f, m, a] of q.k) g += .012 * a * Math.sin(f + m * x / W * 6.283 + v * (.4 + a)); g *= .93 + .12 * side; g += (rnd() - .5) * .03; const seam = v < 1.6 || (x - q.butt + W) % W < 2 || (x - q.butt - W / 2 + 2 * W) % W < 2; const c = seam ? [58, 50, 42] : [196, 172, 137].map(k => Math.min(255, k * g)); for (let k = 0; k < 3; k++) B[(y * W + x) * 3 + k] = c[k]; }
  ppm('p.ppm', W, H, B); mk(D + 'p.ppm', '-quality', 84, D + 'planks.jpg'); unlinkSync(D + 'p.ppm'); }
{ // A four-foot repeat. Each quarter of V is a different joint. The shell itself has no repeated plate grid.
  const W = 512, H = 512, h = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const band = j >> 7, v = (j % 128 + .5) / 128, x = (i + .5) / 128;
    const rows = [2, 3, 4, 4][band], width = [.54, .77, 1, 1.12][band];
    const y = (v - .5) * width / .84;
    let z = .025 * Math.tanh((y + width * .46) / .012);
    if (band === 3) z -= .02 * Math.exp(-((y / .022) ** 2));
    for (let k = 0; k < rows; k++) {
      const dx = (x + .2 + (k % 2) * .2) % .4 - .2;
      const dy = y - (k - (rows - 1) / 2) * width / rows;
      const q = (dx * dx + dy * dy) / (.068 ** 2);
      if (q < 1) z += .035 * (1 - q) ** .75;
    }
    h[j * W + i] = z;
  }
  const B = Buffer.alloc(W * H * 3);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const at = (x, y) => h[Math.max(0, Math.min(H - 1, y)) * W + (x + W) % W];
    const u = (at(i-1,j)-at(i+1,j))*64, v = (at(i,j-1)-at(i,j+1))*54 / [.54,.77,1,1.12][j >> 7];
    const l = Math.hypot(u,v,1), b = ((H-1-j)*W+i)*3;
    [u,v,1].forEach((a,k)=> B[b+k] = Math.round(127.5 + 127.5 * a / l));
  }
  ppm('n.ppm', W, H, B); mk(D+'n.ppm','-define','png:exclude-chunks=all',D+'laps-new.png'); unlinkSync(D+'n.ppm');
  renameSync(D+'laps-new.png',D+'laps.png');
}
{ // letters at their real proportions, then squeezed into rows of 1024 px. Rows from the top: 15.3 x 1.5 ft, 9 x 1 ft, 11 x 1 ft
  // About as many pixels per foot along a row as up it. With 227 against 64 the viewer dropped the level strokes from a distance. 5 percent above and below each row stays empty, paintNames leaves it out.
  const row = (t, L, h, f, W, H) => { const k = 200, w = Math.round(L * k), y = h * k, a = ['-size', `${w}x${y}`, 'xc:none', '-font', '/usr/share/fonts/liberation-sans-fonts/LiberationSans-Regular.ttf', '-pointsize', y * 1.38, '-fill', 'rgb(205,166,88)', '-gravity', 'center']; [...t].forEach((c, i) => a.push('-annotate', `+${Math.round((i - (t.length - 1) / 2) * (w - y * 1.1) / (t.length - 1))}+${Math.round(y * .02)}`, c)); mk(...a, '-resize', `${W}x${Math.round(H * .9)}!`, '-background', 'none', '-gravity', 'center', '-extent', `${W}x${H}`, D + f); };
  row('TITANIC', 15.3, 1.5, 'a.png', 1024, 256); row('TITANIC', 9, 1, 'b.png', 1024, 128); row('LIVERPOOL', 11, 1, 'c.png', 1024, 128); mk(D + 'a.png', D + 'b.png', D + 'c.png', '-append', '-channel', 'RGB', '-fill', 'rgb(205,166,88)', '-colorize', 100, '+channel', 'PNG32:' + D + 'letters-new.png'); renameSync(D + 'letters-new.png', D + 'letters.png'); for (const f of ['a', 'b', 'c']) unlinkSync(D + f + '.png'); }
if (!process.argv.includes('--shell')) { // deckhouse and bulwark plates: one tile is 24 ft long and 9 ft high. A plate edge every 6 ft with a double rivet row, a row along foot and head
  const W = 1024, H = 512, h = new Float32Array(W * H), px = W / 24, pz = H / 9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x / px, Z = y / pz, u = ((X % 6) + 6) % 6; let z = u < .5 ? .55 : 0; for (const r of [.13, .37]) { const d = Math.hypot(u - r, (Z % .25) - .125); if (d < .05) z += .3 * (1 - d / .05); } for (const r of [.14, 8.7]) { const d = Math.hypot((X % .25) - .125, Z - r); if (d < .05) z += .3 * (1 - d / .05); } h[y * W + x] = z; }
  const B = Buffer.alloc(W * H * 3), at = (x, y) => h[((y + H) % H) * W + (x + W) % W]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (at(x + 1, y) - at(x - 1, y)) * .6, dy = (at(x, y + 1) - at(x, y - 1)) * .6, l = Math.hypot(dx, dy, 1), i = ((H - 1 - y) * W + x) * 3; B[i] = 127.5 + 127.5 * -dx / l; B[i + 1] = 127.5 + 127.5 * -dy / l; B[i + 2] = 127.5 + 127.5 / l; }
  ppm('h.ppm', W, H, B); mk(D + 'h.ppm', '-define', 'png:compression-level=9', '-define', 'png:exclude-chunks=all', D + 'house.png'); unlinkSync(D + 'h.ppm'); }
