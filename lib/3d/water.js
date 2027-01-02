import * as THREE from "three";
import { sharedMaterial } from "@components/3d/materials";
import { ATMOSPHERE_GLSL, displayColor } from "@lib/3d/atmosphere";
import { FOG } from "@lib/3d/light";
import {
  FALLS,
  OUTLANDS,
  TARN,
  WATER_Y,
  WORLD,
  lerp,
  plateauMask,
  riverHalfWidth,
  riverZ,
  shoreDistance,
  smoothstep,
} from "@lib/3d/terrain";

// All the water there is, as one mesh: the river below the falls, the bay, the
// sea, the tarn and the stream up on the plateau. The sheets reach a little
// way in under the banks, so the land itself cuts the waterline. What the
// shader needs to know about a spot is baked into the vertices:
//   x  distance to the shore (negative in the water, like shoreDistance)
//   y  how open it is: 0 between wooded banks, 1 at sea
//   z  how fast it drifts downstream
const UNDER_THE_BANK = 1.6;

/** Where the falls leave the plateau and where they land, for a given z. */
export function fallsProfile(z) {
  let lip = FALLS.x + 4;
  while (lip > FALLS.x - 8 && plateauMask(lip, z) < 0.985) lip -= 0.1;
  return { lip, foot: lip + 7.4 };
}

export const FALLS_Z = riverZ(FALLS.x);
export const FALLS_HALF_WIDTH = riverHalfWidth(FALLS.x) + 0.3;
/** Upstream of this the plateau's stream takes over from the falls' sheet. */
export const BRINK_X = FALLS.x - 5;
const FOOT_X = fallsProfile(FALLS_Z).foot;

class SheetBuilder {
  positions = [];
  water = [];
  index = [];

  /** A grid of columns × rows points; at(u, v) gives [x, y, z, open, flow]. */
  add(columns, rows, at) {
    const start = this.positions.length / 3;
    for (let i = 0; i <= columns; i++) {
      for (let j = 0; j <= rows; j++) {
        const [x, y, z, open, flow] = at(i / columns, j / rows);
        this.positions.push(x, y, z);
        this.water.push(shoreDistance(x, z), open, flow);
      }
    }
    const stride = rows + 1;
    for (let i = 0; i < columns; i++) {
      for (let j = 0; j < rows; j++) {
        const a = start + i * stride + j;
        this.index.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
      }
    }
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("aWater", new THREE.Float32BufferAttribute(this.water, 3));
    geometry.setIndex(this.index);
    geometry.computeBoundingSphere();
    return geometry;
  }
}

export function buildWater() {
  const sheets = new SheetBuilder();

  // A stretch of river from one x to another, as wide as its bed.
  const stretch = (from, to, columns, rows, { y = WATER_Y, flow = 0.55, open = () => 0 } = {}) =>
    sheets.add(columns, rows, (u, v) => {
      const x = lerp(from, to, u);
      const half = riverHalfWidth(x) + UNDER_THE_BANK;
      return [x, y, riverZ(x) + lerp(-half, half, v), open(x), flow];
    });

  const open = (x) => smoothstep((x - 62) / 95);
  stretch(FALLS.x, 62, 120, 14);
  stretch(62, WORLD.halfX, 68, 66, { open });
  stretch(WORLD.halfX, OUTLANDS.extent, 60, 86, { open });
  // Upstream there is only ever a strip of it in sight.
  // Its last stretch ends where the cliff does, which is not a straight line.
  sheets.add(34, 10, (u, v) => {
    const half = riverHalfWidth(FALLS.x) + UNDER_THE_BANK;
    const { lip } = fallsProfile(FALLS_Z + lerp(-half, half, v));
    const x = lerp(-WORLD.halfX, lip - 0.1, u);
    return [x, FALLS.top, riverZ(x) + lerp(-half, half, v), 0, 1.3];
  });
  stretch(-OUTLANDS.extent, -WORLD.halfX, 64, 4, { y: FALLS.top, flow: 1.3 });

  sheets.add(56, 9, (u, v) => {
    const angle = -u * Math.PI * 2; // this way round, or it faces down
    const r = 1.2 * Math.sqrt(v);
    return [
      TARN.x + Math.cos(angle) * TARN.rx * r,
      WATER_Y,
      TARN.z + Math.sin(angle) * TARN.rz * r,
      0,
      0,
    ];
  });

  return sheets.build();
}

