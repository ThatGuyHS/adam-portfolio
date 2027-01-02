// Shape of the land. Everything that needs to know "how high is the ground
// here" or "is this water" — the terrain mesh, the water, the player's feet,
// prop placement, the plane's floor — goes through these functions, so they
// can never disagree with each other.
//
// The river is a curve: riverZ(x) is its centreline and riverHalfWidth(x) its
// half width. Through the old village (x -52..46) it runs dead straight along
// z = 0. West of that it winds up to a waterfall, east of it opens into a bay
// and then the sea.

export const WATER_Y = -0.5;
export const CHANNEL_DEPTH = 2.4;
export const BANK_WIDTH = 3.5; // shoreline to full depth

/** Half extents of the detailed land mesh, and of where you can walk. */
export const WORLD = { halfX: 176, halfZ: 122 };
export const WALK_BOUNDS = { halfX: 150, halfZ: 98 };

/** The original village: kept nearly flat, so its buildings sit level. */
export const VILLAGE = { halfX: 54, halfZ: 27 };

/** How far the country goes on past the walkable land. */
export const OUTLANDS = { extent: 560 };

export function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

/** Deterministic PRNG so scattered props land in the same place every visit. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- water -----------------------------------------------------------------

/** The falls: the river drops from the western plateau into a plunge pool. */
export const FALLS = { x: -131, top: 12.4, plateau: 13, poolX: -124 };

/** Centreline of the river, as z for a given x. */
export function riverZ(x) {
  if (x < -52) {
    const wander =
      x < -150 ? 16 * Math.sin((x + 150) * 0.021) * smoothstep((-150 - x) / 70) : 0;
    return -34 * smoothstep((-52 - x) / 72) + wander;
  }
  if (x > 46) return 30 * smoothstep((x - 46) / 90);
  return 0;
}

/** Half width of the river: a stream at the falls, a bay, then open sea. */
export function riverHalfWidth(x) {
  if (x < -52) {
    const pool = 4.5 * Math.exp(-(((x - FALLS.poolX) / 6) ** 2));
    return lerp(8.5, 5, smoothstep((-52 - x) / 60)) + (x > FALLS.x ? pool : 0);
  }
  if (x > 66) {
    return 8.5 + 46 * smoothstep((x - 66) / 85) + Math.max(0, x - 145) * 1.15;
  }
  return 8.5;
}

/** The Mirror Tarn, a small lake in the southern woods. */
export const TARN = { x: -10, z: 66, rx: 21, rz: 14 };

function tarnShore(x, z) {
  const dx = (x - TARN.x) / TARN.rx;
  const dz = (z - TARN.z) / TARN.rz;
  const r = Math.hypot(dx, dz);
  if (r > 3) return (r - 1) * TARN.rz;
  const a = Math.atan2(dz, dx);
  const edge = 1 + 0.1 * Math.sin(a * 3 + 0.6) + 0.06 * Math.sin(a * 5 - 1);
  return (r - edge) * TARN.rz;
}

/** The islet in the bay, reached by the boardwalk. */
export const ISLET = { x: 122, z: 8, r: 10, height: 2.1 };

/**
 * Signed distance to the nearest shoreline: negative in the water, positive on
 * land, in world units (an approximation that is good near the shore). This is
 * the one definition of "where the water is".
 */
export function shoreDistance(x, z) {
  const centre = riverZ(x);
  const half = riverHalfWidth(x);
  const side = z < centre ? -1 : 1;
  const e = 0.5;
  const slope =
    (riverZ(x + e) + side * riverHalfWidth(x + e) -
      riverZ(x - e) - side * riverHalfWidth(x - e)) /
    (2 * e);
  let d = (Math.abs(z - centre) - half) / Math.sqrt(1 + slope * slope);
  d = Math.min(d, tarnShore(x, z));
  // The islet is land standing in the river, so it wins over it.
  return Math.max(d, ISLET.r - Math.hypot(x - ISLET.x, z - ISLET.z));
}

/** 0 at the foot of the western plateau, 1 on top of it. */
export function plateauMask(x, z) {
  if (x > -118) return 0;
  const edge = FALLS.x + 2.5 * Math.sin(z * 0.16) + 1.5 * Math.sin(z * 0.37 + 1);
  const face = smoothstep((edge + 1.5 - x) / 6);
  const band = 40 + Math.max(0, -165 - x) * 0.5;
  const ends = 1 - smoothstep((Math.abs(z + 34) - band) / 36);
  return face * ends;
}

/** Surface height of the water at a given spot: higher above the falls. */
export function waterLevel(x) {
  return x < FALLS.x ? FALLS.top : WATER_Y;
}

// --- hills -----------------------------------------------------------------

/** Named hills inside the walkable world. Peaks are where the places stand. */
export const HILLS = [
  { id: "windmill", x: 8, z: -70, r: 36, h: 11 },
  { id: "lookout", x: -64, z: 74, r: 32, h: 12.5 },
  { id: "tower", x: 96, z: -72, r: 36, h: 9 },
  { id: "stones", x: -102, z: 48, r: 36, h: 5 },
  { id: "south", x: 42, z: 88, r: 30, h: 6 },
  { id: "north-west", x: -70, z: -78, r: 34, h: 8 },
];

/** Distance outside an axis-aligned rectangle; 0 inside it. */
function outsideRect(x, z, halfX, halfZ) {
  return Math.hypot(
    Math.max(0, Math.abs(x) - halfX),
    Math.max(0, Math.abs(z) - halfZ)
  );
}

