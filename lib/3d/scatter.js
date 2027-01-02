// Where things grow. Everything is placed once from fixed seeds: woods where
// habitat.js says there is wood, flowers in drifts, reeds along the waterline,
// and nothing on the roads or in front of the views.

import { COLLIDERS, distanceToPath, isBuiltOn, stripDistance } from "@constants/worldData";
import { PAVED, PLACES, SITES, TRAILS } from "@constants/places";
import {
  FALLS,
  OUTLANDS,
  SKERRIES,
  TARN,
  WATER_Y,
  WORLD,
  beyondIsland,
  bridgeAt,
  clamp,
  deckAt,
  lerp,
  mulberry32,
  noise2,
  plateauMask,
  riverHalfWidth,
  riverZ,
  shoreDistance,
  smoothstep,
  terrainHeight,
} from "@lib/3d/terrain";
import { FIELDS, LAVENDER, bloom, farWood, fieldAt, inLavender, woodAt } from "@lib/3d/habitat";
import { paintGround } from "@lib/3d/ground";

const PLAIN = [1, 1, 1];

/** A little lighter or darker, a little warmer or cooler: no two alike. */
function shade(rand, amount = 0.16) {
  const light = 1 + (rand() - 0.5) * 2 * amount;
  const warm = (rand() - 0.5) * amount * 1.4;
  return [light * (1 + warm), light, light * (1 - warm)];
}

const AUTUMN = {
  birch: [[1.75, 1.18, 0.5], [2.1, 0.95, 0.35]],
  oak: [[2.2, 0.95, 0.5], [1.9, 1.15, 0.6]],
};

function slopeAt(x, z) {
  return Math.hypot(
    terrainHeight(x + 0.6, z) - terrainHeight(x - 0.6, z),
    terrainHeight(x, z + 0.6) - terrainHeight(x, z - 0.6)
  ) / 1.2;
}

/** Inside something solid. For crops, which are let into a place's clearing. */
const bumps = (x, z, by) =>
  COLLIDERS.some((c) => (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + by) ** 2);

// The clearings are only mown: grass grows round what stands there, and stops
// at the boards.
const paved = (x, z) => PAVED.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
const LAID_OUT = Object.values(SITES).flatMap((place) =>
  Object.values(place).flat().filter((site) => site.solid === false)
);
const mown = (x, z) =>
  PLACES.some((p) => (x - p.centre[0]) ** 2 + (z - p.centre[1]) ** 2 < (p.clear + 0.6) ** 2) &&
  !LAID_OUT.some((s) => (x - s.x) ** 2 + (z - s.z) ** 2 < (s.r + 0.5) ** 2);

/** Little gardens in the clearings, which the drifts keep out of: what, where,
 *  how wide, how many. */
const PATCHES = [
  // Thrift and daisies in the lee of the islet's rocks.
  ["heather", 118.6, 4.4, 1.5, 22], ["heather", 127.4, 5.4, 1.5, 24], ["heather", 124.6, 14.8, 1.6, 20],
  ["heather", 115.8, 7.4, 1.1, 12], ["daisy", 126.1, 6.4, 1.1, 7], ["daisy", 119.2, 7.6, 1, 6],
  ["buttercup", 125.3, 2.9, 0.8, 6], ["hay", 119.4, 15.2, 1.6, 14], ["hay", 128.3, 11.2, 1.4, 12],
  // The harbour yard's far side, where nobody parks anything.
  ["lupin", 101.6, -18.8, 1.5, 16], ["daisy", 97.6, -18.6, 1.9, 15], ["buttercup", 92, -18.2, 2, 17],
  ["fireweed", 107.8, -19.6, 1.4, 14], ["daisy", 86.6, -8.9, 1.1, 8], ["buttercup", 111, -12.4, 1.2, 10],
  // Round the shelter at the falls.
  ["buttercup", -116.2, -51.6, 1.3, 11], ["daisy", -122.6, -50.2, 1.2, 9], ["fern", -117, -54.6, 1.5, 12],
  ["fern", -123.4, -53.2, 1.4, 10],
];

const onCliff = (x, z) => {
  const mask = plateauMask(x, z);
  return mask > 0.02 && mask < 0.98;
};

