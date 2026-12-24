import type { HouseScene, TimeOfDay } from '../../types';
import type { ShaderSettings } from './shaderSettings';

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  // Top-left UV origin (0,0) matches HTML Canvas 2D directly with zero vertical flip bugs.
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vUv;

uniform sampler2D uScene;
uniform vec2 uResolution;
uniform float uTime;
uniform float uSceneKind;      // 0.0 = outside, 1.0 = inside
uniform float uTimeOfDay;      // 0.0 = day, 1.0 = dusk, 2.0 = night
uniform vec2 uMouse;           // normalized [0..1], top-left origin
uniform float uMouseActive;    // 0.0 = idle, 1.0 = hovering

// Individual effect weights
uniform float uNoise;
uniform float uNormal;
uniform float uRoughness;
uniform float uAo;
uniform float uShadow;
uniform float uReflection;
uniform float uFresnel;
uniform float uFog;
uniform float uAces;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

// 1. Mobile-safe procedural value noise + 4-octave fBm (avoids mediump overflow)
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * vnoise(p);
    p = p * 2.07 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return value;
}

// 2. Sobel luminance-derived tangent-space normal map
vec3 deriveNormal(vec2 uv, vec2 px) {
  float tl = luma(texture2D(uScene, uv + vec2(-px.x, -px.y)).rgb);
  float t  = luma(texture2D(uScene, uv + vec2( 0.0,  -px.y)).rgb);
  float tr = luma(texture2D(uScene, uv + vec2( px.x, -px.y)).rgb);
  float l  = luma(texture2D(uScene, uv + vec2(-px.x,  0.0 )).rgb);
  float r  = luma(texture2D(uScene, uv + vec2( px.x,  0.0 )).rgb);
  float bl = luma(texture2D(uScene, uv + vec2(-px.x,  px.y)).rgb);
  float b  = luma(texture2D(uScene, uv + vec2( 0.0,   px.y)).rgb);
  float br = luma(texture2D(uScene, uv + vec2( px.x,  px.y)).rgb);

  float dx = (tr + 2.0 * r + br) - (tl + 2.0 * l + bl);
  float dy = (bl + 2.0 * b + br) - (tl + 2.0 * t + tr);
  return normalize(vec3(-dx * 2.8, -dy * 2.8, 1.0));
}

// 3. Material-aware roughness map modulated by procedural micro-noise
float estimateRoughness(vec3 col, vec2 uv, float edgeMag) {
  float lum = luma(col);
  float maxC = max(col.r, max(col.g, col.b));
  float minC = min(col.r, min(col.g, col.b));
  float sat = maxC - minC;
  // Bright low-edge regions (window panes, lamp bulbs, brass/gold, water/stone highlights) are glossier
  float glossy = smoothstep(0.42, 0.90, lum) * (1.0 - smoothstep(0.08, 0.35, edgeMag));
  // Subtle green foliage & textured dark wood stay rougher/matte
  float foliage = smoothstep(0.02, 0.16, col.g - max(col.r, col.b));
  float micro = (vnoise(uv * 110.0) - 0.5) * 0.16;
  float r = mix(0.84, 0.22, clamp(glossy + (1.0 - sat) * 0.08, 0.0, 1.0));
  r = clamp(r + foliage * 0.12 + micro * uNoise, 0.14, 0.96);
  return r;
}

