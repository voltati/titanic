// SPDX-License-Identifier: GPL-3.0-or-later
// Writes the hull's entries in records/openings.json: ports, hull windows, shell doors, casings, trunks, hatches, stairs, bulkhead doors.
// node src/hull/openings.mjs     Only entries with owner "hull" are replaced.
import { readFileSync, writeFileSync, renameSync } from 'node:fs'; import { makeShip, FT } from '../lib/ship.js'; import { ROOMWIN, ROOMDOOR, RAISED } from './adeck.mjs';
const R = new URL('../../', import.meta.url).pathname, J = f => JSON.parse(readFileSync(R + f)), S = makeShip(J('records/datum.json'), J('records/exterior-hull-offsets.json')), P = J('records/exterior-ports.json');
const out = [], m = v => Array.isArray(v) ? v.map(m) : +(v * FT).toFixed(4), r2 = v => Array.isArray(v) ? v.map(r2) : +v.toFixed(3);
const add = o => { for (const k of ['x', 'y', 'z']) if (o[k + '_ft'] !== undefined) { o[k + '_ft'] = r2(o[k + '_ft']); o[k + '_m'] = m(o[k + '_ft']); } o.owner = 'hull'; out.push(o); };
// ---- side lights. Height from the girth on the Read drawing where it exists, tied to the printed 4.75 and 7.35 ft of the D deck pairs
const girth = (x, z) => { let g = 0, y = 0; for (let k = 1; k <= 400; k++) { const q = S.hb(x, z * k / 400); g += Math.hypot(q - y, z / 400); y = q; } return g; };
const zAt = (x, g) => { let a = 5, b = 95; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; girth(x, c) < g ? a = c : b = c; } return (a + b) / 2; };
const raw = {}, H0 = { C: 5.35, E: 5.85, F: 5.85, G: 5.85, fcl: 5.35, D: 5.85 };
for (const row of ['G', 'F', 'E', 'D', 'C', 'fcl']) {
  const dk = row === 'fcl' ? 'C' : row, L = P.starboard.rows[row].map(p => ({ x: p.x_ft, g: p.girth_ft, size: p.size_in, zg: zAt(p.x_ft, p.girth_ft) - S.deckSide(dk, p.x_ft) }));
  raw[row] = L; const s = L.map(p => p.zg).sort((a, b) => a - b); console.log(row, L.length, 'height above deck from girth: min', s[0].toFixed(1), 'median', s[s.length >> 1].toFixed(2), 'max', s.at(-1).toFixed(1));
}
// girth and hull integration drift apart along the ship, so heights come in classes: single, lower of pair, upper of pair
const klass = L => { const b = L.map((p, i) => { const q = L.filter((o, j) => j !== i && Math.abs(o.x - p.x) < 1.2); return q.length ? (q[0].g > p.g ? 'lower' : 'upper') : 'single'; }); L.forEach((p, i) => p.c = b[i]); };
klass(raw.D); const pairs = raw.D.filter(p => p.c === 'lower'); const corr = x => { let b = pairs[0]; for (const p of pairs) if (Math.abs(p.x - x) < Math.abs(b.x - x)) b = p; return b.zg - 4.75; };
const px0 = Math.min(...pairs.map(p => p.x)), px1 = Math.max(...pairs.map(p => p.x)); console.log('pairs', pairs.length, 'x', px0, px1);
const near = [];
for (const p of raw.D) if (p.c === 'single') { const h = p.zg - corr(p.x); p.h = p.x > px0 - 3 && p.x < px1 + 3 ? (h > 6.05 ? 7.35 : 4.75) : 5.85; if (p.x > px0 - 3 && p.x < px1 + 3) near.push(p.x + ':' + h.toFixed(1)); } else p.h = p.c === 'lower' ? 4.75 : 7.35;
console.log('single D lights inside the paired stretch', near.join(' '));
const name = { G: 'G deck space', F: 'F deck space', E: 'E deck space', D: 'D deck space', C: 'C deck space', fcl: 'forecastle, C deck', 'poop (C)': 'poop, C deck' };
const inch = s => { if (Array.isArray(s)) return s; const q = String(s).split('x').map(Number); return q.length === 2 ? [q[1], q[0]] : [q[0], q[0]]; };   // "24x19" on the sheet is height by width order of the same light as Read's [19, 24]
// The Read sheet is drawn along the plating behind frame 148, so its X runs too far aft at the counter. These places were read by shell on the Welch photograph and laid on the plating (parts/exterior-shell/projected-counter.json, +-1.6 ft).
const COUNTER = Object.fromEntries(J('parts/exterior-shell/projected-counter.json').result.filter(r => /starboard-poop-(97|98|99|100)$|port-poopC-(13|14|15|16)$/.test(r.id)).map(r => [r.id, r.xyz])), WITHHELD = ['light-starboard-D-177']; if (Object.keys(COUNTER).length !== 8) throw Error('eight counter lights expected');
// r9: one starboard light that no sheet has. Cherbourg 2692,1385, Y +3.4 +-1 ft. Steam covers the place on Welch. Height as its port neighbour C15.
COUNTER['light-starboard-poop-101'] = [882.51, 3.4, COUNTER['light-port-poopC-15'][2]];
// Width along X of a light on plating that turns inwards: true width times dx/ds of the waterline. Written as along_ft where either local slope could stretch the light by over 2.4 percent.
// rise_ft and skew: height along Z and dx/dz of the light's upright axis, for a disc that lies in the raked plating (formula by shell).
const along = (x, z, w, h) => { const last=x>880.9, e = last?.05:.25, p = (S.hb(x + e, z) - S.hb(x - e, z)) / (2 * e), q = (S.hb(x, z + e) - S.hb(x, z - e)) / (2 * e), f = 1 / Math.hypot(1, p); return Math.hypot(p,q)>.22 ? { along_ft: +(w * f).toFixed(last?6:3), rise_ft: +(h / Math.sqrt(1 + q * q / (1 + p * p))).toFixed(last?6:3), skew: +(-p * q / (1 + p * p)).toFixed(last?6:4) } : {}; };
import { forecastleHeight, poopLight } from './paint.mjs';
// Welch and Cobh show the same 6, 3, 2 group. Preserve the measured Read table.
const poopStations = new Map([
  [88, 792.7], [89, 797.7], [90, 802.8], [91, 807.8],
  [92, 815.3], [93, 819.9], [94, 824.4]
]);
const light = (side, row, i, x, size, h, src, n) => { const nm = `light-${side}-${row.replace(/\W/g, '')}-${i + 1}`; if (WITHHELD.includes(nm)) return; if (row === 'fcl') {
    h = forecastleHeight(x);
    src = 'records/exterior-ports.json for X and size. Height relative to white break measured on Titanic in rms-titanic-3.jpg and rms-titanic-4.jpg, parts/hull/forecastle.csv, uncertainty 0.25 ft.';
    n = '';
  }
  if (side === 'starboard' && row === 'poop' && poopStations.has(i + 1)) {
    x = poopStations.get(i + 1);
    src = 'Welch and Cobh, parts/exterior-shell/e3/poop.csv. Order A. X C, allow 2.3 ft. Diameter and height class C per records/exterior-ports.json.';
    n = '';
  }
  if (row.startsWith('poop')) {
    h = poopLight(x);
    n = ' Height C: measured from the lower edge of the white on Welch and Cherbourg, parts/exterior-shell/r8-frozen/measurements.md, +-0.15 ft.';
  }
  // Both cameras put the whole poop side low (white foot 0.85 ft on Welch). The counter readings carry the same error.
  const cp = COUNTER[nm]; if (cp) { x = cp[0]; h = cp[2] - S.deckSide('C', x) + .85; src = 'parts/exterior-shell/projected-counter.json, read on the Welch photograph and laid on the plating, +-1.6 ft; number and size from records/exterior-ports.json'; n = ''; } const dk = row === 'fcl' || row.startsWith('poop') ? 'C' : row, sg = side === 'port' ? -1 : 1, z = S.deckSide(dk, x) + h, [a, b] = size, tall = Math.max(a, b), wide = Math.min(a, b);
  const extra=nm==='light-starboard-poop-101', last=nm==='light-port-poopC-15'||extra,isW = !last && a !== b, w = last?14:isW ? wide : a, hh = last?14:isW ? tall : a;
  if(last)src='Welch 1478,2405 and Cherbourg 2624,1384. See parts/exterior-ends/shell/counter.md. Diameter 14 inches inferred.';
  if(extra)src='Cherbourg 2692,1385, parts/exterior-shell/r9-frozen/README.md, Y +-1 ft. Not on the sheets, covered by steam on Welch. Diameter 14 inches and height inferred from the neighbouring lights.';
  if(nm==='light-port-poopC-16')src='Cherbourg 2268,1409 and TRMA port X863.7. See parts/exterior-shell/projected-counter.json.';
  const uncertain = nm === 'light-starboard-C-83';
  if (uncertain) {
    if (x !== 637.4) throw Error('Review C83 evidence before changing station');
    src = 'Read rev 9, X637.4. No separate Giacobbe symbol. Stuart, Cobh and Welch inconclusive. See parts/exterior-shell/e3/report.md.';
    n = '';
  }
  add({ id: `light-${side}-${row.replace(/\W/g, '')}-${i + 1}`, kind: 'sidelight', shape: isW ? 'oblong' : 'round', deck: dk, side, joins: [name[row], 'sea'], x_ft: x, y_ft: sg * S.hb(x, z), z_ft: z, above_deck_ft: r2(h), width_ft: r2(w / 12), height_ft: r2(hh / 12), ...along(x, z, w / 12, hh / 12), conf: uncertain ? 'D' : 'C', src: src + (n || '') }); };
