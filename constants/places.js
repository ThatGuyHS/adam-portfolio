// The wider country around the village: the places worth walking to and the
// trails that lead there. Flavour only — nothing here makes a claim about the
// career, except the standing stones, which read constants/data.js.

import userData from "@constants/data";

/**
 * `position` is where you stand to take the place in (the prompt appears
 * there), `centre` is where its buildings are put, and `clear` is the radius
 * around `centre` that trees and grass keep out of. `look` is where to turn
 * your head when that isn't the centre.
 */
export const PLACES = [
  {
    id: "spring",
    name: "The Falls",
    position: [-117, -46],
    centre: [-117, -47],
    look: [-131, -35],
    clear: 7,
    text: "The river comes off the high ground here, all at once. Everything downstream starts with this noise.",
  },
  {
    id: "stones",
    name: "The Standing Stones",
    kind: "timeline",
    position: [-102, 45],
    centre: [-102, 48],
    clear: 11,
    text: "One stone for each job, in order. Somebody keeps the moss off the dates.",
  },
  {
    id: "lookout",
    name: "The Lookout",
    position: [-64, 71],
    centre: [-64, 74],
    look: [-30, -10],
    clear: 8,
    text: "From the bench you can follow the whole river with one finger, from the falls to the sea.",
  },
  {
    id: "tarn",
    name: "The Mirror Tarn",
    position: [-4, 52],
    centre: [4, 47],
    look: [-9, 66],
    clear: 7,
    text: "A sauna, a jetty and very cold water. The villagers insist the order matters.",
  },
  {
    id: "fields",
    name: "The Flower Fields",
    position: [64, 57],
    centre: [66, 66],
    clear: 17,
    text: "Lavender in rows, and hives along the edge. The bees do most of the work.",
  },
  {
    id: "windmill",
    name: "Windmill Hill",
    position: [8, -63.5],
    centre: [8, -70],
    clear: 9,
    text: "The mill turns whenever there's wind, and up here there is always wind.",
  },
  {
    id: "farm",
    name: "The Red Farm",
    position: [58, -50],
    centre: [62, -58],
    clear: 15,
    text: "Red paint, white corners and a flock that goes where it likes.",
  },
  {
    id: "tower",
    name: "The Old Watchtower",
    position: [95, -67],
    centre: [96, -72],
    clear: 9,
    text: "Nobody remembers what it watched for. The view is the same either way.",
  },
  {
    id: "harbour",
    name: "The Harbour",
    position: [98, -11],
    centre: [93, -15],
    look: [103, 2],
    clear: 13,
    text: "The river widens, slows down and becomes the sea. Boats come and go from here.",
  },
  {
    id: "islet",
    name: "The Islet",
    position: [122, 5],
    centre: [122, 9],
    clear: 8,
    text: "As far downstream as you can walk. After this there is only water.",
  },
];

/** Footpaths from the village road out to the places. */
export const TRAILS = [
  // North bank, upstream to the falls.
  [[-48, -12.5], [-62, -15.5], [-74, -21.5], [-84, -28.5], [-98, -39], [-110, -46], [-117, -47]],
  // Over the birch bridge to the stones, the lookout and the tarn, and home.
  [[-84, -28.5], [-84, -2], [-88, 12], [-96, 28], [-102, 44]],
  [[-102, 44], [-92, 57], [-78, 66], [-64, 71]],
  [[-64, 71], [-50, 63], [-38, 53], [-22, 47.5], [-4, 48.5]],
  [[-4, 48.5], [8, 43], [15.5, 32], [17, 21], [20, 13], [26, 11]],
  // South to the flower fields.
  [[32, 10.9], [39, 11.4], [43, 15], [44, 21], [48, 31], [56, 44], [64, 56]],
  // North to the windmill, the farm and the tower.
  [[26, -11], [29, -24], [24, -38], [14, -52], [8, -64]],
  [[24, -38], [40, -45], [54, -48.5], [72, -56], [86, -63], [95, -68]],
  // Downstream to the harbour and out to the islet.
  [[26, -11], [40, -10.8], [56, -12.2], [70, -15], [84, -14], [98, -11.5], [110, -17], [122, -20.5]],
  [[54, -48.5], [66, -38], [76, -26], [84, -14]],
  [[122, 1.5], [122, 8]],
];