/** Water, decks and their approaches, where nothing may block the way. */
const nearDeck = (x, z, by) =>
  bridgeAt(x - by, z) || bridgeAt(x + by, z) || bridgeAt(x, z - by) || bridgeAt(x, z + by) ||
  deckAt(x - by, z) || deckAt(x + by, z) || deckAt(x, z - by) || deckAt(x, z + by);

// Every kind of tree: how wide it stands, and its range of sizes.
const TREES = {
  spruce: { room: 3.1, min: 0.72, max: 1.3 },
  pine: { room: 3, min: 0.8, max: 1.2 },
  birch: { room: 3, min: 0.78, max: 1.2 },
  oak: { room: 5, min: 0.85, max: 1.2 },
  apple: { room: 3, min: 0.85, max: 1.15 },
  bush: { room: 1.6, min: 0.7, max: 1.5 },
  juniper: { room: 1.4, min: 0.7, max: 1.25 },
};

// Single big trees placed by hand, where a view wants a frame or a field a
// shade tree. Checked against the trails and the buildings like all the rest.
const LANDMARK_TREES = [
  ["oak", -55, -24, 1.25], ["oak", 46, 27, 1.2], ["oak", -46, 24, 1.3],
  ["oak", 6, 30, 1.15], ["oak", 69, -31, 1.2], ["oak", 88, -28, 1.1],
  ["oak", -30, 36, 1.2], ["oak", 82, 30, 1.2], ["oak", 20, -74, 0.95],
  ["oak", 76, -70, 1.2], ["oak", -96, 62, 1.05], ["oak", -84, 34, 1.15],
  ["oak", 88, 80, 1.25], ["oak", -6, -42, 1.1], ["oak", 54, 85, 1.1],
  ["birch", -52, 14, 1.15], ["birch", -49.5, 16.5, 0.95], ["birch", -14, 15.5, 1.1],
  ["birch", -11.5, 18, 0.9], ["birch", 12, 17, 1], ["birch", 60, -22, 1.1],
  ["birch", 62.5, -24, 0.9], ["birch", -3, 20, 1.05], ["birch", 72, 10, 1.05],
  ["birch", 124, 11, 0.95], ["birch", 119, 12.5, 0.8], ["birch", -33, 15, 1],
  ["spruce", -58, 26, 1.2], ["spruce", 0, -30, 1.05], ["spruce", -18, -31, 1.15],
  ["spruce", -21, -33.5, 0.9], ["spruce", 15, -29.5, 1], ["spruce", 54, 24, 1.1],
  ["pine", 104, -34, 1.1], ["pine", 107, -36.5, 0.95], ["pine", 86, 42, 1.1],
];