// 9. ACES Filmic Tone Mapping (Narkowicz 2015)
vec3 acesFilmic(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 px = 1.0 / uResolution;
  vec2 sampleUv = vUv;
  vec3 rawBase = texture2D(uScene, vUv).rgb;

  // --- LIVE ORGANIC WIND SWAY (strictly on green tree leaves & vines across Day/Dusk/Night!) ---
  float baseLeaf = smoothstep(0.008, 0.048, rawBase.g - max(rawBase.r, rawBase.b));
  float canopyZone = 0.0;
  if (uSceneKind < 0.5) {
    // Left big oak canopy
    float oakX = (1.0 - smoothstep(0.18, 0.30, vUv.x));
    float oakY = smoothstep(0.08, 0.16, vUv.y) * (1.0 - smoothstep(0.54, 0.65, vUv.y));
    // Right pine tree boughs beside the treehouse
    float pineX = smoothstep(0.79, 0.86, vUv.x);
    float pineY = smoothstep(0.14, 0.22, vUv.y) * (1.0 - smoothstep(0.50, 0.62, vUv.y));
    // Subtle garden bush rustle along lawn edge
    float bushY = smoothstep(0.66, 0.72, vUv.y) * (1.0 - smoothstep(0.84, 0.90, vUv.y));
    canopyZone = max(max(oakX * oakY, pineX * pineY * 0.92), bushY * 0.38);
  } else {
    // Inside cutaway: peeking left oak tree & hanging Workshop ivy vines
    float yardOak = (1.0 - smoothstep(0.12, 0.20, vUv.x)) * smoothstep(0.28, 0.36, vUv.y) * (1.0 - smoothstep(0.68, 0.80, vUv.y));
    float ivy = smoothstep(0.15, 0.20, vUv.x) * (1.0 - smoothstep(0.35, 0.40, vUv.x)) * smoothstep(0.26, 0.30, vUv.y) * (1.0 - smoothstep(0.42, 0.48, vUv.y));
    canopyZone = max(yardOak * 0.9, ivy * 0.65);
  }

  float swayMask = baseLeaf * canopyZone;
  if (swayMask > 0.001) {
    float gust =
      sin(uTime * 1.45 + vUv.y * 6.5 + vUv.x * 3.8) * 0.62 +
      sin(uTime * 3.25 + vUv.x * 16.0 - vUv.y * 11.0) * 0.38;
    float flutter = sin(uTime * 4.8 + vUv.x * 28.0 + vUv.y * 22.0) * 0.22;
    vec2 windOff = vec2(
      (gust + flutter) * 0.0038,
      sin(uTime * 2.1 + vUv.x * 12.0) * 0.0014
    ) * swayMask;
    vec2 candUv = clamp(vUv + windOff, 0.0, 1.0);
    vec3 candCol = texture2D(uScene, candUv).rgb;
    float candLeaf = smoothstep(0.006, 0.042, candCol.g - max(candCol.r, candCol.b));
    if (candLeaf > 0.14) {
      sampleUv = candUv;
    }
  }

  vec3 src = texture2D(uScene, sampleUv).rgb;
  float baseLum = luma(src);

  // Time-of-day physically flavored directional lighting vectors & palettes
  vec3 keyDir;
  vec3 keyColor;
  vec3 rimColor;
  vec3 fogColor;
  float exposure;

  if (uTimeOfDay < 0.5) {
    // Daylight: bright upper-right sun
    keyDir = normalize(vec3(0.55, -0.58, 0.60));
    keyColor = vec3(1.0, 0.95, 0.84);
    rimColor = vec3(1.0, 0.92, 0.72);
    fogColor = vec3(0.95, 0.93, 0.86);
    exposure = 1.05;
  } else if (uTimeOfDay < 1.5) {
    // Dusk: low warm amber sun from right
    keyDir = normalize(vec3(0.76, -0.26, 0.59));
    keyColor = vec3(1.0, 0.72, 0.44);
    rimColor = vec3(1.0, 0.68, 0.36);
    fogColor = vec3(0.55, 0.40, 0.46);
    exposure = 1.04;
  } else {
    // Night: crisp upper-left moonlight
    keyDir = normalize(vec3(-0.48, -0.62, 0.62));
    keyColor = vec3(0.58, 0.72, 1.0);
    rimColor = vec3(0.56, 0.78, 1.0);
    fogColor = vec3(0.14, 0.20, 0.36);
    exposure = 1.02;
  }

  vec3 N = deriveNormal(sampleUv, px * 1.4);
  float edgeMag = length(N.xy);
  float roughness = estimateRoughness(src, sampleUv, edgeMag);
  vec3 V = vec3(0.0, 0.0, 1.0);

  // Convert sRGB to linear space for physically consistent lighting (strict >0 prevents GLSL ES NaN)
  vec3 lin = pow(max(src, vec3(0.0001)), vec3(2.2));

  // --- 2. NORMAL MAPPING + 3. ROUGHNESS-AWARE SPECULAR ---
  if (uNormal > 0.001 || uRoughness > 0.001) {
    float ndl = max(dot(N, keyDir), 0.0);
    float flatNdl = max(keyDir.z, 0.0);
    float normalRelief = (ndl - flatNdl) * 0.42 * uNormal;
    lin *= (1.0 + normalRelief * keyColor);

    // Roughness-modulated GGX-like Blinn-Phong specular highlight
    vec3 H = normalize(keyDir + V);
    float shininess = mix(46.0, 5.0, roughness);
    float specBase = pow(max(dot(N, H), 0.0001), shininess);
    float specMask = (1.0 - roughness * 0.85);
    lin += keyColor * specBase * specMask * 0.22 * (0.35 + 0.65 * uRoughness);

    // Dynamic cursor lantern light gliding over surfaces!
    if (uMouseActive > 0.01) {
      vec3 toMouse = vec3((uMouse - vUv) * vec2(uResolution.x / uResolution.y, 1.0), 0.24);
      float dist = length(toMouse);
      float atten = exp(-dist * dist * 14.0) * uMouseActive;
      vec3 mDir = normalize(vec3(toMouse.x, toMouse.y, 0.26));
      float mDiff = max(dot(N, mDir), 0.0);
      vec3 mH = normalize(mDir + V);
      float mSpec = pow(max(dot(N, mH), 0.0001), shininess) * specMask;
      vec3 lanternCol = vec3(1.0, 0.78, 0.46);
      lin += lanternCol * atten * (mDiff * 0.13 * uNormal + mSpec * 0.16 * uRoughness);
    }
  }

  // --- 4. MULTI-SCALE AMBIENT OCCLUSION (cavity/crevice grounding) ---
  if (uAo > 0.001) {
    float occ = 0.0;
    float r1 = 2.0;
    float r2 = 5.5;
    vec2 dirs[8];
    dirs[0] = vec2( 1.0,  0.0);
    dirs[1] = vec2(-1.0,  0.0);
    dirs[2] = vec2( 0.0,  1.0);
    dirs[3] = vec2( 0.0, -1.0);
    dirs[4] = vec2( 0.707,  0.707);
    dirs[5] = vec2(-0.707,  0.707);
    dirs[6] = vec2( 0.707, -0.707);
    dirs[7] = vec2(-0.707, -0.707);
    for (int i = 0; i < 8; i++) {
      float n1 = luma(texture2D(uScene, vUv + dirs[i] * px * r1).rgb);
      float n2 = luma(texture2D(uScene, vUv + dirs[i] * px * r2).rgb);
      // Darker adjacent pixels inside recesses deepen contact occlusion cleanly
      occ += smoothstep(0.02, 0.36, baseLum - n1) * 0.58;
      occ += smoothstep(0.04, 0.42, baseLum - n2) * 0.42;
    }
    occ = clamp(occ / 8.0, 0.0, 1.0);
    float aoFactor = 1.0 - occ * 0.44 * uAo;
    lin *= aoFactor;
  }

  // --- 5. SOFT DIRECTIONAL SHADOW (5-tap penumbra march along light direction) ---
  if (uShadow > 0.001) {
    vec2 marchStep = normalize(vec2(keyDir.x, keyDir.y)) * px * 5.2;
    float occluder = 0.0;
    float weightSum = 0.0;
    for (int i = 1; i <= 5; i++) {
      float fi = float(i);
      vec2 suv = clamp(vUv + marchStep * fi, 0.0, 1.0);
      float sl = luma(texture2D(uScene, suv).rgb);
      // Shadow receiver is brighter than an upstream dark occluder (eave/tree/chimney)
      float w = 1.0 - (fi - 1.0) * 0.16;
      occluder += smoothstep(0.06, 0.42, baseLum - sl) * w;
      weightSum += w;
    }
    float sh = clamp(occluder / weightSum, 0.0, 1.0);
    float groundBias = smoothstep(0.18, 0.88, vUv.y);
    // Avoid darkening glowing lamps/windows directly
    float emMask = 1.0 - smoothstep(0.68, 0.94, baseLum);
    lin *= (1.0 - sh * groundBias * emMask * 0.28 * uShadow);
  }

  // --- 6. PLANAR REFLECTION ---
  if (uReflection > 0.001) {
    float ripple = (vnoise(vec2(vUv.x * 28.0 + uTime * 0.35, vUv.y * 42.0 - uTime * 0.22)) - 0.5) * 0.006;
    if (uSceneKind < 0.5) {
      // Outside: dewy cobblestone path & subtle garden puddle reflection centered on the walkway
      float floorY = 0.81;
      float pathBand = smoothstep(floorY - 0.03, 0.97, vUv.y);
      float centerPath = 1.0 - smoothstep(0.08, 0.36, abs(vUv.x - 0.5));
      float wetMask = pathBand * (0.28 + 0.72 * centerPath);
      vec2 rUv = vec2(clamp(vUv.x + ripple, 0.0, 1.0), clamp(2.0 * floorY - vUv.y, 0.02, 0.98));
      vec3 refl = pow(max(texture2D(uScene, rUv).rgb, vec3(0.0001)), vec3(2.2));
      float rLum = luma(refl);
      float fres = 0.18 + 0.62 * pow(max(pathBand, 0.0001), 1.6);
      lin = mix(lin, lin + refl * (0.35 + rLum * 0.65), wetMask * fres * 0.30 * uReflection);
    } else {
      // Inside: subtle polished hardwood specular reflection under ground & upper floors
      float floor0 = 0.865;
      float band0 = smoothstep(floor0 - 0.01, 0.96, vUv.y);
      float xRoom0 = smoothstep(0.12, 0.18, vUv.x) * (1.0 - smoothstep(0.84, 0.95, vUv.x));
      vec2 rUv0 = vec2(clamp(vUv.x + ripple * 0.35, 0.0, 1.0), clamp(2.0 * floor0 - vUv.y, 0.05, 0.95));
      vec3 refl0 = pow(max(texture2D(uScene, rUv0).rgb, vec3(0.0001)), vec3(2.2));
      float warmMask0 = smoothstep(0.28, 0.82, luma(refl0));
      lin += refl0 * band0 * xRoom0 * (0.22 + warmMask0 * 0.45) * 0.24 * uReflection;

      float floor1 = 0.575;
      float band1 = smoothstep(floor1 - 0.008, floor1 + 0.025, vUv.y) * (1.0 - smoothstep(floor1 + 0.025, floor1 + 0.05, vUv.y));
      float xRoom1 = smoothstep(0.13, 0.18, vUv.x) * (1.0 - smoothstep(0.79, 0.83, vUv.x));
      vec2 rUv1 = vec2(clamp(vUv.x + ripple * 0.25, 0.0, 1.0), clamp(2.0 * floor1 - vUv.y, 0.05, 0.95));
      vec3 refl1 = pow(max(texture2D(uScene, rUv1).rgb, vec3(0.0001)), vec3(2.2));
      lin += refl1 * band1 * xRoom1 * 0.18 * uReflection;
    }
  }

  // --- 7. FRESNEL RIM LIGHT (Schlick grazing edge glow) ---
  if (uFresnel > 0.001) {
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(max(1.0 - ndv, 0.0001), 2.6);
    float rimAlign = 0.38 + 0.62 * max(dot(normalize(vec3(N.xy, 0.05)), normalize(vec3(keyDir.x, keyDir.y, 0.1))), 0.0);
    // Keep interiors gentler so walls stay clean
    float sceneScale = uSceneKind < 0.5 ? 1.0 : 0.62;
    lin += rimColor * fresnel * rimAlign * smoothstep(0.12, 0.72, edgeMag) * 0.34 * sceneScale * uFresnel;
  }

  // --- 8. VOLUMETRIC FOG & DIAGONAL LIGHT SHAFTS ---
  if (uFog > 0.001) {
    float drift = uTime * (uTimeOfDay < 0.5 ? 0.032 : 0.022);
    float mistN = fbm(vec2(vUv.x * 4.2 + drift, vUv.y * 2.8 - drift * 0.3));
    float heightBand = uSceneKind < 0.5
      ? smoothstep(0.46, 0.98, vUv.y) * 0.55 + smoothstep(0.28, 0.0, vUv.y) * 0.18
      : smoothstep(0.25, 0.95, vUv.y) * 0.18;
    float mistAmt = mistN * heightBand * (uTimeOfDay > 1.5 ? 0.30 : uTimeOfDay > 0.5 ? 0.24 : 0.16);
    lin = mix(lin, pow(max(fogColor, vec3(0.0001)), vec3(2.2)), clamp(mistAmt * uFog, 0.0, 0.34));

    // Diagonal volumetric god-rays / light shafts
    float rayCoord = uTimeOfDay > 1.5 ? (vUv.x * 1.15 - vUv.y * 0.78) : (vUv.x * 1.1 + vUv.y * 0.78);
    float rayNoise = fbm(vec2(rayCoord * 5.2 + drift * 1.35, vUv.y * 1.4));
    float rays = pow(max(smoothstep(0.44, 0.88, rayNoise), 0.0001), 1.8);
    float rayEnvelope = uSceneKind < 0.5
      ? (1.0 - smoothstep(0.05, 0.95, vUv.y)) * (0.45 + 0.55 * smoothstep(0.0, 0.35, uTimeOfDay > 1.5 ? (1.0 - vUv.x) : vUv.x))
      : smoothstep(0.18, 0.55, vUv.y) * (1.0 - smoothstep(0.68, 0.96, vUv.y)) * 0.48;
    vec3 rayCol = uTimeOfDay > 1.5
      ? vec3(0.45, 0.62, 0.98)
      : uTimeOfDay > 0.5
        ? vec3(1.0, 0.72, 0.42)
        : vec3(1.0, 0.95, 0.76);
    lin += rayCol * rays * rayEnvelope * 0.16 * uFog;
  }

  // --- 1. PROCEDURAL MICRO-GRAIN (breaks digital flatness subtly) ---
  if (uNoise > 0.001) {
    float grain = (hash21(vUv * uResolution + vec2(fract(uTime * 13.7) * 97.3, fract(uTime * 7.1) * 53.9)) - 0.5);
    float subtleFbm = (fbm(vUv * 22.0 + uTime * 0.08) - 0.5) * 0.018;
    lin += vec3(grain * 0.022 + subtleFbm) * uNoise;
  }

  // --- 9. ACES FILMIC TONE MAPPING + sRGB GAMMA ---
  vec3 outColor;
  if (uAces > 0.5) {
    outColor = acesFilmic(max(lin * exposure, vec3(0.0)));
    // Slight warm saturation recovery after ACES curve
    float ol = luma(outColor);
    outColor = mix(vec3(ol), outColor, 1.06);
  } else {
    outColor = clamp(lin, 0.0, 1.0);
  }

  outColor = pow(max(outColor, vec3(0.0001)), vec3(1.0 / 2.2));
  gl_FragColor = vec4(outColor, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export class SceneShaderPipeline {
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private buffer: WebGLBuffer | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  public readonly supported: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    gl.useProgram(program);
    const names = [
      'uScene',
      'uResolution',
      'uTime',
      'uSceneKind',
      'uTimeOfDay',
      'uMouse',
      'uMouseActive',
      'uNoise',
      'uNormal',
      'uRoughness',
      'uAo',
      'uShadow',
      'uReflection',
      'uFresnel',
      'uFog',
      'uAces',
    ];
    for (const name of names) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform1i(this.uniforms.uScene, 0);

    this.gl = gl;
    this.program = program;
    this.texture = texture;
    this.buffer = buffer;
    this.supported = true;
  }

  public render(
    sourceCanvas: HTMLCanvasElement,
    width: number,
    height: number,
    elapsed: number,
    scene: HouseScene,
    timeOfDay: TimeOfDay,
    mouseNorm: { x: number; y: number; active: number },
    settings: ShaderSettings,
  ): boolean {
    const gl = this.gl;
    if (!gl || !this.program || !this.texture || gl.isContextLost()) return false;

    gl.viewport(0, 0, width, height);
    gl.useProgram(this.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

    const tod = timeOfDay === 'day' ? 0.0 : timeOfDay === 'dusk' ? 1.0 : 2.0;
    gl.uniform2f(this.uniforms.uResolution, width, height);
    gl.uniform1f(this.uniforms.uTime, elapsed);
    gl.uniform1f(this.uniforms.uSceneKind, scene === 'outside' ? 0.0 : 1.0);
    gl.uniform1f(this.uniforms.uTimeOfDay, tod);
    gl.uniform2f(this.uniforms.uMouse, mouseNorm.x, mouseNorm.y);
    gl.uniform1f(this.uniforms.uMouseActive, mouseNorm.active);

    gl.uniform1f(this.uniforms.uNoise, settings.proceduralNoise);
    gl.uniform1f(this.uniforms.uNormal, settings.normalMapping);
    gl.uniform1f(this.uniforms.uRoughness, settings.roughnessMap);
    gl.uniform1f(this.uniforms.uAo, settings.ambientOcclusion);
    gl.uniform1f(this.uniforms.uShadow, settings.softShadow);
    gl.uniform1f(this.uniforms.uReflection, settings.planarReflection);
    gl.uniform1f(this.uniforms.uFresnel, settings.fresnelRim);
    gl.uniform1f(this.uniforms.uFog, settings.volumetricFog);
    gl.uniform1f(this.uniforms.uAces, settings.acesToneMapping ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  }

  public dispose() {
    const gl = this.gl;
    if (!gl) return;
    if (this.texture) gl.deleteTexture(this.texture);
    if (this.buffer) gl.deleteBuffer(this.buffer);
    if (this.program) gl.deleteProgram(this.program);
    this.gl = null;
    this.program = null;
    this.texture = null;
    this.buffer = null;
  }
}
