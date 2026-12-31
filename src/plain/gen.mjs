// SPDX-License-Identifier: GPL-3.0-or-later
import {metadata,output} from './variant.mjs'
// Plain rooms for whole decks: walls, doors, floors, ceilings, skirting, lamps. Writes export/plain/plain-S<n>-<deck>-{full,light,collision}.glb and parts/plain/zones-<deck>.json
//   node src/plain/gen.mjs E [F ...]        then node src/plain/manifest.mjs
import {PLATES,EBS,edgeY,deckHoles,hullY} from '../hull/model.mjs'
import { writeFileSync, existsSync, readFileSync } from 'node:fs'; import { ShapeUtils, Vector2 } from '../../viewer/node_modules/three/build/three.module.js';
import { rooms, S, OP, J, ROOT, KEY, BX, sec, DH, WT, DROP } from './rooms.mjs'; import { NOWELL } from './flights.mjs'; import { tall } from './seen.mjs'; import { Buf, glb } from './glbc.mjs';
export const MATS = { plain: { doubleSided: false, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: .75 } }, lamp: { pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: .4 }, emissiveFactor: [1, .82, .55] }, collision: { doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [1, 0, 1, 1] } } };
// ---- colours by class and use. White enamel, darker dado and red-brown floor of the 3rd class: records/below-third-class.json. The rest is D
const C = { white: 0xe9e6da, cream: 0xe2dbc6, dado3: 0x9b8a70, crew: 0xdcd9cc, lito: 0x8b857a, steel: 0xb9b8b0, ceil: 0xece9df, skirt: 0x5a3b26, skirtW: 0xd8d4c6, carpet: 0x5c3a35, lino1: 0xa9614a, lino2: 0x86624a, red3: 0x7c4636, comp: 0x7a4a3c, tile: 0xcfcdc4, quarry: 0x8d4a35, deckW: 0xa98f68, plate: 0x6f706c, door1: 0xe4e0d2, door2: 0x6e4527, door3: 0x8f6a45, bunker: 0x3b3936 };
export function finish(r) { const n = (r.name || '') + ' ' + r.kind, wet = /lavat|bath|\bwc\b|shower|wash place|urinal/i.test(n), work = /store|galley|kitchen|pantry|bakery|baker's shop|butcher|scullery|larder|potato|ash|engine|boiler|fan|workshop|bunker|hold|mail|post|locker|condenser|dynamo|pump|tunnel|tank|cargo|chain|motor|machin|drying|oil|refriger/i.test(n), c = r.cls;
  if (/bunker/i.test(n)) return { wall: C.bunker, floor: C.bunker, ceil: C.steel, skirt: null, lining: .12 };
  if (wet) return { wall: C.white, floor: C.tile, ceil: C.ceil, skirt: C.tile, lining: .35 };
  if (work && !/cabin|clerk|steward/i.test(n)) return { wall: /galley|kitchen|pantry|bakery|butcher|larder|scullery/i.test(n) ? C.white : C.steel, floor: /galley|kitchen|pantry|bakery|butcher|larder|scullery/i.test(n) ? C.quarry : C.plate, ceil: C.steel, skirt: null, lining: .12 };
  if (c === 1) return { wall: C.white, floor: r.kind === 'cabin' ? C.carpet : C.lino1, ceil: C.ceil, skirt: C.skirtW, lining: .7 };
  if (c === 2) return { wall: C.white, floor: r.kind === 'cabin' ? C.lino2 : C.lino1, ceil: C.ceil, skirt: C.skirt, lining: .6 };
  if (c === 3) return { wall: C.white, dado: C.dado3, floor: C.red3, ceil: C.ceil, skirt: C.skirt, lining: .35 };
  return { wall: C.crew, floor: C.lito, ceil: C.crew, skirt: C.skirt, lining: .35 }; }
// ---- shared parts
const DOORS = {}; function doorMesh(w, col, paint='') { const k = w + '/' + col+paint; if (DOORS[k]) return DOORS[k]; const M = new Buf(), a = .05, b = w - .05, z1 = DH - .06, t = .07; if(paint){
    const split=paint==='aft'?3.72:.06
    if(split>.06)M.box(a,b,-t,t,.06,split,0x76513b)
    M.box(a,b,-t,t,split,z1,C.white)
    for(const s of [-1,1])M.box(b-.32,b-.16,s>0?t:-t-.16,s>0?t+.16:-t,3.15,3.31,0xb08a3c)
    return DOORS[k]=M
  }
  M.box(a, b, -t, t, .06, z1, col); const dark = ((col >> 1) & 0x7f7f7f) + ((col >> 2) & 0x3f3f3f); for (const s of [-1, 1]) for (const [p, q] of [[.55, 2.6], [3.1, 5.9]]) { const y = s * (t + .003), P = [[a + .4, y, p], [b - .4, y, p], [b - .4, y, q], [a + .4, y, q]]; M.quad(s > 0 ? P.reverse() : P, dark); } for (const s of [-1, 1]) M.box(b - .32, b - .16, s > 0 ? t : -t - .16, s > 0 ? t + .16 : -t, 3.15, 3.31, 0xb08a3c); return DOORS[k] = M; }