/** Trees and rocks, near enough to walk among. */
export function growTrees() {
  const rand = mulberry32(20240817);
  const out = [];
  const taken = new Map(); // coarse grid of trees already standing

  const crowded = (x, z, room) => {
    const ci = Math.floor(x / 6);
    const cj = Math.floor(z / 6);
    for (let i = ci - 1; i <= ci + 1; i++) {
      for (let j = cj - 1; j <= cj + 1; j++) {
        for (const t of taken.get(i * 1000 + j) ?? []) {
          const gap = (t.room + room) / 2;
          if ((t.x - x) ** 2 + (t.z - z) ** 2 < gap * gap) return true;
        }
      }
    }
    return false;
  };

  const plant = (kind, x, z, size, rank = rand()) => {
    const spec = TREES[kind];
    const tall = kind !== "bush" && kind !== "juniper";
    // Tall trees keep well back from the trail: the camera walks there too.
    if (shoreDistance(x, z) < (tall ? 3.4 : 2)) return false;
    if (onCliff(x, z) || isBuiltOn(x, z, tall ? 3.3 : 1.2)) return false;
    if (fieldAt(x, z, 1.6) || inLavender(x, z, 3) || nearDeck(x, z, 2.5)) return false;
    const room = spec.room * size;
    if (crowded(x, z, room)) return false;
    if (slopeAt(x, z) > 1.1) return false;

    const cell = Math.floor(x / 6) * 1000 + Math.floor(z / 6);
    if (!taken.has(cell)) taken.set(cell, []);
    taken.get(cell).push({ x, z, room });

    const turning = AUTUMN[kind];
    const tint = shade(rand, 0.13);
    if (turning && noise2(x / 24 + 4, z / 24) > 0.56 && rand() < 0.34) {
      const leaf = turning[Math.floor(rand() * turning.length)];
      for (let c = 0; c < 3; c++) tint[c] *= leaf[c];
    }
    out.push({
      kind, x, z,
      variant: Math.floor(rand() * 60),
      y: terrainHeight(x, z) - 0.05,
      turn: rand() * Math.PI * 2,
      width: size * (0.9 + rand() * 0.2),
      height: size * (0.9 + rand() * 0.25),
      tint,
      rank,
    });
    return true;
  };
  const sized = (kind) => lerp(TREES[kind].min, TREES[kind].max, rand());

  for (const [kind, x, z, size] of LANDMARK_TREES) plant(kind, x, z, size, 0);

  // The orchard, in rows on the slope below the farm.
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 4; j++) {
      plant("apple", 40 + i * 4.7 + rand() * 0.5, -37.5 + j * 4.5 + rand() * 0.5, sized("apple"), 0.2);
    }
  }

  // The woods, on a jostled grid so the spacing is even but never regular.
  const cell = 2.9;
  const reach = 34;
  for (let gx = -WORLD.halfX - reach; gx < WORLD.halfX + reach; gx += cell) {
    for (let gz = -WORLD.halfZ - reach; gz < WORLD.halfZ + reach; gz += cell) {
      const x = gx + rand() * cell;
      const z = gz + rand() * cell;
      const roll = rand();
      const pick = rand();
      const outside = beyondIsland(x, z);

      let density;
      let kind;
      if (outside > 0) {
        density = farWood(x, z) * 0.6;
        kind = pick < 0.55 ? "spruce" : pick < 0.75 ? "pine" : "birch";
      } else {
        const wood = woodAt(x, z);
        density = wood.density * 0.74;
        if (wood.kind === "birch") kind = pick < 0.82 ? "birch" : pick < 0.92 ? "bush" : "spruce";
        else if (wood.kind === "spruce") kind = pick < 0.8 ? "spruce" : pick < 0.92 ? "pine" : "birch";
        else if (wood.kind === "pine") kind = pick < 0.68 ? "pine" : pick < 0.84 ? "juniper" : "spruce";
        else kind = pick < 0.34 ? "birch" : pick < 0.62 ? "spruce" : pick < 0.72 ? "oak" : pick < 0.84 ? "pine" : "bush";
      }
      if (roll < density) {
        plant(kind, x, z, sized(kind));
      } else if (roll > 0.988 && outside <= 0) {
        // The open country keeps a few loners and a good many bushes.
        const loner = pick < 0.62 ? "bush" : pick < 0.72 ? "juniper" : pick < 0.86 ? "birch" : "spruce";
        if (Math.abs(x) < 50 && Math.abs(z) < 27 && loner !== "bush") continue;
        plant(loner, x, z, sized(loner));
      }
    }
  }

  // Pines on the skerries, leaning on very little soil.
  for (const s of SKERRIES) {
    const count = Math.round(s.r * 1.5);
    for (let k = 0; k < count; k++) {
      const a = rand() * 6.28;
      const d = s.r * 0.72 * Math.sqrt(rand());
      const x = s.x + Math.cos(a) * d;
      const z = s.z + Math.sin(a) * d;
      const y = terrainHeight(x, z);
      if (y < 0.9) continue;
      out.push({
        kind: rand() < 0.45 ? "pine" : rand() < 0.7 ? "spruce" : "juniper", x, y: y - 0.1, z,
        variant: Math.floor(rand() * 60), turn: rand() * 6.28,
        width: 0.8 + rand() * 0.3, height: 0.65 + rand() * 0.35,
        tint: shade(rand), rank: rand(),
      });
    }
  }

  growStones(out, rand);
  return out;
}

