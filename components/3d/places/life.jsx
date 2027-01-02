import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PLACE_COLLIDERS, SITES } from "@constants/places";
import { vertexColorMat } from "@components/3d/materials";
import { player } from "@lib/3d/playerState";
import { damp, mulberry32, terrainHeight } from "@lib/3d/terrain";
import { Builder } from "@components/3d/places/build";
import { henShape, sheepBody, sheepHead } from "@components/3d/places/farm";
import { Built, Nearby } from "@components/3d/places/surfaces";
import { SAIL_HUB, sails } from "@components/3d/places/windmill";

// The parts of the places that have a mind of their own. Anything that only
// sways lives in the shader (surfaces.jsx); this is what walks, pecks or turns.

/** Turns all the time: the mill is how you find north from the village. */
export function Sails() {
  const hub = useRef();
  useFrame((state, delta) => {
    if (!hub.current) return;
    const gust = 1 + 0.25 * Math.sin(state.clock.elapsedTime * 0.3);
    hub.current.rotation.z -= Math.min(delta, 0.05) * 0.42 * gust;
  });
  return (
    <group position={SAIL_HUB.position} rotation={[SAIL_HUB.tilt, 0, 0]}>
      <group ref={hub}>
        <Built make={sails} seed={88} />
      </group>
    </group>
  );
}

/** One shape from a Builder function, for an instancedMesh. */
function useShape(make, seed) {
  const geometry = useMemo(() => {
    const builder = new Builder(seed);
    make(builder);
    return builder.finish()[0].geometry;
  }, [make, seed]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

const dummy = new THREE.Object3D();
const headDummy = new THREE.Object3D();

/** Grazing animals: amble to a spot, stop a while, amble on. They step aside
 *  for the player and walk around anything solid. */
function makeHerd({ count, x, z, radius, seed, speed }) {
  const rand = mulberry32(seed);
  const solid = PLACE_COLLIDERS.filter((c) => Math.hypot(c.x - x, c.z - z) < radius + 8);
  const free = (px, pz, margin) => solid.every((c) => Math.hypot(px - c.x, pz - c.z) > c.r + margin);
  const spot = () => {
    for (let i = 0; i < 20; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * radius;
      const [px, pz] = [x + Math.sin(a) * r, z + Math.cos(a) * r];
      if (free(px, pz, 0.7)) return [px, pz];
    }
    return [x, z];
  };
  return {
    rand, spot, solid, speed,
    animals: Array.from({ length: count }, () => {
      const [px, pz] = spot();
      return { x: px, z: pz, yaw: rand() * 6, goal: spot(), rest: rand() * 9, pace: 0, head: 1, step: rand() * 6, size: 0.9 + rand() * 0.22 };
    }),
  };
}

function stepHerd(herd, dt, { shy }) {
  for (const a of herd.animals) {
    const px = a.x - player.position.x;
    const pz = a.z - player.position.z;
    const near = Math.hypot(px, pz);
    if (near < shy) {
      a.goal[0] = a.x + (px / (near || 1)) * 3;
      a.goal[1] = a.z + (pz / (near || 1)) * 3;
      a.rest = 0;
    }
    const gx = a.goal[0] - a.x;
    const gz = a.goal[1] - a.z;
    const left = Math.hypot(gx, gz);
    let wish = 0;
    if (a.rest > 0) {
      a.rest -= dt;
    } else if (left < 0.4) {
      a.rest = 4 + herd.rand() * 11;
      a.goal = herd.spot();
    } else {
      wish = near < shy ? herd.speed * 2.2 : herd.speed;
      let turn = Math.atan2(gx, gz) - a.yaw;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      a.yaw += turn * Math.min(1, dt * 2.4);
      wish *= Math.max(0.15, 1 - Math.abs(turn) * 0.7);
    }
    a.pace = damp(a.pace, wish, 4, dt);
    a.x += Math.sin(a.yaw) * a.pace * dt;
    a.z += Math.cos(a.yaw) * a.pace * dt;
    for (const c of herd.solid) {
      const dx = a.x - c.x;
      const dz = a.z - c.z;
      const min = c.r + 0.5;
      const d = Math.hypot(dx, dz);
      if (d >= min || d === 0) continue;
      a.x = c.x + (dx / d) * min;
      a.z = c.z + (dz / d) * min;
      if (a.rest <= 0 && left > 0.4 && herd.rand() < dt) a.goal = herd.spot();
    }
    a.step += a.pace * dt * 7;
    a.head = damp(a.head, a.pace > 0.08 ? 0 : 1, 2.5, dt);
  }
}

const FLOCK = { x: 62.5, z: -59.4, radius: 6.6 };

export function Sheep({ low }) {
  const count = low ? 5 : 9;
  const body = useShape(sheepBody, 5);
  const head = useShape(sheepHead, 6);
  const bodies = useRef();
  const heads = useRef();
  const herd = useMemo(() => makeHerd({ ...FLOCK, count, seed: 611, speed: 0.55 }), [count]);

  return (
    <Nearby
      at={[FLOCK.x, FLOCK.z]}
      range={95}
      onFrame={(state, dt) => {
        if (!bodies.current || !heads.current) return;
        stepHerd(herd, dt, { shy: 2.3 });
        const t = state.clock.elapsedTime;
        herd.animals.forEach((a, i) => {
          dummy.position.set(a.x, terrainHeight(a.x, a.z) + Math.abs(Math.sin(a.step)) * 0.05, a.z);
          dummy.rotation.set(0, a.yaw, Math.sin(a.step) * 0.04, "YXZ");
          dummy.scale.setScalar(a.size);
          dummy.updateMatrix();
          bodies.current.setMatrixAt(i, dummy.matrix);
          // Down to graze, with a slow chew, and up again to walk.
          headDummy.position.set(0, 0.84, 0.5);
          headDummy.rotation.set(a.head * (1.15 + 0.07 * Math.sin(t * 3 + i * 2)), 0.25 * Math.sin(t * 0.5 + i) * (1 - a.head), 0);
          headDummy.updateMatrix();
          headDummy.matrix.premultiply(dummy.matrix);
          heads.current.setMatrixAt(i, headDummy.matrix);
        });
        bodies.current.instanceMatrix.needsUpdate = true;
        heads.current.instanceMatrix.needsUpdate = true;
      }}
    >
      <instancedMesh key={`b${count}`} ref={bodies} args={[body, vertexColorMat(), count]} castShadow receiveShadow frustumCulled={false} dispose={null} />
      <instancedMesh key={`h${count}`} ref={heads} args={[head, vertexColorMat(), count]} castShadow frustumCulled={false} dispose={null} />
    </Nearby>
  );
}

const YARD = { x: SITES.farm.coop.x + 2.4, z: SITES.farm.coop.z + 1.6, radius: 3.4 };
const HEN_COLORS = ["#ffffff", "#c98a55", "#ffffff", "#8a5b42", "#e6bd85", "#c98a55"];

export function Hens({ low }) {
  const count = low ? 4 : 6;
  const shape = useShape(henShape, 9);
  const mesh = useRef();
  const herd = useMemo(() => makeHerd({ ...YARD, count, seed: 77, speed: 0.6 }), [count]);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) mesh.current.setColorAt(i, color.set(HEN_COLORS[i]));
    mesh.current.instanceColor.needsUpdate = true;
  }, [count]);

  return (
    <Nearby
      at={[YARD.x, YARD.z]}
      range={45}
      onFrame={(state, dt) => {
        if (!mesh.current) return;
        stepHerd(herd, dt * 1.6, { shy: 2 });
        const t = state.clock.elapsedTime;
        herd.animals.forEach((a, i) => {
          const peck = a.head * Math.max(0, Math.sin(t * 5 + i * 2.3)) * (Math.sin(t * 0.8 + i * 1.7) > -0.2 ? 1 : 0);
          dummy.position.set(a.x, terrainHeight(a.x, a.z), a.z);
          dummy.rotation.set(peck * 0.85, a.yaw, Math.sin(a.step * 2) * 0.08, "YXZ");
          dummy.scale.setScalar(a.size * 1.15);
          dummy.updateMatrix();
          mesh.current.setMatrixAt(i, dummy.matrix);
        });
        mesh.current.instanceMatrix.needsUpdate = true;
      }}
    >
      <instancedMesh key={count} ref={mesh} args={[shape, vertexColorMat(), count]} castShadow frustumCulled={false} dispose={null} />
    </Nearby>
  );
}

