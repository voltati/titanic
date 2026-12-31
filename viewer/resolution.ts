// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * Chooses how many pixels are drawn. The canvas keeps its size, only the picture drawn for it changes.
 * On the reference laptop most of a frame goes into geometry: half the width and height saved 1 to 11 ms of 20 to 31.
 * So a picture starts sharp, and a cut that does not make the frames faster is taken back.
 */
export class Resolution {
  readonly ceiling: number
  readonly floor: number
  ratio: number
  private samples: number[] = []
  private clear = 0
  private tried?: { ratio: number; mean: number }
  private hold = 0
  /** `small` is a phone held in the hand, where the pixels are fine and the picture is small. */
  constructor(device: number, small = false) {
    this.ratio = this.ceiling = Math.min(device, small ? 2 : 1.5)
    this.floor = Math.min(this.ceiling, small ? 1 : 0.6)
  }
  /** Large screens start with no more pixels than 1920 by 1080 has. The picture at rest still uses all of them. */
  start(width: number, height: number) {
    this.ratio = Math.min(this.ceiling, Math.max(this.floor, Math.sqrt((1920 * 1080) / (width * height))))
  }
  sample(ms: number) {
    this.samples.push(ms)
    if (this.samples.length < 12) return false
    const sorted = this.samples.sort((a, b) => a - b)
    this.samples = []
    const before = this.ratio
    // Trim one pause at each end. At 60 Hz a median alone cannot tell
    // 35 fps from 30, and a single long upload must not shrink the image.
    const mean = sorted.slice(1, -1).reduce((a, b) => a + b, 0) / 10
    if (this.hold) this.hold--
    const tried = this.tried
    this.tried = undefined
    if (tried && mean > tried.mean * 0.92) {
      // Fewer pixels did not help, so the time goes elsewhere. Give them back and leave it for about 15 seconds.
      this.ratio = tried.ratio
      this.hold = 40
      this.clear = 0
    } else if (mean > 34) {
      this.clear = 0
      if (!this.hold && before > this.floor) {
        this.tried = { ratio: before, mean }
        this.ratio = Math.max(this.floor, before * Math.max(0.75, Math.sqrt(28 / mean)))
      }
    } else {
      this.clear = mean < 24 ? this.clear + mean * 12 : 0
      if (this.clear > 1500) {
        this.ratio = Math.min(this.ceiling, before * 1.1)
        this.clear = 0
      }
    }
    return this.ratio !== before
  }
}
