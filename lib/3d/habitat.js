// What kind of country each spot is: birch wood, spruce forest, meadow, field.
// The ground's paint and everything that grows read the same answers, so the
// needles on the ground end where the spruces do.

import { clamp, noise2, smoothstep } from "@lib/3d/terrain";

/**
 * Woods inside the walkable world, as soft ellipses. They frame the trails and
 * the high ground and stay out of the river corridor and the lookout's view.
 */
const WOODS = [
  // Birches from the falls down to the birch bridge.
  { kind: "birch", x: -99, z: -12, rx: 21, rz: 19 },
  { kind: "birch", x: -112, z: -66, rx: 24, rz: 20 },
  { kind: "birch", x: -66, z: -38, rx: 20, rz: 13 },
  { kind: "birch", x: -66, z: 8, rx: 15, rz: 15 },
  { kind: "birch", x: -122, z: 16, rx: 20, rz: 18 },
  // Spruce around the tarn, and up the back of the lookout.
  { kind: "spruce", x: -12, z: 94, rx: 50, rz: 16 },
  { kind: "spruce", x: -40, z: 73, rx: 13, rz: 15 },
  { kind: "spruce", x: 20, z: 72, rx: 13, rz: 17 },
  { kind: "spruce", x: -78, z: 92, rx: 34, rz: 15 },
  { kind: "spruce", x: -104, z: 78, rx: 24, rz: 20 },
  // Pines on the dry hills, and up on the plateau.
  { kind: "pine", x: -74, z: -84, rx: 26, rz: 18 },
  { kind: "pine", x: 114, z: -84, rx: 20, rz: 18 },
  { kind: "pine", x: 78, z: -86, rx: 15, rz: 12 },
  { kind: "pine", x: -152, z: 4, rx: 15, rz: 26 },
  { kind: "pine", x: -152, z: -72, rx: 15, rz: 30 },
  { kind: "pine", x: 100, z: 92, rx: 20, rz: 12 },
  // Mixed wood in the dips between the hills.
  { kind: "mixed", x: -28, z: -72, rx: 20, rz: 20 },
  { kind: "mixed", x: 34, z: -92, rx: 24, rz: 9 },
  { kind: "mixed", x: -140, z: 62, rx: 14, rz: 28 },
  { kind: "mixed", x: 66, z: 94, rx: 20, rz: 9 },
  { kind: "mixed", x: 92, z: 62, rx: 9, rz: 13 },
  { kind: "mixed", x: 132, z: -58, rx: 15, rz: 18 },
];

/** How deep in which wood a spot is: density 0..1 and the wood's kind. */
export function woodAt(x, z) {
  let density = 0;
  let kind = null;
  for (const w of WOODS) {
    const dx = (x - w.x) / w.rx;
    const dz = (z - w.z) / w.rz;
    const d2 = dx * dx + dz * dz;
    if (d2 > 1.7) continue;
    const edge = Math.sqrt(d2) + (noise2(x / 9 + w.x, z / 9) - 0.5) * 0.7;
    const here = smoothstep((1.08 - edge) / 0.4);
    if (here > density) {
      density = here;
      kind = w.kind;
    }
  }
  return { density, kind };
}

/** Woods of the far country, in clumps the size of a parish. */
export function farWood(x, z) {
  const n = noise2(x / 58 + 11.2, z / 58 - 4.7) * 0.68 + noise2(x / 21, z / 21 + 9) * 0.32;
  return smoothstep((n - 0.47) / 0.13);
}

/** The farm's own fields. `rows` is how far apart the crop's rows stand. */
export const FIELDS = [
  { id: "wheat", crop: "wheat", x: 61, z: -84, halfX: 13.5, halfZ: 7, rows: 1.15 },
  { id: "kale", crop: "kale", x: 37.5, z: -58, halfX: 6.5, halfZ: 8, rows: 1.7 },
  { id: "barley", crop: "barley", x: 85, z: -44, halfX: 9, halfZ: 7, rows: 1.15 },
];

/** Lavender at the Flower Fields, in rows along x. */
export const LAVENDER = { x: 66, z: 68.5, halfX: 14, halfZ: 8.5, rows: 2.45 };

export function fieldAt(x, z, margin = 0) {
  for (const f of FIELDS) {
    if (Math.abs(x - f.x) < f.halfX + margin && Math.abs(z - f.z) < f.halfZ + margin) return f;
  }
  return null;
}

export function inLavender(x, z, margin = 0) {
  return (
    Math.abs(x - LAVENDER.x) < LAVENDER.halfX + margin &&
    Math.abs(z - LAVENDER.z) < LAVENDER.halfZ + margin
  );
}

/** 0 in rough grazing, 1 in the best of the meadow: where flowers gather. */
export function bloom(x, z) {
  const n = noise2(x / 17 - 6.3, z / 17 + 2.9) * 0.7 + noise2(x / 6, z / 6) * 0.3;
  return clamp((n - 0.5) / 0.22, 0, 1);
}
