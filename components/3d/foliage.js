import * as THREE from "three";
import { SWAY_MAX } from "@lib/3d/chunks";

// Materials for the land and everything that grows on it. All of them are
// three's own Lambert material with a few lines patched in, so sun, shadow and
// fog keep working without being written again here.
//
// Vertex colours arrive as square roots (eight bits go further that way) with
// the wind's share in alpha.

/** Seconds of wind; Scatter.jsx moves it on once a frame. */
export const breeze = { value: 0 };

const SQUARE_COLOR = /* glsl */ `
  #include <color_vertex>
  vColor.rgb *= vColor.rgb;
`;

const SWAY = /* glsl */ `
  #include <begin_vertex>
  float share = color.a * ${SWAY_MAX.toFixed(2)};
  float gust = 0.45
    + 0.6 * sin(uBreeze * 1.15 + position.x * 0.10 + position.z * 0.06)
    + 0.35 * sin(uBreeze * 2.6 + position.x * 0.47 - position.z * 0.35);
  transformed.x += gust * share;
  transformed.z += gust * share * 0.4;
`;

// Nothing here ships normals: facets find their own in the fragment shader,
// and the shadow bias is happy with "up".
const NORMAL_UP = "vec3 objectNormal = vec3(0.0, 1.0, 0.0);";

function patched(options, key, patch) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, ...options });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <beginnormal_vertex>", NORMAL_UP)
      .replace("#include <color_vertex>", SQUARE_COLOR);
    patch?.(shader);
  };
  material.customProgramCacheKey = () => key;
  return material;
}

const windy = (shader) => {
  shader.uniforms.uBreeze = breeze;
  shader.vertexShader = `uniform float uBreeze;\n${shader.vertexShader}`.replace(
    "#include <begin_vertex>",
    SWAY
  );
};

/** The land itself. */
export const landMaterial = patched({ flatShading: true }, "village-land");

/** Trees, stones, houses: flat facets, and they dissolve when the camera walks
 *  into them, so a branch never fills the screen. */
export const woodMaterial = patched({ flatShading: true }, "village-wood", (shader) => {
  windy(shader);
  // Leaves let light through: without this the shady side of a wood goes grey.
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <aomap_fragment>",
    /* glsl */ `
      reflectedLight.indirectDiffuse *= vec3(1.5, 1.42, 1.08);
      #include <aomap_fragment>
    `
  ).replace(
    "#include <clipping_planes_fragment>",
    /* glsl */ `
      #include <clipping_planes_fragment>
      float away = 1.0 / gl_FragCoord.w;
      if (away < 6.5) {
        float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (away < mix(2.4, 6.5, grain)) discard;
      }
    `
  );
});

/** Blades and petals: lit like the ground they stand on, from either side, and
 *  they sink into it past `reach` instead of popping out of sight, and right
 *  under the camera, where a single blade would cover half the picture. */
function bladeMaterial(reach) {
  return patched({ side: THREE.DoubleSide }, "village-blade", (shader) => {
    windy(shader);
    shader.uniforms.uReach = { value: reach };
    shader.vertexShader = `uniform float uReach;\n${shader.vertexShader}`.replace(
      "#include <project_vertex>",
      /* glsl */ `
        float away = distance(cameraPosition, transformed);
        transformed.y -= 2.4 * smoothstep(uReach * 0.7, uReach, away) + 1.4 * (1.0 - smoothstep(1.6, 4.0, away));
        #include <project_vertex>
      `
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      /* glsl */ `
        float faceDirection = 1.0;
        vec3 normal = normalize(vNormal);
        vec3 nonPerturbedNormal = normal;
      `
    );
  });
}

export const GRASS_REACH = 74;
export const PLANT_REACH = 190;
export const PLANT_REACH_LOW = 110;
export const grassMaterial = bladeMaterial(GRASS_REACH);
export const plantMaterial = bladeMaterial(PLANT_REACH);
export const plantMaterialLow = bladeMaterial(PLANT_REACH_LOW);

/** A BufferGeometry around the arrays chunks.js and landMesh.js hand out. */
export function toGeometry({ position, color, index, center, radius }) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(color, 4, true));
  if (index) geometry.setIndex(new THREE.BufferAttribute(index, 1));
  if (center) geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(...center), radius);
  return geometry;
}
