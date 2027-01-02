import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PLACES } from "@constants/places";
import { INTERACTABLES } from "@constants/worldData";
import { useVillage } from "@lib/3d/store";
import { flight, player } from "@lib/3d/playerState";
import { groundY } from "@lib/3d/terrain";
import { mat } from "@components/3d/materials";

// Works out what the player could interact with. Runs on a timer rather than
// every frame — nobody can walk into range and out again in a tenth of a second.
const SAMPLE_INTERVAL = 0.1;

// How close counts as having found a place: a little before its prompt shows.
const FOUND_RANGE = 9;

export function ProximitySensor() {
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    elapsed.current += delta;
    if (elapsed.current < SAMPLE_INTERVAL) return;
    elapsed.current = 0;

    if (flight.active) {
      useVillage.getState().setNearest(null);
      return;
    }

    let best = null;
    let bestDistance = Infinity;
    for (const item of INTERACTABLES) {
      // No prompt at an empty airstrip while the plane is out.
      if (item.kind === "plane" && flight.phase !== "parked") continue;
      const dx = player.position.x - item.position[0];
      const dz = player.position.z - item.position[1];
      const distance = Math.hypot(dx, dz);
      if (distance <= item.range && distance < bestDistance) {
        best = item;
        bestDistance = distance;
      }
    }
    const store = useVillage.getState();
    store.setNearest(best);

    for (const place of PLACES) {
      if (store.found[place.id]) continue;
      const dx = player.position.x - place.position[0];
      const dz = player.position.z - place.position[1];
      if (Math.hypot(dx, dz) < FOUND_RANGE) store.markFound(place);
    }
  });

  return null;
}

/** Ring of light under whatever you're standing next to. */
export function SelectionRing() {
  const nearest = useVillage((state) => state.nearest);
  const ring = useRef();
  // Draped over the ground it lies on, or a slope would cut it in half.
  const geometry = useMemo(() => {
    if (!nearest) return null;
    const [cx, cz] = nearest.position;
    const middle = groundY(cx, cz);
    const shape = new THREE.RingGeometry(1.05, 1.35, 36);
    shape.rotateX(-Math.PI / 2);
    const points = shape.attributes.position;
    for (let i = 0; i < points.count; i++) {
      points.setY(i, groundY(cx + points.getX(i), cz + points.getZ(i)) - middle);
    }
    shape.computeBoundingSphere();
    return shape;
  }, [nearest]);
  useEffect(() => () => geometry?.dispose(), [geometry]);

  useFrame((state) => {
    if (!ring.current || !nearest) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.06;
    ring.current.scale.set(pulse, 1, pulse);
  });

  if (!nearest) return null;
  const [x, z] = nearest.position;

  return (
    // dispose={null}: the material is a shared cache entry, and the effect
    // above takes care of the geometry.
    <mesh
      ref={ring}
      dispose={null}
      geometry={geometry}
      material={mat("#ffd27a", {
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })}
      position={[x, groundY(x, z) + 0.1, z]}
    />
  );
}