function beeShape(b) {
  b.ball([0.035, 0.035, 0.055], "#e0a73a", [0, 0, 0]);
  b.box([0.075, 0.06, 0.025], "#4a3a2c", [0, -0.03, 0.01], 0, { skip: "" });
  b.box([0.16, 0.008, 0.05], "#f4f0e4", [0, 0.035, 0], 0, { skip: "" });
}

/** Bees between the hives and the lavender. */
export function Bees({ low }) {
  const count = low ? 12 : 26;
  const shape = useShape(beeShape, 3);
  const mesh = useRef();
  const { hives } = SITES.fields;

  return (
    <Nearby
      at={[76, 58]}
      range={34}
      onFrame={(state) => {
        if (!mesh.current) return;
        const t = state.clock.elapsedTime;
        for (let i = 0; i < count; i++) {
          const hive = hives[i % hives.length];
          const out = 0.5 + 0.5 * Math.sin(t * (0.16 + (i % 5) * 0.03) + i * 1.9);
          const reach = 0.5 + out * (2 + (i % 4) * 1.6);
          const x = hive.x + Math.sin(hive.yaw + Math.sin(i * 7.1) * 0.7) * reach + 0.3 * Math.sin(t * 2.3 + i * 4);
          const z = hive.z + Math.cos(hive.yaw + Math.sin(i * 7.1) * 0.7) * reach + 0.3 * Math.cos(t * 1.9 + i * 2);
          dummy.position.set(x, terrainHeight(x, z) + 0.75 + 0.35 * Math.sin(t * 1.3 + i) + 0.06 * Math.sin(t * 9 + i), z);
          dummy.rotation.set(0, t * 0.8 + i, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          mesh.current.setMatrixAt(i, dummy.matrix);
        }
        mesh.current.instanceMatrix.needsUpdate = true;
      }}
    >
      <instancedMesh key={count} ref={mesh} args={[shape, vertexColorMat(), count]} frustumCulled={false} dispose={null} />
    </Nearby>
  );
}
