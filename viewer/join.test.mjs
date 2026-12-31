// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync, truncateSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
test('a bad export keeps the last good version and names the file and the thread', () => {
  const dir = mkdtempSync(join(tmpdir(), 'join-')), at = (...p) => join(dir, ...p)
  const run = () => spawnSync(process.execPath, ['join.mjs'], { encoding: 'utf8', env: { ...process.env, SHIP_EXPORT: at('export'), SHIP_GOOD: at('good'), SHIP_OUT: at('out') } })
  const ship = () => JSON.parse(readFileSync(at('out/ship-manifest.json'), 'utf8'))
  const edit = (f, use) => { const d = JSON.parse(readFileSync(at('export', f), 'utf8')); use(d); writeFileSync(at('export', f), JSON.stringify(d)) }
  try {
    cpSync('../export', at('export'), { recursive: true })
    // tools/rebuild.sh writes the stair into its own folder, join.mjs reads it one level up.
    if (!existsSync(at('export/stair-manifest.json'))) cpSync(at('export/stair'), at('export'), { recursive: true })
    assert.equal(run().status, 0)
    const count = ship().zones.length, before = readFileSync(at('out/ship/stair-A-full.glb'))
    // Half a file, a missing file, broken numbers and a manifest that is not JSON.
    truncateSync(at('export/stair-A-full.glb'), 5000)
    rmSync(at('export/hull/hull-S4-C-light.glb'))
    edit('ddeck-manifest.json', (d) => { d.zones[0].bounds[0][0] = null })
    let r = run()
    assert.equal(r.status, 0, r.stderr)
    for (const re of [/FAULT stair-A-full\.glb \(stair-A\): is cut off.*last good.*Grand Staircase/, /FAULT .*hull-S4-C-light\.glb.*not there.*hull, decks/, /FAULT ddeck-manifest\.json.*bounds.*reception/]) assert.match(r.stdout, re)
    assert.equal(ship().zones.length, count)
    assert.deepEqual(readFileSync(at('out/ship/stair-A-full.glb')), before)
    writeFileSync(at('export/hull/hull-manifest.json'), '{"zones": [')
    r = run()
    assert.match(r.stdout, /FAULT hull\/hull-manifest\.json: .*whole last good export/)
    assert.equal(ship().zones.length, count)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
test('The optional poop rooms load beside their manifest and share the C deck threshold',()=>{
  const dir=mkdtempSync(join(tmpdir(),'join-poop-'))
  try{
    const zone=JSON.parse(readFileSync('public/manifest.json')).zones[0]
    for(const form of ['collision','light','full']) cpSync(join('public',zone[form]),join(dir,'export/poop',zone[form]))
    const room={id:'poop-S7-C',deck:'C',bounds:zone.bounds,full:zone.full,light:zone.light,collision:zone.collision,neighbours:['hull-S7-C']}
    writeFileSync(join(dir,'export/poop/poop-manifest.json'),JSON.stringify({zones:[room]}))
    const shell={...room,id:'hull-S7-C',neighbours:[]}
    for(const key of ['full','light','collision'])shell[key]='poop/'+shell[key]
    cpSync(join(dir,'export/poop'),join(dir,'export/hull'),{recursive:true})
    writeFileSync(join(dir,'export/hull/hull-manifest.json'),JSON.stringify({zones:[shell]}))
    const trial=mode=>spawnSync(process.execPath,['join.mjs'],{encoding:'utf8',env:{...process.env,PLAIN_POOP:mode,SHIP_EXPORT:join(dir,'export'),SHIP_GOOD:join(dir,'good'),SHIP_OUT:join(dir,'out')}})
    const run=trial('join')
    assert.equal(run.status,0,run.stderr)
    const {zones}=JSON.parse(readFileSync(join(dir,'out/ship-manifest.json')))
    assert.equal(zones.length,2,run.stdout)
    assert.equal(zones[0].detail,'detailed')
    assert.equal(zones[0].id,'poop-S7-C')
    assert.deepEqual(zones[1].neighbours,['poop-S7-C'])
    assert.equal(zones[0].full,'ship/poop-S7-C-full.glb')
    const regular=trial('')
    assert.equal(regular.status,0,regular.stderr)
    const ordinary=JSON.parse(readFileSync(join(dir,'out/ship-manifest.json')))
    assert.deepEqual(ordinary.zones.map(z=>z.id),['hull-S7-C'])
  }finally{rmSync(dir,{recursive:true,force:true})}
})