/** Distance past the walkable country's mesh; 0 anywhere on it. */
export function beyondIsland(x, z) {
  return outsideRect(x, z, WORLD.halfX, WORLD.halfZ);
}

/** Height of the natural ground (riverbed included) anywhere in the world. */
export function terrainHeight(x, z) {
  const shore = shoreDistance(x, z);
  const channel = -CHANNEL_DEPTH * smoothstep(-shore / BANK_WIDTH);

  const plateau = FALLS.plateau * plateauMask(x, z);
  if (shore <= 0) return plateau + channel;

  // Ground stays flat along the water and swells away from it.
  const inland = smoothstep(shore / 14);
  const outside = outsideRect(x, z, VILLAGE.halfX, VILLAGE.halfZ);

  let y = 0.42 * Math.sin(x * 0.055) * Math.cos(z * 0.07) * inland;

  // Rolling meadows once you've left the village.
  const wild = smoothstep(outside / 26) * inland;
  if (wild > 0) {
    y +=
      wild *
      (0.9 * Math.sin(x * 0.071 + 1.3) * Math.cos(z * 0.083 - 0.4) +
        0.5 * Math.sin(x * 0.13 - z * 0.11) +
        0.7);
  }

  for (const hill of HILLS) {
    const d2 = ((x - hill.x) ** 2 + (z - hill.z) ** 2) / (hill.r * hill.r);
    if (d2 < 1) y += hill.h * (1 - d2) * (1 - d2) * inland;
  }

  const islet = Math.hypot(x - ISLET.x, z - ISLET.z) / ISLET.r;
  if (islet < 1) y = ISLET.height * (1 - islet * islet);

  // The valley's walls: ground climbs past the walkable edge on every side
  // but the sea's, and turns into hill country further out.
  const edge = outsideRect(x, z, WALK_BOUNDS.halfX - 6, WALK_BOUNDS.halfZ - 8);
  if (edge > 0) {
    const away = smoothstep((shore - 4) / 50);
    const n =
      Math.sin(x * 0.021 + 1.7) * Math.cos(z * 0.017 - 0.6) +
      0.6 * Math.sin(x * 0.045 - 0.9) * Math.sin(z * 0.038 + 2.2) +
      0.8 * Math.sin(x * 0.009 + z * 0.012 + 0.4);
    const wall = 5 * smoothstep(edge / 40);
    const hills = Math.max(0, n * 0.45 + 0.35) * (3 + 22 * smoothstep((edge - 60) / 220));
    y += (wall + hills * smoothstep(edge / 50)) * away;
  }

  return y + plateau;
}

// --- things you can stand on over water --------------------------------------

/**
 * Bridges run north–south (along z). An arched one rises from the banks; one
 * with `flat` set is a boardwalk at that height. `bridge` is the village's own.
 */
export const BRIDGES = [
  { id: "bridge", x: 26, z: 0, halfWidth: 2.6, halfLength: 10, rise: 1.9 },
  { id: "birch-bridge", x: -84, z: riverZ(-84), halfWidth: 1.7, halfLength: 12, rise: 1.7 },
  { id: "boardwalk", x: 122, z: -9.5, halfWidth: 1.3, halfLength: 11, rise: 0, flat: 0.55 },
];
export const BRIDGE = BRIDGES[0];

/** Flat decks: piers, jetties and the harbour quay, as rectangles. */
export const DECKS = [
  { id: "fishing-pier", x: -20, z: -6.7, halfX: 1.5, halfZ: 2.7, y: 0.45 },
  { id: "harbour-pier", x: 101, z: 2.5, halfX: 1.8, halfZ: 10.5, y: 0.6 },
  { id: "tarn-jetty", x: -4, z: 55.5, halfX: 1.2, halfZ: 5, y: 0.35 },
];

/** The village fishing pier in the shape props.jsx draws it from. */
export const PIER = {
  x: -20,
  zNear: -9.4,
  zFar: -4.0,
  halfWidth: 1.5,
  y: 0.45,
};

export function bridgeAt(x, z) {
  for (const b of BRIDGES) {
    if (Math.abs(x - b.x) <= b.halfWidth && Math.abs(z - b.z) <= b.halfLength) return b;
  }
  return null;
}

export function deckAt(x, z) {
  for (const d of DECKS) {
    if (Math.abs(x - d.x) <= d.halfX && Math.abs(z - d.z) <= d.halfZ) return d;
  }
  return null;
}

/** Deck height of a bridge, `z` measured from the bridge's own middle. */
export function bridgeDeckY(z, bridge = BRIDGE) {
  if (bridge.flat !== undefined) return bridge.flat;
  const t = clamp(z / bridge.halfLength, -1, 1);
  return bridge.rise * (1 - t * t);
}

/** Height of the surface you can actually stand on, decking included. */
export function groundY(x, z) {
  const ground = terrainHeight(x, z);
  const bridge = bridgeAt(x, z);
  if (bridge) return Math.max(ground, bridgeDeckY(z - bridge.z, bridge));
  const deck = deckAt(x, z);
  if (deck) return Math.max(ground, deck.y);
  return ground;
}

/** True where the player would be wading. Bridges and decks are exempt. */
export function isWater(x, z) {
  if (bridgeAt(x, z) || deckAt(x, z)) return false;
  return shoreDistance(x, z) < 0.4;
}

/** Ground height anywhere the plane can fly, water surface included. */
export function flightGroundY(x, z) {
  const ground = groundY(x, z);
  return shoreDistance(x, z) < 0 ? Math.max(ground, waterLevel(x)) : ground;
}