const NOISE_GLSL = /* glsl */ `
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
  }
`;

const waterVertexShader = /* glsl */ `
  uniform float uTime;
  attribute vec3 aWater;
  varying vec3 vWorld;
  varying vec3 vWater;

  #include <common>
  #include <shadowmap_pars_vertex>

  void main() {
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    // The whole surface breathes a hand's width, which moves the waterline.
    vWorld.y += 0.035 * sin(uTime * 0.7);
    vWater = aWater;
    vec4 worldPosition = vec4(vWorld, 1.0);
    vec3 transformedNormal = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
    #include <shadowmap_vertex>
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const waterFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixels;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform vec3 uShallow;
  uniform vec3 uMid;
  uniform vec3 uDeep;
  uniform vec3 uBanks;
  uniform vec3 uFoam;
  varying vec3 vWorld;
  varying vec3 vWater;

  #include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>

  ${ATMOSPHERE_GLSL}
  ${NOISE_GLSL}

  // Low-poly ripples without the polygons: the surface is cut into triangles
  // whose corners bob up and down. Returns the slope of the triangle p is in,
  // and a number that is its own.
  vec3 facet(vec2 p, float speed) {
    vec2 cell = floor(p + dot(p, vec2(0.3660254)));
    vec2 a = p - cell + dot(cell, vec2(0.2113249));
    vec2 corner = a.x > a.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec2 e1 = corner - 0.2113249;
    vec2 e2 = vec2(0.5773503);
    float h0 = sin(uTime * speed + 6.2832 * hash(cell));
    float h1 = sin(uTime * speed + 6.2832 * hash(cell + corner)) - h0;
    float h2 = sin(uTime * speed + 6.2832 * hash(cell + 1.0)) - h0;
    float det = e1.x * e2.y - e1.y * e2.x;
    vec2 slope = vec2(h1 * e2.y - h2 * e1.y, h2 * e1.x - h1 * e2.x) / det;
    return vec3(slope, hash(cell * 1.7 + corner * 3.1));
  }

  void main() {
    vec3 ray = vWorld - cameraPosition;
    float dist = length(ray);
    vec3 view = ray / dist;

    float open = vWater.y;
    vec2 drift = vec2(uTime * vWater.z, 0.0);
    vec2 p = vWorld.xz - drift;

    // Ripples smaller than a pixel would only flicker, so they flatten out.
    float pixel = max(length(dFdx(vWorld.xz)), length(dFdy(vWorld.xz)));
    float nearby = 1.0 - smoothstep(0.12, 0.7, pixel);
    float midway = 1.0 - smoothstep(0.7, 3.6, pixel);
    vec2 warp = vec2(noise(p * 0.21), noise(p * 0.21 + 17.0)) * 1.6;
    vec3 small = facet((p + warp) * 0.62, 1.5);
    vec3 large = facet((p + warp) * 0.145 + 9.0, 0.8);
    float still = vWater.z > 0.0 ? 1.0 : 0.45; // the tarn lies like a mirror
    vec2 slope = still * (small.xy * 0.019 * nearby + large.xy * 0.013 * midway);
    vec3 normal = normalize(vec3(-slope.x, 1.0, -slope.y));

    // Looking down into it: sand first, then deeper and deeper water.
    float depth = -vWater.x;
    vec3 body = mix(uShallow, uMid, smoothstep(0.7, 3.4, depth));
    body = mix(body, uDeep, smoothstep(2.8, 9.0 + 24.0 * open, depth));
    body *= 1.0 + 2.2 * dot(normal.xz, normalize(SUN_LIGHT.xz));

    // What stands on the bank shades it, which is what ties the two together.
    float sunlit = getShadowMask();
    body *= mix(vec3(0.60, 0.68, 0.78), vec3(1.0), sunlit);

    // Looking along it: the sky, and between the banks the trees below it.
    vec3 bounced = reflect(view, normal);
    // Far water is rough at this distance and mirrors more than the horizon,
    // which is what keeps the sea blue under a peach sky.
    bounced.y = abs(bounced.y) + 0.16 * smoothstep(20.0, 260.0, dist) + 0.05 * open;
    bounced = normalize(bounced);
    vec3 mirror = skyGradient(bounced);
    float trees = (1.0 - open) * (1.0 - smoothstep(0.05, 0.34, bounced.y));
    mirror = mix(mirror, uBanks, trees * 0.72);
    float grazing = 1.0 - clamp(-dot(view, normal), 0.0, 1.0);
    float fresnel = 0.05 + 0.72 * pow(grazing, 3.2);
    vec3 color = mix(body, mirror, fresnel);

    // The sun on the water: a soft path, and facets that catch it in turn.
    float towards = max(dot(bounced, SUN_DISC), 0.0);
    color += vec3(1.0, 0.78, 0.48) * (0.30 * pow(towards, 40.0))
      * (1.0 - trees) * (0.4 + 0.6 * sunlit);
    // As big on a sharp screen as on a coarse one.
    float grain = exp2(ceil(log2(max(pixel * uPixels / 260.0, 0.3))));
    vec2 spark = p / grain;
    vec2 within = fract(spark) - 0.5;
    spark = floor(spark);
    float own = hash(spark);
    float blink = smoothstep(0.55, 1.0, sin(uTime * (1.0 + own * 2.2) + own * 80.0));
    float glint = 1.0 - smoothstep(0.0, 0.34, abs(within.x) + abs(within.y));
    color += vec3(1.0, 0.92, 0.72) * glint * blink * step(0.62, hash(spark + 7.0))
      * smoothstep(0.87, 0.985, towards) * (1.0 - 0.6 * trees) * sunlit;

    // Foam along the waterline: a worn edge that stays, and a thin line that
    // comes rolling in every few seconds.
    float shore = depth - 0.85;
    float ragged = noise(vWorld.xz * 1.3 + uTime * 0.12);
    float fine = 1.0 - smoothstep(0.5, 1.4, pixel);
    float edge = 1.0 - smoothstep(0.02, 0.16, shore - 0.34 * ragged);
    float beat = fract(uTime * 0.16 + noise(vWorld.xz * 0.11) * 1.5);
    float line = abs(shore - mix(2.1, 0.15, beat) - 0.35 * (ragged - 0.5));
    float rolling = (1.0 - smoothstep(0.03, 0.13, line)) * sin(beat * 3.1416)
      * smoothstep(0.38, 0.6, noise(vWorld.xz * 0.55 + 4.0));
    float foam = max(edge * 0.85, rolling * 0.6 * fine);

    // White water where the falls come down, torn apart as it drifts off.
    vec2 foot = vWorld.xz - vec2(${FOOT_X.toFixed(2)}, ${FALLS_Z.toFixed(2)});
    if (vWater.z < 1.0 && vWater.z > 0.0 && foot.x < 34.0) {
      float reach = length(vec2(max(abs(foot.x) - 0.5, 0.0), max(abs(foot.y) - 4.6, 0.0)));
      float churn = noise(vec2(foot.x - uTime * 2.1, foot.y * 1.1) * 0.9)
        * 0.6 + noise(vec2(foot.x - uTime * 1.5, foot.y) * 2.3) * 0.4;
      float cover = exp(-reach * 0.34) * 1.15 + 0.16 * exp(-max(foot.x, 0.0) * 0.07);
      float rings = smoothstep(0.86, 0.97, sin(reach * 2.4 - uTime * 2.6 + churn * 1.5))
        * exp(-reach * 0.16) * 0.55;
      foam = max(foam, max(smoothstep(0.0, 0.16, cover - churn), rings));
    }
    color = mix(color, uFoam * mix(vec3(0.72, 0.80, 0.90), vec3(1.0), sunlit), foam);

    // Clear at the edge, where you see the bottom through it.
    float alpha = mix(0.5, 0.96, smoothstep(0.3, 3.2, depth));
    alpha = max(max(alpha, fresnel), foam);
    float haze = smoothstep(uFogNear, uFogFar, dist);
    gl_FragColor = vec4(applyHaze(color, ray, uFogNear, uFogFar), mix(alpha, 1.0, haze));
  }
`;

const fallsVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.x += sin(uv.x * 23.0 + uv.y * 9.0 - uTime * 5.0) * 0.12 * uv.y;
    vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

// uv.x runs across the falls, uv.y from the lip to the foot.
const fallsFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform vec3 uMid;
  uniform vec3 uFall;
  uniform vec3 uSpray;
  uniform vec3 uFoam;
  varying vec2 vUv;
  varying vec3 vWorld;

  ${ATMOSPHERE_GLSL}
  ${NOISE_GLSL}

  void main() {
    // Falling water speeds up, so the streaks are long at the foot.
    float fall = sqrt(vUv.y + 0.02) * 3.6 - uTime * 1.7;
    float across = vUv.x * 11.0;
    float strands = noise(vec2(across * 2.6, fall * 1.5));
    float threads = noise(vec2(across * 6.5, fall * 2.4 + 8.0));
    float broad = noise(vec2(across * 0.75 + 5.0, fall * 0.5 + 3.0));
    float streak = strands * 0.45 + broad * 0.35 + threads * 0.2;

    // Three tones with soft steps between them, like the facets of the land.
    // The cliff faces away from the sun, so most of it stays a cool grey white.
    vec3 color = mix(uMid, uFall, smoothstep(0.30, 0.40, streak + 0.16 * vUv.y));
    color = mix(color, uSpray, smoothstep(0.48, 0.56, streak + 0.08 * vUv.y));
    color = mix(color, uFoam, smoothstep(0.66, 0.74, streak + 0.05 * vUv.y));
    color = mix(color, uSpray, smoothstep(0.78, 1.0, vUv.y + 0.14 * strands));
    // Before the edge it is still river, and the sun catches it as it tips.
    color = mix(mix(uMid, uFall, 0.35), color, smoothstep(0.12, 0.24, vUv.y));
    color = mix(color, uFoam, 0.75 * smoothstep(0.10, 0.17, vUv.y + 0.07 * strands)
      * (1.0 - smoothstep(0.18, 0.30, vUv.y + 0.07 * threads)));

    float side = min(vUv.x, 1.0 - vUv.x);
    float alpha = smoothstep(0.0, 0.07, side - 0.05 * strands) * 0.97
      * smoothstep(0.0, 0.07, vUv.y);
    vec3 ray = vWorld - cameraPosition;
    gl_FragColor = vec4(applyHaze(color, ray, uFogNear, uFogFar), alpha);
  }
