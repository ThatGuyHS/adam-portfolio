import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ATMOSPHERE_GLSL, displayColor } from "@lib/3d/atmosphere";
import { FALLS, TARN, WATER_Y, mulberry32 } from "@lib/3d/terrain";
import { FALLS_HALF_WIDTH, FALLS_Z, fallsProfile, sharedUniforms } from "@lib/3d/water";
import { sharedMaterial } from "@components/3d/materials";

// What hangs in the air: spray at the foot of the falls, a layer of mist on
// the tarn, and pollen in the low sun around whoever is walking. Two draws.

/** Soft cards that always face the camera, fading in and out as they drift. */
function mistGeometry(low) {
  const quad = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", quad.attributes.position);
  geometry.setIndex(quad.index);

  const rand = mulberry32(8080);
  const origin = [];
  const motion = []; // size, how far it rises, pace, strength
  const sway = [];
  const add = (x, y, z, size, rise, pace, strength, dx, dz) => {
    origin.push(x, y, z, rand());
    motion.push(size, rise, pace, strength);
    sway.push(dx, dz);
  };

  const { foot } = fallsProfile(FALLS_Z);
  const spray = low ? 14 : 34;
  for (let i = 0; i < spray; i++) {
    add(
      foot + (rand() - 0.25) * 3.4,
      WATER_Y + 0.8 + rand() * 0.6,
      FALLS_Z + ((i + rand()) / spray * 2 - 1) * (FALLS_HALF_WIDTH + 0.6),
      2.8 + rand() * 3,
      1.8 + rand() * 2.6,
      0.16 + rand() * 0.12,
      0.24,
      2 + rand() * 4,
      (rand() - 0.5) * 1.5
    );
  }
  // A thin veil halfway up, where the sheet throws water off the rock.
  for (let i = 0; i < spray / 3; i++) {
    add(foot + 0.4, FALLS.top * (0.2 + rand() * 0.45), FALLS_Z + (rand() * 2 - 1) * 4,
      2.6 + rand() * 2, -1.5, 0.3, 0.16, 1.5, 0);
  }

  const veil = low ? 9 : 18;
  for (let i = 0; i < veil; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 0.82;
    add(
      TARN.x + Math.cos(a) * TARN.rx * r,
      WATER_Y + 1.1 + rand() * 0.5,
      TARN.z + Math.sin(a) * TARN.rz * r,
      9 + rand() * 7,
      0.5,
      0.035 + rand() * 0.03,
      0.17,
      5,
      1.5
    );
  }

  geometry.setAttribute("aOrigin", new THREE.InstancedBufferAttribute(new Float32Array(origin), 4));
  geometry.setAttribute("aMotion", new THREE.InstancedBufferAttribute(new Float32Array(motion), 4));
  geometry.setAttribute("aSway", new THREE.InstancedBufferAttribute(new Float32Array(sway), 2));
  geometry.instanceCount = origin.length / 4;
  return geometry;
}

const mistVertex = /* glsl */ `
  uniform float uTime;
  attribute vec4 aOrigin;
  attribute vec4 aMotion;
  attribute vec2 aSway;
  varying vec2 vCard;
  varying vec3 vWorld;
  varying float vStrength;

  void main() {
    float life = fract(aOrigin.w + uTime * aMotion.z);
    vec3 centre = aOrigin.xyz;
    centre.y += aMotion.y * life;
    centre.xz += aSway * (life - 0.5);
    float size = aMotion.x * (0.7 + 0.6 * life);

    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vCard = position.xy * 2.0;
    vWorld = centre + (right * position.x + up * position.y * 0.62) * size;
    // Walking into one shouldn't white out the screen.
    float near = smoothstep(2.0, 9.0, distance(centre, cameraPosition));
    vStrength = aMotion.w * sin(life * 3.14159) * near;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

const mistFragment = /* glsl */ `
  uniform float uFogNear;
  uniform float uFogFar;
  uniform vec3 uMist;
  varying vec2 vCard;
  varying vec3 vWorld;
  varying float vStrength;
  ${ATMOSPHERE_GLSL}
  void main() {
    float soft = max(0.0, 1.0 - dot(vCard, vCard));
    // Thins out towards the water, so the cards don't cut a line in it.
    float above = smoothstep(${(WATER_Y - 0.1).toFixed(2)}, ${(WATER_Y + 1.5).toFixed(2)}, vWorld.y);
    float alpha = vStrength * soft * soft * above;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(applyHaze(uMist, vWorld - cameraPosition, uFogNear, uFogFar), alpha);
  }
`;

const MOTE_BOX = 26;

function moteGeometry(count) {
  const rand = mulberry32(616);
  const seeds = new Float32Array(count * 3).map(() => rand());
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  return geometry;
}

// The box of pollen is always around the camera: a mote that leaves on one
// side comes in on the other, so a hundred of them fill the whole country.
const moteVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixels;
  varying float vLight;
  void main() {
    vec3 box = vec3(${MOTE_BOX.toFixed(1)}, ${(MOTE_BOX * 0.45).toFixed(1)}, ${MOTE_BOX.toFixed(1)});
    vec3 p = position * box;
    p += vec3(uTime * 0.35, sin(uTime * 0.3 + position.x * 40.0) * 0.8,
      sin(uTime * 0.23 + position.y * 40.0) * 1.4);
    vec3 centre = cameraPosition - box * vec3(0.5, 0.75, 0.5);
    p = centre + mod(p - centre, box);
    vec3 ray = p - cameraPosition;
    float dist = length(ray);
    vec4 view = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(uPixels * (0.035 + 0.03 * position.z) / -view.z, 1.5, 16.0);
    float shimmer = 0.55 + 0.45 * sin(uTime * (0.8 + position.y) + position.z * 50.0);
    vLight = shimmer * smoothstep(1.5, 4.0, dist) * (1.0 - smoothstep(8.0, 13.0, dist));
  }
`;

const moteFragment = /* glsl */ `
  varying float vLight;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(1.0, 0.91, 0.66, (1.0 - smoothstep(0.35, 1.0, d)) * vLight * 0.8);
  }
`;

const mistMaterial = () =>
  sharedMaterial(
    "mist",
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...sharedUniforms, uMist: { value: displayColor("#f6f1e8") } },
        vertexShader: mistVertex,
        fragmentShader: mistFragment,
        transparent: true,
        depthWrite: false,
      })
  );

const moteMaterial = () =>
  sharedMaterial(
    "motes",
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...sharedUniforms },
        vertexShader: moteVertex,
        fragmentShader: moteFragment,
        transparent: true,
        depthWrite: false,
      })
  );

export default function Air({ quality }) {
  const low = quality === "low";
  const mist = useMemo(() => mistGeometry(low), [low]);
  const motes = useMemo(() => moteGeometry(low ? 45 : 110), [low]);

  useEffect(() => () => mist.dispose(), [mist]);
  useEffect(() => () => motes.dispose(), [motes]);

  return (
    <group>
      <mesh
        geometry={mist}
        material={mistMaterial()}
        dispose={null}
        frustumCulled={false}
        renderOrder={3}
      />
      <points
        geometry={motes}
        material={moteMaterial()}
        dispose={null}
        frustumCulled={false}
        renderOrder={4}
      />
    </group>
  );
}
