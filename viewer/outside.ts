// SPDX-License-Identifier: GPL-3.0-or-later
// The world round the ship: where she is and when, with the sun, sky and sea of that hour.
import * as T from 'three'

export type Moment = {
  id: string
  name: string
  when: string
  /** Altitude and true bearing in degrees, worked out for the hour and place with the NOAA formulas. */
  sun: [number, number]
  /** True bearing of the bow. */
  heading: number
  /** Metres a second through the water. */
  speed: number
  /** Slope of the waves: 1 is a fresh breeze in the open sea. */
  wave: number
  cloud: number
}
// Times of the calls: arrival at Cherbourg 18:35, Queenstown 11:30 to 13:30, ship on GMT.
// Unconfirmed: every heading, the clouds and the size of the waves. At anchor she is taken to lie bow to the north-north-west wind.
export const moments: Moment[] = [
  { id: 'atlantic', name: 'Open sea', when: '12 April, 3 in the afternoon', sun: [45.1, 209.8], heading: 250, speed: 10.8, wave: 1, cloud: 0.35 },
  { id: 'southampton', name: 'Leaving Southampton', when: '10 April, a quarter past noon', sun: [47, 182.9], heading: 145, speed: 3, wave: 0.35, cloud: 0.15 },
  { id: 'cherbourg', name: 'Off Cherbourg', when: '10 April, 25 to 7 in the evening', sun: [1.8, 280.3], heading: 337, speed: 0, wave: 0.4, cloud: 0.2 },
  { id: 'queenstown', name: 'Off Queenstown', when: '11 April, noon', sun: [45.9, 167.8], heading: 337, speed: 0, wave: 0.6, cloud: 0.45 },
]
/** Direction to the sun in the axes of three.js: x aft, y up, z to port. */
export function toSun(m: Moment, out = new T.Vector3()) {
  const a = (m.sun[0] * Math.PI) / 180, r = ((m.sun[1] - m.heading) * Math.PI) / 180
  return out.set(-Math.cos(r) * Math.cos(a), Math.sin(a), -Math.sin(r) * Math.cos(a))
}
/** Light of a clear sky against that at 45 degrees. Air mass after Kasten and Young, haze after Meinel. */
export function strength(altitude: number) {
  const mass = (a: number) => 1 / (Math.sin((a * Math.PI) / 180) + 0.50572 * Math.pow(a + 6.07995, -1.6364))
  const through = (a: number) => Math.pow(0.7, Math.pow(mass(a), 0.678))
  return { sun: through(altitude) / through(45), sky: T.MathUtils.clamp(Math.pow(Math.sin((altitude * Math.PI) / 180) / Math.SQRT1_2, 0.75), 0.02, 1.1) }
}

/** Radiance of the sky in a direction. sun: direction, sky0: mean radiance. */
export const skyGLSL = `vec3 skyAt( vec3 d, vec3 sun, vec3 sky0 ) {
  float h = max( d.y, 0. ), low = 1. - smoothstep( .02, .4, sun.y ), mu = max( dot( d, sun ), 0. );
  float side = .5 + .5 * dot( normalize( d.xz + 1e-5 ), normalize( sun.xz + 1e-5 ) );
  vec3 rim = mix( vec3( 1.75, 1.8, 1.8 ), mix( vec3( .9, .85, 1. ), vec3( 2.6, 1.5, .8 ), side * side ), low );
  vec3 top = mix( vec3( .42, .68, 1.12 ), vec3( .55, .68, .98 ), low );
  vec3 c = mix( rim, top, pow( smoothstep( 0., mix( .75, .5, low ), h ), .7 ) );
  c += vec3( 1.2, 1., .75 ) * ( pow( mu, 12. ) * .5 + pow( mu, 300. ) * 1.5 ) * ( 1. - .5 * low );
  return sky0 * c;
}`
/** Sky and a plain sea in a direction, for window panes and reflections. */
export const outdoorsGLSL = `${skyGLSL}
vec3 outdoors( vec3 d, vec3 sun, vec3 sky0 ) {
  float h = d.y;
  vec3 sea = mix( skyAt( normalize( vec3( d.x, .02, d.z ) ), sun, sky0 ) * vec3( .55, .62, .68 ), sky0 * vec3( .06, .12, .15 ), smoothstep( 0., -.25, h ) );
  return mix( sea, skyAt( d, sun, sky0 ), smoothstep( -.002, .002, h ) );
}`