const sSrc = 'records/exterior-ports.json, Bob Read rev 9 measured, x +-0.1 ft. Height class ', pSrc = 'records/exterior-ports.json, TRMA port sheet, x +-0.4 ft. Height class ';
for (const row of Object.keys(raw)) raw[row].forEach((p, i) => { const poop = row === 'C' && p.x > 775, h = row === 'D' ? p.h : H0[row]; light('starboard', poop ? 'poop' : row, i, p.x, inch(p.size), h, sSrc, row === 'D' && p.c !== 'single' ? p.c + ' of a pair' : 'from the drawing, amidships value'); });
light('starboard', 'poop', 100, 882.51, [14, 14], 5.35, '', '');
for (const [row, L] of Object.entries(P.port.rows)) L.forEach((p, i) => {
  let h = H0[row] || 5.35, n = 'from the drawing, amidships value';
  if (row === 'D') { const tw = L.filter((o, j) => j !== i && Math.abs(o.x_ft - p.x_ft) < 1.2); if (tw.length) { const D0 = inch(p.size_in), D1 = inch(tw[0].size_in), z0 = Array.isArray(D0) ? D0[0] : D0, z1 = Array.isArray(D1) ? D1[0] : D1; h = z0 !== z1 ? (z0 > z1 ? 4.75 : 7.35) : L.indexOf(tw[0]) > i ? 4.75 : 7.35; n = z0 !== z1 ? 'one of a pair, the larger light below (records/exterior-spec.md, VHL)' : 'one of a pair, order assumed'; } else { let b = raw.D[0]; for (const q of raw.D) if (Math.abs(q.x - p.x_ft) < Math.abs(b.x - p.x_ft)) b = q; h = b.h; n = 'as the nearest starboard light'; } }
  light('port', row, i, p.x_ft, inch(p.size_in), h, pSrc, n); });
