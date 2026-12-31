// SPDX-License-Identifier: GPL-3.0-or-later
// What the tracing got wrong because letters, figures or the ship's centre line were taken for walls. Each entry was seen on the plate (suspect.mjs, suspect.py).
// MERGE: [kept space, space that is part of it, name if the kept one is wrong, kind]
export const MERGE = {
  D: [['D-u612', 'D-u514', "gentlemen's lavatory", 'lavatory'], ['D-120', 'D-121', 'saloon bar', 'room'], ['D-289', 'D-s354'], ['D-291', 'D-290']],
  E: [['E-267', 'E-266'], ['E-271', 'E-u651'], ['E-217', 'E-216'], ['E-274', 'E-u156'], ['E-233', 'E-231'], ['E-365', 'E-366'], ['E-410', 'E-s540'], ['E-348', 'E-s553'], ['E-368', 'E-s555'], ['E-s592', 'E-s591'], ['E-s595', 'E-s594']],
  F: [['F-314', 'F-s451'], ['F-s400', 'F-253', 'lavatory', 'lavatory'], ['F-333', 'F-s483'], ['F-223', 'F-u204'], ['F-u32', 'F-s429'], ['F-200', 'F-199', '8 bakers'], ['F-234', 'F-235'], ['F-144', 'F-u1466'], ['F-215', 'F-s529'], ['F-u215', 'F-u75'], ['F-u172', 'F-s410'], ['F-216', 'F-s431']],
  C: [['C-388', 'C-u996', '3rd class entrance', 'passage'], ['C-s480', 'C-s474'], ['C-36', 'C-37'], ['C-330', 'C-327', 'bath', 'bath'], ['C-u1379', 'C-u1304', 'service pantry', 'room'], ['C-352', 'C-s441'], ['C-394', 'C-u296'], ['C-s447', 'C-s442']],
  G: [['G-s193', 'G-s197'], ['G-12', 'G-s227'], ['G-71', 'G-u1051'], ['G-71', 'G-u951'], ['G-u261', 'G-u285', 'eggs', 'room'], ['G-s230', 'G-u893', 'bacon', 'room'], ['G-109', 'G-u608'], ['G-s222', 'G-s212', 'cabin 2', 'cabin'], ['G-53', 'G-63'], ['G-u271', 'G-s213'], ['G-u271', 'G-s219'], ['G-u95', null, 'ice room', 'room']],
  O: [['O-166', 'O-167', 'bulk store, starboard', 'room'], ['O-159', 'O-161', 'empties', 'room'], ['O-159', 'O-160', 'empties', 'room'], ['O-157', 'O-158', 'mineral water', 'room']],
  T: [['T-228', 'T-u365', 'shaft tunnel, centre, after part', 'room'], ['T-28', 'T-27'], ['T-31', 'T-32'], ['T-34', 'T-39'], ['T-34', 'T-40'], ['T-34', 'T-41'], ['T-34', 'T-42'], ['T-34', 'T-43'], ['T-34', 'T-44'], ['T-51', 'T-52'], ['T-53', 'T-54'], ['T-55', 'T-56'], ['T-55', 'T-57'], ['T-73', 'T-74'], ['T-129', 'T-u420'], ['T-108', 'T-s186'], ['T-126', 'T-s187'], ...['T-46', 'T-67', 'T-93', 'T-108', 'T-126'].map(i => [i, null, 'ash ejector space', 'room'])],
};
// POINT: [x, y, radius, new x, new y] after the ink fix; null keeps the value
export const POINT = {
  E: [[639.9, 31.4, .5, 638.1], [639.9, 32, .5, 638.1], [638.5, 33.9, .5, 638.1], [638.5, 35.5, .5, 638.1], [638.8, 36.2, .5, 638.1]],
  F: [[188.5, -20, .3, null, -19.2], [195, -20, .3, null, -19.2], [366, 20.9, .5, 365.35], [364.4, 30.3, .5, 365.35]],
  D: [[654.7, 4.4, .5, 655.8]],
};

