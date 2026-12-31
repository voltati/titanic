// SPDX-License-Identifier: GPL-3.0-or-later
// The ship is drawn into a picture first, and that is copied to the page. The picture has two things the page itself lacks:
// several samples a pixel, which Chromium refuses a page on Intel graphics, so rails and windows do not flicker, and
// depth in floating point. With reversed depth that tells surfaces 2 cm apart from each other across the whole ship.
import * as T from 'three'
export class Smooth {
  samples: number
  /** Keep the page at full size and only change the size of the picture drawn for it. A new page size costs up to 0.3 s on this graphics chip. */
  fixed = false
  /** The part of the width and height that is drawn, with fixed. */
  scale = 1
  /** Size of the last picture in pixels. */
  drawn = new T.Vector2()
  private renderer: T.WebGLRenderer
  // Keep the full-size buffer ready while moving. A stop should not allocate
  // a new multisample buffer or discard the smaller one used on the next step.
  private targets = new Map<number, T.WebGLRenderTarget>()
  private page = new T.Scene()
  private flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private copy = new T.ShaderMaterial({
    uniforms: { map: { value: null as T.Texture | null }, part: { value: new T.Vector2(1, 1) }, page: { value: new T.Vector2(1, 1) } }, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 part, page; void main(){
      if( part == page ) gl_FragColor=vec4(texelFetch(map,ivec2(gl_FragCoord.xy),0).rgb,1.);
      else gl_FragColor=vec4(texture2D(map,gl_FragCoord.xy/page).rgb,1.); }`,
  })
  constructor(renderer: T.WebGLRenderer, samples = 4) {
    this.renderer = renderer
    this.samples = samples
    const sheet = new T.Mesh(new T.PlaneGeometry(2, 2), this.copy)
    sheet.frustumCulled = false
    this.page.add(sheet)
    renderer.info.autoReset = false
  }
  render(scene: T.Scene, cam: T.Camera, moving = false) {
    const r = this.renderer
    r.info.reset()
    if (!this.samples) return r.render(scene, cam)
    const { x, y } = r.getDrawingBufferSize(new T.Vector2())
    this.drawn.set(Math.round(x * this.scale), Math.round(y * this.scale))
    // When the automatic scaler has already cut the resolution, avoid four
    // colour and depth samples per pixel. Retain the float depth attachment.
    const samples = moving && r.getPixelRatio() * this.scale < .85 ? 0 : this.samples
    let target = this.targets.get(samples)
    if (!target) {
      target = new T.WebGLRenderTarget(this.drawn.x, this.drawn.y, { samples, colorSpace: T.SRGBColorSpace, minFilter: T.LinearFilter, magFilter: T.LinearFilter,
        depthTexture: new T.DepthTexture(this.drawn.x, this.drawn.y, T.FloatType), resolveDepthBuffer: false })
      // Colours and brightness are finished in the ship's own shaders, as if they drew on the page, so bright edges blend as the eye sees them.
      Object.assign(target, { isXRRenderTarget: true })
      // three.js makes the many-sample buffer plain RGBA8 then. The picture it is resolved into must have the same form, or WebGL refuses the copy.
      target.texture.internalFormat = 'RGBA8'
      this.targets.set(samples, target)
    }
    target.setSize(this.drawn.x, this.drawn.y)
    r.setRenderTarget(target)
    r.render(scene, cam)
    r.setRenderTarget(null)
    this.copy.uniforms.map.value = target.texture
    this.copy.uniforms.part.value.copy(this.drawn)
    this.copy.uniforms.page.value.set(x, y)
    const again = r.shadowMap.needsUpdate
    r.shadowMap.needsUpdate = false
    r.render(this.page, this.flat)
    r.shadowMap.needsUpdate = again
  }
}
