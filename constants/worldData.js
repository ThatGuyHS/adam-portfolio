// The village, as data. Positions here are the single place to move something
// in the world — the components just read this file and render what they find.
//
// The river runs west→east along +X and the career runs with it: upstream
// (negative X) is 2017, downstream (positive X) is today. The country around
// the village is in constants/places.js, trees and flowers in lib/3d/scatter.js.

import userData from "@constants/data";
import { PLACES, PLACE_COLLIDERS, TRAILS } from "@constants/places";

export const PALETTE = {
  grass: "#8cb256",
  grassDark: "#6a9a4a",
  sand: "#e3cf9a",
  dirt: "#c0a06a",
  stone: "#9d9e94",
  stoneDark: "#7c7d74",
  wood: "#8a5a30",
  woodDark: "#5d3b1e",
  roofRed: "#b04a33",
  roofBlue: "#3d6b9e",
  roofGreen: "#4d7c52",
  canvas: "#e9dcbe",
  plaster: "#efe2c8",
  gold: "#ffcf7a",
  lamp: "#ffd899",
  waterDeep: "#2f6f96",
  waterShallow: "#61a8bf",
};

export const SPAWN = { x: -44, z: -13.5, yaw: -Math.PI / 2 };

/** Grass airstrip east of the bridge where the mail plane waits, nose pointed
 *  west down the strip so takeoff runs back over the village. */
export const AIRSTRIP = { x: 44, z: -16.5, yaw: -Math.PI / 2 };

/** Distance outside the mown strip, negative on it. Round at both ends. */
export function stripDistance(x, z) {
  const along = Math.max(0, Math.abs(x - AIRSTRIP.x) - 8.5);
  return Math.hypot(along, z - AIRSTRIP.z) - 3.2;
}

/**
 * Villagers. Each one carries a chapter of the career; `experience` lists the
 * roles from constants/data.js they speak for, so the story stays anchored to
 * the same source the 2D site renders.
 */
export const NPCS = [
  {
    id: "organizer",
    name: "Rune",
    title: "The Organizer",
    emoji: "🏕",
    position: [-37, -15],
    faceYaw: 0.4,
    colors: { coat: "#c2553f", trousers: "#4a4a55", skin: "#e0b088", hat: "#f0e0bd" },
  },
  {
    id: "bard",
    name: "Vira",
    title: "The Bard",
    emoji: "🎻",
    position: [-23, -15.5],
    faceYaw: 0.2,
    colors: { coat: "#7a4a9e", trousers: "#3b3550", skin: "#c98f63", hat: "#e2c65a" },
  },
  {
    id: "keeper",
    name: "Alv",
    title: "The Keeper",
    emoji: "🗼",
    position: [-11.5, -13.5],
    faceYaw: -0.6,
    colors: { coat: "#2f6f7a", trousers: "#33405a", skin: "#f0c9a0", hat: "#d8d8d0" },
  },
  {
    id: "builder",
    name: "Sten",
    title: "The Builder",
    emoji: "🔨",
    position: [10, -16],
    faceYaw: 0.1,
    colors: { coat: "#3d6b9e", trousers: "#4b4034", skin: "#8d5a3b", hat: "#c2553f" },
  },
  {
    id: "cartographer",
    name: "Nima",
    title: "The Cartographer",
    emoji: "🧭",
    position: [27, 13],
    faceYaw: Math.PI - 0.4,
    colors: { coat: "#4d7c52", trousers: "#57493a", skin: "#e5b184", hat: "#8a5a30" },
  },
];

/**
 * Market stalls. Projects are matched out of constants/data.js by title, so
 * adding a project to the 2D site restocks a stall here automatically —
 * anything that doesn't match a theme lands in the last stall rather than
 * silently disappearing.
 */
const STALL_THEMES = [
  {
    id: "guides",
    sign: "The Comparison Stall",
    blurb:
      "Comparison sites that have to earn their traffic: a buying guide for robot mowers and a comparison of Swedish magazine apps.",
    titles: ["Robotklipparguiden", "Tidningstoppen"],
  },
  {
    id: "esports",
    sign: "The Arena Stall",
    blurb:
      "Where the day job and the hobby overlap: tournament platforms, league sites and the organisations behind them.",
    titles: [
      "Rivals League",
      "Stryda",
      "Phoenix Blue",
      "Svenska Esportförbundet",
      "AoE2 Sverige",
    ],
  },
  {
    id: "tools",
    sign: "The Workshop Stall",
    blurb:
      "Small tools that do one job well. Most started as something I wanted to exist and couldn't find.",
    titles: ["Create Discord Bot", "Cryptoskatt", "Slow Cooker Converter"],
  },
  {
    id: "directories",
    sign: "The Mapmaker's Stall",
    blurb:
      "Directories built from collected data: winter storage across Sweden and an index of perfume dupes.",
    titles: ["Vinterplatsen", "Dupe Cabinet"],
  },
  {
    id: "studio",
    sign: "The Sign Painter's Stall",
    blurb:
      "Brand and studio work, including the site you were on a moment ago.",
    titles: ["PXB Media", "Adluelno", "Portfolio"],
  },
];

