// SPDX-License-Identifier: GPL-3.0-or-later
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {J} from './rooms.mjs'
const d='parts/plain/stern-0300/',read=f=>readFileSync(d+f,'utf8')
const zones=J(d+'snapshot/public/ship-manifest.json').zones
const check=J(d+'joined-D.json')
if(JSON.stringify(check.joinedFiles)!==JSON.stringify(zones.map(z=>z.collision)))throw Error('wrong D join')
if(check.walked<240||check.low||check.gaps)throw Error('D regression')
const rows=read('aft-shell.csv').trim().split('\n').slice(1).map(l=>l.split(','))
const plain=rows.filter(r=>r[1]!=='kit'),kit=rows.filter(r=>r[1]==='kit')
if(plain.some(r=>+r[4]))throw Error('shell contact')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const files=readdirSync(d+'plain').filter(f=>hash(d+'plain/'+f)!==hash('export/plain/'+f)).sort()
if(files.some(f=>!/^plain-S7-(C|D|E|F|orlop|tank)-(full|light|collision)\.glb$|^plain-manifest\.json$/.test(f)))throw Error('unexpected release change')
for(const z of zones.filter(z=>z.source==='plain'||z.source==='hull')){
 const f=z.source==='plain'?d+'plain/':'parts/hull/export/'
 if(hash(f+z.collision.split('/').pop())!==hash(d+'snapshot/public/'+z.collision))throw Error('stale collision '+z.id)
}
writeFileSync(d+'SHA256SUMS',files.map(f=>hash(d+'plain/'+f)+'  '+f+'\n').join(''))
console.log(files.length,'files. Joined D',check.walked,check.spaces,check.fails.map(f=>f.id))
console.log('Plain',plain.reduce((n,r)=>n+Number(r[3]),0),'samples, max signed offset ft',Math.max(...plain.map(r=>+r[5])))
console.log('Kit',kit.length,'placements checked, outside',kit.filter(r=>+r[4]).map(r=>r[2]))
