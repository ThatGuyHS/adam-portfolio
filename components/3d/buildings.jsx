import { useFrame } from "@react-three/fiber";
import { PALETTE } from "@constants/worldData";
import { boxGeo, mat } from "@components/3d/materials";

// Parts shared by the things that move: the walker, the villagers, the boat and
// the plane. The houses are in components/3d/places. Nothing is downloaded,
// which keeps the payload tiny and the whole village in one visual language.

export function Piece({ geometry, color, options, ...props }) {
  return (
    <mesh
      geometry={geometry}
      material={mat(color, options)}
      // Geometry and material come from the shared caches; R3F must never
      // dispose them when a conditionally-rendered piece unmounts.
      dispose={null}
      castShadow
      receiveShadow
      {...props}
    />
  );
}

const LANTERN_GLOW = { emissive: PALETTE.lamp, emissiveIntensity: 1.1 };

/** Every lantern shares one cached material, so one driver — mounted once in
 *  Village.jsx — flickers them all together. Per-lantern useFrames would just
 *  fight over the same material and waste a callback each. */
export function LanternGlowDriver() {
  useFrame((state) => {
    mat("#ffe1a0", LANTERN_GLOW).emissiveIntensity =
      1.1 + Math.sin(state.clock.elapsedTime * 3.1) * 0.18;
  });
  return null;
}

export function Lantern({ position }) {
  return (
    <group position={position}>
      <Piece geometry={boxGeo(0.34, 0.08, 0.34)} color={PALETTE.woodDark} position={[0, 0.26, 0]} castShadow={false} />
      <mesh
        geometry={boxGeo(0.24, 0.34, 0.24)}
        material={mat("#ffe1a0", LANTERN_GLOW)}
        dispose={null}
      />
      <Piece geometry={boxGeo(0.34, 0.08, 0.34)} color={PALETTE.woodDark} position={[0, -0.2, 0]} castShadow={false} />
    </group>
  );
}
