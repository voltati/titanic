// SPDX-License-Identifier: GPL-3.0-or-later
// Light. Units are lux and candela, with daylight reduced 40 times so that one
// float exposure covers both a lamp-lit cabin and the open deck.
// Lamps and sky reach surfaces through a small 3D grid per zone, computed by
// sky.mjs with walls and decks in the way. The sun is live, with a shadow map.
import * as T from 'three'
import { ship, World } from './physics.ts'
import { moments, outdoorsGLSL, strength, toSun, type Moment } from './outside.ts'

export const LUX = { sun: 900, sky: 340, lamp: 24 }
const lampColour = new T.Color(1, 0.8, 0.56) // carbon and early tungsten lamps, about 2500 K after white balance
const skyColour = new T.Color(0.86, 0.94, 1)
const sunColour = new T.Color(1, 0.95, 0.86)
/** The sun sky.mjs works with. The first moment is the one its grids and lists of shadows are made for. */
export const sunDirection = toSun(moments[0])
/** Light of the moment, shared by every material. The grids hold shares of sky, so they fit any hour. */
const skyLight = { value: skyColour.clone().multiplyScalar(LUX.sky) }
export const outside = {
  uSun: { value: sunDirection },
  uSky: { value: skyLight.value.clone().multiplyScalar(1 / Math.PI) },
  uSunLight: { value: new T.Color() },
  uTime: { value: 0 }, uWave: { value: 1 }, uSpeed: { value: 0 }, uCloud: { value: 0 }, uFlat: { value: 0 },
}
/** Half a pixel at a metre from the eye, for wires. */
export const pixel = { value: 0.001 }
/** What the hull mirrors: the sky and sea of the moment, with mean radiance near 1. */
export const mirror = { texture: undefined as T.Texture | undefined }