/** Stones, boulders, logs and mushrooms share the trees' blocks. */
function growStones(out, rand) {
  const put = (kind, x, z, size, sink = 0.05) =>
    out.push({
      kind, x, z,
      variant: Math.floor(rand() * 60),
      y: terrainHeight(x, z) - sink * size,
      turn: rand() * Math.PI * 2,
      width: size * (0.85 + rand() * 0.3),
      height: size * (0.8 + rand() * 0.4),
      tint: kind === "stone" || kind === "boulder" ? shade(rand, 0.1) : PLAIN,
      rank: rand(),
    });

  for (let i = 0; i < 2600; i++) {
    const x = (rand() * 2 - 1) * (WORLD.halfX - 4);
    const z = (rand() * 2 - 1) * (WORLD.halfZ - 4);
    const roll = rand();
    const shore = shoreDistance(x, z);
    if (shore < 0.2 || onCliff(x, z) || isBuiltOn(x, z, 0.9) || nearDeck(x, z, 1.5)) continue;
    if (fieldAt(x, z, 0.5) || inLavender(x, z, 1)) continue;
    const wood = woodAt(x, z);
    if (shore < 3) {
      if (roll < 0.5) put("stone", x, z, 0.5 + rand() * 0.9);
    } else if (wood.density > 0.5) {
      if (roll < 0.16) put("stone", x, z, 0.7 + rand() * 1.3);
      else if (roll < 0.2) put("log", x, z, 0.8 + rand() * 0.5);
      else if (roll < 0.34) put("mushroom", x, z, 0.8 + rand() * 0.8);
    } else if (roll < 0.11) put("stone", x, z, 0.6 + rand() * 1.1);
  }

  // Broken rock where the falls land, and along the foot of the cliff.
  for (let i = 0; i < 260; i++) {
    const z = -34 + (rand() * 2 - 1) * (i < 110 ? 15 : 62);
    const x = FALLS.x + 5.5 + rand() * rand() * 13;
    if (plateauMask(x, z) > 0.3 || isBuiltOn(x, z, 1.4)) continue;
    const shore = shoreDistance(x, z);
    // Leave the middle of the pool to the water.
    if (shore < -3.2 || (x < FALLS.x + 9 && Math.abs(z - riverZ(x)) < 3.6)) continue;
    const big = i < 110 && rand() < 0.5;
    put(big ? "boulder" : "stone", x, z, big ? 0.6 + rand() * 0.9 : 0.8 + rand(), 0.15);
  }
  // A few stones breaking the surface in the shallows upstream.
  for (let i = 0; i < 52; i++) {
    const x = lerp(-120, -56, rand());
    const side = rand() < 0.5 ? -1 : 1;
    const z = riverZ(x) + side * (riverHalfWidth(x) - 0.2 - rand() * 2.2);
    if (nearDeck(x, z, 2)) continue;
    put("stone", x, z, 0.5 + rand() * rand() * 1.7, -0.5);
  }
}

// --- flowers -----------------------------------------------------------------

const DRY = [0.62, 0.52, 0.27];

const LUPIN_TINTS = [
  [0.42, 0.34, 1.25], [0.62, 0.36, 1.2], [1.25, 0.46, 0.95], [1.5, 0.72, 1.05], [1.55, 1.45, 1.6],
];