// ---- the lower decks: tall rooms, spaces without a floor, closed spaces
const mid = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2], TALL = [195, 642];
// rooms with a floor of their own inside the height of the engine and boiler rooms
const FLOOR = { G: ['G-stair3', 'G-54', 'G-55', 'G-56', 'G-59', 'G-u55', 'G-71', 'G-74', 'G-79', 'G-81', 'G-84', 'G-u515', 'G-u1069', 'G-s193', 'G-89'], O: ['O-120', 'O-122', 'O-126'] };
export const tall = (D, x) => D === 'T' && x > TALL[0] && x < TALL[1];
export const inTall = (D, r) => (D === 'G' || D === 'O') && mid(r.bb)[0] > TALL[0] && mid(r.bb)[0] < 639;
export const isVoid = (D, r) => inTall(D, r) && !FLOOR[D].includes(r.id);
// closed spaces that nobody walked through
export const CLOSED = { T: { 'T-2': 'forepeak tank', 'T-5': 'space before the holds', 'T-6': 'space before the holds', 'T-7': 'space before the holds', 'T-230': 'after peak tank' }, O: { 'O-172': 'insulation space', 'O-u538': 'trunk', 'O-191': 'after peak tank' }, G: { 'G-u566': 'space under the stairs', ...Object.fromEntries(['G-104', 'G-115', 'G-121', 'G-128', 'G-u1023', 'G-u1032', 'G-u1037', 'G-88', 'G-s183', 'G-s238'].map(i => [i, "insulation of the ship's side"])) } };
// tank top: machinery drawn on the plan belongs to the room round it. [box of the middle, kept space, name]
const ROOM = [[204, 240, 'T-34', 'boiler room 6'], [257, 294.4, 'T-55', 'boiler room 5'], [316.5, 353.5, 'T-75', 'boiler room 4'], [373, 410.5, 'T-97', 'boiler room 3'], [434, 470.5, 'T-116', 'boiler room 2'], [493, 516, 'T-131', 'boiler room 1'], [516, 585, 'T-u82', 'reciprocating engine room'], [585, 638.5, 'T-180', 'turbine engine room'], [639, 705, 'T-215', 'electric engine room']];
export function lowerMerge(D, names) {
  if(process.env.PLAIN_LOWER==='1'){
    // PLAN-O: the irregular stroke across the evaporator room is a fold
    // continuing above and below the plate, not a bulkhead.
    if(D==='O')return [['O-122','O-126','CO2 evaporator room','room']]
    if(D==='G')return [['G-59',null,'paint store','room'],['G-u55',null,'brine tank room','room'],['G-56',null,'engine oil tanks and working space','room']]
  }
  if (D !== 'T') return []; const o = [['T-129', null, 'coal bunker, boiler room 1 forward', 'bunker']]; for (const [a, b, keep, name] of ROOM) { o.push([keep, null, name, 'room']); for (const n of names) if (n.id !== keep && n.bb && !n.into && n.kind !== 'out') { const [x, y] = mid(n.bb); if (x <= a || x >= b || /bunker|fresh water|vestibule/.test(n.name || '') || (x < 516 && Math.abs(y) > 38) || n.name === 'ash ejector space') continue; o.push([keep, n.id]); } } return o; }
export const isTank = r => /fresh water tank/.test(r.name);

// watertight doors of the tank top, read off the marks on the plate: [X, middle Y, wall it stands in]. At 642, 705 and 759 only the letters W.T.D. are there; at 759 they stand at Y 5.3, the edge of the tunnel, so the door is set at 2.5 to fit in it
export const WTD = [[195, .5], [204.2, .5], [257, 9.7], [315.9, 9.4], [372.2, 10], [433, 9.7], [492.9, 10], [516, 9.05], [585, 5.65], [642, 14.05], [705, 3.9], [759, 2.5]];
// no door through the heavy walls of the watertight passages between the boiler rooms
export const noDoor = (D, a, b) => { if (D !== 'T') return false; const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; return Math.abs(y - 9.6) < 5 && Math.abs(a[1] - b[1]) < 2 && [[249, 257], [306, 316], [363, 372.2], [420, 433], [480, 493]].some(q => x > q[0] && x < q[1]); };

