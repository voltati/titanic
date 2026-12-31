// SPDX-License-Identifier: GPL-3.0-or-later
// Freeze a finished folder: write SHA256SUMS, make it read only, check it. Or check a frozen one.
// tools/ship freeze DIR            writes DIR/SHA256SUMS over every file, takes the write permission away, checks, prints the hash to report
// tools/ship freeze --check DIR    checks only: changed, missing and extra files. Also reads files.sha256 and hull.sha256
import { readdirSync, readFileSync, writeFileSync, existsSync, chmodSync, lstatSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { args, stop } from './lib.mjs'
const { plain: [dir], opt } = args(['check']), LISTS = ['SHA256SUMS', 'files.sha256', 'hull.sha256']
if (!dir || !existsSync(dir)) stop('no such folder: ' + dir)
const hash = (f) => createHash('sha256').update(readFileSync(f)).digest('hex')
const files = [], dirs = []
const go = (d) => { dirs.push(d); for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) go(p); else if (e.isFile()) files.push(relative(dir, p)); else console.log('not hashed, a link:', relative(dir, p)) } }
go(dir)
let list = LISTS.find((l) => existsSync(join(dir, l)))
if (!opt.check) {
  if (list) stop(`${dir} is frozen already (${list}). Make a new folder instead`)
  list = LISTS[0]
  if (!files.length) stop('the folder is empty')
  writeFileSync(join(dir, list), files.sort().map((f) => `${hash(join(dir, f))}  ${f}\n`).join(''))
  for (const f of [...files, list]) chmodSync(join(dir, f), lstatSync(join(dir, f)).mode & 0o555)
  for (const d of dirs) chmodSync(d, lstatSync(d).mode & 0o555)
}
if (!list) stop(`${dir} has none of ${LISTS.join(', ')}`)
const rows = readFileSync(join(dir, list), 'utf8').split('\n').filter(Boolean).map((l) => /^([0-9a-f]{64}) [ *](?:\.\/)?(.+)$/.exec(l) ?? stop('odd line in ' + list + ': ' + l))
if (!rows.length) stop('the list is empty')
let bad = 0
// Some lists were written inside a folder such as export/ and then kept one level up.
const base = existsSync(join(dir, rows[0]?.[2] ?? '')) ? '' : dirs.map((d) => relative(dir, d)).find((d) => existsSync(join(dir, d, rows[0][2]))) ?? ''
if (base) console.log('the list is about the folder', base)
const seen = new Set([list])
for (const [, want, f] of rows) { const g = join(base, f); seen.add(g); const p = join(dir, g), is = !existsSync(p) ? 'MISSING' : hash(p) !== want ? 'CHANGED' : ''; if (is) { if (bad++ < 20) console.log(is, f) } }
const extra = files.filter((f) => !seen.has(f))
if (extra.length) console.log(`${extra.length} files are not in the list:`, extra.slice(0, 8).join(', '))
console.log(`${bad ? 'FAIL, ' + bad + ' of' : 'ok'}  ${rows.length} files  ${list} ${hash(join(dir, list)).slice(0, 12)}  ${dir}`)
process.exit(bad ? 1 : 0)
