// The paint on the land. One function answers "what colour is the ground here"
// for the mesh and for the grass standing on it, which is why tufts melt into
// the hill instead of looking like they were dropped there.

import * as THREE from "three";
import { PALETTE, distanceToPath, stripDistance } from "@constants/worldData";
import {
  FALLS,
  ISLET,
  beyondIsland,
  noise2,
  plateauMask,
  shoreDistance,
  smoothstep,
  terrainHeight,
} from "@lib/3d/terrain";
import { LAVENDER, bloom, farWood, fieldAt, inLavender, woodAt } from "@lib/3d/habitat";

const linear = (hex) => {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
};

const C = {
  grass: linear(PALETTE.grass),
  grassDark: linear(PALETTE.grassDark),
  lime: linear("#b7c95f"),
  teal: linear("#76ad63"),
  blossom: linear("#e3d9a0"),
  straw: linear("#d8c878"),
  damp: linear("#5f9149"),
  sand: linear(PALETTE.sand),
  wetSand: linear("#b59d6b"),
  silt: linear("#7d7654"),
  deep: linear("#3f6464"),
  dirt: linear(PALETTE.dirt),
  dirtEdge: linear("#97864f"),
  mown: linear("#a9c069"),
  gravel: linear("#bcae8e"),
  needles: linear("#6d7440"),
  moss: linear("#5c8444"),
  birchFloor: linear("#8fae55"),
  soil: linear("#a98a62"),
  wheat: linear("#dcb65c"),
  barley: linear("#cfc275"),
  hay: linear("#b9bd66"),
  rape: linear("#e0cb4a"),
  plough: linear("#a68660"),
  lavender: linear("#a78fc4"),
  clover: linear("#6fa25a"),
  rock: linear("#c1b6a2"),
  rockWarm: linear("#d6bd94"),
  rockDark: linear("#948d89"),
  fell: linear("#8a93a0"),
  snow: linear("#f4f4f2"),
};

function mix(out, to, t) {
  if (t <= 0) return;
  const k = t > 1 ? 1 : t;
  out[0] += (to[0] - out[0]) * k;
  out[1] += (to[1] - out[1]) * k;
  out[2] += (to[2] - out[2]) * k;
}

const CROPS = [
  [0.16, C.wheat], [0.28, C.barley], [0.37, C.plough], [0.5, C.hay], [0.56, C.rape], [0.7, C.clover],
];
const farFields = new Map();

/** The far country's farmland: strips of crops on the low, open ground. Each
 *  field is settled once, from its middle, so it is sown whole or not at all,
 *  and its sides lie on the land mesh's own lines, so they come out straight. */
function farFieldAt(x, z) {
  const j = Math.floor(z / 30);
  const i = Math.floor((x + j * 10) / 20);
  const key = i * 4096 + j;
  let crop = farFields.get(key);
  if (crop === undefined) {
    crop = null;
    const cx = (i + 0.5) * 20 - j * 10;
    const cz = (j + 0.5) * 30;
    const outside = beyondIsland(cx, cz);
    if (
      outside > 16 && outside < 240 && shoreDistance(cx, cz) > 17 && farWood(cx, cz) < 0.2 &&
      terrainHeight(cx, cz) - FALLS.plateau * plateauMask(cx, cz) < 8
    ) {
      const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
      const roll = s - Math.floor(s);
      crop = CROPS.find(([limit]) => roll < limit)?.[1] ?? null;
    }
    farFields.set(key, crop);
  }
  return crop;
}

/**
 * Colour of the ground at a spot `y` high, written to `out` as linear rgb.
 * Rock and snow are left to paintSlope, which needs the facet's tilt.
 */
