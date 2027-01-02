import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LANDMARKS, PATH_POINTS, TOUR_STOPS } from "@constants/worldData";
import { cylGeo, mat, sharedMaterial } from "@components/3d/materials";
import { player } from "@lib/3d/playerState";
import { useVillage } from "@lib/3d/store";
import { bridgeAt, groundY } from "@lib/3d/terrain";

const SPACING = 2.4;
const ARRIVAL_RADIUS = 3.6;

/** The road brushes past a few walls; a stone under one would stick out. */
const underSomething = (x, z) =>
  LANDMARKS.some(({ position, radius }) => Math.hypot(x - position[0], z - position[1]) < radius + 0.6);

function stonePositions() {
  const points = [];
  let carry = 0;
  for (let i = 0; i < PATH_POINTS.length - 1; i++) {
    const [ax, az] = PATH_POINTS[i];
    const [bx, bz] = PATH_POINTS[i + 1];
    const length = Math.hypot(bx - ax, bz - az);
    for (let d = carry; d < length; d += SPACING) {
      const t = d / length;
      const x = ax + (bx - ax) * t;
      const z = az + (bz - az) * t;
      carry = d + SPACING - length;
      if (underSomething(x, z)) continue;
      points.push({ x, y: groundY(x, z) + 0.03, z, onBridge: Boolean(bridgeAt(x, z)) });
    }
  }
  return points;
}

function Stones({ lit }) {
  const ref = useRef();
  const all = useMemo(stonePositions, []);
  // The bridge has planks to walk on. It only gets stones while they light the
  // way for a tour.
  const positions = useMemo(() => all.filter((p) => lit || !p.onBridge), [all, lit]);
  const geometry = cylGeo(0.34, 0.4, 0.12, 7);
  const material = lit
    ? mat("#ffd27a", { emissive: "#ffb038", emissiveIntensity: 1.1 })
    : mat("#b9b3a0");

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const stone = new THREE.Object3D();
    positions.forEach(({ x, y, z }, i) => {
      // No two alike, without needing a random generator for it.
      const odd = Math.abs(Math.sin(x * 12.9898 + z * 78.233));
      stone.position.set(x, y, z);
      stone.rotation.y = odd * 6.3;
      stone.scale.set(0.85 + odd * 0.4, 1, 0.8 + ((odd * 7) % 1) * 0.35);
      stone.updateMatrix();
      mesh.setMatrixAt(i, stone.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [positions]);

  return (
    // dispose={null}: geometry and both lit/unlit materials are shared cache
    // entries, and toggling `lit` rebuilds the mesh around them.
    <instancedMesh
      ref={ref}
      args={[geometry, material, positions.length]}
      dispose={null}
      receiveShadow
      frustumCulled={false}
    />
  );
}

const BEACON_GOLD = [1, 0.78, 0.4];

/** Open cylinder whose colour dies away upwards, so the light has no end. */
function beaconGeometry() {
  const geometry = new THREE.CylinderGeometry(0.95, 1.35, 9, 20, 8, true);
  const { position } = geometry.attributes;
  const color = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const up = (position.getY(i) + 4.5) / 9;
    // What it adds on screen, both walls counted, is twice this. The power
    // undoes the output encoding, which would lift the faint end to white.
    const strength = 0.2 * (1 - up) ** 1.5;
    BEACON_GOLD.forEach((channel, k) => (color[i * 3 + k] = (channel * strength) ** 2.2));
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(color, 3));
  return geometry;
}

/** Column of light over the next stop while a guided tour is running. */
function Beacon({ stop }) {
  const group = useRef();
  const column = useMemo(beaconGeometry, []);
  useEffect(() => () => column.dispose(), [column]);
  useFrame((state) => {
    if (!group.current) return;
    group.current.position.y =
      groundY(stop.position[0], stop.position[1]) +
      Math.sin(state.clock.elapsedTime * 2) * 0.12;
  });

  const glow = mat("#ffd27a", {
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const light = sharedMaterial("tour-beacon", () =>
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      // Added light, not a surface: haze and tone mapping would lift its black.
      fog: false,
      toneMapped: false,
    })
  );

  return (
    <group
      ref={group}
      position={[stop.position[0], groundY(...stop.position), stop.position[1]]}
    >
      {/* dispose={null}: cached geometry/material must survive the beacon
          unmounting when the tour moves on or ends. */}
      <mesh geometry={column} material={light} dispose={null} position={[0, 4.5, 0]} />
      <mesh
        geometry={cylGeo(1.7, 1.7, 0.05, 22)}
        material={glow}
        dispose={null}
        position={[0, 0.1, 0]}
      />
    </group>
  );
}

export default function TourPath() {
  const tourStop = useVillage((state) => state.tourStop);
  const active = tourStop >= 0 && tourStop < TOUR_STOPS.length;

  useFrame(() => {
    const store = useVillage.getState();
    if (store.tourStop < 0 || store.tourStop >= TOUR_STOPS.length) return;
    const stop = TOUR_STOPS[store.tourStop];
    const distance = Math.hypot(
      player.position.x - stop.position[0],
      player.position.z - stop.position[1]
    );
    if (distance > ARRIVAL_RADIUS) return;
    if (store.tourStop + 1 >= TOUR_STOPS.length) store.endTour();
    else store.advanceTour(store.tourStop + 1);
  });

  return (
    <group>
      <Stones lit={active} />
      {active && <Beacon stop={TOUR_STOPS[tourStop]} />}
    </group>
  );
}
