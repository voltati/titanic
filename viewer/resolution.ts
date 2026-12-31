// SPDX-License-Identifier: GPL-3.0-or-later
/** Adapt the backing buffer only. A single upload or missed refresh must not resize it. */
export class Resolution {
  readonly ceiling: number
  readonly floor: number
  ratio: number
  private samples: number[] = []
  private clear = 0
  private slow = 0
  constructor(device: number) {
    this.ratio = this.ceiling = Math.min(device, 1.5)
    this.floor = Math.min(this.ceiling, 0.42)
  }
  // Start the adaptive pass with at most a 720p frame on large displays.
  // The idle picture and fixed-size tools still use the full screen.
  start(width: number, height: number) {
    this.ratio = Math.min(this.ceiling, Math.max(2/3, Math.sqrt(1280*720 / (width*height))))
  }
  sample(ms: number) {
    this.samples.push(ms)
    if (this.samples.length < 12) return false
    const sorted = this.samples.sort((a, b) => a - b)
    this.samples = []
    const before = this.ratio
    // Trim one pause at each end. At 60 Hz a median alone cannot tell
    // 35 fps from 30, and a single long upload must not shrink the image.
    const mean = sorted.slice(1,-1).reduce((a,b) => a+b,0)/10
    const lower = Math.min(this.ceiling, 0.5), normal = Math.min(this.ceiling, 2/3)
    if (mean > 31) {
      this.slow = mean > 47 && before <= lower ? this.slow + 1 : 0
      const floor = this.slow >= 2 ? this.floor : Math.min(before,lower)
      const aim = before * Math.max(.65, Math.sqrt(26/mean))
      this.ratio = Math.max(floor, before > normal && aim < normal ? normal : aim)
      this.clear = 0
    } else {
      this.slow = 0
      const below = before < normal
      this.clear = mean < (below ? 25 : 22) ? this.clear + mean*12 : 0
      if (this.clear > (below ? 600 : 2200)) {
        this.ratio = Math.min(below ? normal : this.ceiling, before*(below ? 1.11 : 1.08))
        this.clear = 0
      }
    }
    return this.ratio !== before
  }
}