export type Probe = { file: string; min: number[]; dims: number[]; step: number; sees?: number[]; views?: string[][]; block?: number; casts?: string[] }
/** One zone's light grid, shared by all its materials. */
export class Volume {
  uniforms = {
    uLamp: { value: null as T.Texture | null },
    uSky: { value: null as T.Texture | null },
    uWall: { value: null as T.Texture | null },
    uDims: { value: new T.Vector3() },
    uMin: { value: new T.Vector3() },
    uInv: { value: new T.Vector3() },
    uStep: { value: 0.5 },
    uHas: { value: 0 },
    uOpen: { value: 0.3 },
    uRoofed: { value: 0 }, // 1 in the two zones of the glazed A deck screen
    uLampCol: { value: lampColour },
    uSkyCol: skyLight,
    uEvidence: evidenceUniform,
  }
  lamp?: Uint16Array
  sky?: Uint16Array
  probe?: Probe
  open = false
  /** outside: without a grid, a part of the hull stands in the open air. */
  async load(probe?: Probe, outside = false, roofed = false) {
    this.open = outside
    this.uniforms.uOpen.value = outside ? 0.75 : 0.3
    this.uniforms.uRoofed.value = roofed ? 1 : 0
    if (!probe) return
    const buffer = await (await fetch(probe.file)).arrayBuffer()
    const [nx, ny, nz] = probe.dims,
      n = nx * ny * nz
    if (buffer.byteLength !== n * 18) throw Error('light grid size ' + probe.file)
    this.probe = probe
    this.lamp = new Uint16Array(buffer, 0, n * 4)
    this.sky = new Uint16Array(buffer, n * 8, n)
    const make = (data: Uint16Array, format: T.PixelFormat) => {
      const t = new T.Data3DTexture(data as Uint16Array<ArrayBuffer>, nx, ny, nz)
      t.format = format
      t.type = T.HalfFloatType
      t.minFilter = t.magFilter = T.LinearFilter
      t.unpackAlignment = 1
      t.needsUpdate = true
      return t
    }
    const u = this.uniforms
    u.uLamp.value = make(this.lamp, T.RGBAFormat)
    u.uSky.value = make(this.sky, T.RedFormat)
    const wall = new T.Data3DTexture(new Uint8Array(buffer, n * 10, n * 8), nx, ny, nz * 2)
    wall.unpackAlignment = 1
    wall.needsUpdate = true
    u.uWall.value = wall
    u.uDims.value.set(nx, ny, nz)
    u.uMin.value.fromArray(probe.min)
    u.uInv.value.set(nx, ny, nz).multiplyScalar(probe.step)
    u.uInv.value.set(1 / u.uInv.value.x, 1 / u.uInv.value.y, 1 / u.uInv.value.z)
    u.uStep.value = probe.step
    u.uHas.value = 1
  }
  /** Average light arriving at a point: lamps in lux, sky as a share of open sky. */
  at(p: T.Vector3) {
    if (!this.probe || !this.lamp || !this.sky) return this.open ? { lamp: 0, sky: 0.9 } : undefined
    const { min, dims, step } = this.probe
    const i = [p.x, p.y, p.z].map((v, k) =>
      T.MathUtils.clamp(Math.floor((v - min[k]) / step), 0, dims[k] - 1),
    )
    const n = i[0] + dims[0] * (i[1] + dims[1] * i[2])
    const f = (k: number) => T.DataUtils.fromHalfFloat(this.lamp![n * 4 + k])
    return {
      lamp: Math.hypot(f(0), f(1), f(2)) * 0.4 + f(3),
      sky: T.DataUtils.fromHalfFloat(this.sky[n]),
    }
  }
  dispose() {
    this.uniforms.uLamp.value?.dispose()
    this.uniforms.uSky.value?.dispose()
    this.uniforms.uWall.value?.dispose()
  }
}
export const evidenceUniform = { value: 0 }
/** Is the visitor indoors? Then window panes show the daylight behind them. */
const indoors = { value: 0 }
export const certainty: Record<string, { colour: string; words: string }> = {
  A: { colour: '#2c6a9e', words: 'Seen on Titanic' },
  B: { colour: '#6fb7a5', words: 'Seen on Olympic, her sister' },
  C: { colour: '#dcb04a', words: 'From a later study' },
  D: { colour: '#b8432f', words: 'Unconfirmed' },
}
export function patch(
  m: T.MeshStandardMaterial,
  volume: Volume,
  conf: string | undefined,
  plain = false,
  kind: { outside?: boolean; wire?: boolean; packed?: boolean } = {},
) {
  if (kind.outside && mirror.texture) m.envMap = mirror.texture
  if (kind.wire) m.transparent = true
  const tint = {
    value: new T.Color(certainty[conf ?? '']?.colour ?? '#9a9a9a').convertLinearToSRGB(),
  }
  const stripe = { value: conf === 'D' ? 1 : 0 }
  m.lightMapIntensity = 120
  const pane = m.name === 'glass'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, volume.uniforms, { uTint: tint, uStripe: stripe, uIndoors: indoors, uPlain: { value: plain ? 1 : 0 }, uSun: { value: sunDirection }, uPixel: pixel })
    s.vertexShader = s.vertexShader
      // centroid: on a ledge seen edge-on the middle of a pixel can lie outside the triangle, and the position
      // worked out there is metres away. The ledge then took its light from another room and shone as a thin line.
      .replace('#include <common>', '#include <common>\ncentroid out vec3 vWP;' + (kind.wire ? '\nuniform float uPixel; varying float vThin;' : ''))
      // A wire thinner than a pixel is drawn a pixel wide and as much fainter, or it would break into dashes that flicker.
      .replace('#include <begin_vertex>', '#include <begin_vertex>' + (kind.wire ? `
        { float half_ = 2.8 * uPixel * max( 0.0, - ( modelViewMatrix * vec4( position, 1.0 ) ).z ), grow = max( 0.0, half_ - ${WIRE} );
        transformed += normalize( objectNormal ) * grow; vThin = ${WIRE} / ( ${WIRE} + grow ); }` : ''))
      .replace('varying vec3 vViewPosition;', 'centroid out vec3 vViewPosition;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        { vec4 q = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          q = instanceMatrix * q;
        #endif
        vWP = ( modelMatrix * q ).xyz; }`,
      )
    s.fragmentShader = s.fragmentShader
      .replace('varying vec3 vViewPosition;', 'centroid in vec3 vViewPosition;')
      .replace(
        '#include <common>',
        `#include <common>
        precision highp sampler3D;
        centroid in vec3 vWP;
        uniform sampler3D uLamp, uSky, uWall;
        uniform vec3 uDims, uMin, uInv, uLampCol, uSkyCol, uTint;
        uniform float uOpen, uRoofed, uStep, uHas, uEvidence, uStripe, uIndoors, uPlain;
        uniform vec3 uSun;
        /** Distance from the middle of a cell to the first wall on the side of f, in steps. 1 is none. */
        vec3 wallFrom( vec3 c, vec3 f ) {
          ivec3 i = ivec3( c );
          return mix( texelFetch( uWall, i + ivec3( 0, 0, int( uDims.z ) ), 0 ).xyz, texelFetch( uWall, i, 0 ).xyz, step( 0.0, f ) );
        }
        ${kind.wire ? 'varying float vThin;' : ''}
        ${pane ? outdoorsGLSL : ''}`,
      )
      .replace('#include <opaque_fragment>', (kind.wire ? 'diffuseColor.a *= min( 1.0, vThin * mix( 1.0, 1.5 * smoothstep( 0.1, 0.9, abs( dot( normal, normalize( vViewPosition ) ) ) ), smoothstep( 1.0, 0.7, vThin ) ) );\n' : '') + '#include <opaque_fragment>')
      .replace('#include <lights_fragment_begin>', sunlight.begin)
      .replace(
        '#include <lights_fragment_maps>',
        `#include <lights_fragment_maps>
        vec3 wn = inverseTransformDirection( geometryNormal, viewMatrix );
        vec4 lampHere = uOpen > 0.5 ? vec4( 0.0 ) : vec4( 0.0, 6.0, 0.0, 12.0 );
        float skyHere = uOpen;
        if ( uHas > 0.5 ) {
          // First the cell on the visible side: a little towards the eye and off the face can cross no wall.
          vec3 last = uDims - 1.0, toCell = uInv * uDims;
          vec3 near = vWP + wn * 0.06 + normalize( cameraPosition - vWP ) * 0.1;
          vec3 g = clamp( ( near - uMin ) * toCell - 0.5, vec3( 0.0 ), last );
          vec3 c = floor( g + 0.5 );
          vec3 wall = wallFrom( c, g - c );
          vec3 offset = sign( g - c ) * step( wall, abs( g - c ) ) * ( 1.0 - step( 0.998, wall ) );
          // Indoors, never step to a cell behind the face: it belongs to whatever is on the other side.
          if ( uOpen < 0.5 ) offset *= step( vec3( -0.5 ), offset * wn );
          c = clamp( c + offset, vec3( 0.0 ), last );
          // At the foot of a wall the first cell can lie below the deck, where no wall is found. Look again from the cell above,
          // on the axes not stepped yet, or the floor along the wall takes the empty cell on the far side of it.
          if ( uOpen < 0.5 && dot( offset, offset ) > 0.0 ) {
            wall = wallFrom( c, g - c );
            vec3 again = sign( g - c ) * step( wall, abs( g - c ) ) * ( 1.0 - step( 0.998, wall ) ) * ( 1.0 - abs( offset ) );
            c = clamp( c + again * step( vec3( -0.5 ), again * wn ), vec3( 0.0 ), last );
          }
          // Then out along the normal, but not through a wall or deck and never blended with a cell behind one.
          // Leaves carved just under a ceiling face up, and used to take their light from the open air above it.
          g = clamp( ( vWP + wn * uStep * 0.75 - uMin ) * toCell - 0.5, vec3( 0.0 ), last );
          g = c + clamp( g - c, -1.0, 1.0 ) * step( 0.998, wallFrom( c, g - c ) );
          vec3 at = ( g + 0.5 ) / uDims;
          lampHere = texture( uLamp, at );
          skyHere = texture( uSky, at ).r;
          // On the outside, thin plates can lie in a cell that counts as solid and holds no light, and the choice of
          // cell shows as square patches on flat plating. The air further out, blended between cells, is the floor.
          if ( uOpen > 0.5 ) {
            vec3 off = clamp( ( vWP + wn * uStep * 1.6 - uMin ) * toCell, vec3( 0.5 ), last + 0.5 ) / uDims;
            // What stands under a deck, to 3 cm, takes no sky from the cells above it. Rivet heads face up and would.
            float deck = wallFrom( c, vec3( 1.0 ) ).y;
            if ( deck < 0.998 && ( vWP.y - 0.03 - uMin.y ) * toCell.y - 0.5 < c.y + deck ) off.y = min( off.y, ( c.y + 0.5 ) / uDims.y );
            // Under a deck neither sample is safe beside a wall: one can start in a cell behind it and the other blends across it.
            // Only behind the glazed screen: elsewhere it blackens the feet of the deckhouses.
            // The cell further out lies on the visitor's side. Blended only where no wall is near, it sets the limits there.
            vec3 open = off * uDims - 0.5, mid = floor( open + 0.5 );
            vec3 side = open - mid, stop = wallFrom( mid, side );
            float air = texture( uSky, ( mid + side * step( 0.998, stop ) + 0.5 ) / uDims ).r;
            float roofed = uRoofed * smoothstep( 0.005, 0.03, air ) * ( 1.0 - smoothstep( 0.3, 0.5, air ) );
            skyHere = mix( max( skyHere, max( texture( uSky, off ).r, 0.06 ) ), max( clamp( skyHere, 0.7 * air, 1.25 * air ), 0.06 ), roofed );
          }
        }
        #ifndef USE_LIGHTMAP
          irradiance = uLampCol * ( max( dot( wn, lampHere.xyz ), 0.0 ) + lampHere.a )
            // In the open, faces turned down see dark water or deck and faces turned to the sun see the brighter half of the sky. By eye.
            + uSkyCol * skyHere * ( uOpen > 0.5 ? 0.72 + 0.36 * wn.y + 0.16 * dot( wn.xz, uSun.xz ) : 0.78 + 0.22 * wn.y );
          // A ceiling gets light back from the floor, which the grid does not carry. Take what falls on floors 1.8 m
          // below and send back a quarter of it. One figure for the whole ship.
          if ( uHas > 0.5 && uOpen < 0.5 && wn.y < -0.5 ) {
            vec4 under = texture( uLamp, clamp( ( vWP - vec3( 0.0, 1.8, 0.0 ) - uMin ) * uInv * uDims, vec3( 0.5 ), uDims - 0.5 ) / uDims );
            irradiance += uLampCol * ( max( under.y, 0.0 ) + under.a ) * 0.25 * smoothstep( 0.5, 0.9, -wn.y );
          }
                #endif
        // Avoid both shadow lookups when the face points away from the
        // sun or the interior sky mask below will multiply it by zero.
        #if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
        if ( ( uHas <= 0.5 || uOpen >= 0.5 || skyHere > 0.002 ) &&
             dot( geometryNormal, directionalLights[0].direction ) > 0.0 ) {
          ${sunlight.direct}
        }
        #endif
        // Where no sky is seen the sun cannot be either. This hides the shadow map's gaps along roof edges.
        if ( uHas > 0.5 && uOpen < 0.5 ) {
          float outside = smoothstep( 0.002, 0.03, skyHere );
          reflectedLight.directDiffuse *= outside;
          reflectedLight.directSpecular *= outside;
        }
        radiance *= ( uLampCol * ( length( lampHere.xyz ) * 0.5 + lampHere.a ) + uSkyCol * skyHere ) * RECIPROCAL_PI;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 160.0;',
      )
      .replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
        ${pane ? `{
          vec3 day = outdoors( normalize( vWP - cameraPosition ), uSun, uSkyCol * RECIPROCAL_PI ) * 0.8;
          // Held just below white, by eye, so the horizon stays visible while the eye is used to lamp light.
          #ifdef TONE_MAPPING
            float bright = max( day.r, max( day.g, day.b ) ) * toneMappingExposure;
            day *= min( 1.0, ( 0.55 + 0.35 * bright / ( 1.0 + bright ) ) / bright );
          #endif
          gl_FragColor.rgb = mix( gl_FragColor.rgb, day, uIndoors );
        }` : ''}`,
      )
      .replace(
        '#include <colorspace_fragment>',
        `#include <colorspace_fragment>
        if ( uEvidence > 1.5 ) {
          // Straight views for research: even light, own colours.
          vec3 en = inverseTransformDirection( normal, viewMatrix );
          gl_FragColor.rgb = sRGBTransferOETF( vec4( diffuseColor.rgb, 1.0 ) ).rgb * ( 0.90 + 0.10 * en.y + 0.08 * en.x - 0.05 * en.z );
        } else if ( uEvidence > 0.5 ) {
          vec3 en = inverseTransformDirection( nonPerturbedNormal, viewMatrix );
          float tone = 0.90 + 0.12 * en.y + 0.07 * en.x - 0.05 * en.z;
          tone *= 0.88 + 0.2 * sqrt( clamp( dot( diffuseColor.rgb, vec3( 0.3, 0.6, 0.1 ) ), 0.0, 1.0 ) );
          tone *= 1.0 - 0.45 * smoothstep( 0.15, 0.9, length( fwidth( en ) ) );
          if ( uStripe > 0.5 ) tone *= mod( gl_FragCoord.x + gl_FragCoord.y, 14.0 ) < 3.0 ? 0.78 : 1.0;
          // Plain rooms are paler: their certainty is about size and place only.
          gl_FragColor.rgb = mix( uTint, vec3( 0.93, 0.93, 0.9 ), uPlain * 0.5 ) * tone;
        }`,
      )
    if (kind.outside) {
      // The neutral curve subtracts almost all the light reflected by black paint.
      // Keep a fraction in the toe alone. White paint and bright metal stay as before.
      s.fragmentShader = s.fragmentShader.replace('#include <tonemapping_fragment>', `
        #ifdef TONE_MAPPING
          float dark = toneMappingExposure * min(gl_FragColor.r, min(gl_FragColor.g, gl_FragColor.b));
        #endif
        #include <tonemapping_fragment>
        #ifdef TONE_MAPPING
          gl_FragColor.rgb += dark * max(0.0, 0.62 - 4.0 * dark);
        #endif`)
    }
    if (kind.packed) {
      s.vertexShader = 'attribute vec2 finish; attribute vec4 proof; flat out vec2 vFinish; flat out vec4 vProof;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish=finish; vProof=proof;')
      s.fragmentShader = 'flat in vec2 vFinish; flat in vec4 vProof;\n' + s.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.y;')
        .replace('if ( uStripe >', 'if ( vProof.w >')
        .replace('gl_FragColor.rgb = mix( uTint,', 'gl_FragColor.rgb = mix( vProof.rgb,')
    }
  }
  m.customProgramCacheKey = () => 'ship-light' + pane + !!kind.wire + !!kind.packed + !!kind.outside
}

