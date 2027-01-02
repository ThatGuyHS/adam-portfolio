import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { FALLS, WATER_Y, lerp } from "@lib/3d/terrain";
import {
  BRINK_X,
  FALLS_HALF_WIDTH,
  FALLS_Z,
  fallsMaterial,
  fallsProfile,
} from "@lib/3d/water";

// The falls: a sheet that leaves the plateau flat, bends over the edge and
// drops in a curve, following the cliff behind it from side to side.

const DOWN = 34;
const ACROSS = 14;
const BRINK = 0.14; // how much of the sheet is still on the plateau

function useSheet() {
  return useMemo(() => {
    const positions = [];
    const uvs = [];
    const index = [];
    for (let j = 0; j <= ACROSS; j++) {
      const v = j / ACROSS;
      for (let i = 0; i <= DOWN; i++) {
        const u = i / DOWN;
        const t = Math.max(0, (u - BRINK) / (1 - BRINK));
        // Squeezed between the banks at the top, spreading as it falls.
        const half = FALLS_HALF_WIDTH * (0.93 + 0.2 * Math.sqrt(t));
        const z = FALLS_Z + lerp(-half, half, v);
        const { lip, foot } = fallsProfile(z);
        const x = u < BRINK ? lerp(BRINK_X, lip, u / BRINK) : lerp(lip, foot, t);
        positions.push(x, lerp(FALLS.top + 0.02, WATER_Y - 0.1, t * t), z);
        uvs.push(v, u);
      }
    }
    const stride = DOWN + 1;
    for (let j = 0; j < ACROSS; j++) {
      for (let i = 0; i < DOWN; i++) {
        const a = j * stride + i;
        index.push(a, a + stride, a + 1, a + stride, a + stride + 1, a + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(index);
    geometry.computeBoundingSphere();
    return geometry;
  }, []);
}

export default function Waterfall() {
  const geometry = useSheet();
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} material={fallsMaterial()} dispose={null} renderOrder={-1} />
  );
}
