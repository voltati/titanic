// SPDX-License-Identifier: GPL-3.0-or-later
import {metadata,output} from './variant.mjs'
// Joins the plain zones of all decks that are ready: writes export/plain/plain-manifest.json for viewer/join.mjs
//   node src/plain/manifest.mjs            all decks that have parts/plain/zones-<deck>.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { ROOT, S, KEY } from './rooms.mjs';
const F = .3048, m = v => +(v * F).toFixed(3), ORDER = ['BOAT', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'O', 'T'], NAME = { BOAT: 'Boat Deck', O: 'Orlop deck', T: 'Tank top' }, PART = ['the bow', 'forward', 'forward of the grand staircase', 'at the grand staircase', 'amidships', 'aft of amidships', 'aft', 'the stern'];
const only = process.argv.slice(2), Z = []; for (const D of ORDER) { if (only.length && !only.includes(D)) continue; const f = `${metadata}zones-${D}.json`; if (existsSync(f)) for (const z of JSON.parse(readFileSync(f))) Z.push({ ...z, D }); }
const hullFile=process.env.PLAIN_HULL_MANIFEST||ROOT+'parts/hull/export/hull-manifest.json'
const hullIds=new Set(JSON.parse(readFileSync(hullFile)).zones.map(z=>z.id))
const by = new Map(Z.map(z => [z.D + z.i, z])), lights = [], places = [], plans = {}, zones = [], links = [];
for (const z of Z) { const k = ORDER.indexOf(z.D), near = []; for (const dk of [-1, 0, 1]) for (const di of [-1, 0, 1]) if ((dk || di) && by.has(ORDER[k + dk] + (z.i + di))) near.push(by.get(ORDER[k + dk] + (z.i + di)).id);
  // The upper two decks occupy only sections 1 through 6.
  const H=new Set()
  for(const d of ORDER.slice(Math.max(0,k-1),k+2)){
    const deck=({O:'T',BOAT:'boat'})[d]||d
    const end=deck==='boat'||deck==='A'?1:0
    for(let i=Math.max(end,z.i-1);i<=Math.min(7-end,z.i+1);i++)H.add(`hull-S${i}-${deck}`)
  }
  const x0 = Math.max(0, z.lo[0]), x1 = z.hi[0], up = ORDER[k - 1], ids = { boat: [303, 345], A: [291, 345], BC: [291, 345], D: [280, 350] }, st = []; for (const [n, [a, b]] of Object.entries(ids)) if (x1 > a && x0 < b && ({ boat: ['BOAT', 'A'], A: ['BOAT', 'A', 'B'], BC: ['A', 'B', 'C', 'D'], D: ['C', 'D', 'E'] })[n].includes(z.D)) st.push('stair-' + n); if ('CDE'.includes(z.D)) { if (x1 > 313 && x0 < 370) st.push('ddeck-reception'); if (x1 > 280 && x0 < 314) st.push('ddeck-entrance'); if (x1 > 368 && x0 < 484) st.push('ddeck-saloon'); }
  zones.push({ id: z.id, deck: z.deck, detail: 'plain', name: `${NAME[z.D] || z.D + ' deck'}, ${PART[z.i]}`, bounds: [z.lo.map((v, i) => +(v * F - (i < 2 ? .25 : .05)).toFixed(3)), z.hi.map((v, i) => +(v * F + (i < 2 ? .25 : .05)).toFixed(3))], neighbours: [...near, ...st, ...H], full: z.id + '-full.glb', light: z.id + '-light.glb', collision: z.id + '-collision.glb',
    spaces: z.spaces.map(s => ({ id: s.id, name: s.name, conf: s.conf, src: s.src, reachable: s.reachable, box: [[m(s.bb[0]), m(s.bb[2]), m(s.at[2] - .5)], [m(s.bb[1]), m(s.bb[3]), m(s.at[2] + 9)]], foot: s.at.map(m) })) });
  for (const [x, y, zz, cd] of z.lamps) lights.push([m(x), m(y), m(zz), +cd.toFixed(0)]);
  // one place in the largest passage of each zone
  const s = z.spaces.filter(s => s.reachable && /passage|road|entrance|lobby/i.test(s.name)).sort((a, b) => (b.bb[1] - b.bb[0]) - (a.bb[1] - a.bb[0]))[0] || z.spaces.filter(s => s.reachable).sort((a, b) => (b.bb[1] - b.bb[0]) * (b.bb[3] - b.bb[2]) - (a.bb[1] - a.bb[0]) * (a.bb[3] - a.bb[2]))[0]; if (s) places.push([z.deck, `${NAME[z.D] || z.D + ' deck'}, ${PART[z.i]}: ${s.name}`, ...s.at.map(m), 0]);
  const zc = S.deckZ(z.deck, (x0 + x1) / 2, 0); plans[`PLAN-${z.deck}-S${z.i}`] = [m(x0), -14.4, m(x1), 14.4, m(zc + 4.5)];
  links.push(...(z.links || [])); }
const deckLevels = {}; for (const z of Z) deckLevels[z.deck] = m(S.deckZ(z.deck, 441, 0));
for(const z of zones)for(const id of z.neighbours)
  if(id.startsWith('hull-')&&!hullIds.has(id))throw Error(`${z.id} requires ${id} in ${hullFile}`)
writeFileSync(output+'plain-manifest.json', JSON.stringify({ mock: false, note: 'Plain first layer. Zones are replaced one by one by detailed ones (replaces).', deckLevels, zones, places, plans, lights, links })); console.log('zones', zones.length, 'spaces', zones.reduce((s, z) => s + z.spaces.length, 0), 'lights', lights.length, 'places', places.length);