// ---- hull windows and shell doors
const W = { 'narrow window': [2, 3.5], 'wide window': [3, 3.5], door: [4, 6.5] };
// B deck rows: every window read on photographs of Titanic (parts/hull/windows.json, src/hull/checks/twoview.mjs and portread.mjs). TRMA only gives the doors
const WB = JSON.parse(readFileSync(new URL('../../parts/hull/windows.json', import.meta.url))).B;
for (const side of ['starboard', 'port']) WB[side].forEach(([x, type, read], i) => { const [ww, hh] = WB.size_ft[type], h = WB.sill_ft + hh / 2, z = S.deckSide('B', x) + h, aft = side === 'port' && x > 565; add({ id: `hullwin-${side}-B-${i + 1}`, kind: 'window', shape: 'rect', deck: 'B', side, joins: [x > 312 && x < 386 ? 'private promenade' : side === 'starboard' && x > 572 ? 'Cafe Parisien' : 'B deck space', 'sea'], x_ft: x, y_ft: (side === 'port' ? -1 : 1) * S.hb(x, z), z_ft: z, above_deck_ft: h, width_ft: ww, height_ft: hh, conf: aft ? 'C' : 'A', src: aft ? 'TRMA port sheet for the place, row seen on titanic-in-her-way-to-cherbourg' : (side === 'port' ? 'rms-titanic-4, port bow: same places as starboard within 0.3 ft. ' : 'titanic-at-cobh and rms-titanic-3, read at x ' + read + '. ') + 'Sill from The Shipbuilder 1911 fig 14' }); });
// The starboard door interrupts this run. The port run continues.
// Give this window a suffix to keep existing measurement IDs stable.
{
  const x=380.4,[width_ft,height_ft]=WB.size_ft.wide,h=WB.sill_ft+height_ft/2,z=S.deckSide('B',x)+h;
  add({id:'hullwin-port-B-29a',kind:'window',shape:'rect',deck:'B',side:'port',joins:['private promenade','sea'],
    x_ft:x,y_ft:-S.hb(x,z),z_ft:z,above_deck_ft:h,width_ft,height_ft,conf:'B',
    src:'Titanics_skrov.jpg u795 gives X380.39, rms-titanic-4.jpg u2499 and the TRMA port sheet agree. See parts/exterior-top/research/sk.log. Sill and opening dimensions follow the adjacent pair.'});
}
for (const side of ['starboard', 'port']) for (const dk of ['B', 'C']) P.hull_windows[`${side}_${dk}`].forEach((w, i) => { if (dk === 'B' && w.type !== 'door') return;
  const [ww, hh] = W[w.type], door = w.type === 'door', h = door ? hh / 2 + .6 : dk === 'B' ? 4.6 : 6.3, z = S.deckSide(dk, w.x_ft) + h;
  add({ id: `${door ? 'shelldoor' : 'hullwin'}-${side}-${dk}-${i + 1}`, kind: door ? 'shell door' : 'window', shape: 'rect', deck: dk, side, joins: [w.x_ft > 312 && w.x_ft < 386 && dk === 'B' ? 'private promenade' : dk === 'C' ? 'second class promenade' : side === 'starboard' && w.x_ft > 572 ? 'Cafe Parisien' : 'B deck space', 'sea'], x_ft: w.x_ft, y_ft: (side === 'port' ? -1 : 1) * S.hb(w.x_ft, z), z_ft: z, above_deck_ft: h, width_ft: ww, height_ft: hh, conf: !door && side==='port'?'D':'C', src: door?'records/exterior-ports.json hull_windows, TRMA sheets. Height above deck inferred.':
    'C centre 2.5 ft over paint, uncertainty 0.4 ft. Cobh and Stuart offsets in parts/exterior-top/research/edges.csv.'+(side==='port'?' Port height inferred by symmetry.':'') }); });