// cold stores: the door goes through a wall about 1 to 3 ft thick, drawn with two lines. [room, axis of the way through, middle along the wall, side of the passage]. Read off the door marks of the plate
export const THICK = { G: [['G-124', 1, 689.4, 1], ['G-117', 1, 677.1, 1], ['G-u261', 1, 667.6, 1], ['G-u95', 0, -28.6, -1], ['G-93', 0, 12.3, -1], ['G-s230', 0, 23.2, -1], ['G-90', 0, 33.3, -1]] };
// doors drawn in a bulkhead: [X, middle Y]
export const BHMARK = { G: [[816.5, -3.26, 2.2], [816.5, 3.65, 2]] };

// ways through a wall that the plate draws closed, where a detailed zone has its doorway behind it: [X, middle Y, width]
export const WAY = { C: [[287.4, 21, 3.2], [287.4, -21, 3.2]] };

// ---- PLAIN_LATER=1, last set of release 9. Lists and crops: parts/plain/centre-line-1 and parts/plain/later-2.
// Rooms that only the ship's centre line cut in two on the plate. The first one is kept, its name is the plate's.
const CENTRE = {
  A: [['A-94', 'A-99', 'lounge pantry and bar', 'room'], ['A-113', 'A-s160'], ['A-103', 'A-104'], ['A-u369', 'A-s155']],
  // C-121 is no vent: LADIES LAV runs round its WCs on both sides of the line
  C: [['C-189', 'C-u838'], ['C-s432', 'C-s454', 'WC', 'wc'], ['C-118', 'C-121'], ['C-79', 'C-80'], ['C-u1024', 'C-s446'], ['C-67', 'C-68'], ['C-2', 'C-s440']],
  // D-184: the plate has ELE V between the two flights
  D: [['D-231', 'D-s330'], ['D-238', 'D-s329'], ['D-u612', 'D-44'], ['D-150', 'D-u698'], ['D-85', 'D-89'], ['D-s325', 'D-s335', 'WC', 'wc'], ['D-184', 'D-s321', 'lift', 'lift']],
  // E-103 and E-u944 and E-s531 are the other halves of FAN TR. DRY RM stands outboard of its own wall.
  E: [['E-2', 'E-s545'], ['E-102', 'E-103'], ['E-158', 'E-u944'], ['E-222', 'E-s531'], ['E-48', 'E-s532'], ['E-35', 'E-s544'], ['E-304', 'E-s528'], ['E-332', 'E-u1165'], ['E-u1166', 'E-s539'], ['E-461', 'E-459']],
  // F-177 is the other half of FANS, no cabin
  F: [['F-90', 'F-u847'], ['F-314', 'F-u1129'], ['F-390', 'F-u1017'], ['F-333', 'F-s479'], ['F-135', 'F-u1130'], ['F-302', 'F-s468'], ['F-s462', 'F-s484', 'WC', 'wc'], ['F-133', 'F-s473'], ['F-176', 'F-177'], ['F-143', 'F-u312'], ['F-4', 'F-5'], ['F-u1081', 'F-s466'], ['F-u1085', 'F-s465'], ['F-26', 'F-27'], ['F-u1083', 'F-s464'], ['F-u1095', 'F-s463']],
  G: [['G-s210', 'G-s217', 'WC', 'wc'], ['G-13', 'G-u409'], ['G-4', 'G-u604']],
  O: [['O-164', 'O-166', 'bulk store', 'room'], ['O-192', 'O-u482'], ['O-187', 'O-u484'], ['O-3', 'O-u438']],
  T: [['T-14', 'T-u437']],
};
export const laterMerge = D => process.env.PLAIN_LATER === '1' ? CENTRE[D] || [] : [];
// Lines on the centre line between two spaces that stay two spaces, because they have other walls between them: no wall here
const OPENLINE = { A: [['A-u189', 'A-u48']], C: [['C-u731', 'C-281']], E: [['E-26', 'E-40']], G: [['G-13', 'G-stair7'], ['G-13', 'G-stair8']] };
export const openLine = (D, l, r, a, b) => process.env.PLAIN_LATER === '1' && Math.abs(a[1] - b[1]) < .3 && Math.abs(a[1] + b[1]) < 1 && (OPENLINE[D] || []).some(q => (q[0] === l && q[1] === r) || (q[0] === r && q[1] === l));
// Walls of the ash ejector spaces: the plate has them 1.8 to 3.1 ft to port of the centre line, with a step. [from point, to point, new points]
export const MOVED = { T: [{ from: 82, to: 47, y: -2.8, line: [[302.35, -2.05], [303.1, -2.75]] }, { from: 28, to: 20, y0: -2.1, y: -3.1, line: [[360.35, -2.1], [360.6, -3.1]] }] };
// Closed shafts and boxes: no floor, lamp or door. V, FAN TR and F T on the plate, or a box without any label.
const TRUNKS = ['A-95', 'A-u198', 'A-u216', 'A-u449', 'A-s152', 'A-s153', 'A-s167', 'A-s168', 'A-s169', 'A-u293', 'C-u615', 'C-u621', 'C-u622', 'C-s424', 'C-s427', 'C-s466', 'D-u500', 'D-u504', 'D-u513', 'D-u672', 'D-u939', 'D-u956', 'D-u958', 'D-s316', 'D-s348', 'E-u1354', 'E-s573'];
const BOXES = ['A-u369', 'C-u1295', 'E-u839', 'F-u398', 'F-u501', 'F-s457', 'O-u419', 'O-u704', 'O-s160', 'G-u1069'];
export const shut = id => process.env.PLAIN_LATER !== '1' ? null : TRUNKS.includes(id) ? 'ventilation trunk' : BOXES.includes(id) ? 'closed box, use not on the plan' : null;
// Spaces that belong to a stair, and names as the plate prints them
export const NAMED = process.env.PLAIN_LATER !== '1' ? {} : {
  'A-112': 'foot of the after first class stair', 'A-stair1': 'well of the after first class stair', 'C-u731': "space round the stewards' stair", 'E-s509': 'landing of the stair', 'E-stair15': 'head of the ash place stair', 'F-357': 'space between the lanes of the after second class stair',
  'D-u197': 'H',
};