/**
 * Where everything built out there stands; components/3d/places/ reads its
 * positions from here, and so do the colliders below. `yaw` 0 faces +z. Things
 * with `w` and `d` are boxes (front and depth), the rest have a radius `r`.
 * `solid: false` is scenery you can walk through or never reach.
 */
export const SITES = {
  spring: {
    shelter: { x: -119.6, z: -53.4, yaw: -0.5, w: 4, d: 2.3 },
    bench: { x: -121.2, z: -46.6, yaw: -0.62, w: 1.9, d: 0.7 },
    lamp: { x: -114.6, z: -44.1, yaw: -2.2, r: 0.2 },
    millstones: { x: -112, z: -43.2, yaw: 0.5, r: 1.1 },
    sunken: { x: -125, z: -46.4, yaw: 0.2, r: 0.8 },
  },
  stones: {
    firepit: { x: -102.6, z: 48.6, yaw: 0, r: 1.1 },
  },
  lookout: {
    bench: { x: -64, z: 74.4, yaw: Math.PI, w: 2.2, d: 0.7 },
    flag: { x: -60.4, z: 76.8, yaw: 0, r: 0.35 },
    spyglass: { x: -67.9, z: 72.4, yaw: Math.PI, r: 0.4 },
    cairn: { x: -59.9, z: 72.6, yaw: 0, r: 1.1 },
    beacon: { x: -69.4, z: 77.6, yaw: 0, r: 1.9 },
  },
  tarn: {
    sauna: { x: 6.4, z: 51.2, yaw: 0, w: 4.8, d: 3.5 },
    woodpile: { x: 6.9, z: 48.9, yaw: Math.PI, w: 3, d: 0.6 },
    lineWest: { x: -0.9, z: 51.6, yaw: 0, r: 0.1 },
    lineEast: { x: 2.2, z: 52.5, yaw: 0, r: 0.1 },
    boat: { x: -6.5, z: 57.2, yaw: 0.06, r: 1, solid: false },
    // Hay drying in the river meadow, on the way down from the lookout.
    hay: [
      { x: -25.6, z: 38.4, yaw: 0.35, w: 4.4, d: 1 },
      { x: -19.4, z: 36.6, yaw: 0.2, w: 4.4, d: 1 },
      { x: -13, z: 35.8, yaw: 0.05, w: 4.4, d: 1 },
    ],
  },
  fields: {
    shed: { x: 48.6, z: 65.6, yaw: 1.35, w: 3, d: 2.4 },
    hives: [
      [70.6, 55.4], [72.9, 55.7], [75.1, 56.3], [77.3, 57.1], [79.4, 58.2], [81.3, 59.9],
    ].map(([x, z]) => ({ x, z, yaw: Math.atan2(66 - x, 66 - z), r: 0.5 })),
    scarecrow: { x: 68.5, z: 67, yaw: -0.5, r: 0.3 },
    wheelbarrow: { x: 50.6, z: 61.9, yaw: 2.3, r: 0.7 },
    picnic: { x: 58.4, z: 57.9, yaw: 0.5, r: 1.3, solid: false },
  },
  windmill: {
    mill: { x: 8, z: -70, yaw: 0, r: 4.3 },
    cart: { x: 13.6, z: -65.4, yaw: 0.9, r: 1.3 },
    sacks: { x: 3.9, z: -65.2, yaw: -0.4, r: 0.7 },
  },
  farm: {
    house: { x: 51.4, z: -58.8, yaw: -0.3, w: 8.4, d: 5.4 },
    barn: { x: 62.5, z: -69.4, yaw: 0, w: 12.5, d: 7 },
    tractor: { x: 67.6, z: -62.4, yaw: -0.7, r: 1.5 },
    wagon: { x: 57.2, z: -64, yaw: 0.6, r: 1.4 },
    bales: { x: 71.4, z: -65.4, yaw: 0.3, r: 1.7 },
    coop: { x: 46.6, z: -53.4, yaw: 0.9, w: 1.9, d: 1.4 },
    // Along the trail down to the harbour.
    hay: [
      { x: 73.4, z: -35.6, yaw: -0.75, w: 4.4, d: 1 },
      { x: 77.2, z: -31.4, yaw: -0.85, w: 4.4, d: 1 },
      { x: 80.8, z: -26.9, yaw: -0.95, w: 4.4, d: 1 },
    ],
  },
  tower: {
    tower: { x: 96.5, z: -72.8, yaw: 0, r: 3.8 },
    stub: { x: 102.2, z: -74.2, yaw: 0.25, w: 4.6, d: 1.2 },
    blocks: [
      { x: 91.2, z: -68.6, yaw: 0.6, r: 0.8 },
      { x: 90.2, z: -70.6, yaw: 1.9, r: 0.55 },
      { x: 99.8, z: -66.6, yaw: 2.4, r: 0.65 },
    ],
  },
  harbour: {
    boathouses: [
      { x: 83.4, z: -2.3, yaw: -Math.PI / 2, w: 6.2, d: 3.9 },
      { x: 88.4, z: -2, yaw: -Math.PI / 2, w: 6.2, d: 3.9 },
      { x: 93.2, z: -2.2, yaw: -Math.PI / 2, w: 5.6, d: 3.6 },
    ],
    net: { x: 107, z: -10.8, yaw: 0.35, w: 3.2, d: 0.4 },
    crates: { x: 104.6, z: -8.6, yaw: 0.2, r: 0.9 },
    lamp: { x: 95.9, z: -7.4, yaw: 0.5, r: 0.2 },
    trestles: { x: 91.6, z: -8.7, yaw: 1.42, w: 1.6, d: 4 },
    bench: { x: 105.2, z: -18.2, yaw: 0.35, w: 1.8, d: 0.7 },
  },
  islet: {
    light: { x: 122.4, z: 12.6, yaw: Math.PI, r: 1.9 },
    hut: { x: 117.2, z: 10.8, yaw: 2.2, w: 2.5, d: 2 },
    bench: { x: 126.6, z: 8.4, yaw: Math.PI / 2, w: 1.8, d: 0.7 },
    dinghy: { x: 115.3, z: 4.4, yaw: -2.2, r: 1.1 },
    rocks: [
      { x: 126.2, z: 3.9, yaw: 0.4, r: 1.1 },
      { x: 118.3, z: 6.2, yaw: 2.1, r: 0.8 },
      { x: 125.9, z: 13.4, yaw: 1.2, r: 0.9 },
    ],
  },
};