// first class entrance doors on D deck, read on the Odell photograph of Titanic's starboard side (src/hull/checks/odellfit.mjs, +-0.4 ft)
for (const side of ['starboard', 'port']) [[293.85, 'forward', 'after'], [305.9, 'after', 'forward']].forEach(([x, hinge], i) => { const h = 4.3, z = S.deckSide('D', x) + h; add({ id: `shelldoor-${side}-D-${i + 1}`, kind: 'shell door', shape: 'rect', deck: 'D', side, hinge, joins: ['first class entrance, D deck', 'sea'], x_ft: x, y_ft: (side === 'port' ? -1 : 1) * S.hb(x, z), z_ft: z, above_deck_ft: h, width_ft: 4.35, height_ft: 6.4, conf: side === 'port' ? 'D' : 'A', src: side === 'port' ? 'as the starboard doors; no photograph of the port doors found. Shipbuilder plan: x 290.7 to 294.1 and 299.4 to 302.8' : 'refs/exterior/photos/Titanic_starboard_side_Odell.jpg, measured from the side lights round them. Shipbuilder plan: x 288.9 to 292.3 and 299.1 to 302.5' }); });
// The inquiry fixes the access deck. Exact rake, door position and width are estimates.
add({id:'foremast-entry-C',kind:'doorway',deck:'C',x_ft:112.286,y_ft:.25,z_ft:71.2,width_ft:2.25,height_ft:6.25,joins:['C passage','foremast ladder'],conf:'D',src:'1912 inquiry struct.txt line 36. Forward facing entry inferred from PLAN-C, passage by surgery and galley store.'});
add({id:'foremast-B',kind:'mast hole',deck:'B',x_ft:115.43,y_ft:0,radius_ft:1.65,joins:['foremast ladder below','foremast ladder above'],conf:'D',src:'1912 inquiry struct.txt line 36, PLAN-B and rigging.mjs foremast rake and diameter.'});
// The mooring pipe intersects the C plate. Use the same tangent frame
// and vertex order as its liner. The mirrored port positions are estimates.
import {face} from './gearlib.mjs';
for(const side of ['starboard','port'])for(const x of [35.5,62.6]){
  const sg=side==='port'?-1:1,z=S.deckSide('C',x)+.35,F=face(x,z,sg);
  const xyz_ft=Array.from({length:14},(_,i)=>{
    const a=2*Math.PI*i/14;
    return F([Math.cos(a),.7*Math.sin(a),0]);
  });
  add({id:'lead-'+side+'-'+x,kind:'mooring pipe',deck:'C',side,x_ft:x,y_ft:F([0,0,0])[1],z_ft:z,
    xyz_ft,axes_ft:[1,.7],joins:['mooring lead','sea'],conf:sg>0?'C':'D',
    src:'rms-titanic-3.jpg [3740,2072,4150,2130]. Liner in shellwork.mjs. Size and port symmetry inferred.'});
  // Clear the recessed liner through its inboard end at depth 0.38 ft.
  const poly_ft=[[-1.1,-.60],[1.1,-.60],[1.1,.55],[-1.1,.55]].map(([u,v])=>F([u,-.45,v]).slice(0,2));
  add({id:'pipe-notch-lead-'+side+'-'+x,kind:'pipe notch',deck:'C',poly_ft,conf:'D',
    joins:['mooring lead','C deck'],src:'Inferred clearance for the liner in shellwork.mjs.'});
}
// The bores are defined in 3D by the builder of the cast lips. Preserve every vertex.
for(const c of J('parts/exterior-ends/cuts.json')){
  const slot=c.id.startsWith('freeing'), centre=c.id==='hawse-centre';
  const point=[0,1,2].map(i=>c.xyz_ft.reduce((t,p)=>t+p[i],0)/c.xyz_ft.length);
  add({...c,kind:slot?'freeing port':'hawse',deck:slot||centre?'C':'D',side:centre?'centre':c.id.includes('starboard')?'starboard':'port',x_ft:point[0],y_ft:point[1],z_ft:point[2],joins:[slot?'forward well':'forecastle','sea']});
}
for(const o of J('parts/exterior-ends/pipe-decks.json').cuts){
  add({...o,id:'pipe-'+o.side+'-'+o.deck,kind:'pipe hole',x_ft:o.centre_xy_ft[0],y_ft:o.centre_xy_ft[1],joins:['hawse pipe below','hawse pipe above'],src:'Stuart and Plate IV. Route inferred by ends from the hawse to the cable trough.'});
}
for(const [id,d,x,y] of [['centre','C',[0,5.5],[-.78,.78]],['port','D',[15.15,20.35],[-8,-3.55]],['starboard','D',[15.15,20.35],[3.55,8]]])
  add({id:'pipe-notch-'+id,kind:'pipe notch',deck:d,x_ft:x,y_ft:y,conf:'D',joins:['hawse casting','shell'],src:'Clearance around inferred cast throat, parts/exterior-ends/cuts.json'});
