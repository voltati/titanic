// SPDX-License-Identifier: GPL-3.0-or-later
// One progress bar for the opening page and for a jump to another place.
export class Progress {
  value = 0
  private bar: HTMLElement
  private words?: HTMLElement
  private label = ''
  constructor(bar: HTMLElement, words?: HTMLElement) {
    this.bar = bar
    this.words = words
  }
  start(label: string) {
    this.label = label
    this.value = 0
    this.paint()
  }
  /** Shares only grow, because a bar that runs back tells nobody anything. */
  to(share: number) {
    const next = Math.min(1, Math.max(this.value, share))
    if (next === this.value) return
    this.value = next
    this.paint()
  }
  private paint() {
    const percent = Math.floor(this.value * 100)
    this.bar.style.setProperty('--share', String(this.value))
    this.bar.setAttribute('aria-valuenow', String(percent))
    if (this.words) this.words.textContent = `${this.label}, ${percent}%`
  }
}
/** Reads a JSON file and tells how much of it has arrived. Undefined if there is none. */
export async function json(url: string, heard?: (share: number) => void) {
  const r = await fetch(url)
  if (!r.ok || !r.headers.get('content-type')?.includes('json')) return
  // A compressed answer gives its packed size, which cannot be compared with the bytes read here.
  const total = r.headers.get('content-encoding') ? 0 : Number(r.headers.get('content-length'))
  if (!heard || !total || !r.body) return r.json()
  const parts: Uint8Array<ArrayBuffer>[] = []
  let got = 0
  for (const reader = r.body.getReader(); ;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    heard((got += value.length) / total)
  }
  return JSON.parse(await new Blob(parts).text())
}
