// SPDX-License-Identifier: GPL-3.0-or-later
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
const file='export/plain/plain-manifest.json',before=readFileSync(file)
const hull=JSON.parse(readFileSync('parts/hull/export/hull-manifest.json'))
const ids=new Set(hull.zones.map(z=>z.id))
for(const z of JSON.parse(before).zones)for(const id of z.neighbours)if(id.startsWith('hull-'))assert(ids.has(id),z.id+' '+id)
const dir=mkdtempSync(tmpdir()+'/plain-hull-')
try{
 const path=dir+'/test.json'
 writeFileSync(path,JSON.stringify({zones:hull.zones.filter(z=>z.id!=='hull-S1-boat')}))
 const res=spawnSync(process.execPath,['src/plain/manifest.mjs'],{env:{...process.env,PLAIN_HULL_MANIFEST:path},encoding:'utf8'})
 assert.notEqual(res.status,0)
 assert.match(res.stderr,/requires hull-S1-boat/)
 assert(readFileSync(file).equals(before))
 console.log('All hull references exist. Missing hull-S1-boat rejected before write.')
}finally{rmSync(dir,{recursive:true})}
