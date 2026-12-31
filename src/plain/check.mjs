// SPDX-License-Identifier: GPL-3.0-or-later
// Walk test of one or more plain decks with the viewer's own physics. Doors stand open, as in the viewer's route test.
//   tools/bk --run node --experimental-strip-types src/plain/check.mjs E ...      writes parts/plain/check/<deck>.json
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import {reviewed,opening} from './probe-names.mjs'
import { ROOT, S, KEY, DROP } from './rooms.mjs'; import { build, middle } from './gen.mjs'; import { grid, NEED } from './grid.mjs';
process.chdir(ROOT + 'viewer'); const { World, collider, ship, height, radius } = await import(pathToFileURL(ROOT + 'viewer/physics.ts')); const req = createRequire(ROOT + 'viewer/world.ts'), { GLTFLoader } = await import(pathToFileURL(ROOT + 'viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js')), T = await import(pathToFileURL(ROOT + 'viewer/node_modules/three/build/three.module.js'));
const FT = .3048, load = async f => { const b = readFileSync(f); return (await new GLTFLoader().register(() => ({name:'collisionOnly',loadMaterial:()=>Promise.resolve(new T.MeshBasicMaterial())})).parseAsync(Uint8Array.from(b).buffer, '')).scene; };
const stairMod = await import('./stairs.mjs').catch(() => null), plan = stairMod?.plan();
const joined=process.env.JOINED?await (await import('./join-model.mjs')).joinedModel():null
for (const D of process.argv.slice(2)) { const t0 = Date.now(), B = build(D, plan); stairMod?.draw(D, B, plan); const { R } = B, { pts, sp, segs } = R, tag = { O: 'orlop', T: 'tank', BOAT: 'boat' }[D] || D, world = new World();
  if(!process.env.JOINED)for (const f of readdirSync(ROOT + 'export/plain').filter(f => f.endsWith(`-${tag}-collision.glb`))) world.solids.add(collider(await load(ROOT + 'export/plain/' + f)));
  if(D==='A'){
    if(!process.env.JOINED)world.solids.add(collider(await load(ROOT+'export/adeck/adeck-corridor-collision.glb')))
    // The detailed zone supplies this stretch of walkable corridor.
    R.clear=R.clear.filter(h=>h[0]!==340||h[1]!==412)
    plan.landings.A.push([342,13.25])
  }
  let extra
  if(process.env.JOINED){
    joined.requireDeck(tag)
    const hull=joined.solid
    world.solids.add(hull)
    const {obstacles}=await import('./obstacles.mjs')
    extra=near=>obstacles(hull.geometry,B.zf,near,D==='T')
    console.log(D,joined.files.length,'joined collision files')
    world.joinedFiles=joined.files
  }else { const g = new T.Group(); for (const h of R.BH) { const B0 = (a, b, z0, z1) => { if (b - a < .02) return; const m = new T.Mesh(new T.BoxGeometry(.004, (z1 - z0) * FT, (b - a) * FT)); m.position.copy(ship([h.x * FT, (a + b) / 2 * FT, (z0 + z1) / 2 * FT])); g.add(m); }, z = B.zf(h.x, 0), z1 = B.zu(h.x, 0); let y = Math.max(-47, h.y0); for (const d of R.bhDoors.filter(d => Math.abs(d.x - h.x) < .1 && d.y0 > h.y0 - 1 && d.y1 < h.y1 + 1).sort((a, b) => a.y0 - b.y0)) { B0(y, d.y0, z - .3, z1); B0(d.y0, d.y1, z + 6.5, z1); y = d.y1; } B0(y, Math.min(47, h.y1), z - .3, z1); } if (g.children.length) world.solids.add(collider(g)); }
  // leaves in the open pose
  const M = new T.Group(), leaves = []; for (const z of B.Z.values()) for (const n of z.nodes) if (n.extras.door) { const w = n.extras.width / FT, a = n.rotZ + n.extras.swing * Math.PI / 180, p = n.at, q = [p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]; leaves.push([p, q]); const g = new T.BoxGeometry(w * FT - .02, 1.95, .043), m = new T.Mesh(g); m.position.copy(ship([(p[0] + q[0]) / 2 * FT, (p[1] + q[1]) / 2 * FT, p[2] * FT + 1])); m.rotation.y = a; M.add(m); } if (leaves.length) world.solids.add(collider(M));
  // Local corridor checks do not prove access through a sealed house door.
  if(process.env.LOCAL){
    for(const r of sp)if(['A-6','BOAT-survey3'].includes(r.id))R.seeds.push(r.i)
  }
  // The hull closes the watertight door at X 144. The walk starts in the largest passage, which was T-u347 abaft it.
  // Since T-14 and T-u437 are one room, that is the largest, so T-u347 is named here as a second start.
  if(D==='T')for(const r of sp)if(r.id==='T-u347')R.seeds.push(r.i)
  // Upper landings of the external ladders in hull/fore.mjs, one foot clear.
  if(extra&&['A','BOAT'].includes(D))for(const y of [-33.3,33.3])plan.landings[D].push([D==='A'?196.5:207.9,y])
  const g=grid(B,plan,D,extra)
  const {st,X0,Y0,W,H,dist,room,ok,xy,best,from,q,target,probeDist}=g
  const access=D==='C'&&extra?(await import('./c-access.mjs')).access(sp,g):null
  if(access)writeFileSync(ROOT+(process.env.PLAIN_SKIN?'parts/plain/skin-0500/':process.env.PLAIN_STERN?'parts/plain/stern-0300/':'parts/plain/check/')+'C-classes.json',JSON.stringify(access.report,null,1))
  if(process.env.DIAG){
    for(const s of segs)if(s.skin)for(const o of s.ops){
      const a=pts[s.p],b=pts[s.q],t=(o.t0+o.t1)/2/s.len,x=a[0]+t*(b[0]-a[0]),y=a[1]+t*(b[1]-a[1])
      const i=Math.floor((y-Y0)/st)*W+Math.floor((x-X0)/st)
      console.log('threshold',x.toFixed(2),y.toFixed(2),dist[i].toFixed(2),from[i],sp[s.l].id,sp[s.r].id)
    }
    for(const i of q)if(from[i]===-1)console.log('start',xy(i),sp[room[i]].id)
  }
  if (process.env.WHY) { for (const s of segs) for (const o of s.ops.length ? s.ops : s.type === 'open' ? [{ t0: 0, t1: s.len, kind: 'open' }] : []) { const a = target[s.l] >= 0, b = target[s.r] >= 0; if (a !== b && R.walk(sp[s.l]) && R.walk(sp[s.r])) { const t = (o.t0 + o.t1) / 2 / s.len, p = pts[s.p], z = pts[s.q]; console.log('blocked', o.kind, sp[s.l].id, sp[s.r].id, sp[s.l].name.slice(0, 20), '|', sp[s.r].name.slice(0, 20), (p[0] + (z[0] - p[0]) * t).toFixed(1), (p[1] + (z[1] - p[1]) * t).toFixed(1), 'w', (o.t1 - o.t0).toFixed(1)); } } }
  if (process.env.AT) { const [x, y] = process.env.AT.split(',').map(Number); for (let j = Math.floor((y - 5 - Y0) / st); j < (y + 5 - Y0) / st; j++) { let l = ''; for (let i = Math.floor((x - 9 - X0) / st); i < (x + 9 - X0) / st; i++) { const k = j * W + i; l += room[k] < 0 ? '?' : dist[k] < .1 ? '#' : dist[k] <= NEED ? '-' : from[k] === -2 ? 'o' : '.'; } console.log(l); } }
  if (process.env.WHY === '2') continue;
  const fails = [], walked = []; let ticks = 0; const clearLine = (a, b) => { const [x0, y0] = xy(a), [x1, y1] = xy(b), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .12); for (let k = 0; k <= n; k++) { const i = Math.floor((y0 + (y1 - y0) * k / n - Y0) / st) * W + Math.floor((x0 + (x1 - x0) * k / n - X0) / st); if (!ok(i)) return false; } return true; };
  const foot = i => { const [x, y] = xy(i); return ship([x * FT, y * FT, B.zf(x, y) * FT]); };
  for (const r of sp) { if (!R.walk(r) || !r.rings || (r.cat === 'stair')) continue; const {from,target}=access?access.paths[access.report[r.id].name]:g; const base = { id: r.id, name: r.name, ft2: +r.A.toFixed(0), at: [(r.bb[0] + r.bb[1]) / 2, (r.bb[2] + r.bb[3]) / 2].map(v => +v.toFixed(1)) }; if (target[r.i] < 0) { fails.push({ ...base, why: best[r.i] < 0 ? 'too narrow to stand in' : 'no way in' }); continue; }
    // way back to the next room, and at least 6 ft further
    const w = [target[r.i]]; let out = 0; while (from[w.at(-1)] >= 0) { w.push(from[w.at(-1)]); if (room[w.at(-1)] !== r.i) out++; if (out > 24 && !(access&&/^C-(148|138|132|5[0-7])$/.test(r.id))) break; } w.reverse(); const way = [w[0]]; for (let k = 0; k < w.length - 1;) { let j = w.length - 1; while (j > k + 1 && !clearLine(w[k], w[j])) j = j - k > 40 ? k + Math.floor((j - k) * .7) : j - 1; way.push(w[j]); k = j; }
    let issue = ''; world.teleport(foot(way[0])); for (const p of way.slice(1)) { const end = foot(p); let lim = Math.ceil(world.feet.distanceTo(end) * 75) + 150; while (lim-- > 0) { const d = end.clone().sub(world.feet).setY(0); if (d.length() < .03) break; const c = ticks%4===0 ? world.clearance(world.feet) : Infinity; if (c < height) { issue = 'headroom ' + c.toFixed(2) + ' m'; break; } const y = world.feet.y; world.step(d.clampLength(0, 1.6 / 60), 1 / 60); ticks++; if (!world.grounded || y - world.feet.y > .2) { issue = 'lost the floor'; break; } } if (lim < 0) issue = 'stuck'; if (issue) break; } if (issue) fails.push({ ...base, why: issue, near: [world.feet.x / FT, -world.feet.z / FT].map(v => +v.toFixed(1)) }); else walked.push(r.id); }
  // ---- floor and headroom at every foot of every room
  const reviewedSamples={}
  const count=name=>reviewedSamples[name]=(reviewedSamples[name]||0)+1
  let points = 0; const gaps = [], low = []; for (let j = 1; j < H; j += 4) for (let i = 1; i < W; i += 4) { const k = j * W + i; if (probeDist[k] < .35 || room[k] < 0 || sp[room[k]].cat === 'stair') continue; const [x, y] = xy(k), z = D==='T' && ((x>=514.75&&x<516&&Math.abs(y-9.05)<=1.5)||(x>585&&x<=586.25&&Math.abs(y-5.65)<=1.5)) ? 5.875 : B.zf(x, y), p = ship([x * FT, y * FT, z * FT]); points++; const f = world.floor(p, .3, .4); const id=sp[room[k]].id
    const sample=[id,+x.toFixed(1),+y.toFixed(1)]
    if(Math.abs(f-p.y)>.02){
      const known=joined&&D==='C'&&reviewed(id,x,y,'floor',f-p.y)
      if(known)count(known.part)
      else gaps.push(sample)
      continue
    }
    p.y=f
    const c=world.clearance(p)
    if(c<height){
      const known=joined&&D==='C'&&reviewed(id,x,y,'low',c)
      if(known)count(known.part)
      else low.push([...sample,+c.toFixed(2)])
    }else if(c>9&&!sp[room[k]].open&&!['boat','tank'].includes(KEY[D])){
      const name=opening(R.up,x,y)
      if(name)count(name)
      else if(!B.holesC.some(h=>x>h[0]&&x<h[1]&&y>h[2]&&y<h[3]))low.push([...sample,+c.toFixed(2)])
    }
  }
  // ---- nothing may come through the ship's side
  let poke = 0, worst = 0, wat = null; for (const z of B.Z.values()) for (const b of Object.values(z.full)) for (let k = 0; k < b.p.length; k += 3) { const [x, y, zz] = [b.p[k], b.p[k + 1], b.p[k + 2]], o = Math.abs(y) - S.hb(x, zz); if (o > .02 && zz < S.deckSide('B', x) - .2) { poke++; if (o > worst) { worst = o; wat = [x, y, zz].map(v => +v.toFixed(1)); } } }
  const res = { deck: D, reviewedSamples, joinedFiles:world.joinedFiles, spaces: sp.filter(r => R.walk(r) && r.rings && r.cat !== 'stair').length, walked: walked.length, fails, points, gaps: gaps.length, gapList: gaps, low: low.length, lowList: low, throughShell: poke, worst: +worst.toFixed(2), at: wat, ticks, seconds: (Date.now() - t0) / 1e3 }; writeFileSync(`${ROOT}parts/plain/${process.env.PLAIN_SKIN?"skin-0500":process.env.PLAIN_STERN?"stern-0300":process.env.PLAIN_LOWER?"lower-test":"check"}/${process.env.LOCAL?"local-":process.env.JOINED?"joined-":""}${D}.json`, JSON.stringify(res, null, 1));
  const why = {}; for (const f of fails) (why[f.why.split(' m')[0]] ||= []).push(f.id + '@' + (f.near || f.at).join('/')); console.log(D, 'spaces', res.spaces, 'walked', res.walked, 'floor points', points, 'gaps', gaps.length, JSON.stringify(gaps.slice(0, 5)), 'low', low.length, JSON.stringify(low.slice(0, 5)), 'through side', poke, worst.toFixed(2), JSON.stringify(wat), 'ticks', ticks, res.seconds + ' s'); for (const k in why) console.log('  ', k, why[k].length, why[k].slice(0, 14).join(' ')); }
