import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { growTrees } from "@lib/3d/scatter";
import { setTrunks } from "@lib/3d/collisions";
import { buildChunks } from "@lib/3d/chunks";
import { breeze, toGeometry, woodMaterial } from "@components/3d/foliage";
import Flora from "@components/3d/Flora";

// Trees, stones and everything smaller add up to some twenty-five thousand
// plants. They are stamped into square blocks of country, one draw call per
// block whatever grows in it, so the camera only pays for the blocks it sees.

const BLOCK = 90;
const LEAN = 0.42; // share of the trees a slow machine draws

/** Blocks of plants sharing one material. `lean` draws only the first share
 *  of each block, which is instant: nothing has to be planted again. */
export function Blocks({ blocks, material, lean, castShadow = false, groupRef }) {
  const meshes = useRef([]);
  useLayoutEffect(() => {
    blocks.forEach((block, i) => {
      meshes.current[i]?.geometry.setDrawRange(0, lean ? block.lean : Infinity);
    });
  }, [blocks, lean]);

  return (
    <group ref={groupRef}>
      {blocks.map((block, i) => (
        <mesh
          key={block.key}
          ref={(mesh) => {
            meshes.current[i] = mesh;
          }}
          geometry={block.geometry}
          material={material}
          castShadow={castShadow}
          receiveShadow
          matrixAutoUpdate={false}
        />
      ))}
    </group>
  );
}

/** Plants in, blocks with geometry out. A machine that starts out on low never
 *  even plants the ones it won't draw. */
export function plantBlocks(items, size, leanRank, quality = "high") {
  const kept = quality === "low" ? items.filter((item) => item.rank < leanRank) : items;
  return buildChunks(kept, size, leanRank).map((chunk) => ({
    key: chunk.key,
    lean: chunk.lean,
    center: chunk.center,
    radius: chunk.radius,
    geometry: toGeometry(chunk),
  }));
}

export default function Scatter({ quality = "high" }) {
  const planted = useRef(quality);
  const grown = useMemo(growTrees, []);
  const trees = useMemo(() => plantBlocks(grown, BLOCK, LEAN, planted.current), [grown]);
  useEffect(() => {
    setTrunks(quality === "low" ? grown.filter((tree) => tree.rank < LEAN) : grown);
  }, [grown, quality]);
  useFrame((_, delta) => {
    breeze.value += Math.min(delta, 0.05);
  });

  return (
    <group>
      <Blocks
        blocks={trees}
        material={woodMaterial}
        lean={quality === "low"}
        castShadow={quality === "high"}
      />
      <Flora quality={quality} />
    </group>
  );
}