// The P3 and PLAN-BOAT registrations of this entire corner differ by two feet.
add({id:'mess-door-boat',kind:'doorway',deck:'boat',x_ft:488.5,y_ft:18.65,width_ft:2.5,height_ft:6.5,conf:'D',error_ft:2.0,joins:['officers mess','starboard Boat Deck'],src:'P3 parts/exterior-roofs/plan480.jpg wall strokes (1188,650) and (1196,650), grid X490 at u1169 and 11.68 px/ft. Wall X488.0, pantry u1104 X495.6. PLAN-BOAT parts/hull/work/midBOAT.png u177 and 185 at v567 gives about X490 and pantry u105 X497.5. Line reading 0.35 ft, disagreement about 2 ft. Retain the 7.5 ft offset. Door width and height inferred.'});
// ---- vertical shafts. One box for all decks it passes, mean of the 1911 plans
const GA = 'Shipbuilder 1911 plans, records/partitions.json, mean of the decks named', shaft = (id, kind, what, decks, x0, x1, y0, y1, conf = 'B', src = GA) => { for (const d of decks) add({ id: `${id}-${d}`, kind, deck: d, joins: [what + ' below', what + ' above'], x_ft: [x0, x1], y_ft: [y0, y1], conf, src }); };
const UP = ['boat', 'A', 'B', 'C', 'D'];
shaft('casing-1', 'casing', 'boiler casing 1', UP, 228.3, 260.9, -10, 10); shaft('casing-1', 'casing', 'boiler casing 1', ['E'], 225.7, 270.5, -10, 10); shaft('casing-1a', 'casing', 'boiler room 6 casing', ['F'], 218.8, 248.4, -10, 10); shaft('casing-1b', 'casing', 'boiler room 5 casing', ['F'], 249.6, 283.5, -17.5, 18.3);
shaft('casing-2', 'casing', 'boiler casing 2', ['boat', 'A', 'B', 'C'], 345.9, 378.2, -10, 10); shaft('casing-2', 'casing', 'boiler casing 2', ['D'], 345.9, 378.2, -9.9, 9.9, 'B', GA + '; kept inside y 10 for the reception room walls'); shaft('casing-2', 'casing', 'boiler casing 2', ['E'], 340, 391.4, -9.8, 9.8); shaft('casing-2a', 'casing', 'boiler room 4 casing', ['F'], 329.4, 365.4, -20, 20.5); shaft('casing-2b', 'casing', 'boiler room 3 casing', ['F'], 366.6, 398.8, -20, 20.5);
shaft('casing-3', 'casing', 'boiler casing 3', UP.slice(0, 4), 463, 496.6, -10.2, 10.2); shaft('casing-3', 'casing', 'boiler casing 3', ['D'], 459.3, 494.4, -10, 10.1); shaft('casing-3', 'casing', 'boiler casing 3', ['E'], 454, 498.2, -9.5, 10.4); shaft('casing-3a', 'casing', 'boiler room 2 casing', ['F'], 445.5, 479.4, -19.6, 21.1); shaft('casing-3b', 'casing', 'boiler room 1 casing', ['F'], 486, 500.7, -19.4, 21);
shaft('engine-casing', 'casing', 'reciprocating engine casing', UP, 516.8, 537.5, -10.2, 10.2); 
// PLAN-F 3050..3070 / 675..758, PLAN-E 3045..3063 / 676..748.
// The engineer's stair occupies the starboard aft corner of the casing.
for(const [deck,y0,y1] of [['E',-23.2,23],['F',-25.6,26.8]]){
  add({id:'engine-casing-'+deck,kind:'casing',deck,joins:['reciprocating engine casing below','reciprocating engine casing above'],
    x_ft:[516.8,584],y_ft:[y0,y1],poly_ft:[[516.8,y0],[584,y0],[584,13.6],[581.65,13.6],[581.65,y1],[516.8,y1]],
    src:'Shipbuilder PLAN-F and PLAN-E, stair 47. Recess follows the forward stair edge and landing to Y13.6. Landing clearance inferred. Registration error 0.8 ft.',conf:'C'});
}
shaft('engine-casing', 'casing', 'reciprocating engine casing', ['G'], 516.8, 584, -27.8, 28.1);
shaft('turbine-casing', 'casing', 'turbine engine casing', ['A'], 589.4, 598.7, -8, 7.9); shaft('turbine-casing', 'casing', 'turbine engine casing', ['B', 'C', 'D'], 585.8, 599.9, -8, 10); shaft('turbine-casing', 'casing', 'turbine engine casing', ['E'], 588, 602.3, -9.2, 10.5); shaft('turbine-casing', 'casing', 'turbine engine casing', ['F'], 585.8, 636.2, -20.7, 21.8);
shaft('galley-light', 'casing', 'light and air shaft to the galley', ['C'], 568.1, 583, -10.4, 9.5);
for (const [n, x0, x1, dd] of [['1f', 222.5, 227.9, ['boat', 'A', 'B', 'C', 'D']], ['1a', 261.3, 267, ['boat', 'A', 'D']], ['2f', 339.9, 345.5, ['boat']], ['2a', 378.6, 385.2, UP], ['3f', 455.4, 462.6, ['boat', 'A', 'B', 'C']]]) shaft('fan-trunk-' + n, 'fan trunk', 'fan trunk', dd, x0, x1, -6.2, 6.3);
// Clear the finished after walls of the first class stair halls. The C hall is longer.
for (const [decks,x] of [[['A','B'],340.65],[['C'],341.95]])
  shaft('fan-trunk-2f','fan trunk','fan trunk',decks,x,345.5,-6.2,6.3,'C',GA + ', forward boundary behind the entrance wall in src/stair/build.js');
