import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ATMOSPHERE_GLSL, displayColor } from "@lib/3d/atmosphere";
import { SUN_DISC } from "@lib/3d/light";
import { sharedMaterial } from "@components/3d/materials";
import { mulberry32 } from "@lib/3d/terrain";

// Low-poly cumulus drifting east with the wind. They sit well above the mail
// plane's ceiling, big and far off, so they show over the treetops from the
// ground too. Three shapes, instanced, each lit by its own facets: warm on the
// sun's side and lilac underneath. The skywriting rides on the same ones.

const SPAN = 1100; // they wrap around over this stretch, hidden in the haze
const WIND = 1.5;
// Banks low over the horizon, which is all the sky a walker usually sees. They
// stay where they are, out past the furthest the plane can go.
const HORIZON = 11;

/** A bank of squashed, overlapping balls with a flat underside. */
export function cloudShape(seed, puffs) {
  const rand = mulberry32(seed);
  const parts = [];
  for (let i = 0; i < puffs; i++) {
    const t = puffs === 1 ? 0.5 : i / (puffs - 1);
    const middle = 1 - Math.abs(t - 0.5) * 1.5;
    const r = 0.16 + 0.2 * middle + rand() * 0.07;
    const ball = new THREE.IcosahedronGeometry(r, 1);
    ball.scale(1.25, 0.95, 1);
    ball.rotateY(rand() * Math.PI);
    ball.translate((t - 0.5) * 1.5, r * 0.55 + rand() * 0.05, (rand() - 0.5) * 0.34);
    parts.push(ball);
  }
  const geometry = mergeGeometries(parts);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    // Flat bases on one level are what makes it a cloud and not a boulder.
    if (position.getY(i) < 0) position.setY(i, position.getY(i) * 0.15);
  }
  geometry.deleteAttribute("uv");
  geometry.computeVertexNormals(); // the balls aren't indexed: one per facet
  return geometry;
}

const SHAPES = [
  [11, 5],
  [23, 7],
  [37, 4],
];

const vertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vRay;
  varying float vHeight;
  void main() {
    mat4 place = modelMatrix;
    #ifdef USE_INSTANCING
      place = modelMatrix * instanceMatrix;
    #endif
    vec4 world = place * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(place) * normal);
    vRay = world.xyz - cameraPosition;
    vHeight = position.y;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uLit;
  uniform vec3 uWarm;
  uniform vec3 uShade;
  varying vec3 vNormalWorld;
  varying vec3 vRay;
  varying float vHeight;
  ${ATMOSPHERE_GLSL}

  void main() {
    vec3 n = normalize(vNormalWorld);
    float dist = length(vRay);
    vec3 dir = vRay / dist;
    float sun = dot(n, SUN_LIGHT);
    vec3 color = mix(uShade, uLit, smoothstep(-0.5, 0.35, 0.75 * sun + 0.45 * n.y));
    color = mix(color, uWarm, smoothstep(0.3, 0.9, sun));
    color = mix(mix(uShade, color, 0.4), color, smoothstep(0.02, 0.26, vHeight));
    // Far off they dissolve into whatever sky is behind them.
    float away = smoothstep(230.0, 620.0, dist);
    gl_FragColor = vec4(mix(color, skyGradient(dir), away), 1.0);
  }
`;

export const cloudMaterial = () =>
  sharedMaterial(
    "cloud",
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uLit: { value: displayColor("#fdf8f0") },
          uWarm: { value: displayColor("#ffeccb") },
          uShade: { value: displayColor("#c3cbe0") },
        },
      })
  );

function useClouds(count) {
  return useMemo(() => {
    const rand = mulberry32(90125);
    const clouds = [];
    for (let i = 0; i < count; i++) {
      // Spread over the sky in rings: the near ones high, the far ones lower.
      const ring = (i + 0.5) / count;
      const radius = 110 + 370 * Math.sqrt(ring);
      const angle = i * 2.39996 + rand() * 0.5;
      const size = 46 + rand() * 54 + 30 * ring;
      // They travel along x, so a lane is for life. The ones that would cross
      // the sun get one on the other side of the sky.
      const lane = Math.sin(angle) * radius;
      clouds.push({
        shape: i % SHAPES.length,
        x: Math.cos(angle) * radius,
        y: 92 + rand() * 46 - 12 * ring,
        z: lane > 90 && lane < 245 ? -lane : lane,
        size,
        height: size * (0.5 + rand() * 0.25),
        turn: (rand() - 0.5) * 0.9 + (rand() < 0.5 ? Math.PI : 0),
        wind: WIND,
      });
    }
    for (let i = 0; i < HORIZON; i++) {
      const angle = (i / HORIZON) * Math.PI * 2 + rand() * 0.35;
      const radius = 470 + rand() * 40;
      const size = 90 + rand() * 90;
      const offSun = Math.abs(angle - Math.atan2(SUN_DISC[2], SUN_DISC[0]));
      if (offSun < 0.3) continue;
      clouds.push({
        shape: i % SHAPES.length,
        x: Math.cos(angle) * radius,
        y: 42 + rand() * 34,
        z: Math.sin(angle) * radius,
        size,
        height: size * (0.3 + rand() * 0.12),
        turn: Math.PI / 2 - angle + (rand() - 0.5) * 0.4,
        wind: 0,
      });
    }
    return SHAPES.map((_, shape) => clouds.filter((c) => c.shape === shape));
  }, [count]);
}

const UP = new THREE.Vector3(0, 1, 0);
const matrix = new THREE.Matrix4();
const quaternion = new THREE.Quaternion();
const position = new THREE.Vector3();
const scale = new THREE.Vector3();

export default function Clouds({ quality }) {
  const groups = useClouds(quality === "low" ? 15 : 27);
  const meshes = useRef([]);
  const geometries = useMemo(() => SHAPES.map(([seed, puffs]) => cloudShape(seed, puffs)), []);
  const material = cloudMaterial();
  useLayoutEffect(
    () => () => geometries.forEach((g) => g.dispose()),
    [geometries]
  );

  useFrame(({ clock }) => {
    groups.forEach((clouds, g) => {
      const mesh = meshes.current[g];
      if (!mesh) return;
      clouds.forEach((cloud, i) => {
        const x = ((cloud.x + clock.elapsedTime * cloud.wind + SPAN * 1.5) % SPAN) - SPAN / 2;
        // Small at the ends of the trip, so none of them ever pops in.
        const fade = Math.min(1, (SPAN / 2 - Math.abs(x)) / 60);
        quaternion.setFromAxisAngle(UP, cloud.turn);
        matrix.compose(
          position.set(x, cloud.y, cloud.z),
          quaternion,
          scale.set(cloud.size * fade, cloud.height * fade, cloud.size * 0.8 * fade)
        );
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <group>
      {groups.map((clouds, g) => (
        <instancedMesh
          key={`${g}-${clouds.length}`}
          ref={(el) => {
            meshes.current[g] = el;
          }}
          args={[geometries[g], material, clouds.length]}
          dispose={null}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}