// One sun with two shadow maps: a fine one round the visitor, and one of the whole ship for everything beyond it.
const sunlight = (() => {
  const text = T.ShaderChunk.lights_fragment_begin, from = text.indexOf('#pragma unroll_loop_start', text.indexOf('DirectionalLightShadow directionalLightShadow;')), end = '#pragma unroll_loop_end', to = text.indexOf(end, from) + end.length
  if (from < 0) throw Error('three.js changed its lights')
  const look = (i: number) => `getShadow( directionalShadowMap[ ${i} ], directionalLightShadows[ ${i} ].shadowMapSize, directionalLightShadows[ ${i} ].shadowIntensity, directionalLightShadows[ ${i} ].shadowBias, directionalLightShadows[ ${i} ].shadowRadius, vDirectionalShadowCoord[ ${i} ] )`
  const direct = `
    directionalLight = directionalLights[ 0 ];
    getDirectionalLightInfo( directionalLight, directLight );
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
    if ( receiveShadow ) {
      vec2 q = abs( vDirectionalShadowCoord[ 0 ].xy / vDirectionalShadowCoord[ 0 ].w - 0.5 ) * 2.0;
      float beyond = smoothstep( 0.86, 0.98, max( q.x, q.y ) ), lit = 0.0;
      if ( beyond < 1.0 ) lit += ( 1.0 - beyond ) * ${look(0)};
      if ( beyond > 0.0 ) lit += beyond * ${look(1)};
      directLight.color *= lit;
    }
    #endif
    RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
`
  return { begin: text.slice(0, from) + text.slice(to), direct }
})()
/** Half the thickness of a wire in metres, as the hull's builder draws them. */
const WIRE = '0.018'