export function paintGround(x, z, y, out) {
  const shore = shoreDistance(x, z);
  const outside = beyondIsland(x, z);

  if (shore < -0.9) {
    const sea = smoothstep((x - 70) / 60);
    out[0] = C.wetSand[0];
    out[1] = C.wetSand[1];
    out[2] = C.wetSand[2];
    mix(out, C.silt, smoothstep((-shore - 0.9) / 2.4));
    mix(out, C.deep, smoothstep((-shore - 2.5) / (5 + sea * 14)) * (0.55 + sea * 0.45));
    return shore;
  }

  // Meadow: broad soft patches of four greens, never one flat colour.
  const broad = noise2(x / 46 + 2.2, z / 46 - 3.1);
  const patch = noise2(x / 15 - 5.4, z / 15 + 7.7);
  out[0] = C.grass[0];
  out[1] = C.grass[1];
  out[2] = C.grass[2];
  mix(out, C.lime, smoothstep((broad - 0.42) / 0.3) * 0.85);
  mix(out, C.teal, smoothstep((0.42 - broad) / 0.26) * 0.7);
  mix(out, C.grassDark, smoothstep((patch - 0.55) / 0.3) * 0.55);

  // Meadows in flower keep some of the colour even from the air.
  mix(out, C.blossom, bloom(x, z) * 0.16);

  // Hilltops dry out in the wind.
  const height = y - (x < FALLS.x + 4 ? FALLS.plateau * plateauMask(x, z) : 0);
  mix(out, C.straw, smoothstep((height - 4 + (patch - 0.5) * 4) / 8) * 0.55);

  const wood = outside > 0 ? null : woodAt(x, z);
  if (wood && wood.density > 0) {
    if (wood.kind === "birch") mix(out, C.birchFloor, wood.density * 0.5);
    else {
      mix(out, C.moss, wood.density * 0.7);
      mix(out, C.needles, wood.density * smoothstep((patch - 0.35) / 0.4) * 0.8);
    }
  } else if (outside > 0) {
    const far = smoothstep(outside / 22);
    const trees = farWood(x, z) * far;
    mix(out, C.moss, trees * 0.75);
    const crop = far > 0.5 ? farFieldAt(x, z) : null;
    if (crop) mix(out, crop, 0.85);
  }

  // Banks: wet and dark by the water, sand wherever the river slows down.
  // In the bay it comes in coves, with turf down to the water between them.
  const cove = smoothstep((x - 48) / 34);
  const beach =
    0.5 + (noise2(x / 5, z / 5) - 0.5) * 1.3 +
    cove * (5.2 * smoothstep((noise2(x / 19 + 1.5, z / 19) - 0.3) / 0.45) - 0.9);
  mix(out, C.damp, (1 - smoothstep((shore - 1.5) / 6)) * 0.6);
  mix(out, C.sand, 1 - smoothstep((shore - beach) / 1.1));
  mix(out, C.wetSand, 1 - smoothstep((shore + 0.5) / 0.9));

  if (outside <= 0) {
    const field = fieldAt(x, z);
    // Painted as the ripe crop, so a field is still a field from the air, long
    // after its plants are too small to draw.
    if (field) mix(out, field.crop === "kale" ? C.soil : C[field.crop], 0.8);
    else if (inLavender(x, z, 0.8)) {
      const row = Math.abs((((z - LAVENDER.z) / LAVENDER.rows) % 1 + 1.5) % 1 - 0.5) * 2;
      mix(out, C.soil, 0.45 + 0.4 * row);
      mix(out, C.lavender, 0.32 + 0.4 * (1 - row));
    }

    // The airstrip: mown short, and worn down the middle where wheels run.
    const strip = stripDistance(x, z);
    if (strip < 1) {
      const ragged = strip + (noise2(x / 2.2 + 8, z / 2.2) - 0.5) * 1.4;
      mix(out, C.mown, smoothstep((0.5 - ragged) / 0.9) * 0.75);
      mix(out, C.dirt, smoothstep((-1.5 - ragged) / 1.3) * 0.85);
    }

    // The harbour yard: gravel between the trail and the quay.
    if (x > 80 && x < 114 && z > -16) {
      const yard = Math.hypot(Math.max(0, Math.abs(x - 97) - 9), Math.max(0, -11.5 - z) * 1.6);
      // Frayed at the edge only, or turf would show through in the middle.
      const fray = 0.2 + 0.8 * smoothstep(yard / 1.6);
      const ragged = yard + (noise2(x / 3.1, z / 3.1 + 5) - 0.5) * 4 * fray;
      mix(out, C.gravel, smoothstep((2.4 - ragged) / 2.2) * smoothstep((shore - 0.6) / 1.2) * 0.8);
    }

    // The islet is mostly rock with a skin of turf on it.
    if (Math.abs(x - ISLET.x) < ISLET.r && Math.abs(z - ISLET.z) < ISLET.r) {
      mix(out, C.straw, 0.34);
      mix(out, C.rock, smoothstep((noise2(x / 2.7 + 3, z / 2.7 - 6) - 0.56) / 0.12) * 0.75);
    }

    // Trails: a pale worn line that frays into the grass.
    const road = distanceToPath(x, z) + (noise2(x / 2.6, z / 2.6) - 0.5) * 1.3;
    if (road < 3.6 && shore > -0.6) {
      mix(out, C.dirtEdge, smoothstep((3.1 - road) / 1.4) * 0.6);
      mix(out, C.dirt, smoothstep((2.25 - road) / 1.1));
    }
  }
  return shore;
}

/** Rock where the ground is too steep to hold soil, snow on the high fells. */
export function paintSlope(out, x, y, z, tilt, shore, grain) {
  if (shore < -0.9 && tilt < 0.9) return;
  const far = beyondIsland(x, z) > 60;
  const bare = smoothstep((tilt - (far ? 0.62 : 0.72)) / 0.3);
  if (bare > 0) {
    // Strata: the cliff is banded, and every band is a little uneven.
    const band = noise2(y * 0.62 + noise2(x / 6, z / 6) * 1.6, 3.3);
    const stone = [C.rock[0], C.rock[1], C.rock[2]];
    mix(stone, C.rockWarm, smoothstep((band - 0.5) / 0.25) * 0.8);
    mix(stone, C.rockDark, smoothstep((0.45 - band) / 0.25) * 0.75);
    if (far) mix(stone, C.fell, 0.7);
    mix(stone, C.rockDark, (grain - 0.5) * 0.5);
    mix(out, stone, bare);
  }
  if (far && y > 20) {
    mix(out, C.fell, smoothstep((y - 24 + grain * 8) / 18) * 0.8);
    mix(out, C.snow, smoothstep((y - 47 + grain * 10 + tilt * 9) / 7));
  }
}
