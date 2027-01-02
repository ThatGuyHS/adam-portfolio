import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LIGHTS, SUN } from "@lib/3d/light";
import { terrainHeight } from "@lib/3d/terrain";

// The sun and the sky's fill. The world is far bigger than one shadow map can
// cover sharply, so the map covers the ground ahead of the camera and moves
// along with it.

const MAP_SIZE = 2048;
const TOWARDS_SUN = new THREE.Vector3(...SUN).normalize();
// The shadow camera's own axes. Its steps are counted along these.
const RIGHT = new THREE.Vector3(0, 1, 0).cross(TOWARDS_SUN).normalize();
const UP = TOWARDS_SUN.clone().cross(RIGHT);

const DISTANCE = 190; // from the lit ground back to the light
const TALLEST = 22; // what has to fit above the ground: lighthouse, tower, trees

/** Half width of the ground covered, by camera height over it. */
const REACH = [
  { above: 0, half: 64 },
  { above: 26, half: 100 },
  { above: 52, half: 150 },
];

/** Half height of the map: the ground seen at the sun's angle, and what
 *  stands on it. */
const mapHalfHeight = (half) =>
  half * TOWARDS_SUN.y + TALLEST * 0.5 * Math.hypot(TOWARDS_SUN.x, TOWARDS_SUN.z);

export default function Sunlight({ shadows }) {
  const light = useRef();
  const target = useMemo(() => new THREE.Object3D(), []);
  const level = useRef(-1);
  const scratch = useMemo(
    () => ({ focus: new THREE.Vector3(), ahead: new THREE.Vector3() }),
    []
  );

  useFrame(({ camera }) => {
    const sun = light.current;
    if (!sun || !shadows) return;
    const { focus, ahead } = scratch;

    const height = camera.position.y - terrainHeight(camera.position.x, camera.position.z);
    let next = Math.max(0, level.current);
    while (next < REACH.length - 1 && height > REACH[next + 1].above + 2) next++;
    while (next > 0 && height < REACH[next].above - 2) next--;
    const { half } = REACH[next];
    const halfHeight = mapHalfHeight(half);
    if (next !== level.current) {
      level.current = next;
      const view = sun.shadow.camera;
      view.left = -half;
      view.right = half;
      view.top = halfHeight;
      view.bottom = -halfHeight;
      view.updateProjectionMatrix();
    }

    // Most of the map goes in front of the camera, where it can be seen.
    camera.getWorldDirection(ahead).setY(0);
    if (ahead.lengthSq() > 1e-6) ahead.normalize();
    focus.copy(camera.position).addScaledVector(ahead, half * 0.72);
    focus.y = terrainHeight(focus.x, focus.z) + TALLEST * 0.25;

    // Move in whole texels, or every shadow edge crawls while you walk.
    const texelX = (half * 2) / MAP_SIZE;
    const texelY = (halfHeight * 2) / MAP_SIZE;
    const right = Math.round(focus.dot(RIGHT) / texelX) * texelX;
    const up = Math.round(focus.dot(UP) / texelY) * texelY;
    const depth = Math.round(focus.dot(TOWARDS_SUN));
    target.position
      .set(0, 0, 0)
      .addScaledVector(RIGHT, right)
      .addScaledVector(UP, up)
      .addScaledVector(TOWARDS_SUN, depth);
    target.updateMatrixWorld();
    sun.position.copy(target.position).addScaledVector(TOWARDS_SUN, DISTANCE);
  });

  const { sun, hemisphere, ambient } = LIGHTS;
  return (
    <>
      <hemisphereLight args={[hemisphere.sky, hemisphere.ground, hemisphere.intensity]} />
      <ambientLight color={ambient.color} intensity={ambient.intensity} />
      <primitive object={target} />
      <directionalLight
        ref={light}
        position={SUN}
        target={target}
        color={sun.color}
        intensity={sun.intensity}
        castShadow={shadows}
        shadow-mapSize={[MAP_SIZE, MAP_SIZE]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.05}
        shadow-camera-near={10}
        shadow-camera-far={DISTANCE * 2}
      />
    </>
  );
}
