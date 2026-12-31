// SPDX-License-Identifier: GPL-3.0-or-later
// Serves the built app on 127.0.0.1. Used by visit.sh, shot.mjs and the tests.
// A live opening page pins its own asset URLs to a published build.
// Test servers and SHIP_BUILD always serve a single snapshot.
import { createServer } from 'node:http'
import { createReadStream, existsSync, realpathSync, statSync, readFileSync } from 'node:fs'
import { join, normalize, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = fileURLToPath(new URL('.', import.meta.url))
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.txt': 'text/plain' }
/** extra: { files: { '/name.json': text }, folder } adds files from memory, and a second folder under /@/. */
export function serve(port = 0, extra = {}) {
  const name = extra.build ?? process.env.SHIP_BUILD ?? 'dist', wanted = join(here, name)
  if (!existsSync(join(wanted, 'index.html'))) throw Error(name + '/ is missing. Make it with ./release.sh')
  const root = realpathSync(wanted), live = extra.live && !process.env.SHIP_BUILD && name === 'dist'
  const server = createServer((q, r) => {
    const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))
    if (extra.files?.[path]) return void r.writeHead(200, { 'content-type': types[extname(path)] ?? 'text/plain' }).end(extra.files[path])
    const pinned = live && /^\/builds\/(\d{8}-\d{6})\//.exec(path)
    const overlay = extra.folder && path.startsWith('/@/')
    const current = live ? realpathSync(wanted) : root
    const base = overlay ? realpathSync(extra.folder) : pinned ? join(here, 'builds', pinned[1]) : current
    const resource = overlay ? path.slice(2) : pinned ? path.slice(pinned[0].length) : path
    if (live && (path === '/' || path === '/index.html')) {
      const build = current.split('/').pop()
      if (/^\d{8}-\d{6}$/.test(build)) {
        const html = readFileSync(join(current,'index.html'),'utf8')
          .replace('<head>', '<head><base href="/builds/'+build+'/">')
          .replaceAll(/(src|href)="\/(assets|sheet|fonts)\//g, '$1="$2/')
        r.writeHead(200, { 'content-type':types['.html'], 'cache-control':'no-store', 'x-ship-build':build })
        return r.end(html)
      }
    }
    const file = join(base, resource.endsWith('/') ? resource + 'index.html' : resource)
    if (!file.startsWith(base + '/') || !existsSync(file) || !statSync(file).isFile()) return void r.writeHead(404).end('Not found')
    const { size, mtimeMs } = statSync(file), tag = `"${size}-${mtimeMs}"`
    const head = { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache', etag: tag }
    if (q.headers['if-none-match'] === tag) return void r.writeHead(304, head).end()
    r.writeHead(200, { ...head, 'content-length': size })
    if (q.method === 'HEAD') return void r.end()
    createReadStream(file).pipe(r)
  })
  return new Promise((done, fail) => {
    server.once('error', fail)
    server.listen(port, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}/`, close: () => { server.closeAllConnections(); server.close() } }))
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let up
  for (let port = Number(process.env.PORT ?? 8112), end = port + 20; !up; port++)
    try { up = await serve(port, { live: true }) } catch (e) { if (e.code !== 'EADDRINUSE' || port >= end) throw e }
  console.log(`Titanic is open at ${up.url}\nPress Ctrl+C to close it.`)
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { up.close(); console.log('Closed.'); process.exit(0) })
}