/** Flowers, ferns, reeds and crops: everything seen from some way off. */
export function growPlants() {
  const rand = mulberry32(4242);
  const out = [];
  const put = (kind, x, z, size, tint = PLAIN, y = terrainHeight(x, z), rank = rand()) =>
    out.push({
      kind, x, y, z,
      variant: Math.floor(rand() * 60),
      turn: rand() * Math.PI * 2,
      width: size * (0.9 + rand() * 0.2),
      height: size * (0.85 + rand() * 0.3),
      tint,
      rank,
    });
  const free = (x, z, margin) =>
    shoreDistance(x, z) > 1.3 && !onCliff(x, z) && !isBuiltOn(x, z, margin) &&
    !fieldAt(x, z, 0.4) && !inLavender(x, z, 1.2);

  const drift = (kind, cx, cz, radius, count) => {
    const turn = rand() * 3.14;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const family = Math.floor(rand() * LUPIN_TINTS.length);
    for (let i = 0; i < count; i++) {
      // Thick in the middle, a few strays at the edge, longer than wide.
      const a = rand() * 6.28;
      const d = radius * rand() ** 0.75;
      const u = Math.cos(a) * d * 1.5;
      const v = Math.sin(a) * d * 0.75;
      const x = cx + u * cos - v * sin;
      const z = cz + u * sin + v * cos;
      if (!free(x, z, 0.9)) continue;
      const tint = kind === "lupin"
        ? LUPIN_TINTS[rand() < 0.62 ? family : Math.floor(rand() * LUPIN_TINTS.length)]
        : shade(rand, 0.08);
      put(kind, x, z, (kind === "fireweed" ? 0.75 : 1) + rand() * 0.45, tint);
    }
  };

  // Drifts along the trails first, where they will be walked past.
  for (const trail of TRAILS) {
    for (let i = 1; i < trail.length; i++) {
      const [ax, az] = trail[i - 1];
      const [bx, bz] = trail[i];
      const length = Math.hypot(bx - ax, bz - az);
      for (let s = 4; s < length; s += 9) {
        const t = s / length;
        const side = rand() < 0.5 ? -1 : 1;
        const off = side * (4.2 + rand() * 4.5);
        const x = lerp(ax, bx, t) - ((bz - az) / length) * off;
        const z = lerp(az, bz, t) + ((bx - ax) / length) * off;
        const wood = woodAt(x, z).density;
        const pick = rand();
        if (wood > 0.6) continue;
        drift(
          pick < 0.42 ? "lupin" : pick < 0.62 ? "daisy" : pick < 0.76 ? "buttercup" : pick < 0.88 ? "fireweed" : "cornflower",
          x, z, 2 + rand() * 1.8, 16 + Math.floor(rand() * 16)
        );
      }
    }
  }
  // Then wherever the meadow is good.
  for (let i = 0; i < 520; i++) {
    const x = (rand() * 2 - 1) * 156;
    const z = (rand() * 2 - 1) * 106;
    if (bloom(x, z) < 0.35 || !free(x, z, 1)) continue;
    const wood = woodAt(x, z).density;
    if (wood > 0.55) continue;
    const pick = rand();
    const kind = wood > 0.08 || (pick < 0.12)
      ? "fireweed"
      : pick < 0.42 ? "daisy" : pick < 0.62 ? "buttercup" : pick < 0.86 ? "lupin" : "cornflower";
    drift(kind, x, z, 2.5 + rand() * 3, 18 + Math.floor(rand() * 20));
  }
  // Poppies and cornflowers on the edges of the corn.
  for (const f of FIELDS) {
    if (f.crop === "kale") continue;
    for (let i = 0; i < 90; i++) {
      const along = rand() < f.halfX / (f.halfX + f.halfZ);
      const s = rand() < 0.5 ? -1 : 1;
      const e = 0.7 + rand() * 1.4;
      const x = f.x + (along ? (rand() * 2 - 1) * f.halfX : s * (f.halfX + e));
      const z = f.z + (along ? s * (f.halfZ + e) : (rand() * 2 - 1) * f.halfZ);
      if (isBuiltOn(x, z, 0.8)) continue;
      put(rand() < 0.7 ? "poppy" : "cornflower", x, z, 1.1 + rand() * 0.4);
    }
  }

  // The woods' own floor: ferns in the shade, heather under the pines.
  for (let i = 0; i < 5200; i++) {
    const x = (rand() * 2 - 1) * (WORLD.halfX - 6);
    const z = (rand() * 2 - 1) * (WORLD.halfZ - 4);
    const wood = woodAt(x, z);
    if (wood.density < 0.35 || !free(x, z, 0.8)) continue;
    if (noise2(x / 7 + 3, z / 7) < 0.42) continue;
    if (wood.kind === "pine") put("heather", x, z, 0.9 + rand() * 0.7, shade(rand, 0.12));
    else put("fern", x, z, 0.9 + rand() * 0.8, shade(rand, 0.14));
  }

  // Reeds stand in clumps with open bank between, so the water shows.
  for (let i = 0; i < 2400; i++) {
    const tarn = i % 4 === 0;
    let x;
    let z;
    if (tarn) {
      const a = rand() * 6.28;
      const k = 0.94 + rand() * 0.14;
      x = TARN.x + Math.cos(a) * TARN.rx * k;
      z = TARN.z + Math.sin(a) * TARN.rz * k;
    } else {
      x = lerp(-122, 108, rand());
      const side = rand() < 0.5 ? -1 : 1;
      z = riverZ(x) + side * (riverHalfWidth(x) - 0.9 + rand() * 1.7);
    }
    if (noise2(x / 6.5 + 1.3, z / 6.5 + (z > 0 ? 40 : 0)) < (tarn ? 0.5 : 0.62)) continue;
    const shore = shoreDistance(x, z);
    if (shore < -1.3 || shore > 0.9 || nearDeck(x, z, 2) || isBuiltOn(x, z, 0) || paved(x, z)) continue;
    // Keep the market's waterfront and the lighthouse clear.
    if (z < 0 && x > -14 && x < 32) continue;
    put("reed", x, z, 0.75 + rand() * 0.45, shade(rand, 0.1));
  }

  // Lily pads, on the sheltered side of the tarn.
  for (let i = 0; i < 420; i++) {
    const a = rand() * 6.28;
    const k = Math.sqrt(rand()) * 0.93;
    const x = TARN.x + Math.cos(a) * TARN.rx * k;
    const z = TARN.z + Math.sin(a) * TARN.rz * k;
    if (shoreDistance(x, z) > -0.8 || nearDeck(x, z, 2.2)) continue;
    if (noise2(x / 5.5, z / 5.5 + 12) < 0.55) continue;
    put("lily", x, z, 0.8 + rand() * 0.5, PLAIN, WATER_Y + 0.07);
  }

  // Lavender, row upon row.
  for (let z = LAVENDER.z - LAVENDER.halfZ; z <= LAVENDER.z + LAVENDER.halfZ; z += LAVENDER.rows) {
    for (let x = LAVENDER.x - LAVENDER.halfX; x <= LAVENDER.x + LAVENDER.halfX; x += 0.62) {
      const wx = x + (rand() - 0.5) * 0.2;
      if (distanceToPath(wx, z) < 2.4) continue;
      if (bumps(wx, z, 0.35)) continue;
      put("lavender", wx, z + (rand() - 0.5) * 0.18, 1.05 + rand() * 0.2, shade(rand, 0.12));
    }
  }

  // The farm's fields.
  for (const f of FIELDS) {
    const step = f.crop === "kale" ? 0.95 : 0.72;
    for (let z = f.z - f.halfZ + 0.5; z <= f.z + f.halfZ - 0.4; z += f.rows) {
      for (let x = f.x - f.halfX + 0.5; x <= f.x + f.halfX - 0.4; x += step) {
        const wx = x + (rand() - 0.5) * 0.3;
        const wz = z + (rand() - 0.5) * 0.25;
        if (distanceToPath(wx, wz) < 2.2 || isBuiltOn(wx, wz, 0)) continue;
        put(f.crop, wx, wz, 1 + rand() * 0.3, shade(rand, 0.1));
      }
    }
  }

  for (const [kind, cx, cz, radius, count] of PATCHES) {
    for (let i = 0; i < count; i++) {
      const a = rand() * 6.28;
      const d = radius * Math.sqrt(rand());
      const [x, z] = [cx + Math.cos(a) * d * 1.3, cz + Math.sin(a) * d];
      if (shoreDistance(x, z) < 1 || distanceToPath(x, z) < 2.6 || paved(x, z) || bumps(x, z, 0.15)) continue;
      const tint = kind === "lupin" ? LUPIN_TINTS[i % 3 ? 4 : 3] : kind === "hay" ? DRY : shade(rand, 0.1);
      put(kind, x, z, 0.85 + rand() * 0.45, tint);
    }
  }
  return out;
}

