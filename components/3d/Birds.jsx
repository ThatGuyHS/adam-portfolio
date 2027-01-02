import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ATMOSPHERE_GLSL, displayColor } from "@lib/3d/atmosphere";
import { mulberry32 } from "@lib/3d/terrain";
import { sharedUniforms } from "@lib/3d/water";
import { sharedMaterial } from "@components/3d/materials";

// Gulls over the harbour and the falls, a few swallows over the village. All of
// them are one draw: every bird circles its flock's centre in the shader.

const FLOCKS = [
  { x: 104, y: 17, z: 6, radius: 17, birds: 7, size: 1.15, pace: 0.34 },
  { x: -124, y: 21, z: -26, radius: 15, birds: 5, size: 1.05, pace: 0.3 },
  { x: -6, y: 20, z: 6, radius: 24, birds: 5, size: 0.85, pace: 0.32 },
  { x: 8, y: 27, z: -64, radius: 20, birds: 4, size: 0.95, pace: 0.28 },
  { x: -30, y: 24, z: 66, radius: 26, birds: 4, size: 0.95, pace: 0.26 },
];

/** Body along +Z, two wings of two panels. `bend` is how far along the wing a
 *  point is, which is how much it flaps. */
function birdGeometry() {
  const body = [
    [0, 0, 0.55, 0], [0.09, 0, 0, 0], [-0.09, 0, 0, 0],
    [0.09, 0, 0, 0], [0, 0, -0.55, 0], [-0.09, 0, 0, 0],
  ];
  const wing = (s) => [
    [s * 0.05, 0, 0.2, 0], [s * 0.62, 0, 0.12, 0.5], [s * 0.05, 0, -0.18, 0],
    [s * 0.05, 0, -0.18, 0], [s * 0.62, 0, 0.12, 0.5], [s * 0.6, 0, -0.16, 0.5],
    [s * 0.62, 0, 0.12, 0.5], [s * 1.3, 0, -0.22, 1], [s * 0.6, 0, -0.16, 0.5],
  ];
  const points = [...body, ...wing(1), ...wing(-1)];
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(points.flatMap(([x, y, z]) => [x, y, z]), 3)
  );
  geometry.setAttribute(
    "aBend",
    new THREE.Float32BufferAttribute(points.map((p) => p[3]), 1)
  );

  const rand = mulberry32(4242);
  const centre = [];
  const flight = [];
  for (const flock of FLOCKS) {
    for (let i = 0; i < flock.birds; i++) {
      centre.push(
        flock.x + (rand() - 0.5) * 10,
        flock.y + (rand() - 0.5) * 7,
        flock.z + (rand() - 0.5) * 10,
        flock.radius * (0.55 + rand() * 0.7)
      );
      flight.push(
        rand() * Math.PI * 2,
        flock.pace * (0.85 + rand() * 0.3),
        flock.size * (0.9 + rand() * 0.25)
      );
    }
  }
  geometry.setAttribute("aCentre", new THREE.InstancedBufferAttribute(new Float32Array(centre), 4));
  geometry.setAttribute("aFlight", new THREE.InstancedBufferAttribute(new Float32Array(flight), 3));
  geometry.instanceCount = centre.length / 4;
  return geometry;
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  attribute float aBend;
  attribute vec4 aCentre;
  attribute vec3 aFlight;
  varying vec3 vWorld;
  varying float vTip;

  void main() {
    float angle = aFlight.x + uTime * aFlight.y;
    float beat = uTime * 9.0 + aFlight.x * 7.0;
    // They flap for a while and then glide.
    float effort = smoothstep(-0.1, 0.5, sin(uTime * 0.6 + aFlight.x * 3.0));
    vec3 p = position * aFlight.z;
    p.y += aBend * aFlight.z * (0.16 + 0.55 * sin(beat - aBend * 1.1) * effort);

    // Banked into the turn, nose along the circle.
    float c = 0.94, s = 0.34;
    p.xy = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    vec2 ahead = vec2(-sin(angle), cos(angle));
    vec3 offset = vec3(ahead.y * p.x + ahead.x * p.z, p.y, -ahead.x * p.x + ahead.y * p.z);

    vWorld = aCentre.xyz + offset + vec3(cos(angle) * aCentre.w,
      sin(uTime * 0.37 + aFlight.x * 5.0) * 1.6, sin(angle) * aCentre.w);
    vTip = aBend;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uFogNear;
  uniform float uFogFar;
  uniform vec3 uWhite;
  uniform vec3 uGrey;
  varying vec3 vWorld;
  varying float vTip;
  ${ATMOSPHERE_GLSL}
  void main() {
    vec3 color = mix(uWhite, uGrey, smoothstep(0.55, 0.9, vTip));
    gl_FragColor = vec4(applyHaze(color, vWorld - cameraPosition, uFogNear, uFogFar), 1.0);
  }
`;

const birdMaterial = () =>
  sharedMaterial(
    "birds",
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          ...sharedUniforms,
          uWhite: { value: displayColor("#fbf7ee") },
          uGrey: { value: displayColor("#59606b") },
        },
        vertexShader,
        fragmentShader,
        side: THREE.DoubleSide,
      })
  );

export default function Birds() {
  const geometry = useMemo(birdGeometry, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} material={birdMaterial()} dispose={null} frustumCulled={false} />
  );
}