/** A square of sea surface that repeats: slopes in r and g, squared slope in b, height in a. Smaller copies keep the lost slope as roughness. */
export function waves() {
  const N = 256, data = new Uint8Array(N * N * 4), sx = new Float32Array(N * N), sy = new Float32Array(N * N), hh = new Float32Array(N * N)
  let seed = 7
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  for (let i = 0; i < 90; i++) {
    const k = 3 * Math.pow(14, random()), a = (random() + random() + random() - 1.5) * 1.5
    const kx = Math.round(k * Math.cos(a)), ky = Math.round(k * Math.sin(a)), kk = Math.hypot(kx, ky), phase = random() * 6.283
    if (!kk) continue
    const slope = Math.pow(kk, -0.35), cx = new Float32Array(N), cy = new Float32Array(N), dx = new Float32Array(N), dy = new Float32Array(N)
    for (let n = 0; n < N; n++) {
      const u = (6.283185307 * kx * n) / N + phase, v = (6.283185307 * ky * n) / N
      cx[n] = Math.cos(u); dx[n] = Math.sin(u); cy[n] = Math.cos(v); dy[n] = Math.sin(v)
    }
    for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) {
      const s = dx[x] * cy[y] + cx[x] * dy[y], c = cx[x] * cy[y] - dx[x] * dy[y]
      hh[o] += (c * slope) / kk; sx[o] -= (s * slope * kx) / kk; sy[o] -= (s * slope * ky) / kk
    }
  }
  let top = 0, tall = 0
  for (let o = 0; o < N * N; o++) { top = Math.max(top, Math.abs(sx[o]), Math.abs(sy[o])); tall = Math.max(tall, Math.abs(hh[o])) }
  for (let o = 0; o < N * N; o++) {
    const a = sx[o] / top, b = sy[o] / top
    data.set([127.5 + 127.5 * a, 127.5 + 127.5 * b, 255 * Math.min(1, (a * a + b * b) / 2), 127.5 + (127.5 * hh[o]) / tall], o * 4)
  }
  const t = new T.DataTexture(data, N, N)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.minFilter = T.LinearMipmapLinearFilter
  t.magFilter = T.LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

