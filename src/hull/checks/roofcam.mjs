// SPDX-License-Identifier: GPL-3.0-or-later
// Kate Odell, 11 April 1912. Titanic looking aft from port at funnels 3 and 4.
// The shell fit is independent of deck furniture and of the whistle platforms.
// See parts/exterior-rigging/eye3/odell.mjs and parts/exterior-roofs/sight/resect.log.
// pl returns feet above the local Boat Deck. Its input for axis 2 is absolute Z.
// Recheck the near roof against local controls before taking dimensions there.
import { rot } from './camera.mjs';
import { S } from '../model.mjs';
export const W = 960, H = 1202;
const zd = (x, y) => S.deckZ('boat', x, y);
export const q = [354.71065888369156, -33.55895053530785, 98.80369192663336,
  1.7178226597151802, -0.03420044258895249, -1.2985696360190206, 0.5789383171346125, 0, 0];
const R = rot(q.slice(3, 6)), f = Math.exp(q[6]) * W;
export function pl(u, v, ax, val) {
  const x = (u - W / 2) / f, y = (H / 2 - v) / f;
  const d = R.map(([i, j, k]) => i * x + j * y - k);
  const t = (val - q[ax]) / d[ax];
  const [X, Y, Z] = d.map((a, i) => q[i] + a * t);
  return [X, Y, Z - zd(X, Math.max(-46, Math.min(46, Y)))].map(a => +a.toFixed(1));
}
// The sixteen image residuals come from the shell fit. It also used a
// separate prior on eye height which is excluded from the image RMS.
const r = [1.1558976958193625,-0.3837345179219369,1.6774532962140825,-0.0645433136196516,-0.6228042644997913,0.6874964331444744,-2.880761434766953,1.4973669836508634,0.24371607817408858,-1.1407393788631452,-0.713914257115448,-2.6233596150541416,0.4244058939552815,-0.0645125332121097,-0.3542818643314831,3.029642797735164];
export const fit = {p:q.slice(0,7),r,c:r.reduce((s,v)=>s+v*v,0)};
if (process.argv[1]?.endsWith('roofcam.mjs')) {
  console.log('F3 and F4 looking aft from port. Shell RMS px', Math.sqrt(fit.c/r.length).toFixed(3),
    'eye ft',q.slice(0,3),'above deck ft',(q[2]-zd(q[0],q[1])).toFixed(2));
  for (const [u,v] of [[499,224],[713,530],[208,494],[200,640]])
    console.log(u,v,'at Y0, X Y height above deck', pl(u,v,1,0));
}
