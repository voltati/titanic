// SPDX-License-Identifier: GPL-3.0-or-later
import { readdirSync, statSync, existsSync } from 'node:fs'
import { join, basename, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
export const ROOT = fileURLToPath(new URL('../../', import.meta.url)), FT = 0.3048
export const stop = (text) => { console.error('ship: ' + text); process.exit(2) }
/** Splits arguments into plain ones and --name value pairs. Names in flags take no value. */
export function args(flags = [], names = []) {
  const plain = [], opt = {}, a = process.argv.slice(2)
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) { plain.push(a[i]); continue }
    const k = a[i].slice(2)
    if (flags.includes(k)) opt[k] = true
    else if (names.includes(k) && i + 1 < a.length) opt[k] = a[++i]
    else stop(`unknown or empty option --${k}`)
  }
  return { plain, opt }
}
export function number(text, name) { const v = Number(text); return text !== undefined && text !== '' && Number.isFinite(v) ? v : stop(`${name} must be a number, not ${text}`) }
/** GLB files of one level from files and folders. A folder may hold them itself, in ship/ or in public/ship/.
 *  If two places hold the same file name, the later one counts, so a builder's folder can be laid over a joined ship. */
export function glbs(paths, level = 'full') {
  const found = new Map()
  for (const p of paths) {
    if (!existsSync(p)) stop('not there: ' + p)
    if (statSync(p).isFile()) { found.set(basename(p), resolve(p)); continue }
    const dirs = [p, join(p, 'ship'), join(p, 'public/ship')].filter(existsSync)
    const files = dirs.flatMap((d) => readdirSync(d).filter((f) => f.endsWith(`-${level}.glb`)).map((f) => [f, resolve(d, f)]))
    if (!files.length) stop(`no -${level}.glb files in ${p}`)
    for (const [f, full] of files) found.set(f, full)
  }
  return found
}
export const magick = (...a) => execFileSync('magick', a.flat().map(String), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
export const size = (image) => { if (!existsSync(image)) stop('not there: ' + image); return magick('identify', '-format', '%w %h', image).split(' ').map(Number) }