shaft('fan-trunk-3f', 'fan trunk', 'fan trunk', ['D'], 456, 458.9, -5.7, 5.2, 'C', GA + ': 450.6 to 458.9; cut back behind the after sideboard of the saloon (parts/ddeck/handover.md)'); shaft('fan-trunk-2f', 'fan trunk', 'fan trunk', ['D'], 341.4, 345.5, -6.2, 6.3, 'C', GA + ': 339.9 to 345.5; cut back behind the tapestry wall of the reception room (parts/ddeck/handover.md)'); shaft('fan-trunk-1f', 'fan trunk', 'fan trunk', ['E'], 218.9, 225.3, -5, 5.2); shaft('fan-trunk-2f', 'fan trunk', 'fan trunk', ['E'], 332.9, 339.6, -5.5, 6); shaft('fan-trunk-2a', 'fan trunk', 'fan trunk', ['E'], 391.8, 398.2, 0, 6); shaft('fan-trunk-3f', 'fan trunk', 'fan trunk', ['E'], 446.7, 453.6, -5.2, 6.5);
const lo = ['C', 'D', 'E', 'F', 'G', 'orlop'];
shaft('hatch-1', 'hatch', 'No 1 hatch', ['B', ...lo], 75.2, 87, -7, 7); shaft('hatch-2', 'hatch', 'No 2 hatch', lo, 126.7, 143.4, -9.8, 10.2); shaft('hatch-3', 'hatch', 'No 3 hatch', lo, 152.8, 164.1, -9.8, 10);
for (const [s, a, b] of [['s', 25.2, 31.8], ['p', -31.4, -25]]) shaft('hatch-4' + s, 'hatch', 'No 4 hatch', ['C', 'D', 'E', 'F', 'G'], 695.2, 703.9, a, b);
shaft('hatch-5', 'hatch', 'No 5 hatch', lo, 734.9, 746.8, -9, 9.2); shaft('hatch-6', 'hatch', 'No 6 hatch', lo.slice(0, 5), 765.7, 775.4, -9, 9.4);
shaft('stair-aft-1st', 'stairwell', 'aft first class stair', ['boat', 'A', 'B'], 543, 559, -9.6, 9.7, 'C', 'records/rooms-grand-staircase-aft.json, Titanic B deck box, one well for all decks, +-1.5 ft'); shaft('stair-2nd-fwd', 'stairwell', 'second class forward stair and lift', ['boat', 'A', 'B', 'C', 'D', 'E', 'F'], 642, 655.4, -9.6, 10); shaft('stair-2nd-aft', 'stairwell', 'second class after stair', ['B', 'C', 'D', 'E'], 720.2, 733.6, -9.2, 9.7); 
for (const [s, a, b] of [['s', 31.9, 34.7], ['p', -34.7, -31.9]]) { shaft('ladder-bridge-' + s, 'stairwell', 'ladder from A deck to the bridge wing', ['boat'], 208.9, 215.7, a, b); shaft('ladder-front-' + s, 'stairwell', 'ladder from B deck to A deck', ['A'], 197.5, 204.2, a, b); }
for(const y of [-18.2,22]) shaft('ladder-amidships-'+(y<0?'p':'s'),'stairwell','A to Boat promenade ladder',['boat'],476.5,484,y-1.42,y+1.42,'C','Shipbuilder 1911 Plate III, ladder treads alongside deck chair store and officers mess, ACC line 19. End elevations inferred.');
shaft('stair-1st-F', 'stairwell', 'plain stair from E to F', ['E'], 310.7, 317.2, -9.6, 9.6, 'C');
shaft('spiral-s', 'stairwell', "firemen's spiral stair", ['D', 'E', 'F', 'G', 'orlop'], 93.4, 98.2, .3, 8.2); shaft('spiral-p', 'stairwell', "firemen's spiral stair", ['D', 'E', 'F', 'G', 'orlop'], 93.4, 98.2, -8.2, -.3); shaft('squash', 'court void', 'squash court', ['F'], 165.2, 194, -9.4, 10); shaft('lift-shafts', 'liftwell', 'first class lifts', ['E'], 301, 307.9, -9.85, 9.85); 
// ---- well of the centre anchor in the forecastle deck, two convex pieces that touch. Outline inferred by the ends thread
export const ANCHORWELL = [[[2, 1.1], [13, 6.6], [15, 6.6], [17.6, 5.75]], [[17.6, 2.1], [20, 1.3]]];
ANCHORWELL.forEach((P, i) => { const Q = [...P.map(([x, y]) => [x, -y]), ...P.slice().reverse()]; add({ id: `anchor-well-${i}`, kind: 'anchor well', deck: 'B', joins: ['forecastle deck', 'anchor well'], poly_ft: Q, x_ft: [P[0][0], P[P.length - 1][0]], y_ft: [-Math.max(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))], conf: 'D', src: 'PLAN-B hatched margins and the 18.5 ft centre anchor; outline inferred' }); });
// ---- doors in the watertight bulkheads
const bd = (id, dk, x, y, w, h, conf, note) => add({ id: `wtdoor-${id}`, kind: 'watertight door', deck: dk, joins: ['compartment ahead', 'compartment behind'], x_ft: x, y_ft: [y - w / 2, y + w / 2], above_deck_ft: [0, h], conf, src: 'records/below-bulkheads.json. ' + note }), B = Object.fromEntries(S.bulkheads.map(b => [b.id, b.x_ft])), sz = 'Number of doors from the British report (A), size and athwart place assumed (D)';
// PLAN-T shows bunker passages, not the height of the sliding leaves.
// Door height remains inferred. Keep the datum bulkheads at their frames.
for(const [k,y] of [['D',.5],['E',3.4],['F',3],['G',3.1],['H',3.2],['J',3.3],['K',9.05],['L',5.65],['M',14.05],['N',3.9],['O',2.5]]){
  bd(k+'-T','tank',k==='M'?639:B[k],y,3,6.5,'D',k<'K'?'Bunker passage on PLAN-T. Size inferred.':k==='O'?'Inferred beside the centre shaft bearing on PLAN-T.':sz);
  if(k==='K'||k==='L'){
    const o=out.at(-1);
    o.sill_z_ft=J('records/datum.json').tank_top.z_engine_room_ft;
    o.sill_z_m=m(o.sill_z_ft);
    o.src+=' Sill datum at the higher engine floor on both boundaries. Lintel 6.5 ft above it, inferred.';
  }
}
bd('N-O','orlop',B.N,3,3,6.5,'D',sz);
const BD = (k, d) => S.bulkheads.find(b => b.id === k).by_deck?.[d]?.x_ft ?? B[k];
const F = {C:[[-14.8,-10.8]],D:[[-14.6,-10.6],[3.1,7.1]],E:[[23.7,27.2]],F:[[-15.8,-12.3],[6.9,10.9]],G:[[-29.8,-26.3]],H:[[-29.8,-26.3],[26.3,29.8]],J:[[-25.8,-22.3],[21.7,25.2]],M:[[-14.6,-10.6]],N:[[-14.9,-10.9]],P:[[-4.5,-2],[2.1,5.2]]};
const passages=(k,d,x,L)=>L.forEach(([a,b],i)=>bd(k+'-'+d+i,d,x,(a+b)/2,b-a,6.5,'C','Shipbuilder PLAN-'+d+', passage limits in parts/plain/for-hull.md. Height and closure type inferred.'));
for(const [k,L] of Object.entries(F))passages(k,'F',BD(k,'F'),L);
passages('A','D',34,[[-7.9,-3.9],[4.6,8.6]]);
passages('D','G',195,[[-13.71,-9.81]]);
passages('M','G',639,[[-37.72,-33.72],[32,34.7],[36.8,40.8]]);
passages('P','G',816.5,[[-4.36,-2.16],[2.65,4.65]]);
passages('M','orlop',642,[[-.95,3.05]]);
// E deck: doorways where a passage runs through, read on the Shipbuilder plate by the plain rooms thread (src/plain/rooms.mjs). M: straight on E deck, by_deck of the datum
const E = [['B', 99.9, [[-7.5, -3.5], [16.8, 20.8]]], ['K', 516, [[-27.4, -23.4], [23, 26.7]]], ['L', 585, [[-35, -31], [-2.7,1.3], [23.3, 27.3]]], ['M', 0, [[-30.9, -27.1], [-23, -19], [-14.7, -10.7], [22.5, 26.5]]], ['N', 705, [[-13.4, -9.4], [11.5, 15.3]]], ['O', 759, [[-11.5, -7.5]]], ['P', 816.5, [[-5.9, -1.9], [1.5, 4.4], [4.9, 7.1]]]];
for (const [k, x, L] of E) L.forEach(([a, b], i) => bd(`${k}-E${i}`, 'E', x || BD(k, 'E'), (a + b) / 2, b - a, 6.5, 'B', 'Place from the E deck plate, src/plain/rooms.mjs; height assumed'));
// ---- A deck public rooms, and the openings of the Boat Deck plating under their raised roofs
{ const n = {}, id = s => (n[s] = (n[s] || 0) + 1); for (const q of ROOMWIN) { const k = q.room.split(' ')[0]; add({ id: `A-${k}-win-${id(k)}`, kind: 'window', shape: q.form === 'arch' ? 'arch' : 'rect', deck: 'A', house_side: q.y < 0 ? 'port' : 'starboard', joins: [q.room, 'A deck promenade'], x_ft: q.x, y_ft: q.y, wall: q.ax === 'x' ? 'along the ship' : q.ax === 'y' ? 'across the ship' : 'slanted', width_ft: q.w, above_deck_ft: [q.b0, q.b1], conf: q.conf, src: q.src }); }
  for (const [room, to, x0, x1, y0, y1, h, conf, src, spring, innerX] of ROOMDOOR) {
    const k = room.split(' ')[0];
    add({ id: `A-${k}-door-${id(k + 'd')}`, kind: 'door', deck: 'A', joins: [room, to],
      x_ft: [x0, x1], y_ft: [y0, y1], above_deck_ft: [0, h],
      ...(spring ? {shape:'arch',spring_ft:spring,spring_m:m(spring),error_ft:.35} : {}),
      // Keep the doorway on its measured wall plane. Record the inner face separately.
      ...(innerX ? {inside_x_ft:innerX,inside_x_m:m(innerX),width_ft:r2(y1-y0),height_ft:h} : {}),
      conf, src, note: 'wall and leaf belong to the A deck rooms' });
  }
  for (const [k, P] of RAISED) { const X = P.map(p => p[0]), Y = P.map(p => p[1]); add({ id: `raised-roof-${k}-boat`, kind: 'roof void', deck: 'boat', joins: [k.replace('-', ' ') + ', A deck', 'raised roof on the Boat Deck'], poly_ft: P.map(r2), x_ft: [Math.min(...X), Math.max(...X)], y_ft: [Math.min(...Y), Math.max(...Y)], conf: 'B', src: 'Shipbuilder 1911 Boat Deck plan, outline of the raised roof. Underside of the roof 12.7 ft over A deck' }); } }
const f = R + 'records/openings.json', cur = J('records/openings.json'); cur.openings = cur.openings.filter(o => o.owner !== 'hull').concat(out); cur.meta.hull_generator = 'src/hull/openings.mjs'; cur.meta.integrator = 'hull';
writeFileSync(f + '.tmp', JSON.stringify(cur, null, 1)); renameSync(f + '.tmp', f); console.log('hull entries', out.length, 'total', cur.openings.length);
