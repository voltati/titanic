// SPDX-License-Identifier: GPL-3.0-or-later
// Ship geometry shared by all builders. Pure JavaScript, no bpy, so it runs in node and in Baku.
// Feet everywhere: x aft of the stem, y to starboard, z above base. Owner: hull.
//   const S = makeShip(datum, offsets)      datum = records/datum.json, offsets = records/exterior-hull-offsets.json, both parsed
//   S.deckZ('C', x, y)   S.hb(x, z) half-breadth of the moulded hull   S.bulkheads   S.stemX(z)   S.keelZ(x)   S.sternX(z)
export const FT = 0.3048;
// One place for the open question of a constant bulkhead shift against the stem (captain, 30 Dec). Keep 0 until it is proven.
export const X_BULKHEAD_SHIFT = 0;
export const PLATE_DROP = 0.03 / FT;            // structural plate top lies this far below the datum deck height
export const DECKS = ['orlop', 'G', 'F', 'E', 'D', 'C', 'B', 'A', 'boat'];
export function pl(t, x) {                       // piecewise linear table [[x,y],...]
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
  return t[t.length - 1][1];
}
export function pchip(X, Y) {                    // monotone cubic, C1
  const n = X.length, h = [], d = [], m = Array(n).fill(0);
  for (let i = 0; i + 1 < n; i++) { h.push(X[i + 1] - X[i]); d.push((Y[i + 1] - Y[i]) / h[i]); }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i + 1 < n; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
  return x => {
    if (x <= X[0]) return Y[0] + m[0] * (x - X[0]); if (x >= X[n - 1]) return Y[n - 1] + m[n - 1] * (x - X[n - 1]);
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (X[k] <= x) lo = k; else hi = k; }
    const t = (x - X[lo]) / h[lo], u = 1 - t;
    return Y[lo] * (1 + 2 * t) * u * u + m[lo] * h[lo] * t * u * u + Y[hi] * t * t * (3 - 2 * t) - m[hi] * h[lo] * t * t * u;
  };
}
// Whittaker smoother on an even grid: data [[position in grid steps, value, weight]], penalty lam on second differences
function smooth(n, data, lam) {
  const A = Array.from({ length: n }, () => new Float64Array(3)), b = new Float64Array(n);  // A[i][k] = element (i,i+k)
  for (const [p, v, w] of data) { const i = Math.min(n - 2, Math.max(0, Math.floor(p))), t = p - i, a = [1 - t, t]; b[i] += w * a[0] * v; b[i + 1] += w * a[1] * v; A[i][0] += w * a[0] * a[0]; A[i][1] += w * a[0] * a[1]; A[i + 1][0] += w * a[1] * a[1]; }
  for (let i = 0; i + 2 < n; i++) { const c = [1, -2, 1], l = typeof lam === 'function' ? lam(i + 1) : lam; for (let r = 0; r < 3; r++) for (let s = r; s < 3; s++) A[i + r][s - r] += l * c[r] * c[s]; }
  for (let i = 0; i < n; i++) A[i][0] += 1e-9;
  for (let i = 0; i < n; i++) for (let k = 1; k < 3 && i + k < n; k++) { const f = A[i][k] / A[i][0]; for (let j = k; j < 3; j++) A[i + k][j - k] -= f * A[i][j]; b[i + k] -= f * b[i]; }
  const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = 1; k < 3 && i + k < n; k++) s -= A[i][k] * x[i + k]; x[i] = s / A[i][0]; }
  return x;
}
// Stem and forefoot, [z, x]. Plate III (elevation.json) above z 15; below that the mean of Plate III and the body plan, which differ by up to 2 ft in height
const STEM = [[0, 84], [.4, 72], [1.9, 54], [4.2, 36.4], [6.2, 26.5], [8.5, 18.7], [11, 13.4], [15, 9], [20, 5.8], [25, 4.3], [30, 3.45], [34.6, 2.9], [42, 2.25], [50, 1.6], [58, 1], [66, .65], [75, .3], [86, 0], [100, 0]];
// Counter, [x, z], Plate III, its last 30 ft stretched by 1.3 ft to the registered length
const COUNTER = [[851, 60], [856, 62], [862, 64.4], [868, 66.8], [873, 68.7], [876, 71.3], [879, 73.9], [881.5, 76.1], [882.75, 77.6]];
// Deck edge of forecastle and poop on Plate IV, mean of both sides, [x, half breadth]
const EDGE_F = [[3, 2.25], [5, 3.45], [7.5, 5.1], [10, 6.7], [15, 9.6], [20, 12.35], [25, 14.9], [30, 17.3], [40, 22], [50, 25.9], [60, 29], [70, 31.6], [80, 33.8], [90, 35.6], [100, 37.2], [110, 38.5], [120, 39.7], [124, 40.1], [142, 41.9], [178, 44], [213, 45.2], [250, 45.7]];
const EDGE_A = [[673, 44.8], [709, 43.9], [745, 42.9], [777, 41.7], [795, 40.25], [815, 38.2], [825, 36.9], [835, 35.35], [845, 33.45], [851, 32.25]];
const TAIL = [[851, 1], [855, .971], [860, .922], [865, .867], [870, .797], [873, .747], [876, .67], [878, .586], [880, .49], [881, .425], [882, .3], [882.45, .19], [882.75, 0]]; // poop outline aft of the post, as a fraction
export function makeShip(datum, offsets) {
  const dk = datum.decks_amidships, sk = datum.sheer.k, up = { boat: 1, A: 1, B: 1, C: 1 };
  const sheer = (x, g) => { const t = (x - 426) / 425; return (t < 0 ? sk[g].fwd : sk[g].aft) * t * t; };
  const deckSide = (d, x) => dk[d].z_side_ft + sheer(x, up[d] ? 'CBA' : 'DEFG');
  const camber = y => .25 * (1 - Math.min(1, (y / 46) ** 2));
  const deckZ = (d, x, y = 0) => d === 'tank' ? datum.tank_top.z_centre_ft : deckSide(d, x) + camber(y);
  const stemX = pchip(STEM.map(p => p[0]), STEM.map(p => p[1]));
  const ST2 = STEM.slice(0, -1).map(p => [p[1], p[0]]).reverse();
  // The straight segments meet at Z76.1 inside the last port light.
  // Continue the preceding tangent and hit the measured end at Z77.6.
  // The quadratic bows out by at most 0.114 ft. Invert it at the keel.
  const tailSlope=2.5/2.2, tailCurve=(tailSlope*1.5-1.25)/2.25;
  // 1911 side plan, 23 ink centres, Z61 to 67. Register at the rudder head.
  // D +/-1.5 ft. Plate III disagrees. See parts/exterior-shell/profile/report.md.
  // Join the measured slope to the existing tangent at X873 Z68.7.
  const slope=2.62439313, high=3/2.6, span=2*(8.7*slope-22)/(slope-high);
  const start=68.7-span, bend=(slope-high)/(2*span), knee=851+(start-60)*slope;
  const lower=z=>851+(z-60)*slope-bend*Math.max(0,z-start)**2;
  const inverse=x=>x<=knee?60+(x-851)/slope:
    start+2*(x-knee)/(slope+Math.sqrt(slope*slope-4*bend*(x-knee)));
  const keelPlateIII = x => x<84?Math.max(0,pl(ST2,x)):x<=851?0:x<873?inverse(x):x<=881.5||x>=882.75?pl(COUNTER,x):
    76.1+2*(x-881.5)/(tailSlope+Math.sqrt(tailSlope**2-4*tailCurve*(x-881.5)));
  const CZ = COUNTER.map(p => [p[1], p[0]]);
  const sternPlateIII = z => z<60?851:z<68.7?lower(z):z<=76.1||z>=77.6?pl(CZ,z):
    881.5+(z-76.1)*(tailSlope-tailCurve*(z-76.1));
  // Strake over the paint line of the poop, one definition for all builders. It stands almost upright from the paint line to the
  // deck edge: 2.1 degrees, mean of four stations of the body plan (1.6 to 2.4, +-2). Welch, 2 April, and Cherbourg, 10 April, show
  // the bend at the paint line and the upright strake round the whole counter. parts/exterior-shell/r9-frozen/README.md
  const upright=.037, poopPaintZ=x=>deckSide('C',x)+3.8+1.6*Math.max(0,(x-782)/94)**1.4;
  const COUNTER_UPRIGHT=true; // false: the plating under the paint line aft of X 851 stays on Plate III
  // The end stays at the registered length. The outline below the paint line is stretched aft from the post to meet the strake.
  const endZ=deckSide('B',882.75), paintEndZ=poopPaintZ(882.62), paintEndX=882.75-(endZ-paintEndZ)*upright;
  const stretch=(paintEndX-851)/(sternPlateIII(paintEndZ)-851);
  const sternX = z => !COUNTER_UPRIGHT||z<60?sternPlateIII(z):z<=paintEndZ?851+(sternPlateIII(z)-851)*stretch:Math.min(882.75,paintEndX+(z-paintEndZ)*upright);
  const keelZ = x => !COUNTER_UPRIGHT||x<=851?keelPlateIII(x):x<=paintEndX?keelPlateIII(851+(x-851)/stretch):paintEndZ+(x-paintEndX)/upright;
  // table rows
  const Z = offsets.z_ft, ids = Object.keys(offsets.half_breadth_ft), step = 35.4167 / 8, N = 193, xs = i => 1 + i * step;
  const rows = [];                                // one waterline per z level
  const top = [78, 82, 86, 90];
  const deckEdgeZ = x => deckSide('B', x);
  const st = ids.map(k => ({ x: offsets.station_x_ft[k], y: offsets.half_breadth_ft[k].slice() }));
  // The table gives stations 10 to 15 one shape, which left a dent near x 580. The body plan has two more lines between station 9 and
  // the midship shape (y about 42.0 and 44.0 at z 6.2). Stations 10, 11 and 15 therefore take a share of their neighbour's narrowing.
  { const g = k => st[ids.indexOf(k)], full = g('13').y; for (const [k, n, f] of [['10', '9', .6], ['11', '9', .23], ['15', '16', .3]]) g(k).y = full.map((v, i) => v - f * (v - g(n).y[i])); }
  const levels = Z.concat(top);
  const raw = (s, k) => {
    if (k < Z.length) return s.y[k];
    const z = top[k - Z.length], y74 = s.y[Z.length - 1], e = s.x < 260 ? pl(EDGE_F, s.x) : s.x > 660 ? pl(EDGE_A, s.x) : 45.7 , ze = deckEdgeZ(s.x);
    return ze > 75 ? y74 + (e - y74) * (z - 74) / (ze - 74) : y74 + (e - y74) * Math.min(1, z - 74);
  };
  levels.forEach((z, k) => {
    if (k === 0) { rows.push(null); return; }
    const x0 = stemX(z), data = [[(x0 - 1) / step, 0, 40]];
    for (const s of st) { if (s.x < x0 + 2 || (s.x > 850 && z < 60)) continue; data.push([(s.x - 1) / step, raw(s, k), 1]); }
    if (z >= 78) for (const [x, y] of EDGE_F) if (x > 3 && x < 125) { const ze = deckEdgeZ(x), y74 = null; if (Math.abs(ze - z) < 2.1) data.push([(x - 1) / step, y + (z - ze) * .5 * Math.min(1, 40 / Math.max(20, x)), 1]); }
    if (z < 60) data.push([N - 1, z < 24 ? .2 : .45, 6]);
    rows.push(smooth(N, data, i => { const x = xs(i); return z > 13 && x > 350 && x < 480 ? 3 : x > 795 ? .15 : 2; }));
    const r = rows[k]; for (let i = 0; i < N; i++) { r[i] = Math.max(0, r[i]); if (xs(i) > 356 && xs(i) < 480 && z > 12) r[i] = raw(st.find(s => s.x === 426), k); }
  });
  // fair vertically, on fine z levels
  const dz = .5, NZ = 181, col = [];
  for (let i = 0; i < N; i++) {
    const zk = keelZ(xs(i)), X = [], Y = [];
    levels.forEach((z, k) => { if (k === 0) return; const y = rows[k][i]; if (z > zk + .6) { if (!X.length) { X.push(zk); Y.push(0); } X.push(z); Y.push(y); } });
    const f = pchip(X, Y), c = new Float64Array(NZ); for (let j = 0; j < NZ; j++) c[j] = j * dz <= zk ? 0 : Math.max(0, f(j * dz)); col.push(c);
  }
  const at = (i, z) => { i = Math.min(N - 1, Math.max(0, i)); const p = Math.min(NZ - 1.001, Math.max(0, z / dz)), j = Math.floor(p), t = p - j, c = col[i]; return c[j] * (1 - t) + c[j + 1] * t; };
  const body = (x, z) => {
    if (z <= 0) return 0;
    if (x > 851) { const xe = sternX(z); if (x >= xe) return 0; const u = (x - 851) / (xe - 851); return at(N - 1, z) * pl(TAIL, 851 + u * 31.75); }
    const x0 = stemX(z); if (x <= x0) return 0;
    const p = (x - 1) / step, i = Math.floor(p), t = p - i;
    if (xs(i - 1) < x0 + .5) {                     // next to the stem: line from the true stem point to the first clear node
      let j = i + 1; while (xs(j) < x0 + step * .6) j++; const y1 = at(j, z), y2 = at(j + 1, z), X1 = xs(j) - x0, X2 = xs(j + 1) - x0;
      if (x > xs(j)) return y1 + (y2 - y1) * (x - xs(j)) / step;
      const u = x - x0, b = (y2 / X2 - y1 / X1) / (X2 - X1), a = y1 / X1 - b * X1; return Math.max(0, a * u + b * u * u);
    }
    const a = at(i - 1, z), b = at(i, z), c = at(i + 1, z), d = i + 2 < N ? at(i + 2, z) : 2 * c - b;
    return Math.max(0, b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))));
  };
  // The aft perpendicular is a measured body section. Keep its breadth and
  // match the two one-sided tangents with a compact Hermite correction.
  const untapered = (x,z) => {
    const y=body(x,z), dx=x-851;
    if(z<=60 || Math.abs(dx)>=2) return y;
    const run=sternX(z)-851, r=Math.min(2,run*.12);
    if(Math.abs(dx)>=r) return y;
    const left=(at(N-1,z)-at(N-2,z))/step;
    const right=at(N-1,z)*31.75*(TAIL[1][1]-1)/(4*run);
    return Math.max(0,y+.5*(left-right)*Math.abs(dx)*(1-Math.abs(dx)/r)**2);
  };
  // Upper counter only. Plate IV and the Welch and Cherbourg silhouettes.
  // Leave the post, centre seam, lower body and the centreline lights alone.
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const flared=(x,z)=>{
    const y=untapered(x,z);
    if(x<=851 || x>=881 || z<=73.5 || y<=15)return y;
    const correction=(.16*ease((x-851)/9)+.46*ease((x-865)/9))*(1-ease((x-876)/5));
    return y-correction*ease((z-73.5)/4.5)*ease((y-15)/6);
  };
  const plated=(x,z)=>{
    if(x<=785)return flared(x,z);
    const p=poopPaintZ(x), y=flared(x,z);
    if(z<=p||x>=sternX(z))return y;
    let u=x, w=ease((x-785)/13);
    if(x>851){ if(COUNTER_UPRIGHT)u=x-upright*(z-p)*(x-851)/(paintEndX-851); else w*=1-ease((x-860)/16); }
    const q=poopPaintZ(u), foot=flared(u,q);
    return y+(Math.max(0,foot+upright*(z-q)*Math.min(1,foot/8))-y)*w;
  };
  // Knuckle of the counter .8 ft lower (+-.4) and the side straight from the paint line down to it. Welch, 2 April, and Cherbourg,
  // 10 April. Full from X 861 to 876. The fade to the rudder post is an assumption, grade D. The keel line stays. See parts/exterior-shell/r9b-frozen/README.md
  const KNUCKLE_DROP=.8, SIDE=6, REACH=.65, STRAIGHT=.6, side=new Map();
  // Per station: paint line, breadth there, fade, slope of the side. The side is read over 6 ft, less where the keel line comes up.
  // STRAIGHT: share of the old bulge of the side (up to .5 ft) that goes. All of it would put Cherbourg .3 ft too far in.
  const sideAt=x=>{
    let r=side.get(x);
    if(!r){
      const p=poopPaintZ(x), top=plated(x,p), d=Math.min(SIDE,REACH*(p-keelZ(x)));
      r=[p,top,ease((x-851)/10)*(1-ease((x-876)/5)),(top-plated(x,p-d))/d];
      if(side.size>5e4)side.clear();
      side.set(x,r);
    }
    return r;
  };
  const hb=(x,z)=>{
    if(!KNUCKLE_DROP||x<=851||x>=881)return plated(x,z);
    const y=plated(x,z), [p,top,w,slope]=sideAt(x);
    if(z>=p||y<=0)return y;
    const low=plated(x,Math.min(p,z+KNUCKLE_DROP*w*ease(y/8)));
    const line=top-slope*(p-z);
    return y+(Math.min(line+(1-STRAIGHT)*Math.max(0,y-line),low)-y)*w;
  };
  const bulkheads = datum.bulkheads.map(b => ({ ...b, x_ft: b.x_ft + X_BULKHEAD_SHIFT, steps: b.steps && b.steps.map(s => ({ ...s, x_ft: s.x_ft + X_BULKHEAD_SHIFT })) }));
  return { deckSide, deckZ, camber, sheer, stemX, keelZ, sternX, hb, poopPaintZ, bulkheads, datum, levels, st, raw, AP: 851, LOA: 882.75 };
}