// --- grass --------------------------------------------------------------------

/** Tufts of grass, each in the colour of the ground it stands on. */
export function growGrass(quality) {
  const rand = mulberry32(99173);
  const out = [];
  const cell = quality === "low" ? 1.85 : 1.12;
  const ground = [0, 0, 0];
  for (let gx = -158; gx < 158; gx += cell) {
    for (let gz = -106; gz < 106; gz += cell) {
      const x = gx + rand() * cell;
      const z = gz + rand() * cell;
      const roll = rand();
      const thick = noise2(x / 8.5 + 9, z / 8.5 - 2);
      if (roll > 0.12 + thick * 1.15) continue;
      const shore = shoreDistance(x, z);
      if (shore < 1.1 + (x > 60 ? 1.7 : 0)) continue;
      // The plateau's shoulders are slopes, not cliffs: those are grown over.
      if (onCliff(x, z) && slopeAt(x, z) > 0.75) continue;
      const strip = stripDistance(x, z);
      if (strip < 0.3 || paved(x, z)) continue;
      if (isBuiltOn(x, z, 0.95)) {
        if (roll > 0.34 || distanceToPath(x, z) < 2.45) continue;
        if ((!mown(x, z) && strip > 3) || bumps(x, z, 0.7)) continue;
      }
      if (fieldAt(x, z, 0.3) || inLavender(x, z, 0.4)) continue;
      const wood = woodAt(x, z);
      if (wood.density > 0.4 && wood.kind !== "birch" && roll > 0.3) continue;
      const y = terrainHeight(x, z);
      paintGround(x, z, y, ground);
      const light = 0.94 + rand() * 0.18;
      const village = Math.abs(x) < 50 && Math.abs(z) < 26;
      const tall = !village && noise2(x / 13 - 20, z / 13) > 0.63 && rand() < 0.5;
      const size = (village ? 0.86 : 0.95) * (0.75 + thick * 0.6 + rand() * 0.25);
      out.push({
        kind: tall ? "hay" : "grass", x, y, z,
        variant: Math.floor(rand() * 60),
        turn: rand() * Math.PI * 2,
        width: size * 1.1,
        height: size,
        tint: [ground[0] * light, ground[1] * light, ground[2] * light],
        rank: rand(),
      });
    }
  }
  return out;
}