// A deck house: a thin closed strip runs between the plate's inner wall line and the hull's outer wall, so the rooms had a blind wall
// behind every window. Window holes for that wall, copied from hull r9c super.mjs (wide, pairs, front row): [centre, width, sill, head] over the deck.
const SIDEWIN = [[229.7, 4, 3.9, 8.2], [242.1, 4.9, 3.9, 8.2], ...[254, 260.5, 266, 270, 273, 290, 296, 299].map(x => [x, 1.9, 2.9, 7.9])], FRONTWIN = [3.6, 8.8, 12.55, 20.1, 25.9].flatMap(y => [[y, 2.08, 3.9, 7.5], [-y, 2.08, 3.9, 7.5]]);
export function windowHoles(D, sp, segs, pts) {
  if (process.env.PLAIN_LATER !== '1' || D !== 'A') return 0;
  const strip = r => r.id === 'A-u43' || r.id === 'A-u391'; let n = 0;
  for (const s of segs) {
    if (s.skin || s.type !== 'wall' || strip(sp[s.l]) === strip(sp[s.r])) continue;
    const room = strip(sp[s.l]) ? sp[s.r] : sp[s.l]; if (room.cat !== 'room' || room.id === 'A-u1' || room.id === 'A-6') continue;
    const a = pts[s.p], b = pts[s.q], front = Math.abs(a[0] - 195.8) < .3 && Math.abs(b[0] - 195.8) < .3, k = front ? 1 : 0; if (!front && Math.abs(b[1] - a[1]) > .5) continue;
    for (const [c, w, z0, z1] of front ? FRONTWIN : SIDEWIN) { const t = (c - a[k]) / (b[k] - a[k]) * s.len, t0 = Math.max(.15, t - w / 2), t1 = Math.min(s.len - .15, t + w / 2); if (t1 - t0 < .3) continue; s.ops.push({ t0, t1, win: 1, z0, z1, kind: 'window' }); n++; }
  }
  return n;
}
