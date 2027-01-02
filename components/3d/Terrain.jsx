import { useMemo } from "react";
import { buildLand } from "@lib/3d/landMesh";
import { landMaterial, toGeometry } from "@components/3d/foliage";

// The land, village green to mountain tops, as one surface in a few blocks.
// Shape and paint are worked out in lib/3d/landMesh.js and lib/3d/ground.js:
// no image to download, and the facets read as deliberate rather than low-res.

export default function Terrain({ quality = "high" }) {
  // Kept for the life of the scene: if the machine is found wanting later on,
  // thinning the plants helps far more than rebuilding the ground under them.
  const blocks = useMemo(
    () => buildLand(quality).map(toGeometry),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  return (
    <group>
      {blocks.map((geometry, i) => (
        <mesh key={i} geometry={geometry} material={landMaterial} receiveShadow matrixAutoUpdate={false} />
      ))}
    </group>
  );
}
