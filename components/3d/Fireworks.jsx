import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { displayColor } from "@lib/3d/atmosphere";
import { sharedUniforms } from "@lib/3d/water";
import { sharedMaterial } from "@components/3d/materials";

// Fired once, when the last villager has been spoken to. A fixed pool of points
// recycled between bursts — no allocation while it runs.
//
// The sky behind them is bright, so the sparks are solid, saturated colours.
// Anything additive would only burn out to white up there.

const POOL = 260;
const BURST = 65;
const GRAVITY = 5.5;
const SHOW_LENGTH = 14; // seconds of new bursts before the show winds down
const COLORS = ["#f5a623", "#e4483a", "#2b7fc4", "#a24fd0", "#2f9e63"];

const vertexShader = /* glsl */ `
  uniform float uPixels;
  attribute vec3 aColor;
  attribute float aLife;
  varying vec3 vColor;
  varying float vLife;
  void main() {
    vColor = aColor;
    vLife = clamp(aLife, 0.0, 1.0);
    vec4 view = viewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uPixels * (0.3 + 0.5 * vLife) / -view.z;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vLife;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    vec3 color = mix(vColor * 1.25 + 0.1, vColor, smoothstep(0.1, 0.7, d));
    gl_FragColor = vec4(color, smoothstep(0.0, 0.35, vLife) * (1.0 - smoothstep(0.55, 1.0, d)));
  }
`;

const sparkMaterial = () =>
  sharedMaterial(
    "sparks",
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...sharedUniforms },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
      })
  );

const ORIGINS = [
  [22, 14, 2],
  [30, 16, -3],
  [16, 12, 4],
];

export default function Fireworks({ active }) {
  const points = useRef();
  const timer = useRef(0);
  const nextSlot = useRef(0);
  const elapsed = useRef(0);
  const [done, setDone] = useState(false);

  const palette = useMemo(() => COLORS.map(displayColor), []);

  const state = useMemo(() => {
    const positions = new Float32Array(POOL * 3).fill(-999);
    const colors = new Float32Array(POOL * 3);
    const life = new Float32Array(POOL);
    return {
      positions,
      colors,
      velocities: new Float32Array(POOL * 3),
      life,
      geometry: (() => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute("aLife", new THREE.BufferAttribute(life, 1));
        return geometry;
      })(),
    };
  }, []);

  const launch = () => {
    const origin = ORIGINS[Math.floor(Math.random() * ORIGINS.length)];
    const color = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < BURST; i++) {
      const index = nextSlot.current;
      nextSlot.current = (nextSlot.current + 1) % POOL;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 3.5 + Math.random() * 4;

      state.positions[index * 3] = origin[0];
      state.positions[index * 3 + 1] = origin[1];
      state.positions[index * 3 + 2] = origin[2];
      state.velocities[index * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      state.velocities[index * 3 + 1] = Math.cos(phi) * speed;
      state.velocities[index * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
      state.life[index] = 1.6 + Math.random() * 0.8;
      state.colors[index * 3] = color.r;
      state.colors[index * 3 + 1] = color.g;
      state.colors[index * 3 + 2] = color.b;
    }
    state.geometry.attributes.aColor.needsUpdate = true;
  };

  useFrame((_, delta) => {
    if (!active || done) return;
    const dt = Math.min(delta, 0.05);
    elapsed.current += dt;
    timer.current -= dt;

    if (timer.current <= 0 && elapsed.current < SHOW_LENGTH) {
      timer.current = 1 + Math.random();
      launch();
    }

    let anyAlive = false;
    for (let i = 0; i < POOL; i++) {
      if (state.life[i] <= 0) continue;
      anyAlive = true;
      state.life[i] -= dt;
      state.velocities[i * 3 + 1] -= GRAVITY * dt;
      state.positions[i * 3] += state.velocities[i * 3] * dt;
      state.positions[i * 3 + 1] += state.velocities[i * 3 + 1] * dt;
      state.positions[i * 3 + 2] += state.velocities[i * 3 + 2] * dt;
      if (state.life[i] <= 0) state.positions[i * 3 + 1] = -999;
    }
    if (anyAlive) {
      state.geometry.attributes.position.needsUpdate = true;
      state.geometry.attributes.aLife.needsUpdate = true;
    }
    // Show's over and the last spark is out: stop simulating and drawing.
    else if (elapsed.current >= SHOW_LENGTH) setDone(true);
  });

  if (!active || done) return null;

  return (
    <points
      ref={points}
      geometry={state.geometry}
      material={sparkMaterial()}
      dispose={null}
      frustumCulled={false}
      renderOrder={5}
    />
  );
}