const STALL_X = [-1, 4.5, 10, 15.5, 21];

function buildStalls() {
  const claimed = new Set();
  const stalls = STALL_THEMES.map((theme, i) => {
    const projects = theme.titles
      .map((title) => userData.projects.find((p) => p.title === title))
      .filter(Boolean);
    projects.forEach((p) => claimed.add(p.title));
    return { ...theme, projects, position: [STALL_X[i], -9.2] };
  });

  const leftovers = userData.projects.filter((p) => !claimed.has(p.title));
  if (leftovers.length) {
    const last = stalls[stalls.length - 1];
    last.projects = [...last.projects, ...leftovers];
  }
  return stalls;
}

export const STALLS = buildStalls();

/** Buildings and props with a fixed home in the village. */
export const LANDMARKS = [
  { id: "signpost", kind: "signpost", position: [-44, -11.5], rotation: 0.3, radius: 0.8 },
  { id: "tent", kind: "tent", position: [-37, -19.5], rotation: 0.15, radius: 3.6 },
  { id: "tavern", kind: "tavern", position: [-23, -20.5], rotation: -0.1, radius: 4.2 },
  { id: "lighthouse", kind: "lighthouse", position: [-8, -10.4], rotation: 0, radius: 2.4 },
  { id: "workshop", kind: "workshop", position: [10, -24.2], rotation: 0.08, radius: 4.4 },
  { id: "well", kind: "well", position: [-30, -17], rotation: 0, radius: 1.2 },
  { id: "cottage-a", kind: "cottage", position: [-14, -22], rotation: 0.5, radius: 3, wall: "#f6f0e2", roof: "#5f6067", front: "#4a6f96", shutters: "#4a6f96", smoke: true, extra: "bench" },
  { id: "cottage-b", kind: "cottage", position: [1, -22.5], rotation: -0.3, radius: 3, grass: true, smoke: false, extra: "barrel" },
  { id: "cottage-c", kind: "cottage", position: [19, -21], rotation: 0.25, radius: 3, wall: "#9db7a4", front: "#c04a38", smoke: true, extra: "bench" },
  { id: "fountain", kind: "fountain", position: [30.5, 16], rotation: 0, radius: 2.6 },
  { id: "noticeboard", kind: "noticeboard", position: [34.5, 12.5], rotation: -0.9, radius: 1.1 },
  { id: "mailbox", kind: "mailbox", position: [33, 19.5], rotation: 0.6, radius: 0.7 },
  { id: "cottage-d", kind: "cottage", position: [23, 19], rotation: 1.1, radius: 3, wall: "#8fa9ba", roof: "#5f6067", front: "#e9b95c", smoke: true, extra: "barrel" },
  { id: "cottage-e", kind: "cottage", position: [38, 17.5], rotation: -1.4, radius: 3, front: "#47787a", shutters: "#f6f0e2", smoke: true, extra: "wood" },
];

/** Lamps, benches and other furniture along the road and round the square. */
export const STREET = {
  marketLamps: [-3.9, 1.75, 7.25, 12.75, 18.25, 23.7].map((x) => ({ x, z: -9.3, yaw: Math.PI, r: 0.2 })),
  lamps: [
    { x: -40.6, z: -10.4, yaw: Math.PI, r: 0.2 },
    { x: -29.2, z: -10.2, yaw: Math.PI, r: 0.2 },
    { x: -17.6, z: -10, yaw: Math.PI, r: 0.2 },
    { x: 29.4, z: 9.9, yaw: 0.3, r: 0.2 },
    { x: 36.9, z: 21.6, yaw: -2.4, r: 0.2 },
  ],
  benches: [
    { x: 27.5, z: 18.7, yaw: 2.3, w: 1.8, d: 0.7, r: 0.8 },
    { x: 31.2, z: 20.2, yaw: 3, w: 1.8, d: 0.7, r: 0.8 },
    { x: 5.4, z: -15.2, yaw: 0.2, w: 1.8, d: 0.7, r: 0.8 },
  ],
  planters: [
    { x: 26.4, z: 20.8, r: 0.55 },
    { x: 36.3, z: 14.2, r: 0.55 },
    { x: -19.6, z: -15.3, r: 0.55 },
  ],
  innTable: { x: -27, z: -14.9, yaw: -0.1, r: 1.25 },
};

/** Things you can walk up to and press E on. */
export const INTERACTABLES = [
  ...NPCS.map((npc) => ({
    id: npc.id,
    kind: "npc",
    label: `${npc.name}, ${npc.title}`,
    action: "Talk",
    position: npc.position,
    range: 3.4,
  })),
  ...STALLS.map((stall) => ({
    id: stall.id,
    kind: "stall",
    label: stall.sign,
    action: "Browse",
    position: stall.position,
    range: 3.2,
  })),
  {
    id: "noticeboard",
    kind: "services",
    label: "Village notice board",
    action: "Read",
    position: [34.5, 12.5],
    range: 3.2,
  },
  {
    id: "mailbox",
    kind: "contact",
    label: "The village post",
    action: "Send word",
    position: [33, 19.5],
    range: 3,
  },
  {
    id: "signpost",
    kind: "help",
    label: "Signpost",
    action: "Read",
    position: [-44, -11.5],
    range: 3,
  },
  {
    id: "plane",
    kind: "plane",
    label: "The mail plane",
    action: "Fly",
    position: [AIRSTRIP.x, AIRSTRIP.z],
    range: 4,
  },
  ...PLACES.map((place) => ({
    id: place.id,
    kind: place.kind ?? "place",
    label: place.name,
    action: place.kind === "timeline" ? "Read" : "Look",
    position: place.position,
    range: 3.4,
  })),
];

