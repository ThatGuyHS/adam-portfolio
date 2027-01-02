import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { growGrass, growPlants } from "@lib/3d/scatter";
import { Blocks, plantBlocks } from "@components/3d/Scatter";
import {
  GRASS_REACH,
  PLANT_REACH,
  PLANT_REACH_LOW,
  grassMaterial,
  plantMaterial,
  plantMaterialLow,
} from "@components/3d/foliage";

// The small life: grass close by, flowers, ferns, reeds and crops a good deal
// further out. Blades sink into the ground at the end of their reach (see
// foliage.js), and blocks that lie wholly past it aren't drawn at all.

const LOOK_EVERY = 12; // frames between checks of which blocks are in reach

function useReach(blocks, reach, lean) {
  const group = useRef();
  const frame = useRef(0);
  useFrame(({ camera }) => {
    if (!group.current || frame.current++ % LOOK_EVERY) return;
    const { x, y, z } = camera.position;
    const meshes = group.current.children;
    for (let i = 0; i < blocks.length; i++) {
      const [cx, cy, cz] = blocks[i].center;
      const away = Math.hypot(x - cx, y - cy, z - cz) - blocks[i].radius;
      meshes[i].visible = away < reach;
      // Halfway out a flower is a pixel or two; fewer of them will do.
      meshes[i].geometry.setDrawRange(0, lean || away > reach * 0.5 ? blocks[i].lean : Infinity);
    }
  });
  return group;
}

export default function Flora({ quality }) {
  const lean = quality === "low";
  // Grass is planted once, as thick as the machine was judged to manage, and
  // only thinned if that turns out to have been too much.
  const planted = useRef(quality);
  const grass = useMemo(() => plantBlocks(growGrass(planted.current), 45, 0.45), []);
  const plants = useMemo(() => plantBlocks(growPlants(), 90, 0.31, planted.current), []);
  const thin = lean && planted.current !== "low";
  const grassGroup = useReach(grass, GRASS_REACH, thin);
  const plantGroup = useReach(plants, lean ? PLANT_REACH_LOW : PLANT_REACH, lean);

  return (
    <>
      <Blocks blocks={grass} material={grassMaterial} lean={thin} groupRef={grassGroup} />
      <Blocks blocks={plants} material={lean ? plantMaterialLow : plantMaterial} lean={lean} groupRef={plantGroup} />
    </>
  );
}