/** Ground under boards or paving, as [x0, x1, z0, z1]: nothing grows there,
 *  not even grass. */
export const PAVED = [
  [-122.8, -114.7, -47.5, -38], // the viewpoint at the falls
  [3.6, 9.2, 52.4, 55], // the sauna's terrace
  [95.5, 110, -9.2, -2], // the quay
];

/** The ring of standing stones: one for each job in constants/data.js, oldest
 *  first and clockwise from where the trail from the river comes in. */
export const STONE_RING = (() => {
  const [cx, cz] = PLACES.find((p) => p.id === "stones").centre;
  const radius = 8.6;
  const jobs = [...userData.experience].reverse();
  const spot = (i, turn) => {
    const a = turn + (i / jobs.length) * Math.PI * 2;
    return [cx + Math.sin(a) * radius, cz - Math.cos(a) * radius];
  };
  // Turn the ring until both trails pass between stones, not into one.
  const clearance = (turn) =>
    Math.min(...jobs.map((_, i) => trailDistance(...spot(i, turn))));
  let best = 0;
  for (let k = 0; k < 24; k++) {
    const turn = ((k / 24) * Math.PI * 2) / jobs.length;
    if (clearance(turn) > clearance(best)) best = turn;
  }
  return jobs.map((job, i) => {
    const [x, z] = spot(i, best);
    return { job, x, z, yaw: Math.atan2(cx - x, cz - z), r: 0.75 };
  });
})();

