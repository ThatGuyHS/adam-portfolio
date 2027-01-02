import * as THREE from "three";
import { SKY, SUN, SUN_DISC, WORLD_RIM } from "@lib/3d/light";

// The sky as shader code. The dome draws it, the fog fades into it and the
// water reflects it. Written once here, so there can't be a seam between them.
//
// Everything works in display colours: three.js applies fog after the tone
// mapping, so a colour that should match the fog has to skip it as well.

/** A hex colour as the vec3 that ends up on screen. */
export function displayColor(hex) {
  return new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
}

const glslVec3 = (v) => `vec3(${v.map((n) => n.toFixed(5)).join(", ")})`;
const glslColor = (hex) => glslVec3(displayColor(hex).toArray());
const glslDirection = (v) => glslVec3(new THREE.Vector3(...v).normalize().toArray());

/** The flat bearing of the sun: how much a horizontal ray faces it. */
const sunBearing = new THREE.Vector2(SUN_DISC[0], SUN_DISC[2]).normalize();

export const ATMOSPHERE_GLSL = /* glsl */ `
  const vec3 SUN_LIGHT = ${glslDirection(SUN)};
  const vec3 SUN_DISC = ${glslDirection(SUN_DISC)};
  const vec3 SUN_COLOR = ${glslColor(SKY.sun)};

  // The horizon's colour in the direction of a ray. Only the bearing counts:
  // land below the horizon and sky just above it have to agree.
  vec3 hazeColor(vec3 dir) {
    float facing = dot(normalize(dir.xz + vec2(1e-5)),
      vec2(${sunBearing.x.toFixed(5)}, ${sunBearing.y.toFixed(5)}));
    float warm = smoothstep(-0.55, 1.0, facing);
    return mix(${glslColor(SKY.hazeFar)}, ${glslColor(SKY.hazeSun)}, warm * warm);
  }

  // dir has to be normalised. Without the disc, for reflections and clouds.
  vec3 skyGradient(vec3 dir) {
    float up = max(dir.y, 0.0);
    vec3 color = mix(hazeColor(dir), ${glslColor(SKY.low)}, smoothstep(0.0, 0.13, up));
    color = mix(color, ${glslColor(SKY.high)}, smoothstep(0.04, 0.29, up));
    color = mix(color, ${glslColor(SKY.zenith)}, smoothstep(0.2, 0.9, up));

    // The halo fades out at the horizon, where the haze already carries it.
    float toSun = max(dot(dir, SUN_DISC), 0.0);
    float halo = 0.5 * pow(toSun, 6.0) + 0.45 * pow(toSun, 60.0);
    return mix(color, ${glslColor(SKY.glow)}, halo * smoothstep(0.0, 0.1, up) * 0.85);
  }

  // Haze laid over a colour. ray runs from the camera to the surface.
  vec3 applyHaze(vec3 color, vec3 ray, float near, float far) {
    float dist = length(ray);
    float t = clamp((dist - near) / (far - near), 0.0, 1.0);
    float amount = t * (2.0 - t);
    amount *= amount;
    // It lies in the valley: peaks stand out above it.
    amount *= 1.0 - 0.34 * smoothstep(12.0, 60.0, cameraPosition.y + ray.y);
    float rim = smoothstep(${WORLD_RIM.near.toFixed(1)}, ${WORLD_RIM.far.toFixed(1)},
      length(cameraPosition.xz + ray.xz));
    amount = 1.0 - (1.0 - amount) * (1.0 - rim);

    vec3 haze = mix(${glslColor(SKY.veil)}, hazeColor(ray / max(dist, 1e-4)),
      smoothstep(0.1, 0.8, amount));
    return mix(color, haze, amount);
  }
`;

// Every stock material picks its fog up from these four chunks, so replacing
// them gives the trees, the houses and the land the same haze as the sky. Runs
// on import, which is before anything has been compiled.
Object.assign(THREE.ShaderChunk, {
  fog_pars_vertex: /* glsl */ `
#ifdef USE_FOG
  varying vec3 vFogRay;
#endif
`,
  fog_vertex: /* glsl */ `
#ifdef USE_FOG
  vFogRay = mvPosition.xyz;
#endif
`,
  fog_pars_fragment: /* glsl */ `
#ifdef USE_FOG
  uniform vec3 fogColor;
  uniform float fogNear;
  uniform float fogFar;
  varying vec3 vFogRay;
  ${ATMOSPHERE_GLSL}
#endif
`,
  fog_fragment: /* glsl */ `
#ifdef USE_FOG
  gl_FragColor.rgb = applyHaze(gl_FragColor.rgb,
    (vec4(vFogRay, 0.0) * viewMatrix).xyz, fogNear, fogFar);
#endif
`,
});

// Tone mapping that leaves the palette alone. It only bends the brightest
// values over so white walls in full sun keep their facets. The stock Neutral
// curve also subtracts a toe, which turned every green loud and every shadow
// black.
const TONE_MAPPING = /* glsl */ `
vec3 CustomToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	float peak = max( color.r, max( color.g, color.b ) );
	const float start = 0.7;
	if ( peak < start ) return color;
	float d = 1.0 - start;
	float newPeak = 1.0 - d * d / ( peak + d - start );
	color *= newPeak / peak;
	return mix( color, vec3( newPeak ), 1.0 - 1.0 / ( 0.18 * ( peak - newPeak ) + 1.0 ) );
}`;
THREE.ShaderChunk.tonemapping_pars_fragment =
  THREE.ShaderChunk.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    TONE_MAPPING
  );

// The shadow map covers the ground around the camera, not the whole country.
// Fading it out towards its border hides where it ends.
const SHADOW_END = "return mix( 1.0, shadow, shadowIntensity );";
const SHADOW_FADE = /* glsl */ `
		vec2 border = 1.0 - smoothstep( 0.4, 0.5, abs( shadowCoord.xy - 0.5 ) );
		return mix( 1.0, shadow, shadowIntensity * border.x * border.y );`;
if (!THREE.ShaderChunk.shadowmap_pars_fragment.includes(SHADOW_FADE)) {
  THREE.ShaderChunk.shadowmap_pars_fragment =
    THREE.ShaderChunk.shadowmap_pars_fragment.replace(SHADOW_END, SHADOW_FADE);
}
