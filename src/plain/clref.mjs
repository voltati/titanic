// SPDX-License-Identifier: GPL-3.0-or-later
import {rooms} from './rooms.mjs'; import {writeFileSync} from 'node:fs'
const o={};for(const D of ['BOAT','A','C','D','E','F','G','O','T','B']){const R=rooms(D);o[D]=R.segs.filter(s=>s.type==='wall'&&R.sp[s.l].cat==='room'&&R.sp[s.r].cat==='room').map(s=>[R.pts[s.p],R.pts[s.q]]).filter(([a,b])=>Math.abs(a[1])>3&&Math.abs(a[1]-b[1])<.15&&Math.abs(a[0]-b[0])>5).slice(0,60).map(([a,b])=>[Math.min(a[0],b[0]),Math.max(a[0],b[0]),(a[1]+b[1])/2])}
writeFileSync('../clref.json',JSON.stringify(o))
