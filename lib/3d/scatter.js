// Where things grow. Scattered once from fixed seeds and reused every visit.

import { isBuiltOn } from "@constants/worldData";
import {
  WALK_BOUNDS,
  bridgeAt,
  deckAt,
  mulberry32,
  plateauMask,
  riverHalfWidth,
  riverZ,
  shoreDistance,
  terrainHeight,
} from "@lib/3d/terrain";

/** Trees and rocks across the walkable country. */
function scatter({ seed, count, margin, minShore, variants, minScale = 0.7, maxScale = 1.4 }) {
  const rand = mulberry32(seed);
  const out = [];
  let attempts = 0;
  while (out.length < count && attempts < count * 40) {
    attempts++;
    const x = (rand() * 2 - 1) * (WALK_BOUNDS.halfX + 20);
    const z = (rand() * 2 - 1) * (WALK_BOUNDS.halfZ + 18);
    if (shoreDistance(x, z) < minShore) continue;
    const cliff = plateauMask(x, z);
    if (cliff > 0.05 && cliff < 0.95) continue;
    if (isBuiltOn(x, z, margin)) continue;
    out.push({
      position: [x, terrainHeight(x, z), z],
      rotation: rand() * Math.PI * 2,
      scale: minScale + rand() * (maxScale - minScale),
      variant: Math.floor(rand() * variants),
    });
  }
  return out;
}

export const TREES = scatter({ seed: 20240817, count: 620, margin: 2.6, minShore: 4, variants: 3 });
export const ROCKS = scatter({ seed: 771, count: 200, margin: 1.6, minShore: 2.5, variants: 2 });

/** Reeds hug the waterline, so they get their own pass along the shore. */
export const REEDS = (() => {
  const rand = mulberry32(4242);
  const out = [];
  for (let i = 0; i < 380; i++) {
    const x = -118 + rand() * 210;
    const side = rand() < 0.5 ? -1 : 1;
    const z = riverZ(x) + side * (riverHalfWidth(x) - 0.3 + rand() * 1.6);
    if (bridgeAt(x - 1.4, z) || bridgeAt(x + 1.4, z)) continue;
    if (deckAt(x - 1, z) || deckAt(x + 1, z)) continue;
    out.push({
      position: [x, terrainHeight(x, z) - 0.1, z],
      rotation: rand() * Math.PI,
      scale: 0.6 + rand() * 0.8,
      variant: 0,
    });
  }
  return out;
})();
