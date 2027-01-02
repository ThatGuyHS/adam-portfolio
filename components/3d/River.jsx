import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import Waterfall from "@components/3d/Waterfall";
import { advanceUniforms, buildWater, waterMaterial } from "@lib/3d/water";

// Every stretch of water in one draw, and the falls on top of it. The shapes
// and the shaders live in lib/3d/water.js.

export default function River() {
  const geometry = useMemo(buildWater, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ scene, gl }, delta) =>
    advanceUniforms(Math.min(delta, 0.05), scene.fog, gl.domElement.height)
  );

  return (
    <group>
      {/* First among the see-through things, so smoke, mist and wakes are
          always drawn over it. */}
      <mesh
        geometry={geometry}
        material={waterMaterial()}
        dispose={null}
        frustumCulled={false}
        renderOrder={-2}
        receiveShadow
      />
      <Waterfall />
    </group>
  );
}
