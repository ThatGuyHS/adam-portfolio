import { useMemo, useRef } from "react";
import { PALETTE } from "@constants/worldData";
import { SKERRIES, mulberry32, terrainHeight } from "@lib/3d/terrain";
import { findHamlets, growFarWoods } from "@lib/3d/scatter";
import { Shape, rgb } from "@lib/3d/shape";
import { toGeometry, woodMaterial } from "@components/3d/foliage";
import { Blocks, plantBlocks } from "@components/3d/Scatter";

// What stands on the land you can only fly over: woods in simplified stands,
// hamlets with a church here and there, and cabins on the skerries. The ground
// itself, mountains included, is part of the one surface in Terrain.jsx.

const BLOCK = 280;

/** All the far buildings as one shape: they are never seen close enough to
 *  deserve more than walls, a roof and white corners. */
function buildHamlets() {
  const shape = new Shape();
  const red = rgb("#a8452f");
  const ochre = rgb("#d9a557");
  const white = rgb("#f3ecdc");
  const roofs = [rgb("#5a4a44"), rgb("#8f4434"), rgb("#4d5a66")];

  const house = (x, z, angle, w, d, h, wall, roof) => {
    const y = terrainHeight(x, z) - 0.4;
    shape.box(x, y, z, w, h + 0.4, d, wall, angle);
    shape.gable(x, y + h + 0.4, z, w + 0.5, w * 0.45, d + 0.5, roof, angle);
    // White-framed windows down both long sides.
    const along = Math.floor(d / 1.9);
    for (let i = 0; i < along; i++) {
      const off = ((i + 0.5) / along - 0.5) * d;
      shape.box(
        x + Math.sin(angle) * off, y + 0.4 + h * 0.45, z + Math.cos(angle) * off,
        w + 0.08, h * 0.3, 0.6, wall === white ? roofs[2] : white, angle
      );
    }
  };

  const church = (x, z, angle) => {
    const y = terrainHeight(x, z) - 0.4;
    house(x, z, angle, 4.6, 9, 4, white, roofs[2]);
    const tx = x + Math.sin(angle) * 6;
    const tz = z + Math.cos(angle) * 6;
    shape.box(tx, y, tz, 3.2, 9, 3.2, white, angle);
    shape.skirt({
      x: tx, z: tz, y: y + 9, rise: 7, r: 2.3, sides: 6,
      heart: roofs[2], rim: roofs[2], sway: 0, rand: () => 0.5,
    });
  };

  findHamlets().forEach((hamlet, n) => {
    const rand = mulberry32(hamlet.seed);
    const street = rand() * Math.PI;
    const houses = 6 + Math.floor(rand() * 5);
    for (let i = 0; i < houses; i++) {
      const side = i % 2 ? 1 : -1;
      const along = (i - houses / 2) * 4.6 + rand() * 1.5;
      const off = side * (4.4 + rand() * 2.5);
      const x = hamlet.x + Math.cos(street) * along - Math.sin(street) * off;
      const z = hamlet.z + Math.sin(street) * along + Math.cos(street) * off;
      const barn = rand() < 0.22;
      house(
        x, z, -street + (rand() < 0.5 ? 0 : Math.PI / 2),
        barn ? 4.4 : 3.2, barn ? 8 : 4.4 + rand(), barn ? 3.2 : 2.4,
        rand() < 0.72 ? red : ochre, roofs[Math.floor(rand() * 2)]
      );
    }
    if (n % 3 === 0) {
      church(hamlet.x - Math.sin(street) * 17, hamlet.z + Math.cos(street) * 17, rand() * 6.28);
    }
  });

  // Somebody has a cabin out there, and somebody keeps a light.
  const cabins = [1, 4, 5];
  cabins.forEach((i) => {
    const s = SKERRIES[i];
    house(s.x - s.r * 0.3, s.z + s.r * 0.1, 0.4 + i, 3, 4.2, 2.2, red, roofs[0]);
  });
  const light = SKERRIES[3];
  const ly = terrainHeight(light.x, light.z) - 0.3;
  shape.tube(
    [[light.x, ly, light.z, 1.3], [light.x, ly + 7, light.z, 0.85]],
    8, white, white
  );
  shape.tube(
    [[light.x, ly + 7, light.z, 0.8], [light.x, ly + 8.3, light.z, 0.8]],
    8, rgb(PALETTE.lamp), rgb(PALETTE.lamp)
  );
  shape.skirt({
    x: light.x, z: light.z, y: ly + 8.2, rise: 1.2, r: 1.15, sides: 8,
    heart: red, rim: red, sway: 0, rand: () => 0.5,
  });

  return toGeometry({
    position: new Float32Array(shape.points),
    color: Uint8Array.from(
      shape.sway.flatMap((_, i) => [
        Math.sqrt(shape.colors[i * 3]) * 255,
        Math.sqrt(shape.colors[i * 3 + 1]) * 255,
        Math.sqrt(shape.colors[i * 3 + 2]) * 255,
        0,
      ])
    ),
    index: new Uint32Array(shape.index),
  });
}

export default function Outlands({ quality }) {
  const planted = useRef(quality);
  const woods = useMemo(() => plantBlocks(growFarWoods(planted.current), BLOCK, 0.6), []);
  const thin = quality === "low" && planted.current !== "low";
  const hamlets = useMemo(buildHamlets, []);

  // Marked dynamic so StaticBatch leaves these alone: they are merged already,
  // and its batch would put the whole horizon back into one draw.
  return (
    <group userData={{ dynamic: true }}>
      <Blocks blocks={woods} material={woodMaterial} lean={thin} />
      <mesh geometry={hamlets} material={woodMaterial} matrixAutoUpdate={false} />
    </group>
  );
}
