// SPDX-License-Identifier: GPL-3.0-or-later
// node src/hull/checks/walk.mjs   Walks two decks with the viewer's own route.ts and physics.ts, unchanged. Accepts --dir FOLDER, default export/hull.
import { readFileSync, writeFileSync } from 'node:fs'; import { spawnSync } from 'node:child_process'; import { S, ROOT } from '../model.mjs'; import { PLATE_DROP } from '../../lib/ship.js';
import { resolve } from 'node:path';
const args = process.argv.slice(2), dir = resolve(ROOT, args[0] === '--dir' ? args[1] : args[0] || 'export/hull');
import { mkdtempSync, mkdirSync, symlinkSync, rmSync } from 'node:fs';
const M = JSON.parse(readFileSync(dir+'/hull-manifest.json'));
const site = mkdtempSync(ROOT+'parts/hull/walk-')+'/';
process.on('exit',()=>rmSync(site,{recursive:true,force:true}));
mkdirSync(site+'public');
symlinkSync(dir,site+'public/hull','dir');
const walks = { E: [[490, -25.4], [516, -25.4], [530, -25.4], [545, -27.8], [579, -27.8], [582, -33], [588, -33], [622, -33], [632, -29], [645, -29], [690, -29]], C: [[290, 36], [306, 36], [360, 36], [420, 36], [450, 36]] };
let bad = 0;
for (const [deck, pts] of Object.entries(walks)) { const route = pts.flatMap(([x, y], i) => { if (!i) return [[x, y]]; const [a, b] = pts[i - 1], n = Math.ceil(Math.hypot(x - a, y - b) / 10); return Array.from({ length: n }, (_, k) => [a + (x - a) * (k + 1) / n, b + (y - b) * (k + 1) / n]); }).map(([x, y]) => [x * .3048, y * .3048, (S.deckZ(deck, x, y) - PLATE_DROP) * .3048]);
  const x = route.map(p => p[0]), i = 'TGFEDCBA'.indexOf(deck), near = M.zones.filter(z => z.bounds[1][0] > Math.min(...x) - 5 && z.bounds[0][0] < Math.max(...x) + 5 && Math.abs(['T', 'G', 'F', 'E', 'D', 'C', 'B', 'A', 'boat'].indexOf(z.id.split('-')[2]) - i) <= 1);
  writeFileSync(site + `route-${deck}.json`, JSON.stringify(route)); writeFileSync(site + `zones-${deck}.json`, JSON.stringify({ zones: near }));
  const r = spawnSync('node', ['--experimental-strip-types', '--no-warnings', ROOT + 'viewer/route.ts', `route-${deck}.json`, `zones-${deck}.json`], { cwd: site, encoding: 'utf8' }), L = r.stdout.trim().split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l));
  const dev = Math.max(...L.map((l, k) => Math.abs(l.at[2] - route[k + 1][2]))); const ok = r.status === 0 && L.length === route.length - 1 && L.every(l => !l.issue); if (!ok) { bad = 1; console.log(r.stdout.slice(-600), r.stderr.slice(-600)); }
  console.log(deck, ok ? 'walked' : 'STOPPED', 'from X', pts[0][0], 'to', pts.at(-1)[0], 'zones', near.map(z => z.id).filter(z => z.endsWith('-' + deck)).join(' '), 'points', L.length, 'largest height error m', dev.toFixed(4)); }
process.exitCode = bad;
