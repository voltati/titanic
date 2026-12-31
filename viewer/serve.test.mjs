// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, renameSync, symlinkSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

test('A new visit follows dist while the previous page keeps its own data', async t=>{
  const dir=mkdtempSync(join(tmpdir(),'ship-server-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const module=join(dir,'serve.mjs')
  copyFileSync('serve.mjs',module)
  const { serve }=await import(pathToFileURL(module))
  const publish=build=>{
    const folder=join(dir,'builds',build)
    mkdirSync(join(folder,'assets'),{recursive:true})
    writeFileSync(join(folder,'index.html'),'<html><head></head><body><script src="/assets/app.js"></script></body></html>')
    writeFileSync(join(folder,'ship-manifest.json'),JSON.stringify({build}))
    writeFileSync(join(folder,'assets/app.js'),build)
    symlinkSync(folder,join(dir,'dist.new'))
    renameSync(join(dir,'dist.new'),join(dir,'dist'))
  }
  const first='20261230-234827',second='20261231-010101'
  publish(first)
  const env=process.env.SHIP_BUILD
  delete process.env.SHIP_BUILD
  const server=await serve(0,{live:true})
  if(env!==undefined)process.env.SHIP_BUILD=env
  t.after(()=>server.close())
  async function visit(build){
    const response=await fetch(server.url)
    const html=await response.text()
    assert.equal(response.status,200)
    assert.equal(response.headers.get('x-ship-build'),build)
    assert.ok(html.includes('src="assets/app.js"'))
    const base=new URL(html.match(/<base href="([^"]+)"/)[1],server.url)
    assert.equal((await (await fetch(new URL('assets/app.js',base))).text()),build)
    return async()=>assert.equal((await (await fetch(new URL('ship-manifest.json',base))).json()).build,build)
  }
  const openVisit=await visit(first)
  publish(second)
  await (await visit(second))()
  await openVisit()
  assert.equal((await fetch(server.url+'builds/invalid/ship-manifest.json')).status,404)
})
