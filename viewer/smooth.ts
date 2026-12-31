// SPDX-License-Identifier: GPL-3.0-or-later
// The ship is drawn into a picture first, and that is copied to the page. The picture has two things the page itself lacks:
// several samples a pixel, which Chromium refuses a page on Intel graphics, so rails and windows do not flicker, and
// depth in floating point. With reversed depth that tells surfaces 2 cm apart from each other across the whole ship.
import * as T from 'three'
/** A picture with the same form as the page, so both use the same shaders. */
export function picture(width: number, height: number, samples: number) {
  const target = new T.WebGLRenderTarget(width, height, { samples, colorSpace: T.SRGBColorSpace, minFilter: T.LinearFilter, magFilter: T.LinearFilter,
    depthTexture: new T.DepthTexture(width, height, T.FloatType), resolveDepthBuffer: false })
  // Colours and brightness are finished in the ship's own shaders, as if they drew on the page, so bright edges blend as the eye sees them.
  Object.assign(target, { isXRRenderTarget: true })
  // three.js makes the many-sample buffer plain RGBA8 then. The picture it is resolved into must have the same form, or WebGL refuses the copy.
  target.texture.internalFormat = 'RGBA8'
  return target
}
export class Smooth {
  samples: number
  /**
   * The part of the width and height that is drawn. The page's own canvas keeps its size: setting it empties the canvas,
   * which showed as a black flash, and costs up to 0.3 s on this graphics chip.
   */
  scale = 1
  /** Size of the last picture in pixels. */
  drawn = new T.Vector2()
  private renderer: T.WebGLRenderer
  // One picture for moving and one for rest, so that a stop does not allocate a new buffer.
  private targets = new Map<boolean, T.WebGLRenderTarget>()
  private page = new T.Scene()
  private flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private copy = new T.ShaderMaterial({
    uniforms: { map: { value: null as T.Texture | null }, part: { value: new T.Vector2(1, 1) }, page: { value: new T.Vector2(1, 1) } }, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 part, page; void main(){
      if( part == page ) gl_FragColor=vec4(texelFetch(map,ivec2(gl_FragCoord.xy),0).rgb,1.);
      else {
        // Catmull-Rom from nine reads. Plain blending between four pixels makes a smaller picture look soft and blocky.
        vec2 at=gl_FragCoord.xy/page*part, c=floor(at-.5)+.5, f=at-c;
        vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f), w12=w1+w2;
        vec2 p0=(c-1.)/part, p3=(c+2.)/part, p12=(c+w2/w12)/part;
        vec3 q=(texture2D(map,vec2(p0.x,p0.y)).rgb*w0.x+texture2D(map,vec2(p12.x,p0.y)).rgb*w12.x+texture2D(map,vec2(p3.x,p0.y)).rgb*w3.x)*w0.y
          +(texture2D(map,vec2(p0.x,p12.y)).rgb*w0.x+texture2D(map,vec2(p12.x,p12.y)).rgb*w12.x+texture2D(map,vec2(p3.x,p12.y)).rgb*w3.x)*w12.y
          +(texture2D(map,vec2(p0.x,p3.y)).rgb*w0.x+texture2D(map,vec2(p12.x,p3.y)).rgb*w12.x+texture2D(map,vec2(p3.x,p3.y)).rgb*w3.x)*w3.y;
        gl_FragColor=vec4(clamp(q,0.,1.),1.);
      } }`,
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
    const samples = this.samples
    let target = this.targets.get(moving)
    if (!target) {
      target = picture(this.drawn.x, this.drawn.y, samples)
      this.targets.set(moving, target)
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