/** Order of the glowing stones for visitors who'd rather be shown around. */
export const TOUR_STOPS = [
  { id: "signpost", position: [-44, -11.5], hint: "Start here" },
  { id: "organizer", position: [-37, -15], hint: "Rune, the Organizer" },
  { id: "bard", position: [-23, -15.5], hint: "Vira, the Bard" },
  { id: "keeper", position: [-11.5, -13.5], hint: "Alv, the Keeper" },
  { id: "guides", position: [-1, -9.2], hint: "The market row" },
  { id: "builder", position: [10, -16], hint: "Sten, the Builder" },
  { id: "bridge", position: [26, 0], hint: "Cross the bridge" },
  { id: "cartographer", position: [27, 13], hint: "Nima, the Cartographer" },
  { id: "noticeboard", position: [34.5, 12.5], hint: "The notice board" },
  { id: "mailbox", position: [33, 19.5], hint: "Send word" },
];

/** Dirt path the tour stones sit on, as a polyline through the village. */
export const PATH_POINTS = [
  [-48, -12.5],
  [-37, -12.8],
  [-23, -12.5],
  [-12, -12.2],
  [-1, -11.6],
  [10, -11.8],
  [21, -11.6],
  [26, -11],
  [26, 11],
  [32, 10.9],
  [32.7, 13.3],
  [33.7, 15.6],
  [34, 18.3],
];

/** Solid things the player bumps into, as circles on the XZ plane. */
export const COLLIDERS = [
  ...LANDMARKS.filter((l) => l.kind !== "signpost" && l.kind !== "mailbox").map(
    // `low`: the camera can see over it.
    (l) => ({ x: l.position[0], z: l.position[1], r: l.radius, low: l.kind === "fountain" })
  ),
  ...NPCS.map((n) => ({ x: n.position[0], z: n.position[1], r: 0.85 })),
  ...STALLS.map((s) => ({ x: s.position[0], z: s.position[1], r: 1.5 })),
  // The parked plane and the windsock with its crates beside the strip. While
  // the plane is away its pilot is the one flying it, so the empty circle is
  // never really walked into.
  { x: AIRSTRIP.x, z: AIRSTRIP.z, r: 1.7 },
  { x: AIRSTRIP.x + 3.5, z: AIRSTRIP.z - 2.5, r: 1 },
  ...Object.values(STREET)
    .flat()
    .map(({ x, z, r }) => ({ x, z, r })),
  ...PLACE_COLLIDERS,
];

// Trails are a little narrower than the village road, so their distance is
// padded; segments carry their own bounds because the terrain asks this
// question once per vertex.
const TRAIL_PAD = 0.5;
const SEGMENTS = [
  { points: PATH_POINTS, pad: 0 },
  ...TRAILS.map((points) => ({ points, pad: TRAIL_PAD })),
].flatMap(({ points, pad }) =>
  points.slice(1).map(([bx, bz], i) => {
    const [ax, az] = points[i];
    return { ax, az, dx: bx - ax, dz: bz - az, len2: (bx - ax) ** 2 + (bz - az) ** 2 || 1, pad };
  })
);

/** Shortest distance from a point to the nearest road or trail, used for the
 *  worn ground on the terrain and for keeping trees and grass off it. */
export function distanceToPath(x, z) {
  let best = Infinity;
  for (const s of SEGMENTS) {
    let t = ((x - s.ax) * s.dx + (z - s.az) * s.dz) / s.len2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const d = Math.hypot(x - (s.ax + s.dx * t), z - (s.az + s.dz * t)) + s.pad;
    if (d < best) best = d;
  }
  return best;
}

/** True where nothing should grow: roads, the runway, buildings, places. */
export function isBuiltOn(x, z, margin = 0) {
  if (distanceToPath(x, z) < margin + 1.5) return true;
  // Keep the airstrip clear of trees and rocks: the plane needs its runway.
  if (
    x > AIRSTRIP.x - 12 &&
    x < AIRSTRIP.x + 10 &&
    Math.abs(z - AIRSTRIP.z) < 5
  ) {
    return true;
  }
  for (const c of COLLIDERS) {
    if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + margin) ** 2) return true;
  }
  for (const p of PLACES) {
    const r = p.clear + margin * 0.5;
    if ((x - p.centre[0]) ** 2 + (z - p.centre[1]) ** 2 < r * r) return true;
  }
  return false;
}
