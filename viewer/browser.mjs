// SPDX-License-Identifier: GPL-3.0-or-later
// A headless Chromium with this laptop's graphics and its own throwaway profile. Never touches the owner's browser.
import { chromium } from 'playwright-core'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve } from './serve.mjs'
export async function open({ width = 1920, height = 1080, touch = false, reduced = false, extra } = {}) {
  const server = await serve(0, extra), profile = mkdtempSync(join(tmpdir(), 'ship-'))
  let context
  const close = async () => {
    await context?.close().catch(() => {})
    server.close()
    rmSync(profile, { recursive: true, force: true })
  }
  try {
    context = await chromium.launchPersistentContext(profile, {
      executablePath: '/usr/bin/chromium-browser', headless: true, viewport: { width, height },
      hasTouch: touch, isMobile: touch, reducedMotion: reduced ? 'reduce' : 'no-preference', timeout: 15000,
      env: { ...process.env, XDG_CONFIG_HOME: profile, XDG_CACHE_HOME: profile },
      args: ['--enable-gpu', '--use-gl=angle', '--use-angle=gl', '--ozone-platform=x11', '--ignore-gpu-blocklist'],
    })
  } catch (e) { await close(); throw e }
  const page = context.pages()[0] ?? (await context.newPage())
  const problems = []
  page.on('pageerror', (e) => problems.push('page: ' + e.message))
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /THREE|shader|GL_INVALID/i.test(m.text()))) problems.push(m.text().slice(0, 600)) })
  const go = async (query = '') => {
    // Faults in shaders are only told when asked for. The speed tests (AUTO) run as a visitor does.
    if (process.env.AUTO !== '1') query += (query.includes('?') ? '&' : '?') + 'shaders'
    await page.goto(server.url + query)
    try { await page.waitForSelector('html[data-ready]', { timeout: 40000, state: 'attached' }) }
    catch (e) { throw Error('The app did not start. ' + problems.join('\n')) }
  }
  return { page, go, close, problems, url: server.url }
}