`;

/** One clock and one haze for everything that moves like water or air. Hand
 *  these to a material's constructor: passed as a JSX prop, react-three-fiber
 *  copies each uniform and the copy never hears about the next frame. */
export const sharedUniforms = {
  uTime: { value: 0 },
  uFogNear: { value: FOG.near },
  uFogFar: { value: FOG.far },
  uPixels: { value: 900 }, // height of the canvas, for sizing points and glints
};

export function advanceUniforms(delta, fog, pixels) {
  const { uTime, uFogNear, uFogFar, uPixels } = sharedUniforms;
  uTime.value = (uTime.value + delta) % 3600;
  uPixels.value = pixels;
  if (fog) {
    uFogNear.value = fog.near;
    uFogFar.value = fog.far;
  }
}

const colors = {
  uShallow: { value: displayColor("#9ccfb6") },
  uMid: { value: displayColor("#4a9fa6") },
  uDeep: { value: displayColor("#24698a") },
  uFall: { value: displayColor("#93c6cf") },
  uSpray: { value: displayColor("#d3e6ea") },
  uBanks: { value: displayColor("#5f8268") },
  uFoam: { value: displayColor("#f7fbf6") },
};

export const waterMaterial = () =>
  sharedMaterial(
    "water",
    () =>
      new THREE.ShaderMaterial({
        // The lights are only there for the shadows that fall on the water.
        uniforms: {
          ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
          ...sharedUniforms,
          ...colors,
        },
        vertexShader: waterVertexShader,
        fragmentShader: waterFragmentShader,
        lights: true,
        transparent: true,
      })
  );

export const fallsMaterial = () =>
  sharedMaterial(
    "falls",
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...sharedUniforms, ...colors },
        vertexShader: fallsVertexShader,
        fragmentShader: fallsFragmentShader,
        side: THREE.DoubleSide,
        transparent: true,
      })
  );