const LAMP = (() => { const M = new Buf(); M.cyl(2, -.22, 0, 0, 0, .3, 10, 0xfff1d0); return M; })(), PLATE = (() => { const M = new Buf(); M.cyl(2, -.05, .02, 0, 0, .42, 10, 0xb08a3c); return M; })();
const clip = (P, ax, v, sg) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = sg * (a[ax] - v), db = sg * (b[ax] - v); if (da >= 0) o.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); o.push(a.map((v,k)=>v+(b[k]-v)*t)); } } return o; };
const areaP = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const XC = [...BX.slice(1, -1), ...Array.from({ length: 44 }, (_, i) => i * 20 + 10), 837, 840, 843, 845, 847, 849, 851, 853, 856].filter((x, i, a) => i < 7 || !BX.some(b => Math.abs(b - x) < 4)).sort((a, b) => a - b), YC = [-34.5, -23, -11.5, 0, 11.5, 23, 34.5];
const bbx = P => [Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))];
export function minusRect(list, h) { const out = []; for (let P of list) { const b = bbx(P); if (b[1] <= h[0] || b[0] >= h[1] || b[3] <= h[2] || b[2] >= h[3]) { out.push(P); continue; } for (const [ax, v, sg] of [[0, h[0], 1], [0, h[1], -1], [1, h[2], 1], [1, h[3], -1]]) { const o = clip(P, ax, v, -sg); if (o.length > 2 && Math.abs(areaP(o)) > .002) out.push(o); P = clip(P, ax, v, sg); if (P.length < 3) break; } } return out; }
// Each hull opening is divided at the vertices of its outline. Clip
// each piece against the lower and upper line in that interval.
const voids=Object.fromEntries(['boat','A','B','C','D','E','F','G','orlop'].map(d=>[d,deckHoles(d).filter(h=>!/^plain-well|^stair|^lift|^spiral/.test(h.id))]))
const overheadCuts=Object.fromEntries(['E','orlop'].map(d=>[d,OP.filter(o=>o.deck===d&&/^(spiral-|stair-1st-F-E)/.test(o.id)).map(o=>[...o.x_ft,...o.y_ft])]))
const lower=(h,x)=>h.f0?h.f0(x):h.b0, upper=(h,x)=>h.f1?h.f1(x):h.b1
// The private stair join uses the same rounded polygons as the hull.
const curves={}
if(process.env.PLAIN_STAIRS==='dog'){
  for(const h of J('parts/hull/next-0700/records/openings.json').openings){
    if(!/^stair-aft-1st-(A|boat)$/.test(h.id))continue
    const poly=h.poly_ft
    const bounds=x=>{
      const ys=[]
      poly.forEach(([a,b],i)=>{
        const [c,d]=poly[(i+1)%poly.length]
        if(x>=Math.min(a,c)&&x<=Math.max(a,c)&&a!==c)ys.push(b+(x-a)*(d-b)/(c-a))
      })
      return [Math.min(...ys),Math.max(...ys)]
    }
    const cut={poly,x0:h.x_ft[0],x1:h.x_ft[1],f0:x=>bounds(x)[0],f1:x=>bounds(x)[1]}
    curves[h.deck]=[cut]
    voids[h.deck].push(cut)
  }
}
function subtractVoids(list,d,shapes=voids[d]||[]){
  for(const r of overheadCuts[d]||[])list=minusRect(list,r)
  for(const h of shapes){
    const xs=[...new Set(h.poly.map(p=>p[0]))].sort((a,b)=>a-b)
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i]
      if(b-a<1e-6)continue
      list=list.flatMap(P=>{
        const [l,r,c,e]=bbx(P)
        if(r<=a||l>=b)return [P]
        const M=clip(clip(P,0,a,1),0,b,-1)
        const outside=(fn,sign)=>{
          const u=fn(h,a),v=fn(h,b),line=x=>u+(x-a)*(v-u)/(b-a)
          return clip(M.map(([x,y])=>[x,y-line(x)]),1,0,sign).map(([x,y])=>[x,y+line(x)])
        }
        if(e<=Math.min(lower(h,a),lower(h,b))||c>=Math.max(upper(h,a),upper(h,b)))return [P]
        return [clip(P,0,a,-1),clip(P,0,b,1),outside(lower,-1),outside(upper,1)].filter(Q=>Q.length>=3&&Math.abs(areaP(Q))>1e-8)
      })
    }
  }
  return list
}
// A ceiling needs plating above. Retain the tapered second class projection
// over the after well, using the same break points as hull/model.mjs.
function overhead(P,up){
  const [l,r]=bbx(P),out=[]
  for(const [x0,x1] of PLATES[up]){
    if(l>=x1||r<=x0)continue
    const cuts=[x0,...(up==='B'?[721,721.02]:up==='A'?[686,686.02,692,692.02,704,704.02]:[]).filter(x=>x>x0&&x<x1),x1]
    for(let i=1;i<cuts.length;i++){
      const a=Math.max(l,cuts[i-1]),b=Math.min(r,cuts[i])
      if(b<=a)continue
      let Q=clip(clip(P,0,a,1),0,b,-1)
      if(up==='B'&&a>=721||up==='A'||up==='boat'){
        const v=edgeY(up,a),m=(edgeY(up,b)-v)/(b-a),edge=x=>v+(x-a)*m
        for(const sign of [-1,1])Q=clip(Q.map(([x,y])=>[x,sign*y-edge(x)]),1,0,-1).map(([x,y])=>[x,sign*(y+edge(x))])
      }
      if(Q.length>=3&&Math.abs(areaP(Q))>1e-8)out.push(Q)
    }
  }
  return out
}
const covered=(up,x,y)=>!(overheadCuts[up]||[]).some(([a,b,c,d])=>x>a-.35&&x<b+.35&&y>c-.35&&y<d+.35)&&!voids[up].some(h=>x>h.x0&&x<h.x1&&y>lower(h,x)&&y<upper(h,x))&&PLATES[up].some(([a,b])=>x>=a&&x<=b)&&Math.abs(y)<=edgeY(up,x)
// The lounge roof has sloping bay returns. Split at each recorded station,
// then clip in coordinates relative to the actual edge of the bay.
function roofFloor(list){
  const poly=OP.find(o=>o.id==='raised-roof-lounge-boat').poly_ft
  const xs=[...new Set(poly.map(p=>p[0]))].sort((a,b)=>a-b)
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i]
    const edge=x=>Math.max(...poly.filter(p=>p[0]===x).map(p=>p[1]))
    const y0=edge(a),m=(edge(b)-y0)/(b-a),y=x=>y0+m*(x-a)
    list=list.flatMap(P=>{
      const [l,r]=bbx(P)
      if(r<=a||l>=b)return [P]
      const M=clip(clip(P,0,a,1),0,b,-1)
      const outside=sign=>clip(M.map(([x,v])=>[x,sign*v-y(x)]),1,0,1).map(([x,v])=>[x,sign*(v+y(x))])
      return [clip(P,0,a,-1),clip(P,0,b,1),outside(1),outside(-1)].filter(Q=>Q.length>=3&&Math.abs(areaP(Q))>1e-8)
    })
  }
  return list
}
// Clip against a circumscribed 48-gon so the mast clears every chord.
const mast=OP.find(o=>o.id==='foremast-B')
function cutMast(P){
  const {x_ft:x,y_ft:y,radius_ft:r}=mast,b=bbx(P)
  if(b[1]<x-r-.01||b[0]>x+r+.01||b[3]<y-r-.01||b[2]>y+r+.01)return [P]
  const out=[]
  for(let i=0;i<48&&P.length>=3;i++){
    const a=2*Math.PI*i/48,dx=Math.cos(a),dy=Math.sin(a)
    const d=p=>(p[0]-x)*dx+(p[1]-y)*dy-r-.0001
    const inside=[],outside=[]
    P.forEach((p,j)=>{
      const q=P[(j+1)%P.length],u=d(p),v=d(q)
      if(u<=0)inside.push(p)
      if(u>=0)outside.push(p)
      if(u*v<0){
        const t=u/(u-v),m=p.map((k,l)=>k+t*(q[l]-k))
        inside.push(m)
        outside.push(m)
      }
    })
    if(outside.length>2&&Math.abs(areaP(outside))>1e-7)out.push(outside)
    P=inside
  }
  return out
}
function cells(P) { let L = [P]; const cut = (ax, vs) => { const b = bbx(P), o = []; const v = vs.filter(v => v > b[2 * ax] && v < b[2 * ax + 1]); if (!v.length) return; for (const Q of L) { let R = Q; for (const c of v) { const a = clip(R, ax, c, -1); if (a.length > 2 && Math.abs(areaP(a)) > .002) o.push(a); R = clip(R, ax, c, 1); if (R.length < 3) break; } if (R.length > 2 && Math.abs(areaP(R)) > .002) o.push(R); } L = o; }; cut(0, XC); cut(1, YC); return L; }
// ---- wells in the deck: from openings.json plus the plain stairs
export const wells = key => OP.filter(o => o.deck === key && o.owner !== 'plain' && ['stairwell', 'liftwell'].includes(o.kind) && !NOWELL.has(o.id) && !/^spiral|^stair-1st-F-E/.test(o.id)).map(o => { const P = o.poly_ft || [[o.x_ft[0], o.y_ft[0]], [o.x_ft[1], o.y_ft[1]]]; return { id: o.id, r: bbx(P) }; });
export function build(D, stair) {
  const R = rooms(D), { pts, sp, segs, key, up } = R, Z = new Map(), zf = (x, y) => S.deckZ(key, x, y), zu = (x, y) => tall(D, x) ? S.deckZ('F', x, y) - DROP : up ? S.deckZ(up, x, y) - DROP : zf(x, y) + (x<308.3?7.7:x<503?9:8.2);
  const zone = x => { const i = Math.min(7, Math.max(0, sec(x))); if (!Z.has(i)) Z.set(i, { i, full: {}, light: {}, coll: new Buf(), nodes: [], lamps: [], spaces: [] }); return Z.get(i); };
  // nothing of the plain layer may come through the ship's side
  const below = !['BOAT', 'A', 'B'].includes(D), inHull = p => {
    if(p[0]>=799){
      const [x,y,z]=p
      // The narrow return below the counter turns sharply at Z60.
      const turn=Math.min(1,Math.max(0,(x-842)/3))*Math.min(1,Math.max(0,62-z))
      let limit=hullY(x,z)-.08-.32*turn
      // At X871.70 the counter collision chord lies .081 ft inside hullY.
      if(D==='C'&&x>=860&&z>zf(x,y)+.1)limit-=.17*Math.min(1,(x-860)/5)
      // Hull r9: the counter corner moved aft to X 874.9 and the light plating cuts .16 ft further inside the curve there.
      if(D==='C'&&x>=868&&z>zf(x,y)+.1)limit-=.2*Math.min(1,(x-868)/3)
      if(D==='C'&&x>=850&&z<zf(x,y)+.1)limit=Math.min(limit,edgeY('C',x)-.06)
      return [x,Math.sign(y)*Math.min(Math.abs(y),Math.max(0,limit)),z]
    }
    if (Math.abs(p[1]) < 1) { const h = Math.max(0, R.hb(p[0], p[2])); return Math.abs(p[1]) > h ? [p[0], Math.sign(p[1]) * h, p[2]] : p; } // Two walls that end at the side where the flat plates cut inside the curve: C-28 to C-36 and C-u82 to C-390 (skin gate). The lining at .28 ft covers their ends.
    const thin = D === 'C' && (Math.abs(p[0] - 117.83) < .3 ? .1 : Math.abs(p[0] - 784.2) < .3 ? .04 : 0); const h = R.hb(p[0], p[2]) - .015 - thin; return Math.abs(p[1]) > h && p[2] < S.deckSide('B', p[0]) ? [p[0], Math.sign(p[1]) * Math.max(0, h), p[2]] : p; };
  const dog=process.env.PLAIN_STAIRS==='dog'
  const walls=[...R.clear]
  if(dog&&['BOAT','A','B','C','D','E','F'].includes(D)){
    walls.push([642.3,655.4,-9.6,9.8],[655.4,657,-3.85,3.85])
    if(D==='A')walls.push([655.4,660,-10.25,10.25])
    if(['B','C','D','E','F'].includes(D))walls.push([720.2,733.4,-9.2,9.6])
  }
  const G = (z, lod, g) => z[lod][g] ||= new Buf(); const put = (x, g, P, col, o = {}) => {
    // C aft of X 868: the counter lining below replaces the old lining and ceiling in view. Their collision stays.
    if (o.stern) { const z = zone(x); G(z, 'full', g).quad(P, col); if (!o.fine) G(z, 'light', g).quad(P, col); return; }
    if (D === 'C' && (g === 'side' || g === 'ceil') && !o.aft && P.some(p => p[0] > 868)) { const A = clip(P, 0, 868, -1), B = clip(P, 0, 868, 1); if (A.length >= 3) put(x, g, A, col, { ...o, aft: 1 }); if (B.length >= 3) put(x, g, B, col, { ...o, aft: 1, collOnly: 1 }); return; }
    // Clip only plain wall faces inside a reserved room. Preserve vertical
    // polygons, including door jambs, without cutting stair guards or floors.
    if((g==='wall'||dog&&g==='skirt')&&!o.enclosure)for(let i=o.nextCut||0;i<walls.length;i++){
      const [a,b,c,d]=walls[i]
      if(P.every(p=>p[0]<=a)||P.every(p=>p[0]>=b)||P.every(p=>p[1]<=c)||P.every(p=>p[1]>=d))continue
      for(const [ax,v,sg] of [[0,a,1],[0,b,-1],[1,c,1],[1,d,-1]]){
        if(P.every(p=>sg*(p[ax]-v)>=0))continue
        const part=clip(P,ax,v,-sg)
        if(part.length>=3)put(x,g,part,col,{...o,nextCut:i+1})
        P=clip(P,ax,v,sg)
        if(P.length<3)return
      }
      return
    }
    // PLAN-O. The switchboard and side stores start at X 639. The
    // turbine room extends to 642 below them. Never interpolate a ceiling
    // between F and the orlop across the intervening decks.
    if(D==='T'&&!o.platform&&P.some(p=>p[0]>=639)&&P.some(p=>p[0]<646)&&P.some(p=>p[2]>S.deckZ('orlop',p[0],p[1])-.35)){
      const west=clip(P,0,639,-1),east=clip(P,0,639,1)
      if(P.some(p=>p[0]<639)&&west.length>=3)put(x,g,west,col,{...o,platform:true})
      if(east.length>=3){
        const capped=east.map(([u,v,z])=>[u,v,Math.min(z,S.deckZ('orlop',u,v)-DROP-.12)])
        put(x,g,capped,col,{...o,platform:true})
      }
      return
    }
    // PLAN-G: the gallery stair and its foot occupy the top of No. 6 forward bunker.
    // Split the actual faces at the underside of G, including vertical faces.
    if(D==='T'&&!o.split&&P.some(p=>p[2]>31)&&P.some(p=>p[0]<202)&&P.some(p=>p[0]>194)){
      for(const [ax,v,sg] of [[0,194.8,1],[0,198.35,-1],[1,-13.7,1],[1,-.9,-1],[2,S.deckZ('G',196.8,-6)-.36,1]]){
        if(P.every(p=>sg*(p[ax]-v)>=0))continue
        const part=clip(P,ax,v,-sg)
        if(part.length>=3)put(x,g,part,col,{...o,split:true})
        P=clip(P,ax,v,sg)
        if(P.length<3)return
      }
      return
    }
    // The counter curves in height as well as length. Split long faces
    // near the skin so a chord cannot pass outside the moulded line.
    if(below&&P.some(p=>p[0]>=799)){
      if(D==='C')P=clip(P,0,PLATES.C.at(-1)[1]-.02,-1)
      if(P.length<3)return
      if(P.some(([u,v,z])=>Math.abs(v)>hullY(u,z)-2)){
        for(const ax of [0,2]){
          const a=Math.min(...P.map(p=>p[ax])),b=Math.max(...P.map(p=>p[ax]))
          if(b-a>(a>844||ax===2?.75:2)){
            for(const sign of [-1,1])put(x,g,clip(P,ax,(a+b)/2,sign),col,o)
            return
          }
        }
      }
    }
    const z = zone(x); if (below) P = P.map(inHull);
    // Smoking room lavatory (PLAN-B, SMOKE RM LAV): the hull builds the white outer walls at X 707.7 and at Y 14.9 aft of X 704.4.
    // The outer faces here stood .15 ft in front of them. Cut from view, collision stays.
    if (D === 'B' && !o.lav && /^(wall|skirt)/.test(g) && !o.collOnly && P.every(p => p[0] > 695 && p[0] < 708 && p[1] > 14.6 && p[1] < 24.6)) {
      const edge = P.every(p => p[1] < 14.89) ? 704.4 : 707.68, Q = clip(P, 0, edge, -1)
      if (Math.max(...P.map(p => p[0])) > edge) { if (Q.length >= 3) put(x, g, Q, col, { ...o, lav: 1, noColl: 1 }); o = { ...o, collOnly: 1 } }
    }
    if (!o.collOnly) { G(z, 'full', g).quad(P, col); if (!o.fine) G(z, 'light', g).quad(P, col); } if (!o.fine && !o.noColl) z.coll.quad(P, 0); };
  if(dog&&D==='F'){
    // The F opening has no flight below. Close it in this private join.
    for(const P of cells([[642,-9.6],[655.4,-9.6],[655.4,10],[642,10]]))
      put(649,'floor',P.map(([x,y])=>[x,y,zf(x,y)]),C.lito)
  }
  if(dog&&D==='A'){
    // Continuous enclosure. The turning passage stays on the stair side.
    for(const [a,b] of [[[642.3,-9.6],[660,-9.6]],[[660,-9.6],[660,9.8]],[[660,9.8],[642.3,9.8]],[[642.3,9.8],[642.3,-9.6]]])
      put(655,'wall',[[...a,zf(...a)],[...b,zf(...b)],[...b,zu(...b)],[...a,zu(...a)]],C.cream,{enclosure:true})
  }
  const fin = sp.map(r => r.cat === 'room' || r.cat === 'stair' ? finish(r) : r.cat === 'void' ? { wall: C.steel, floor: C.steel, ceil: C.steel, skirt: null, lining: .12 } : null);
  // ceiling height of a space at a point
  const zc = (n, x, y) => zu(x, y) - (fin[n]?.lining ?? .12);
  // ---- where the outline meets the ship's side it follows the hull, at the height that is asked for
  const outPt = new Set(), wallPt = new Set(); for (const s of segs) if (s.type === 'shell') { outPt.add(s.p); outPt.add(s.q); } const side = (x, y, z) => { const h = R.hb(x, z) - .03; return Math.sign(y) * h; };
  const at = (i, z) => { const p = pts[i]; if (!outPt.has(i) || Math.abs(p[1]) < 1.5) return p; const q = side(p[0], p[1], z(p[0], p[1])); return Math.abs(q - p[1]) < 4 || (Math.abs(q) < Math.abs(p[1]) && Math.abs(q) > .5) ? [p[0], q] : p; };
  const misfit = []; for (const i of outPt) { const p = pts[i], q = at(i, zf); if (Math.abs(q[1] - p[1]) > 2) misfit.push([+p[0].toFixed(1), +p[1].toFixed(1), +(q[1] - p[1]).toFixed(1)]); }
  const shellRing = (r, n, z) => { const o = [], m = r.length; for (let k = 0; k < m; k++) { const i = r[k], j = r[(k + 1) % m], a = at(i, z), b = at(j, z); o.push(a); const s = shellSeg.get(i < j ? i + ',' + j : j + ',' + i); if (s && Math.abs(b[0] - a[0]) > 4 && Math.abs(a[1]) > 1.5) { const c = Math.ceil(Math.abs(b[0] - a[0]) / 6); for (let t = 1; t < c; t++) { const x = a[0] + (b[0] - a[0]) * t / c, y0 = a[1] + (b[1] - a[1]) * t / c, y = side(x, y0, z(x, y0)); o.push([x, Math.abs(y - y0) < 4 || (Math.abs(y) < Math.abs(y0) && Math.abs(y) > .5) ? y : y0]); } } } return o; };
  const shellSeg = new Map(segs.filter(s => s.type === 'shell').map(s => [s.p < s.q ? s.p + ',' + s.q : s.q + ',' + s.p, s]));
  // ---- floors and ceilings
  const holesF = [...wells(key).map(w => w.r), ...(stair?.holes?.[D] || [])], holesC = up ? [...wells(up).map(w => w.r), ...(stair?.holes?.[Object.keys(KEY).find(k => KEY[k] === up)] || [])] : [];
  if(dog){
    for(const [plate,holes] of [[key,holesF],[up,holesC]])if(curves[plate]){
      for(let i=holes.length-1;i>=0;i--)if(holes[i][0]===543&&holes[i][1]===559)holes.splice(i,1)
    }
  }
  const tri = rs => { if (!rs.length) return []; const A = rs.map(r => Math.abs(areaP(r))), o = A.indexOf(Math.max(...A)), V = r => r.map(p => new Vector2(p[0], p[1])), fix = (r, ccw) => (areaP(r) > 0) === ccw ? r : r.slice().reverse(); const outer = fix(rs[o], true), holes = rs.filter((_, i) => i !== o && A[i] > .5).map(r => fix(r, false)), all = [outer, ...holes].flat(); const want = Math.abs(areaP(outer)) - holes.reduce((s, h) => s + Math.abs(areaP(h)), 0), T = ShapeUtils.triangulateShape(V(outer), holes.map(V)).map(t => { const P = t.map(i => all[i]); return areaP(P) > 0 ? P : P.reverse(); }).filter(P => areaP(P) > .001); if (Math.abs(T.reduce((s, P) => s + areaP(P), 0) - want) < .5) return T;
    // outlines that touch themselves: cut into strips instead
    const xs = [...new Set(rs.flat().map(p => +p[0].toFixed(3)))].sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > .01), o2 = []; for (let i = 0; i + 1 < xs.length; i++) { const x0 = xs[i], x1 = xs[i + 1], m = (x0 + x1) / 2, c = []; for (const r of rs) for (let k = 0; k < r.length; k++) { const a = r[k], b = r[(k + 1) % r.length]; if ((a[0] > m) !== (b[0] > m)) { const y = x => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); c.push([y(m), y(x0), y(x1)]); } } c.sort((a, b) => a[0] - b[0]); for (let k = 0; k + 1 < c.length; k += 2) { const P = [[x0, c[k][1]], [x1, c[k][2]], [x1, c[k + 1][2]], [x0, c[k + 1][1]]].filter((p, j, a) => Math.hypot(p[0] - a[(j + 1) % 4][0], p[1] - a[(j + 1) % 4][1]) > .003); if (P.length > 2 && areaP(P) > .001) o2.push(P); } } return o2; };
  // r8b: no floor of A or of the Boat Deck and no ceiling of B outside the hull's deck edge (hull r8d).
  // The hull narrows the A edge forward (EAs in super.mjs, since r9b), which edgeY in model.mjs does not know.
  const foreA=process.env.PLAIN_LATER==='1'?[[185.5,46.2],[212,47]]:[]
  if(foreA.length&&!readFileSync(ROOT+'src/hull/super.mjs','utf8').includes('EAs = [[185.5, 46.2], [212, 47], [686, 47]'))throw Error('hull A deck edge changed forward')
  // Boat Deck front: the floor ends BF ft abaft the bulwark plate, measured along the ship, so it does not show through it.
  const BF=.13
  const edgeOf=(d,x)=>d==='A'&&foreA.length&&x<212?Math.min(edgeY(d,x),46.2+.8*Math.max(0,x-185.5)/26.5):d==='boat'&&x<196?edgeY(d,x-BF):edgeY(d,x)
  const edgeCut=(d,xs)=>L=>L.flatMap(P=>{
      if(d==='A'&&bbx(P)[1]<=680&&process.env.PLAIN_LATER!=='1')return [P]
      const [b0,b1]=bbx(P),out=[],at=[-1e3,...xs,1e3]
      for(let i=0;i+1<at.length;i++){
        if(at[i+1]<=b0||at[i]>=b1||d==='boat'&&!i)continue
        const x0=Math.max(at[i],xs[0]-1),x1=Math.min(at[i+1],xs.at(-1)+1),e0=edgeOf(d,x0+.0005)-.02,m=(edgeOf(d,x1-.0005)-.02-e0)/(x1-x0)
        let Q=clip(clip(P,0,at[i],1),0,at[i+1],-1)
        for(const sg of [1,-1]){if(Q.length<3)break;Q=clip(Q.map(p=>[p[0],p[1],e0+m*(p[0]-x0)-sg*p[1]]),2,0,1).map(p=>p.slice(0,2))}
        if(Q.length>2&&Math.abs(areaP(Q))>1e-4)out.push(Q)}
      return out})
  const stepsA=[686,686.26,695.7,695.96,707.5,707.76,707.92,708.36,708.96,732.7,733.6,734.26,734.5]
  if([[685.9,47],[686.3,32],[695.6,32],[696,24.5],[707.4,24.5],[707.76,11.6],[709,10.4],[734.49,8.6]].some(([x,y])=>Math.abs(edgeY('A',x)-y)>.06))throw Error('hull A deck edge changed')
  const insideA=edgeCut('A',[...foreA.map(p=>p[0]),...stepsA]),insideBoat=edgeCut('boat',[...EBS.map(p=>p[0]<195?p[0]+BF:p[0]).filter((x,i,a)=>!i||x>a[i-1]),671,671.26])
  const lossy = []; for (const r of sp) if (r.cat === 'room' || r.cat === 'stair') { const f = fin[r.i];
    const F = tri(r.rings.map(q => shellRing(q, r.i, zf))), a = F.reduce((s, P) => s + areaP(P), 0); if (Math.abs(a - r.A) > .1 * r.A + 8) lossy.push(r.id + ' ' + a.toFixed(0) + '/' + r.A.toFixed(0));
    let L = F.flatMap(cells); const b = r.bb; for (const h of holesF) if (h[0] < b[1] && h[1] > b[0] && h[2] < b[3] && h[3] > b[2]) L = minusRect(L, h); for (const h of R.clear) if(D!=='BOAT'||h[0]<(process.env.PLAIN_READING==='1'?411.02:411)) L = minusRect(L, h);
    if(curves[key])L=subtractVoids(L,null,curves[key])
    if(D==='BOAT'&&b[1]>411&&b[0]<472)L=roofFloor(L)
    // The D-u152 polygon already follows the sloped after wall of D-179.
    const landing=process.env.PLAIN_SECOND==='1'&&r.id==='D-u152'
    if(landing)L=minusRect(L,[709,720.2,-9.2,9.6])
    if(D==='A'&&(b[1]>680.5||process.env.PLAIN_LATER==='1'))L=insideA(L)
    if(D==='BOAT'&&process.env.PLAIN_LATER==='1')L=insideBoat(L)
    // r8c: after end of the B restaurant and cafe floor, kept inside the hull r8e plating (skin gate). X 642 is the joint of S5-B and S6-B.
    if(D==='B'&&(r.id==='B-survey7'||r.id==='B-survey8'))L=L.map(P=>P.map(q=>{const m=q[0]>647.6?45.29:Math.abs(q[0]-642)<.1?45.36:99;return Math.abs(q[1])>m?[q[0],Math.sign(q[1])*m]:q}))
    // Hull r9 final: the plating wall at X 646.3 to 650 stands at |Y| 45.10. The floor ends .03 ft inside it.
    if(D==='B'&&process.env.PLAIN_LATER==='1'&&(r.id==='B-survey7'||r.id==='B-survey8'))L=L.flatMap(P=>[clip(P,0,646.2,-1),clip(clip(clip(P,0,646.2,1),1,45.07,-1),1,-45.07,1)]).filter(P=>P.length>2&&Math.abs(areaP(P))>1e-4)
    // Hull r8d: the after corners of the B entrance house (X 734.4, Y 10) have radius 1.9 ft. The wall face stands .02 ft outside the floor.
    if(D==='B'&&r.id==='B-survey1'&&process.env.PLAIN_LATER==='1')for(const sg of [1,-1])for(let k=0;k<=6;k++){
      const t=(k+.5)/7*Math.PI/2,c=Math.cos(t),q=Math.sin(t),lim=732.5*c+8.1*q+1.9*Math.cos(Math.PI/28)-.02
      L=L.map(P=>clip(P.map(p=>[p[0],p[1],p[0]*c+sg*p[1]*q]),2,lim,-1).map(p=>p.slice(0,2))).filter(P=>P.length>2&&Math.abs(areaP(P))>1e-4)}
    r.floorArea=L.reduce((a,P)=>a+areaP(P),0)
    for (const face of L){
      // Split at K and L so no triangle slopes over the engine bed discontinuity.
      const pieces=D==='T'?[516,585].reduce((list,x)=>list.flatMap(P=>P.some(p=>p[0]<x)&&P.some(p=>p[0]>x)?[clip(P,0,x,1),clip(P,0,x,-1)]:[P]),[face]):[face]
      for(const P of pieces){
        const cut=r.planked?r.planked.filter(x=>Math.abs(x)<1e3).reduce((l,x)=>l.flatMap(Q=>Q.some(p=>p[0]<x)&&Q.some(p=>p[0]>x)?[clip(Q,0,x,1),clip(Q,0,x,-1)]:[Q]),[P]):[P]
        for(const Q of cut)if(Q.length>2){
          const x=Q.reduce((sum,p)=>sum+p[0],0)/Q.length
          const planks=r.planked&&x>r.planked[0]&&x<r.planked[1]
          put(x,'floor',Q.map(([u,v])=>[u,v,zf(D==='T'?x:u,v)]),f.floor,planks?{collOnly:1}:undefined)
          // Zone S1 of the Boat Deck is only this floor, and the join takes no empty model.
          // Its visible copy lies .05 ft lower, between the hull's plating and the top of the planks.
          if(planks&&D==='BOAT'&&x<190)put(x,'floor',Q.map(([u,v])=>[u,v,zf(u,v)-.05]),f.floor,{noColl:1})
        }
      }
    } if (r.over) for (const P of L) put(P.reduce((s, p) => s + p[0], 0) / P.length, 'ceil', P.map(p => [p[0], p[1], zf(p[0], p[1]) - .35]).reverse(), C.steel);
    if ((up || D==='BOAT') && !r.open) { L = tri(r.rings.map(q => shellRing(q, r.i, (x, y) => zc(r.i, x, y)))).flatMap(cells); for (const h of holesC) if (h[0] < b[1] && h[1] > b[0] && h[2] < b[3] && h[3] > b[2]) L = minusRect(L, h); for (const h of R.clear) L = minusRect(L, h); if(up){
      // A tall tank-top space runs up to F. The orlop has no plate across it.
      if(D==='T'){
        const high=[],normal=[]
        // Split at the actual plate ends before assigning heights. At a shared
        // edge use the height on the polygon's own side of the bulkhead.
        const end=PLATES.orlop[0][1],start=PLATES.orlop[1][0]
        for(const P of L){
          for(const Q of [clip(P,0,end,-1),clip(P,0,start,1)])if(Q.length>=3&&Math.abs(areaP(Q))>1e-8)normal.push(Q)
          const Q=clip(clip(P,0,end,1),0,start,-1)
          if(Q.length>=3&&Math.abs(areaP(Q))>1e-8)high.push(Q)
        }
        for(const [pieces,deck] of [[high,'F'],[normal,up]])for(const P of subtractVoids(pieces,deck)){
          const x=P.reduce((a,p)=>a+p[0],0)/P.length
          put(x,'ceil',P.map(([u,v])=>[u,v,S.deckZ(deck,u,v)-DROP-f.lining]).reverse(),f.ceil)
        }
        L=[]
      }else L=subtractVoids(['C','B','A'].includes(D)?L.flatMap(P=>overhead(P,up)):L,up)
      if(D==='B')L=insideA(L)
    }
    if(landing)L=minusRect(L,[709,720.2,-9.2,9.6]);
    if(D==='C') L=L.flatMap(cutMast); for (const P of L) put(P.reduce((s, p) => s + p[0], 0) / P.length, 'ceil', P.map(p => [p[0], p[1], zc(r.i, p[0], p[1])]).reverse(), f.ceil); } }
  // edge between ceiling and the deck above, round each well
  // Open deck has no plain ceiling. There the hull's own plate edge closes the well
  // and a hanging edge would only take headroom from the outside stair below it.
  const outside = up ? wells(up).filter(w => /^ladder-/.test(w.id)).map(w => w.r) : [];
  const bare = (p, h) => { const r = sp[locate(sp, pts, ...p) ?? 0]; return (!!r.open || r.cat === 'out') && outside.some(q => h[0] < q[1] && h[1] > q[0] && h[2] < q[3] && h[3] > q[2]); };
  if (up) holesC.forEach((h, me) => {
    // The detailed stair supplies its own soffit, tile edge and back wall.
    if(wells(up).some(w=>/^(stair-well-|lift-shafts-)/.test(w.id)&&w.r.every((v,i)=>Math.abs(v-h[i])<.001)))return
    const n = locate(sp, pts, (h[0] + h[1]) / 2, (h[2] + h[3]) / 2) ?? 0, z = p => Math.min(zc(n, ...p), zu(...p) - .9), E = [[0, h[2], h[0], h[1], -1], [1, h[1], h[2], h[3], 1], [0, h[3], h[0], h[1], 1], [1, h[0], h[2], h[3], -1]];
    // only where no other well goes on beyond the edge
    for (const [ax, c, lo, hi, out] of E) { const pt = (t, d = 0) => ax ? [c + d, t] : [t, c + d], V = [...new Set([lo, hi, ...holesC.flatMap(q => ax ? [q[2], q[3]] : [q[0], q[1]]).filter(v => v > lo + .01 && v < hi - .01)])].sort((a, b) => a - b); for (let k = 0; k + 1 < V.length; k++) { const m = pt((V[k] + V[k + 1]) / 2, out * .05); if (holesC.some((q, i) => i !== me && m[0] > q[0] && m[0] < q[1] && m[1] > q[2] && m[1] < q[3])) continue; if (bare(pt((V[k] + V[k + 1]) / 2, out * .3), h)) continue; let a = pt(V[k]), b = pt(V[k + 1]); if ((out > 0) === !ax) [a, b] = [b, a]; put((a[0] + b[0]) / 2, 'ceil', [[...a, z(a)], [...b, z(b)], [...b, zu(...b) + DROP], [...a, zu(...a) + DROP]].reverse(), C.ceil); } } });
  // ---- walls. Both rooms share the line, each gets its own face
  const deg = new Map(); for (const s of segs) if (s.type === 'wall' || s.type === 'outer') for (const i of [s.p, s.q]) deg.set(i, (deg.get(i) || 0) + 1);
  // r8b: C-23, C-36 and C-37 end at the hull's forecastle bulkhead (X 125). The plan line at X 126.6
  // stood free in the well, 1.6 ft in front of it.
  const inWell=s=>D==='C'&&[s.l,s.r].some(i=>sp[i].id==='C-40')&&[s.l,s.r].some(i=>['C-23','C-36'].includes(sp[i].id))&&Math.min(pts[s.p][0],pts[s.q][0])>126
  // r8b: the outline of hatches 5 and 6 and the centre line between them are plan lines, not walls.
  // Hatches 2 and 3 in the open well C-40 have the same fault (titanic-s-forecastle.jpg shows the bridge front past them).
  const open=['C-375','C-u82','C-385','C-386','C-u997','C-40','C-41','C-43']
  const hatchLine=s=>D==='C'&&[s.l,s.r].every(i=>open.includes(sp[i].id))
  const h = WT / 2; for (const s of segs) { if (hatchLine(s)||inWell(s)||s.skin || (s.type !== 'wall' && s.type !== 'outer')) continue; const a = pts[s.p], b = pts[s.q], l = s.len; if (l < .05) continue; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], solid = r => !fin[r.i], L = sp[s.l], Rr = sp[s.r];
    const e0 = outPt.has(s.p) ? 0 : h - .006, e1 = outPt.has(s.q) ? 0 : h - .006;
    // position along the line at a height: ends on the ship's side follow its slope
    const A = [at(s.p, zf), at(s.p, (x, y) => zu(x, y))], B = [at(s.q, zf), at(s.q, (x, y) => zu(x, y))], P = (t, z01, o) => { const p = t <= 1e-6 && outPt.has(s.p) ? A[z01] : t >= l - 1e-6 && outPt.has(s.q) ? B[z01] : [a[0] + u[0] * t, a[1] + u[1] * t]; return [p[0] + n[0] * o, p[1] + n[1] * o]; };
    const atH = (i, f) => at(i, (x, y) => zf(x, y) + (zu(x, y) - zf(x, y)) * f); const zb = p => zf(p[0], p[1]) - .02, zt = p => zu(p[0], p[1]) - .02, H = p => zf(p[0], p[1]) + DH;
    const ops = s.ops.map(o => o.full ? { ...o, t0: o.t0 < .02 ? -e0 : o.t0, t1: o.t1 > l - .02 ? l + e1 : o.t1 } : o).sort((p, q) => p.t0 - q.t0), cuts = new Set([-e0, l + e1]); for (const o of ops) { cuts.add(Math.max(-e0, o.t0)); cuts.add(Math.min(l + e1, o.t1)); } if (Math.abs(u[0]) > .05) for (const x of XC) { const t = (x - a[0]) / u[0]; if (t > .3 && t < l - .3 && !ops.some(o => t > o.t0 - .05 && t < o.t1 + .05)) cuts.add(t); }
    const K = [...cuts].sort((p, q) => p - q);
    for (let k = 0; k + 1 < K.length; k++) { const t0 = K[k], t1 = K[k + 1]; if (t1 - t0 < .004) continue; const m = (t0 + t1) / 2, op = ops.find(o => m > o.t0 && m < o.t1), X = a[0] + u[0] * m;
      for (const sg of [1, -1]) { const r = sg > 0 ? L : Rr; if (solid(r) || R.inClear(X + n[0] * sg * .6, a[1] + u[1] * m + n[1] * sg * .6)) continue; const f = fin[r.i], F = (za, zb2, off, col, o) => { const e0 = t0 <= 1e-6 && outPt.has(s.p), e1 = t1 >= l - 1e-6 && outPt.has(s.q);
          // at the ship's side the wall follows the curve of the plating in four steps
          if ((e0 || e1) && !o?.fine) { const line = (e, i, t) => f => { const p = e ? atH(i, f) : [a[0] + u[0] * t, a[1] + u[1] * t]; return [p[0] + n[0] * sg * off, p[1] + n[1] * sg * off]; }, l0 = line(e0, s.p, t0), l1 = line(e1, s.q, t1), fr = (z, p) => (z(p) - zf(p[0], p[1])) / (zu(p[0], p[1]) - zf(p[0], p[1])), f0 = Math.max(0, fr(za, l0(0))), f1 = Math.min(1, fr(zb2, l0(1))), N = 4; for (let j = 0; j < N; j++) { const g0 = f0 + (f1 - f0) * j / N, g1 = f0 + (f1 - f0) * (j + 1) / N, V = (L, g, lo, hi) => { const p = L(g); return [...p, lo ? za(p) : hi ? zb2(p) : zf(p[0], p[1]) + (zu(p[0], p[1]) - zf(p[0], p[1])) * g]; }, Q = [V(l0, g0, !j), V(l1, g0, !j), V(l1, g1, 0, j === N - 1), V(l0, g1, 0, j === N - 1)]; put(X, 'wall', sg > 0 ? Q.reverse() : Q, col, o); } return; } const p0 = P(t0, 0, sg * off), p1 = P(t1, 0, sg * off), q0 = P(t0, 1, sg * off), q1 = P(t1, 1, sg * off), Q = [[...p0, za(p0)], [...p1, za(p1)], [...(zb2 === zt ? q1 : p1), zb2(zb2 === zt ? q1 : p1)], [...(zb2 === zt ? q0 : p0), zb2(zb2 === zt ? q0 : p0)]]; put(X, 'wall', sg > 0 ? Q.reverse() : Q, col, o); };
        if (op && !op.win) { if (!op.full) F(op.height?p=>zf(...p)+op.height:H, zt, h, f.wall); } else { if (op) { const Zo = v => p => zf(p[0], p[1]) + v, d = f.dado ? Math.min(3, op.z0) : 0; if (d) F(zb, Zo(d), h, f.dado); if (op.z0 - d > .01) F(d ? Zo(d) : zb, Zo(op.z0), h, f.wall); F(Zo(op.z1), zt, h, f.wall); } else if (f.dado) { const d = p => zf(p[0], p[1]) + 3; F(zb, d, h, f.dado); F(d, zt, h, f.wall); } else F(zb, zt, h, f.wall); if (f.skirt) { const z = p => zf(p[0], p[1]) + .36; F(zb, z, h + .05, f.skirt, { fine: 1 }); const p0 = P(t0, 0, sg * h), p1 = P(t1, 0, sg * h), q0 = P(t0, 0, sg * (h + .05)), q1 = P(t1, 0, sg * (h + .05)), T = [[...p0, z(p0)], [...p1, z(p1)], [...q1, z(q1)], [...q0, z(q0)]]; put(X, 'wall', sg > 0 ? T : T.reverse(), f.skirt, { fine: 1 }); } } }
      const cap = (t, dir, za, zz) => { const p = P(t, 0, h), q = P(t, 0, -h), c = fin[s.l]?.wall ?? fin[s.r]?.wall ?? C.white, Q = [[...p, za(p)], [...q, za(q)], [...q, zz(q)], [...p, zz(p)]]; put(X, 'wall', dir > 0 ? Q.reverse() : Q, c); };
      if (op?.win) { const c = fin[s.l]?.wall ?? fin[s.r]?.wall, p0 = P(t0, 0, h), p1 = P(t1, 0, h), q0 = P(t0, 0, -h), q1 = P(t1, 0, -h), Zo = v => p => zf(p[0], p[1]) + v, lid = v => [p0, p1, q1, q0].map(p => [...p, Zo(v)(p)]); put(X, 'wall', lid(op.z1), c); put(X, 'wall', lid(op.z0).reverse(), c); cap(t1, -1, Zo(op.z0), Zo(op.z1)); cap(t0, 1, Zo(op.z0), Zo(op.z1)); }
      else if (op?.full) ; else if (op) { const p0 = P(t0, 0, h), p1 = P(t1, 0, h), q0 = P(t0, 0, -h), q1 = P(t1, 0, -h), c = fin[s.l]?.wall ?? fin[s.r]?.wall; put(X, 'wall', [[...p0, H(p0)], [...p1, H(p1)], [...q1, H(q1)], [...q0, H(q0)]], c); }
      else { const full = t => ops.some(o => o.full && (Math.abs(o.t0 - t) < .01 || Math.abs(o.t1 - t) < .01)); if (k > 0 && ops.some(o => !o.win && Math.abs(o.t1 - t0) < .01)) cap(t0, -1, zb, full(t0) ? zt : H); else if (k === 0 && !outPt.has(s.p) && deg.get(s.p) === 1) cap(t0, -1, zb, zt); if (k + 2 < K.length && ops.some(o => !o.win && Math.abs(o.t0 - t1) < .01)) cap(t1, 1, zb, full(t1) ? zt : H); else if (k + 2 === K.length && !outPt.has(s.q) && deg.get(s.q) === 1) cap(t1, 1, zb, zt); } }
    for (const o of ops) if (o.kind === 'door') { const left = o.into === s.l, start = o.hinge === 0, t = start ? o.t0 : o.t1, p = [a[0] + u[0] * t, a[1] + u[1] * t], ang = Math.atan2(u[1], u[0]) + (start ? 0 : Math.PI), swing = (start ? 1 : -1) * (left ? 90 : -90), r = sp[o.into], c = r.cls; const col = /casing|store|bunker/.test(r.name) ? C.steel : c === 1 ? C.door1 : c === 3 ? C.door3 : c === 2 ? C.door2 : C.door3;
      // PLAN-A marks both doors. Set the leaf at the outer reveal so its handle clears the stair wall.
      const reveal=D==='A'&&['A-u77','A-u552'].includes(r.id)&&Math.abs(p[1])<=19.01
      if(reveal)p[1]=Math.sign(p[1])*19.15
      if(dog&&walls.slice(R.clear.length).some(([x0,x1,y0,y1])=>p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1))continue
      zone(p[0]).nodes.push({ name: `door ${r.id}`, mesh: doorMesh(o.w, col,D==='C'?([470,613].includes(s.p)&&[490,891].includes(s.q)?'fore':s.p===492&&s.q===491||s.p===801&&s.q===897?'aft':''):''), mat: 'plain', at: [p[0], p[1], zf(p[0], p[1])], rotZ: ang, extras: { door: 'hinge', swing, width: +(o.w * .3048).toFixed(3), conf: reveal?'D':o.conf, src: reveal?'PLAN-A door mark. Leaf offset to Y 19.15 ft at the outer reveal to clear the stair wall.':D==='B' ? BEV+' Door placement inferred unless marked. '+o.why : o.why?.startsWith('PLAN-G') ? o.why : o.conf === 'B' ? 'Shipbuilder 1911 deck plan, door mark. Leaf form and height are guesses' : o.why.startsWith('PLAN-C')?o.why:'No door is marked on the 1911 plan. ' + o.why, label: 'door to ' + r.name } }); } }
  // floor, sides and head of the ways through thick walls
  for (const q of R.portals) { const [x0, x1, y0, y1] = q.r, X = (x0 + x1) / 2, z = (x, y, h) => [x, y, zf(x, y) + h], c = fin[q.a].wall; put(X, 'floor', [z(x0, y0, 0), z(x1, y0, 0), z(x1, y1, 0), z(x0, y1, 0)], fin[q.a].floor); put(X, 'wall', [z(x0, y0, DH), z(x0, y1, DH), z(x1, y1, DH), z(x1, y0, DH)], c); for (const [a, b] of q.ax ? [[[x0, y1], [x0, y0]], [[x1, y0], [x1, y1]]] : [[[x0, y0], [x1, y0]], [[x1, y1], [x0, y1]]]) put(X, 'wall', [z(...b, 0), z(...a, 0), z(...a, DH), z(...b, DH)], c); }
  // back of the walls of detailed halls, as seen from the plain rooms
  for (const q of R.skins) { const P = t => [q.a[0] + (q.b[0] - q.a[0]) * t / q.len, q.a[1] + (q.b[1] - q.a[1]) * t / q.len], T0 = [0, q.len, ...q.ops.flatMap(o => [o[0], o[1]])].sort((x, y) => x - y); for (let t = 4; t < q.len; t += 4) if (!q.ops.some(o => t > o[0] - .1 && t < o[1] + .1)) T0.push(t); T0.sort((x, y) => x - y);
    for (let k = 0; k + 1 < T0.length; k++) { const t0 = T0[k], t1 = T0[k + 1], m = P((t0 + t1) / 2); if (t1 - t0 < .01) continue; const r = locate(sp, pts, m[0] + q.n[0] * .3, m[1] + q.n[1] * .3); if (r === null || !fin[r] || (!below && (sp[r].A > 3000 || key === 'boat'))) continue; const o = q.ops.find(o => (t0 + t1) / 2 > o[0] && (t0 + t1) / 2 < o[1]), a = P(t0), b = P(t1), lo = p => zf(...p) + (o ? o[2] : -.02), Q = [[...a, lo(a)], [...b, lo(b)], [...b, zu(...b) - .02], [...a, zu(...a) - .02]], nx = (b[1] - a[1]) * 1, ny = -(b[0] - a[0]); put(m[0], 'wall', nx * q.n[0] + ny * q.n[1] > 0 ? Q : Q.reverse(), fin[r].wall); } }
  // ---- lining of the ship's side, open at the sidelights and shell doors
  if (below && D !== 'O' && D !== 'T') { const IN = .28, ports = OP.filter(o => (o.kind === 'sidelight' || o.kind === 'shell door') && o.deck === key && o.z_ft); for (const s of segs) if (s.type === 'shell' && !R.inClear((pts[s.p][0] + pts[s.q][0]) / 2, 0)) { const r = fin[s.l] ? s.l : s.r; if (!fin[r] || sp[r].cat === 'void'||D==='C'&&['C-40','C-u82','C-375'].includes(sp[r].id)) continue; let a = pts[s.p], b = pts[s.q]; if (Math.abs(b[0] - a[0]) < .15 || Math.min(Math.abs(a[1]), Math.abs(b[1])) < 1.5) continue; if (a[0] > b[0]) [a, b] = [b, a]; if(D==='C'&&['C-23','C-36'].includes(sp[r].id)&&b[0]>125){if(a[0]>=125)continue;b=[125,a[1]+(b[1]-a[1])*(125-a[0])/(b[0]-a[0])]} const sg = Math.sign(a[1]), Y = (x, z) => sg * Math.max(.2, R.hb(x, z) - IN), py = x => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    if ([a, b].some(p => Math.abs(R.hb(p[0], zf(...p)) - Math.abs(p[1])) > 4)) continue; const col = fin[r].wall, Q = (x0, x1, z00, z01, z10, z11, o) => { const P = [[x0, Y(x0, z00), z00], [x1, Y(x1, z01), z01], [x1, Y(x1, z11), z11], [x0, Y(x0, z10), z10]]; put((x0 + x1) / 2, 'side', sg > 0 ? P : P.reverse(), col, o); };
    const bot = x => zf(x, py(x)) - .1, top = x => zc(r, x, py(x)) + .12, band = (x0, x1, lo, hi, n) => { for (let k = 0; k < n; k++) { const f = (x, t) => lo(x) + (hi(x) - lo(x)) * t; Q(x0, x1, f(x0, k / n), f(x1, k / n), f(x0, (k + 1) / n), f(x1, (k + 1) / n)); } };
    const mine = ports.filter(o => Math.sign(o.y_ft) === sg && o.x_ft > a[0] - .3 && o.x_ft < b[0] + .3 && o.z_ft > bot(o.x_ft) && o.z_ft < top(o.x_ft)).sort((p, q) => p.x_ft - q.x_ft); let x = a[0]; const plain = (u, v) => { const c = Math.max(1, Math.ceil((v - u) / 6)); if (v - u > .01) for (let k = 0; k < c; k++) band(u + (v - u) * k / c, u + (v - u) * (k + 1) / c, bot, top, 4); };
    mine.forEach((o, i) => { const rd = o.width_ft / 2 + .04, door = o.kind === 'shell door', next = mine[i + 1]?.x_ft ?? 1e9, s2 = door ? rd : rd + .22, u = Math.max(x, o.x_ft - s2), v = Math.min(b[0], o.x_ft + s2, (o.x_ft + next) / 2), h = door ? o.height_ft / 2 + .04 : rd + .22, z0 = Math.max(bot(o.x_ft) + .02, o.z_ft - h), z1 = Math.min(top(o.x_ft) - .02, o.z_ft + h); if (v - u < .05) return; plain(x, u); band(u, v, bot, () => z0, 2); band(u, v, () => z1, top, 2); x = v;
      if (door || u > o.x_ft - rd || v < o.x_ft + rd || z0 > o.z_ft - rd || z1 < o.z_ft + rd) return; const N = 12, c = Array.from({ length: N }, (_, k) => { const w = (k + .5) / N * 2 * Math.PI, dx = Math.cos(w), dz = Math.sin(w), m = Math.min((dx > 0 ? v - o.x_ft : o.x_ft - u) / Math.abs(dx || 1e-9), (dz > 0 ? z1 - o.z_ft : o.z_ft - z0) / Math.abs(dz || 1e-9)); return [[o.x_ft + rd * dx, o.z_ft + rd * dz], [o.x_ft + m * dx, o.z_ft + m * dz]]; }), L = (p, y = Y(p[0], p[1])) => [p[0], y, p[1]];
      for (let k = 0; k < N; k++) { const [i0, o0] = c[k], [i1, o1] = c[(k + 1) % N], corner = [[u, z0], [v, z0], [v, z1], [u, z1]].find(q => (Math.abs(o0[0] - q[0]) < 1e-6 && Math.abs(o1[1] - q[1]) < 1e-6) || (Math.abs(o1[0] - q[0]) < 1e-6 && Math.abs(o0[1] - q[1]) < 1e-6)), P = [L(i0), L(o0), ...(corner && Math.abs(o0[0] - o1[0]) > 1e-6 && Math.abs(o0[1] - o1[1]) > 1e-6 ? [L(corner)] : []), L(o1), L(i1)]; put(o.x_ft, 'side', sg > 0 ? P : P.reverse(), col); const hull = p => L(p, sg * (R.hb(p[0], p[1]) - .02)), S1 = [L(i0), L(i1), hull(i1), hull(i0)]; put(o.x_ft, 'side', sg > 0 ? S1 : S1.reverse(), col, { fine: 1 }); } }); plain(x, b[0]); } }
  if (D === 'C') counter();
  // Lining and ceiling of C-u252 round the counter. The plating flares from X 875.4 at the floor to X 882.8 under B deck.
  function counter() {
    const X0 = 868, r = sp.find(q => q.id === 'C-u252').i, col = fin[r].wall, hb = (x, z) => hullY(x, z), memo = new Map();
    const line = z => { const k = z.toFixed(3); if (memo.has(k)) return memo.get(k); let a = X0, b = 884; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (hb(m, z) > .001) a = m; else b = m; }
      const Q = [], N = 90; for (let i = 0; i <= N; i++) { const x = X0 + (a - X0) * (1 - (1 - i / N) ** 3); Q.push([x, hb(x, z)]); } Q.push([a, 0]); const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const o = { Q, L, len: L.at(-1), end: a }; memo.set(k, o); return o; };
    // s runs from the port side at X 868 (-1) over the centre line (0) to starboard (1)
    const on = (s, z, off) => { const { Q, L, len } = line(z), d = (1 - Math.abs(s)) * len; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]), x = Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * t, y = Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * t;
      const e = .05, q = Math.min(x, line(z).end) - e, hx = (hb(q, z) - hb(q - e, z)) / e, hz = (hb(q, z + e) - hb(q, z - e)) / (2 * e), f = Math.hypot(hx, 1), g = Math.hypot(hx, 1, hz), m = off(x) / Math.max(.35, f / g); return [x + hx / f * m, Math.sign(s) * Math.max(0, y - m / f)]; };
    const off = x => .28 + .17 * Math.min(1, (x - X0) / 3), zb = p => zf(...p) - .1, zt = p => zc(r, ...p) + .12;
    const at3 = (s, v, o = off) => { let z = 74, p; for (let i = 0; i < 6; i++) { p = on(s, z, o); z = zb(p) + (zt(p) - zb(p)) * v; } p = on(s, z, o); return [...p, z]; };
    const face = (P, o) => { const c = [0, 1, 2].map(k => P.reduce((q, p) => q + p[k], 0) / P.length), u = [0, 1, 2].map(k => P[1][k] - P[0][k]), w = [0, 1, 2].map(k => P[2][k] - P[0][k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], to = o?.to || [866 - c[0], -c[1], 74 - c[2]]; put(c[0], o?.g || 'side', n[0] * to[0] + n[1] * to[1] + n[2] * to[2] >= 0 ? P : P.slice().reverse(), o?.col || col, { stern: 1, fine: o?.fine }); };
    const lights = OP.filter(o => o.deck === key && o.kind === 'sidelight' && o.z_ft && o.x_ft > X0 + 1).map(o => { let b = [1e9]; for (let step = .02, s0 = 0, v0 = .5, ws = 1, wv = .5, k = 0; k < 5; k++, step /= 5) { for (let s = s0 - ws; s <= s0 + ws + 1e-9; s += ws / 25) for (let v = v0 - wv; v <= v0 + wv + 1e-9; v += wv / 12) { if (Math.abs(s) > 1) continue; const p = at3(s, v), d = Math.hypot(p[0] - o.x_ft, p[1] - o.y_ft, p[2] - o.z_ft); if (d < b[0]) b = [d, s, v]; } [, s0, v0] = b; ws /= 6; wv /= 6; } const e = .004, A = at3(b[1] - e, b[2]), B = at3(b[1] + e, b[2]), U = at3(b[1], b[2] + e), V = at3(b[1], b[2] - e), rd = o.width_ft / 2 + .04; return { o, d: b[0], s: b[1], v: b[2], rs: rd * 2 * e / Math.hypot(...A.map((q, k) => q - B[k])), rv: rd * 2 * e / Math.hypot(...U.map((q, k) => q - V[k])), k: (rd + .22) / rd }; }).sort((a, b) => a.s - b.s);
    if (process.env.PLAIN_VERBOSE) for (const l of lights) console.log('counter light', l.o.id, 'off the lining', l.d.toFixed(3), 's', l.s.toFixed(3), 'v', l.v.toFixed(3));
    const NS = 56, rows = Array.from({ length: 11 }, (_, i) => i / 10), cols = lights.map(l => [l.s - l.rs * l.k, l.s + l.rs * l.k]), S0 = [...Array.from({ length: NS + 1 }, (_, i) => -1 + 2 * i / NS).filter(s => !cols.some(c => s > c[0] - .008 && s < c[1] + .008) || Math.abs(s) === 1), ...cols.flat()].sort((a, b) => a - b);
    const band = (a, b, lo, hi) => { const V = [lo, ...rows.filter(v => v > lo + .01 && v < hi - .01), hi]; for (let i = 0; i + 1 < V.length; i++) { const p = at3(a, V[i]), q = at3(b, V[i]), t = at3(b, V[i + 1]), w = at3(a, V[i + 1]); face([p, q, t]); face([p, t, w]); } };
    for (let i = 0; i + 1 < S0.length; i++) { const a = S0[i], b = S0[i + 1], l = lights.find((_, k) => Math.abs(cols[k][0] - a) < 1e-9 && Math.abs(cols[k][1] - b) < 1e-9); if (!l) { band(a, b, 0, 1); continue; }
      const v0 = l.v - l.rv * l.k, v1 = l.v + l.rv * l.k, N = 16, C2 = Array.from({ length: N }, (_, k) => { const w = k / N * 2 * Math.PI, c = Math.cos(w), d = Math.sin(w), m = l.k / Math.max(Math.abs(c), Math.abs(d)); return [[l.s + l.rs * c, l.v + l.rv * d], [l.s + l.rs * m * c, l.v + l.rv * m * d]]; }); band(a, b, 0, v0); band(a, b, v1, 1);
      for (let k = 0; k < N; k++) { const [i0, o0] = C2[k], [i1, o1] = C2[(k + 1) % N], hull = q => at3(...q, () => .1); face([at3(...i0), at3(...o0), at3(...o1)]); face([at3(...i0), at3(...o1), at3(...i1)]); const m = at3((i0[0] + i1[0]) / 2, (i0[1] + i1[1]) / 2), c = at3(l.s, l.v); face([at3(...i0), at3(...i1), hull(i1), hull(i0)], { fine: 1, to: c.map((q, k) => q - m[k]) }); } }
    // ceiling, in strips across the ship, up to the lining
    const ce = s => { let z = 78, p; for (let i = 0; i < 5; i++) { p = on(s, z, off); z = zc(r, ...p); } return [...p, z]; }, M = 28;
    for (let i = 0; i < M; i++) { const s0 = i / M, s1 = (i + 1) / M, a = ce(-s0 || -1e-9), b = ce(s0 || 1e-9), c = ce(s1), d = ce(-s1), K = 8, mix = (p, q, t) => { const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; return [x, y, zc(r, x, y)]; }; for (let k = 0; k < K; k++) { const P = [mix(a, b, k / K), mix(a, b, (k + 1) / K), mix(d, c, (k + 1) / K), mix(d, c, k / K)]; if (Math.abs(P[0][1] - P[1][1]) < 1e-4) P.shift(); face(P, { g: 'ceil', col: fin[r].ceil, to: [0, 0, -1] }); } }
  }
  // The rise is recorded. One intermediate step on the low side is inferred.
  if(D==='T')for(const [x,y,dir] of [[516,9.05,-1],[585,5.65,1]]){
    const lower=zf(x+dir,0),upper=zf(x,0),mid=(lower+upper)/2
    const a=x+dir*1.25,b=y-1.5,c=y+1.5
    const face=P=>put((a+x)/2,'stair',dir<0?P:P.reverse(),C.steel)
    face([[a,b,mid],[x,b,mid],[x,c,mid],[a,c,mid]])
    for(const [u,z0,z1] of [[a,lower,mid],[x,mid,upper]])face([[u,b,z0],[u,b,z1],[u,c,z1],[u,c,z0]])
    face([[a,b,lower],[x,b,lower],[x,b,mid],[a,b,mid]])
    face([[a,c,mid],[x,c,mid],[x,c,lower],[a,c,lower]])
  }
  // hull bulkheads: only the frame of the openings is the hull's. Nothing to draw here
  return { R, Z, holesF, holesC, zf, zu, zc, fin, misfit, lossy, put, zone, G, C, S };
}
export function inside(rings, pts, x, y) { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = pts[r[i]], b = pts[r[j]]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
export function locate(sp, pts, x, y) { for (const r of sp) if (r.bb && x >= r.bb[0] && x <= r.bb[1] && y >= r.bb[2] && y <= r.bb[3] && inside(r.rings, pts, x, y)) return r.i; return null; }
// ---- a point well inside each space, for its lamp, its name and the walk test
export function middle(r, pts) { const w = r.bb[1] - r.bb[0], h = r.bb[3] - r.bb[2], st = Math.max(.5, Math.min(w, h) / 9, Math.max(w, h) / 90), E = r.rings.flatMap(q => q.map((p, i) => [pts[p], pts[q[(i + 1) % q.length]]])), c = []; for (let x = r.bb[0] + st / 2; x < r.bb[1]; x += st) for (let y = r.bb[2] + st / 2; y < r.bb[3]; y += st) if (inside(r.rings, pts, x, y)) { let d = 1e9; for (const [a, b] of E) { const L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / L)) : 0; d = Math.min(d, Math.hypot(x - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1]))); } c.push([x, y, d]); } return c; }
export function lamps(r, pts) { const c = middle(r, pts); if (!c.length) return []; const cx = (r.bb[0] + r.bb[1]) / 2, cy = (r.bb[2] + r.bb[3]) / 2; c.sort((a, b) => b[2] - a[2] || Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy)); const top = c[0][2], o = [], gap = r.lampGap || Math.max(16, top * 2.2); const good = c.filter(p => p[2] > Math.min(top * .6, 1.6)); const first = c.filter(p => p[2] > top - .3).sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))[0]; o.push(first); for (const p of good) if (o.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > gap)) o.push(p); return o; }
const BOATSRC = 'Shipbuilder Boat Deck, records/rooms-officers-quarters and rooms-marconi-rooms, hull super.mjs. Internal partitions and door positions provisional.'
const BEV = process.env.PLAIN_LATER !== '1' ? 'Titanic B deck reconstruction, Chirnside p.3, 5836 x 1087 scan. See parts/plain/trace-B.json calibration. Simplified outlines and fittings inferred.' : 'Plan "Titanic\'s B-deck as she was completed in 1912. (Bruce Beveridge collection)", page 3 of Mark Chirnside, "The Enclosure of Titanic\'s Forward A-Deck Promenade: Popular Myth?", first published British Titanic Society, Atlantic Daily Bulletin, March 2016, pages 6 to 11. Read at 5836 x 1087 pixels, see parts/plain/trace-B.json. Simplified outlines and fittings inferred.'
const SRC = { wall: ['B', 'Shipbuilder 1911 deck plan, one arrangement for Olympic and Titanic. Position within about 1 ft. Thickness and paint are guesses', 'partition walls'], floor: ['D', 'No record of the floor covering of this room was used. Colour by class and use', 'floor'], ceil: ['D', 'Ceiling height under the beams is a guess', 'ceiling'], side: ['D', "The inner side of the hull is a guess: a plain painted lining, open at the sidelights", "ship's side"], stair: ['D', 'Place from the 1911 deck plans. Number of steps, railing and form are guesses', 'stairs'], mach: ['B', 'records/below-machinery.json, plain volume', 'machinery'] };
// Lamps below an opening in the deck above are left out on A, B, C and the Boat Deck only. Lower down the rule would leave both engine rooms and the squash court dark.
export function write(D, B) { const out = [], sum = { full: 0, light: 0, collision: 0, bytes: 0, doors: 0, lamps: 0 };
  for (const r of B.R.sp) if (r.cat === 'room' || r.cat === 'stair') { const ls = lamps(r, B.R.pts); r.mid = ls[0]; if (r.cat === 'room' && !r.open) for (const [x, y, d] of ls) { if ((r.weather&&x<780)||(x>799&&Math.abs(y)+.5>hullY(x,Math.min(B.zc(r.i,x,y),B.zf(x,y)+13)-.5))||B.R.inClear(x, y)||(['A','B','C','BOAT'].includes(D)&&B.R.up&&!covered(B.R.up,x,y))) continue; const z = Math.min(B.zc(r.i, x, y), B.zf(x, y) + 13), Zn = B.zone(x); if (r.A > 9) { (Zn.lampAt ||= []).push([x, y, z]); Zn.lamps.push([x, y, z - .35, Math.min(tall(D, x) ? 260 : 150, 40 + r.A / ls.length * .35)]); } }
    const adjusted=(D==='D'&&r.bb[1]>=848.49)||(D==='E'&&r.bb[1]>=850)
    const m = ls[0] || [(r.bb[0] + r.bb[1]) / 2, (r.bb[2] + r.bb[3]) / 2]; if (!r.weather) B.zone((r.bb[0] + r.bb[1]) / 2).spaces.push({ id: r.id, name: r.name, conf: adjusted || ['B','BOAT'].includes(D) || r.guess ? 'D' : 'B', src: adjusted?'PLAN-'+D+', after limit inferred inside the revised stern offsets':D==='BOAT'?BOATSRC:D==='B' ? BEV : r.guess ? 'Closed space on the 1911 plan, use guessed from its neighbours' : 'Shipbuilder 1911 deck plan', at: [m[0], m[1], B.zf(m[0], m[1])], bb: r.bb, reachable: B.R.seen.has(r.i) }); }
  for (const [i, z] of [...B.Z].sort((a, b) => a[0] - b[0])) { const id = `plain-S${i}-${D === 'O' ? 'orlop' : D === 'T' ? 'tank' : D === 'BOAT' ? 'boat' : D}`, node = lod => Object.entries(z[lod]).map(([g, mesh]) => ({ name: `${id}-${g}`, mesh, mat: 'plain', extras: { conf: (['B','BOAT'].includes(D)||i===7&&['D','E'].includes(D)) && g==='wall' ? 'D' : SRC[g][0], src: i===7&&['D','E'].includes(D)&&g==='wall'?'PLAN-'+D+', after wall ends inferred against the revised stern offsets':D==='BOAT' && g==='wall'?BOATSRC:D==='B' && g==='wall' ? BEV : SRC[g][1], label: SRC[g][2] } })); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const b of [z.coll, ...Object.values(z.full)]) for (let k = 0; k < b.p.length; k++) { lo[k % 3] = Math.min(lo[k % 3], b.p[k]); hi[k % 3] = Math.max(hi[k % 3], b.p[k]); }
    for (const [mesh, mat, nm] of [[LAMP, 'lamp', 'lamps'], [PLATE, 'plain', 'lamp plates']]) if (z.lampAt) { const M = new Buf(); for (const q of z.lampAt) M.add(mesh, q); z.nodes.push({ name: `${id}-${nm}`, mesh: M, mat, extras: { conf: 'D', src: 'Place and form of the lamps are guesses', label: 'ceiling lamps' } }); }
    const dir = output + id, a = glb(dir + '-full.glb', [...node('full'), ...z.nodes], MATS), b = glb(dir + '-light.glb', node('light'), MATS), c = glb(dir + '-collision.glb', [{ name: id + '-collision', mesh: z.coll, mat: 'collision', extras: { collision: true } }], MATS); sum.full += a.tris; sum.light += b.tris; sum.collision += c.tris; sum.bytes += a.bytes + b.bytes + c.bytes; const doors = z.nodes.filter(n => n.extras.door).length; sum.doors += doors; sum.lamps += z.lamps.length;
    out.push({ id, deck: KEY[D], i, lo, hi, lamps: z.lamps, spaces: z.spaces, doors, links: z.links || [] }); }
  writeFileSync(`${metadata}zones-${D}.json`, JSON.stringify(out)); return sum; }
if (process.argv[1]?.endsWith('plain/gen.mjs')) { const stair = existsSync(ROOT + 'src/plain/stairs.mjs') ? await import('./stairs.mjs') : null; const plan = stair?.plan(); for (const D of process.argv.slice(2)) { const B = build(D, plan); stair?.draw(D, B, plan); const s = write(D, B); console.log(D, JSON.stringify(s), 'misfit at the side', B.misfit.length, JSON.stringify(B.misfit.slice(0, 6)), 'floor area lost', B.lossy.length, B.lossy.slice(0, 6).join('; ')); } }