function trailDistance(x, z) {
  let best = Infinity;
  for (const points of TRAILS) {
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1];
      const [dx, dz] = [points[i][0] - ax, points[i][1] - az];
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
  }
  return best;
}

/** Fences, as polylines. */
export const FENCES = {
  farm: [[60.4, -54.6], [70.4, -58.9], [75.4, -63.4], [74.6, -69], [69.4, -71.4]],
};

/** Signposts where trails part. Each arm points at the next bend of its trail. */
export const SIGNPOSTS = [
  // The one by the campfire, which also explains the village when you press E.
  { x: -44, z: -11.5, arms: [["village", [-30, -12.6]], ["spring", [-60, -15]], ["stones", [-60, -15]]] },
  { x: 28.6, z: -13.4, arms: [["windmill", [29, -24]], ["farm", [29, -24]], ["harbour", [40, -10.8]]] },
  { x: -81.2, z: -30.4, arms: [["spring", [-98, -39]], ["stones", [-84, -16]], ["village", [-62, -15.5]]] },
  { x: 24.6, z: -41.4, arms: [["windmill", [14, -52]], ["farm", [40, -45]], ["tower", [40, -45]], ["village", [29, -24]]] },
  { x: 50.4, z: -44.7, arms: [["tower", [72, -56]], ["harbour", [66, -38]], ["windmill", [40, -45]]] },
  { x: 86.6, z: -16.8, arms: [["harbour", [98, -11.5]], ["islet", [98, -11.5]], ["farm", [76, -26]], ["village", [70, -15]]] },
  { x: -70.4, z: 66.4, arms: [["stones", [-78, 66]], ["tarn", [-50, 63]]] },
  { x: -8.8, z: 45.3, arms: [["tarn", [-4, 52]], ["lookout", [-22, 47.5]], ["village", [8, 43]]] },
  { x: 45.6, z: 19.8, arms: [["fields", [48, 31]], ["village", [43, 15]]] },
  { x: 23.4, z: 13.6, arms: [["tarn", [20, 13]], ["fields", [32, 10.9]], ["harbour", [26, 0]]] },
].map((post) => ({ ...post, r: 0.25 }));

/** A box as a row of circles along its longer side. */
function boxCircles({ x, z, yaw, w, d }) {
  const long = Math.max(w, d);
  const short = Math.min(w, d);
  const n = Math.max(1, Math.round(long / short + 0.35));
  const r = Math.hypot(short / 2, long / n / 2) * 0.97;
  return Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) / n - 0.5) * long;
    const [lx, lz] = w >= d ? [t, 0] : [0, t];
    return {
      x: x + lx * Math.cos(yaw) + lz * Math.sin(yaw),
      z: z - lx * Math.sin(yaw) + lz * Math.cos(yaw),
      r,
    };
  });
}

function fenceCircles(points) {
  return points.slice(1).flatMap(([bx, bz], i) => {
    const [ax, az] = points[i];
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.1);
    return Array.from({ length: n + 1 }, (_, k) => ({
      x: ax + ((bx - ax) * k) / n,
      z: az + ((bz - az) * k) / n,
      r: 0.3,
    }));
  });
}

/** Solid things out in the country, as circles on the XZ plane. */
export const PLACE_COLLIDERS = [
  ...Object.values(SITES)
    .flatMap((place) => Object.values(place).flat())
    .filter((site) => site.solid !== false)
    .flatMap((site) => (site.r ? [{ x: site.x, z: site.z, r: site.r }] : boxCircles(site))),
  ...STONE_RING.map(({ x, z, r }) => ({ x, z, r })),
  ...Object.values(FENCES).flatMap(fenceCircles),
  ...SIGNPOSTS.map(({ x, z, r }) => ({ x, z, r })),
];