export class Daylight {
  sun = new T.DirectionalLight(sunColour, LUX.sun)
  /** Gives no light. It only holds the shadow map of the whole ship. */
  whole = new T.DirectionalLight(sunColour, 0)
  moment: Moment = moments[0]
  /** Bounds of everything that throws a shadow. */
  ship = new T.Box3()
  private stale = true
  private env: T.PMREMGenerator
  private scene: T.Scene
  dome: T.Mesh
  exposure = 0
  /** The eye has adapted, so a picture at rest can stay as it is. */
  settled = false
  private lastShadow = new T.Vector3(1e9, 0, 0)
  renderer: T.WebGLRenderer
  constructor(scene: T.Scene, renderer: T.WebGLRenderer) {
    this.renderer = renderer
    renderer.toneMapping = T.NeutralToneMapping // keeps wood and paint their own colour
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    const sun = this.sun
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, {
      left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 300,
    })
    sun.shadow.autoUpdate = this.whole.shadow.autoUpdate = false
    sun.shadow.radius = 1.6
    sun.shadow.bias = -0.000175 // 5 cm. Twice that lets the sun through a deck onto the top of the wall under it. Half of it draws stripes on flat hatches.
    sun.shadow.normalBias = 0 // some walls are sheets facing inwards, where this would push the wrong way
    sun.layers.enable(5)
    this.whole.castShadow = true
    this.whole.shadow.mapSize.set(4096, 4096)
    this.whole.shadow.radius = 1
    this.whole.layers.enable(5)
    scene.add(sun, sun.target, this.whole, this.whole.target)
    this.scene = scene
    this.dome = new T.Mesh(
      new T.SphereGeometry(400, 32, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: outside,
        vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          #ifdef USE_REVERSED_DEPTH_BUFFER
            gl_Position.z = 0.;
          #else
            gl_Position.z = gl_Position.w;
          #endif
          }`,
        fragmentShader: `varying vec3 vD; uniform vec3 uSun,uSky,uSunLight; uniform float uTime,uCloud,uFlat;
          ${outdoorsGLSL}
          float hash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
          float noise( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f );
            return mix( mix( hash( i ), hash( i + vec2( 1, 0 ) ), f.x ), mix( hash( i + vec2( 0, 1 ) ), hash( i + 1. ), f.x ), f.y ); }
          void main(){
            vec3 d = normalize( vD ), c = outdoors( d, uSun, uSky );
            float mu = dot( d, uSun );
            c += uSunLight * 40. * smoothstep( .99998, .999992, mu );
            if ( uCloud > 0. && d.y > .004 ) {
              // Thin broken cloud. No source for the clouds of these days has been found.
              vec2 p = d.xz / ( d.y + .12 ) * 1.6 + vec2( uTime * .002, 0. ), w = vec2( .35, 1. );
              float n = 0., a = .5; for ( int i = 0; i < 5; i++ ) { n += a * noise( p * w ); p = p * 2.03 + 17.; w = mix( w, vec2( 1. ), .4 ); a *= .5; }
              float cover = smoothstep( .78 - uCloud * .6, 1.02 - uCloud * .35, n ) * smoothstep( .004, .12, d.y ) * .8;
              vec3 white = uSky * 1.5 + uSunLight * ( .1 + .25 * pow( max( mu, 0. ), 6. ) );
              c = mix( c, white, cover );
            }
            gl_FragColor = vec4( c, 1. );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          }`,
      }),
    )
    this.dome.frustumCulled = false
    // Draw the sky at the far plane, after opaque surfaces, so covered pixels skip the cloud shader.
    this.dome.renderOrder = 1001
    scene.add(this.dome)
    // Reflections: a plain room of sky, wall and floor tones with mean radiance near 1.
    const env = new T.Scene()
    env.add(
      new T.Mesh(
        new T.SphereGeometry(10, 24, 16),
        new T.ShaderMaterial({
          side: T.BackSide,
          vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: 'varying vec3 vD; void main(){ vec3 d=normalize(vD); float s=smoothstep(.55,.9,sin(d.x*4.)*sin(d.z*5.)*step(.1,d.y)); gl_FragColor=vec4(vec3(mix(.45,1.35,smoothstep(-.6,.7,d.y))+s*2.),1.); }',
        }),
      ),
    )
    const pmrem = new T.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(env, 0.02).texture
    this.env = pmrem
    this.set(moments[0])
  }
  /** Changes the hour: sun, sky, sea and what the hull mirrors. */
  set(m: Moment) {
    this.moment = m
    toSun(m, sunDirection)
    const { sun, sky } = strength(m.sun[0]), low = 1 - T.MathUtils.smoothstep(m.sun[0], 0, 22)
    LUX.sun = 900 * sun
    LUX.sky = 340 * sky
    this.sun.color.copy(sunColour).lerp(new T.Color(1, 0.55, 0.26), low)
    this.sun.intensity = LUX.sun
    skyLight.value.copy(skyColour).multiplyScalar(LUX.sky)
    outside.uSky.value.copy(skyLight.value).multiplyScalar(1 / Math.PI)
    outside.uSunLight.value.copy(this.sun.color).multiplyScalar(LUX.sun)
    outside.uWave.value = m.wave
    outside.uSpeed.value = m.speed
    outside.uCloud.value = m.cloud
    const around = new T.Scene(), ball = new T.Mesh(new T.SphereGeometry(10, 48, 32), new T.ShaderMaterial({
      side: T.BackSide, uniforms: { uSun: outside.uSun },
      vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; uniform vec3 uSun; ${outdoorsGLSL} void main(){ gl_FragColor=vec4(outdoors(normalize(vD),uSun,vec3(1.)),1.); }`,
    }))
    around.add(ball)
    const old = mirror.texture
    mirror.texture = this.env.fromScene(around, 0.01).texture
    ball.geometry.dispose()
    ball.material.dispose()
    this.scene.traverse((o) => { if (o instanceof T.Mesh) for (const k of [o.material].flat()) if (k.envMap && k.envMap === old) k.envMap = mirror.texture })
    old?.dispose()
    this.stale = true
    this.lastShadow.set(1e9, 0, 0)
  }
  /** The map of the whole ship is wanted again. */
  redraw() { this.stale = true }
  private fit() {
    const w = this.whole, c = this.ship.getCenter(new T.Vector3())
    w.target.position.copy(c)
    w.position.copy(c).addScaledVector(sunDirection, 200)
    w.target.updateMatrixWorld()
    const m = new T.Matrix4().lookAt(w.position, c, new T.Vector3(0, 1, 0)).setPosition(w.position).invert(), b = new T.Box3()
    for (let i = 0; i < 8; i++) b.expandByPoint(new T.Vector3(i & 1 ? this.ship.max.x : this.ship.min.x, i & 2 ? this.ship.max.y : this.ship.min.y, i & 4 ? this.ship.max.z : this.ship.min.z).applyMatrix4(m))
    const k = w.shadow.camera
    Object.assign(k, { left: b.min.x - 1, right: b.max.x + 1, bottom: b.min.y - 1, top: b.max.y + 1, near: -b.max.z - 5, far: -b.min.z + 5 })
    k.updateProjectionMatrix()
    w.shadow.bias = -0.1 / (k.far - k.near)
  }
  /** The fine shadow map follows the visitor, or lies on the nearest part of the ship. Both are redrawn only when they have to be. */
  follow(p: T.Vector3, force = false) {
    this.dome.position.copy(p)
    const at = this.ship.isEmpty() ? p : this.ship.clampPoint(p, new T.Vector3())
    if (this.stale && !this.ship.isEmpty()) {
      this.stale = false
      this.fit()
      this.whole.shadow.needsUpdate = this.renderer.shadowMap.needsUpdate = true
    }
    // At a distance the whole map already covers the ship. Keep the last fine patch
    // stationary until the visitor returns. Its central 44 m still cover every step.
    if (!force && this.sun.shadow.map && this.lastShadow.x !== 1e9 && (p.distanceToSquared(at) > 36 ** 2 || this.lastShadow.distanceToSquared(at) < 8 ** 2)) return
    this.lastShadow.copy(at)
    this.sun.target.position.copy(at)
    this.sun.position.copy(at).addScaledVector(sunDirection, 200)
    this.sun.shadow.needsUpdate = this.renderer.shadowMap.needsUpdate = true
  }
  /** Set by the ship view: daylight beside a walkway, and the light at a point there. */
  walk?: { outlook(p: T.Vector3): number; reading(p: T.Vector3): { lamp: number; sky: number } | undefined }
  /** Eyes adapt between lamp light and the open deck in about a second. */
  adapt(eye: T.Vector3, ahead: T.Vector3, world: World, volume: Volume | undefined, dt: number, wait = false) {
    if (wait && this.exposure) return
    let light = 0
    const beside = volume && this.walk ? this.walk.outlook(eye) : 0
    const at = volume ? (volume.at(eye)?.sky ?? 0) : 1
    const inside = 1 - T.MathUtils.smoothstep(at, 0.45, 0.7)
    indoors.value = this.exposure ? T.MathUtils.lerp(indoors.value, inside, 1 - Math.exp(-dt * 5)) : inside
    // Meter where the visitor stands, just ahead, and further into the view.
    const far = ahead.clone().sub(eye).multiplyScalar(2.6)
    const reach = far.length()
    far.normalize()
    // In the open, a wall close in front must not let the meter read the dark room behind it.
    // Indoors, looking up must not let it read the open sky above the deck.
    if ((at > 0.45 || (ahead.y > eye.y + 0.8 && (volume?.at(ahead)?.sky ?? 0) > 0.45)) && world.blocked(eye, far, eye.distanceTo(ahead))) ahead = eye
    const clear = world.blocked(eye, far, reach + 0.3) ? 1 : reach
    far.multiplyScalar(clear).add(eye)
    for (const [p, weight] of [[eye, 0.3], [ahead, 0.3], [far, 0.4]] as const) {
      const here = volume ? ((beside && this.walk!.reading(p)) || volume.at(p) || { lamp: 25, sky: 0.3 }) : { lamp: 0, sky: 1 }
      // Glass is not in the collision shapes, so indoors the sun counts only by the share of sky seen.
      const sunlit = here.sky > 0.04 && !world.blocked(p, sunDirection, 90) ? 0.35 * T.MathUtils.smoothstep(here.sky, 0.25, 0.7) : 0
      light += weight * Math.log(Math.max(1, here.lamp + here.sky * LUX.sky + sunlit * LUX.sun))
    }
    light = Math.exp(light) // the logarithmic mean keeps one bright shaft from darkening the whole view
    // On a walkway the daylight beside it holds the eye too: by half on an open side, by a quarter behind a
    // glazed screen, where little of the sky reaches the spot.
    if (beside) {
      const share = T.MathUtils.lerp(0.25, 0.5, T.MathUtils.smoothstep(at, 0.05, 0.2))
      light = Math.max(light, light ** (1 - share) * (beside * LUX.sky) ** share)
    }
    // Rooms are held darker than the open deck, by eye against W. H. Rau's 1911 photograph of Olympic's staircase.
    const key = T.MathUtils.lerp(1.9, 2.75, T.MathUtils.smoothstep(light, 90, 400))
    const goal = T.MathUtils.clamp(key / Math.max(light, 1), 0.002, 0.26)
    // Eyes close faster than they open. A slow change towards the light left the open deck white for a second.
    this.exposure = this.exposure
      ? this.exposure * Math.pow(goal / this.exposure, 1 - Math.exp(-dt * (goal < this.exposure ? 6 : 2.6)))
      : goal
    this.settled = Math.abs(Math.log(goal / this.exposure)) < 0.02
    this.renderer.toneMappingExposure = this.exposure
  }
}
export const lampPosition = (l: number[]) => ship(l)