/** The sea round the ship, with a hole in her shape so none stands inside the hull. */
export class Sea extends T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
  level: number
  /** outline: [x, half breadth] along the waterline, in ship coordinates. */
  constructor(level: number, outline: number[][], uniforms: Record<string, T.IUniform>) {
    const shape = new T.Shape().absarc(135, 0, 6000, 0, Math.PI * 2, false)
    const side = outline.map(([x, y]) => new T.Vector2(x, Math.max(0.01, y)))
    shape.holes.push(new T.Path([...side, ...side.map((p) => new T.Vector2(p.x, -p.y)).reverse()]))
    // The breadth along the length, for the ship's reflection.
    const n = 64, from = outline[0][0], to = outline.at(-1)![0], half = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const x = from + ((to - from) * i) / (n - 1), k = Math.max(1, outline.findIndex((p) => p[0] >= x)), [a, b] = [outline[k - 1], outline[k]]
      half[i] = a[1] + (b[1] - a[1]) * T.MathUtils.clamp((x - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1)
    }
    const breadth = new T.DataTexture(half, n, 1, T.RedFormat, T.FloatType)
    breadth.needsUpdate = true
    super(new T.ShapeGeometry(shape, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({
      uniforms: { ...uniforms, uWaves: { value: waves() }, uBreadth: { value: breadth }, uEnds: { value: new T.Vector2(from, to) } },
      vertexShader: 'varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
      fragmentShader: `varying vec3 vP; uniform vec3 uSun,uSky,uSunLight; uniform float uTime,uWave,uSpeed,uFlat; uniform sampler2D uWaves,uBreadth; uniform vec2 uEnds;
        ${skyGLSL}
        float halfAt( float x ) {
          float u = ( x - uEnds.x ) / ( uEnds.y - uEnds.x );
          u = clamp( u, 0., 1. ) * 63.; float i = floor( u );
          return mix( texelFetch( uBreadth, ivec2( int( i ), 0 ), 0 ).r, texelFetch( uBreadth, ivec2( int( min( i + 1., 63. ) ), 0 ), 0 ).r, u - i );
        }
        vec4 patchAt( vec2 p, float size, float turn, float speed ) {
          float c = cos( turn ), s = sin( turn );
          vec4 t = texture2D( uWaves, ( mat2( c, -s, s, c ) * p + vec2( uTime * speed, 0. ) ) / size );
          vec2 g = t.rg * 2. - 1.;
          return vec4( mat2( c, s, -s, c ) * g, t.b * 2., t.a );
        }
        void main(){
          vec3 V = cameraPosition - vP; float far = length( V ); V /= far;
          // She moves ahead, so the water runs aft.
          vec2 p = vP.xz - vec2( uTime * uSpeed, 0. );
          vec4 a = patchAt( p, 173., 2.2, 6. ), b = patchAt( p, 47., 1.7, 3.2 ), c = patchAt( p, 11.3, 2.7, 1.5 );
          float gust = .75 + .5 * texture2D( uWaves, p / 900. ).a;
          vec3 k = vec3( .16, .2, .2 ) * uWave * vec3( 1., gust, gust );
          vec2 slope = a.xy * k.x + b.xy * k.y + c.xy * k.z;
          vec3 lost = max( vec3( a.z - dot( a.xy, a.xy ), b.z - dot( b.xy, b.xy ), c.z - dot( c.xy, c.xy ) ), 0. ) * k * k;
          float rough = lost.x + lost.y + lost.z + .0008 + .0025 * uWave;
          vec3 N = normalize( vec3( -slope.x, 1., -slope.y ) );
          float face = max( dot( N, V ), .0 ), spread = sqrt( rough );
          // Rough water far away shows the faces turned to the eye, so it never becomes a full mirror.
          float F = .02 + .98 * pow( 1. - clamp( face + spread * .9, 0., 1. ), 5. );
          vec3 R = reflect( -V, N ); R.y = abs( R.y ) + spread * .7; R = normalize( R );
          vec3 sky = skyAt( R, uSun, uSky );
          // The ship in the water: a black side, white above it.
          float sideZ = sign( vP.z ), hb = halfAt( vP.x + R.x * 4. );
          if ( R.z * sideZ < 0. ) {
            float t = ( abs( vP.z ) - hb ) / max( 1e-4, -R.z * sideZ ), x = vP.x + R.x * t, h = R.y * t, sharp = .6 + spread * t * 1.5;
            float on = smoothstep( uEnds.x - sharp, uEnds.x + sharp, x ) * ( 1. - smoothstep( uEnds.y - sharp, uEnds.y + sharp, x ) );
            vec3 hull = uSky * mix( .03, .55, smoothstep( 9.5 - sharp, 9.5 + sharp, h ) );
            sky = mix( sky, hull, on * ( 1. - smoothstep( 17. - sharp, 17. + sharp * 2., h ) ) );
          }
          vec3 deep = ( uSky + uSunLight * max( uSun.y, 0. ) * .25 ) * vec3( .018, .05, .062 );
          vec3 col = mix( deep, sky, F );
          // Sun on the waves, after Cox and Munk.
          vec3 H = normalize( V + uSun );
          vec2 off = -H.xz / H.y - slope; float r2 = rough + .0004;
          float glint = exp( -dot( off, off ) / r2 ) / ( 3.1416 * r2 );
          float FH = .02 + .98 * pow( 1. - max( dot( H, V ), 0. ), 5. );
          col += uSunLight * min( FH * glint / ( 4. * max( V.y, .03 ) * pow( H.y, 4. ) ), 6. ) * smoothstep( 0., .03, uSun.y );
          vec3 rim = skyAt( normalize( vec3( -V.x, .012, -V.z ) ), uSun, uSky );
          col = mix( col, rim, 1. - exp( -far / 5200. ) );
          gl_FragColor = vec4( col, 1. );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }))
    this.renderOrder = 1000 // Behind opaque ship surfaces, before the sky.
    this.level = level
    this.position.y = level
    this.frustumCulled = false
  }
  /** Under water, and in rooms below the waterline, there is no sea to look at. */
  see(eye: T.Vector3) {
    this.visible = eye.y > this.level + 0.3
  }
}