// --- the far country -------------------------------------------------------------

/** Woods beyond the walkable world, thinned and simplified with distance. */
export function growFarWoods(quality) {
  const rand = mulberry32(31337);
  const out = [];
  const limit = OUTLANDS.extent - 24;
  const near = quality === "low" ? 9 : 6.4;
  const far = quality === "low" ? 24 : 15;
  const sow = (cell, from, to, pick) => {
    for (let gx = -limit; gx < limit; gx += cell) {
      for (let gz = -limit; gz < limit; gz += cell) {
        const x = gx + rand() * cell;
        const z = gz + rand() * cell;
        const roll = rand();
        const outside = beyondIsland(x, z);
        if (outside < from || outside >= to) continue;
        const steep = smoothstep((outside - 90) / 120); // the fells' feet are wooded
        if (roll > clamp(farWood(x, z) + steep * 0.35, 0, 1)) continue;
        if (shoreDistance(x, z) < 5) continue;
        const y = terrainHeight(x, z);
        if (y < 0.2 || y > 30 + roll * 12 || onCliff(x, z)) continue;
        out.push({
          ...pick(),
          x, z, y: y - 0.3,
          variant: Math.floor(rand() * 60),
          turn: rand() * 6.28,
          tint: shade(rand, 0.14),
          rank: rand(),
        });
      }
    }
  };
  sow(near, 32, 112, () => {
    const size = 0.85 + rand() * 0.5;
    return { kind: rand() < 0.74 ? "farSpruce" : "farLeaf", width: size, height: size };
  });
  sow(far, 112, 900, () => {
    const size = 0.95 + rand() * 0.45;
    return { kind: "farStand", width: size * 1.1, height: size };
  });
  return out;
}

/** Low ground with room for a hamlet, clear of wood and water. */
export function findHamlets() {
  const rand = mulberry32(555);
  const found = [];
  for (let guard = 0; found.length < 9 && guard < 6000; guard++) {
    const x = (rand() * 2 - 1) * 330;
    const z = (rand() * 2 - 1) * 290;
    const outside = beyondIsland(x, z);
    if (outside < 26 || outside > 190 || shoreDistance(x, z) < 9) continue;
    const y = terrainHeight(x, z);
    if (y < 0.6 || y > 13 || slopeAt(x, z) > 0.2 || onCliff(x, z)) continue;
    if (farWood(x, z) > 0.3) continue;
    if (found.some((c) => Math.hypot(c.x - x, c.z - z) < 85)) continue;
    found.push({ x, z, seed: Math.floor(rand() * 1e6) });
  }
  return found;
}

