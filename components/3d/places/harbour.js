import { SITES } from "@constants/places";
import { DECKS, WATER_Y, shoreDistance, terrainHeight } from "@lib/3d/terrain";
import {
  PAINT, afloat, barrel, bench, crate, door, house, hull, lampPost, onWall, plank, rope, rowboat, window,
} from "@components/3d/places/kit";

// The harbour: boathouses with their feet in the water, a quay, and the boats
// that were in when you got here. The pier itself is one of the DECKS.

const { boathouses, net, crates, lamp, trestles, bench: seat } = SITES.harbour;
const PIER = DECKS.find((deck) => deck.id === "harbour-pier");

/** Where the water starts at a given x along the quay. */
function edgeZ(x) {
  let z = -11;
  while (z < 0 && shoreDistance(x, z) > 0.1) z += 0.1;
  return z;
}

// Local x runs out over the water; "right" is the gable with the boat doors.
const SHEDS = [
  { wall: PAINT.falu, roof: PAINT.slate, h: 2.9, rise: 1.7, doors: PAINT.white },
  { wall: PAINT.ochre, roof: PAINT.tile, h: 2.6, rise: 1.6, doors: "#4f7f86" },
  { wall: PAINT.white, roof: PAINT.slate, h: 2.4, rise: 1.5, doors: PAINT.falu, trim: "#8fa9b0" },
];
const FLOOR = 0.62;

function boathouse(b, site, { wall, roof, h, rise, doors, trim = PAINT.white }) {
  const size = { w: site.w, d: site.d };
  const { w, d } = size;
  b.at([site.x, FLOOR, site.z], site.yaw, () => {
    house(b, { ...size, h, rise, wall, roof, trim, drop: 0.12, rows: 5, overhang: 0.4, gable: 0.5 });
    // Floor carried out over the water on posts.
    b.box([w + 1.5, 0.16, d + 0.3], PAINT.timber, [0.65, -0.26, 0], 0, { skip: "" });
    for (let i = 0; i < 5; i++) {
      const x = -w / 2 + 0.35 + (i * (w + 0.9)) / 4;
      for (const s of [-1, 1]) b.tube(0.13, 0.13, 4, PAINT.timberDark, [x, -4.2, s * (d / 2 + 0.02)], 0, { sides: 6 });
      b.beam([x, -0.4, -d / 2 - 0.1], [x, -0.4, d / 2 + 0.1], 0.16, PAINT.timberDark);
    }
    for (const s of [-1, 1]) b.beam([0.2, -0.45, s * (d / 2 + 0.02)], [w / 2 + 0.55, -1.9, s * (d / 2 + 0.02)], 0.1, PAINT.timberDark, { caps: false });

    onWall(b, size, "right", 0, 0, () => {
      b.box([2.3, 2.1, 0.07], trim, [0, 0, 0.02], 0, { skip: "kb" });
      for (const s of [-1, 1]) {
        b.box([1.02, 1.96, 0.06], doors, [s * 0.53, 0.02, 0.07], 0, { skip: "kb" });
        for (const y of [0.25, 1.55]) b.box([0.9, 0.09, 0.04], PAINT.iron, [s * 0.58, y, 0.12], 0, { skip: "k" });
      }
    });
    onWall(b, size, "right", 0, h + 0.28, () => window(b, { w: 0.6, h: 0.6, trim, lintel: false }));
    onWall(b, size, "left", 0, 0, () => door(b, { w: 0.95, h: 1.95, color: doors, trim }));
    onWall(b, size, "left", 0, h + 0.28, () => window(b, { w: 0.55, h: 0.55, trim, lintel: false }));
    for (const side of ["front", "back"]) {
      for (const u of [-1.5, 1.2]) onWall(b, size, side, u, 1.35, () => window(b, { w: 0.72, h: 0.85, trim }));
    }
    // Two steps down to the grass.
    for (let i = 0; i < 2; i++) b.box([0.4, 0.5, 1.5], PAINT.stone, [-w / 2 - 0.3 - i * 0.36, -0.72 - i * 0.22, 0]);
  });
}

function bollard(b, [x, y, z]) {
  b.tube(0.16, 0.13, 0.42, PAINT.iron, [x, y, z], 0, { sides: 7 });
  b.tube(0.2, 0.2, 0.1, PAINT.iron, [x, y + 0.38, z], 0, { sides: 7, bottom: true });
}

export function gull(b, turn = 0) {
  b.at([0, 0, 0], turn, () => {
    b.ball([0.11, 0.11, 0.22], "#fbf8f0", [0, 0.2, 0]);
    b.box([0.17, 0.07, 0.34], "#a3adb5", [0, 0.24, -0.08], [-0.08, 0, 0], { skip: "b", taper: 0.8 });
    b.box([0.06, 0.03, 0.16], "#4b4f55", [0, 0.24, -0.3], 0, { skip: "" });
    b.ball([0.08, 0.085, 0.09], "#fbf8f0", [0, 0.36, 0.15]);
    b.tube(0.025, 0.005, 0.11, "#eab04a", [0, 0.34, 0.22], [Math.PI / 2 + 0.15, 0, 0], { sides: 4 });
    for (const s of [-1, 1]) b.box([0.02, 0.12, 0.02], "#eab04a", [s * 0.04, 0, 0.02]);
  });
}

function quay(b) {
  const gaps = [PIER.x - PIER.halfX - 0.2, PIER.x + PIER.halfX + 0.2];
  const west = 96;
  const east = 109.5;
  for (let x = west; x < east; x += 0.44) {
    const z0 = Math.min(edgeZ(x), -4.4);
    const z1 = Math.min(-8.3, z0 - 1.6) - b.rand() * 0.2;
    plank(b, [x, terrainHeight(x, z1) + 0.07, z1], [x, Math.max(0.05, terrainHeight(x, z0)) + 0.07, z0], 0.4, b.rand() < 0.25 ? PAINT.driftwood : PAINT.timber);
  }
  // Kerb and piles along the water, left open where the pier goes out.
  for (let x = west; x < east - 1; x += 1.5) {
    const [xa, xb] = [x, Math.min(east, x + 1.5)];
    const p = (px) => [px, 0.16, Math.min(edgeZ(px), -4.4) + 0.05];
    for (const px of [xa, (xa + xb) / 2]) b.tube(0.15, 0.15, 3, PAINT.timberDark, [px, -2.75, p(px)[2] + 0.12], 0, { sides: 6 });
    if (xb > gaps[0] && xa < gaps[1]) continue;
    b.beam(p(xa), p(xb), 0.24, PAINT.timberDark);
  }
  for (const x of [97.3, 104.2, 107.4]) bollard(b, [x, 0.14, edgeZ(x) - 0.35]);
}

/** Small cabin boat of the kind every harbour here has one of. */
function snipa(b) {
  hull(b, { length: 6.2, beam: 2.1, depth: 0.95, color: PAINT.white, inside: PAINT.birch, rim: PAINT.timber, stern: 0.5, sheer: 0.4, strakes: 4 });
  b.box([1.6, 0.06, 4], PAINT.birch, [0, 0.55, -0.4], 0, { skip: "" });
  b.box([1.35, 1.15, 1.7], PAINT.timber, [0, 0.58, 0.35], 0, { taper: 0.92 });
  b.box([1.6, 0.09, 2], PAINT.white, [0, 1.72, 0.3], 0, { skip: "" });
  const pane = [b.shade("#9cc3cc"), b.shade("#dfe9df")];
  for (const s of [-1, 1]) {
    b.at([s * 0.665, 1.35, 0.35], [0, (s * Math.PI) / 2, 0], () => {
      for (const x of [-0.36, 0.36]) b.quad([x - 0.27, -0.2, 0], [x + 0.27, -0.2, 0], [x + 0.25, 0.22, -0.03], [x - 0.25, 0.22, -0.03], pane[0], pane[1]);
    });
    b.at([s * 0.3, 1.35, 1.19], 0, () => b.quad([-0.24, -0.2, 0], [0.24, -0.2, 0], [0.22, 0.22, -0.04], [-0.22, 0.22, -0.04], pane[0], pane[1]));
  }
  b.box([0.7, 0.5, 0.6], PAINT.timberDark, [0, 0.58, -1.6]);
  b.box([1.2, 0.07, 0.4], PAINT.timber, [0, 0.88, -2.35], 0, { skip: "" });
  b.beam([0, 1.8, 0], [0, 3, -0.1], 0.06, PAINT.white);
}

/** Sailing boat with the sail furled along its boom. */
function sloop(b) {
  hull(b, { length: 6.6, beam: 2, depth: 0.95, color: "#4a6f96", inside: PAINT.birch, rim: PAINT.white, stern: 0.35, sheer: 0.45, strakes: 4 });
  b.box([1.5, 0.06, 4.6], PAINT.birch, [0, 0.72, 0], 0, { skip: "" });
  b.box([1.05, 0.42, 2], PAINT.white, [0, 0.76, 0.5], 0, { taper: 0.88 });
  b.beam([0, 0.7, 0.9], [0, 8, 0.75], 0.15, PAINT.birch, { end: 0.08, sides: 6 });
  b.beam([0, 1.72, 0.85], [0, 1.78, -2.5], 0.1, PAINT.birch);
  // Sail rolled along the boom and tied down.
  b.beam([0, 1.93, 0.7], [0, 1.93, -2.3], 0.34, PAINT.cream, { sides: 7, end: 0.2 });
  for (let i = 0; i < 5; i++) b.beam([0, 1.93, 0.4 - i * 0.58], [0, 1.93, 0.34 - i * 0.58], 0.37 - i * 0.026, PAINT.rope, { sides: 7, caps: false });
  b.beam([0, 7.8, 0.75], [0, 1.35, 3.15], 0.03, PAINT.iron, { caps: false });
  b.beam([0, 7.8, 0.75], [0, 1.2, -3], 0.03, PAINT.iron, { caps: false });
  for (const s of [-1, 1]) b.beam([0, 6.2, 0.75], [s * 0.95, 1, 0.6], 0.03, PAINT.iron, { caps: false });
  b.beam([0, 1.1, -3.1], [0, 2.1, -3.35], 0.05, PAINT.white);
}

/** Nets hung up to dry. */
function nets(b) {
  const { w } = net;
  for (const s of [-1, 0, 1]) {
    b.box([0.13, 2.5, 0.13], PAINT.driftwood, [(s * w) / 2, -0.4, 0]);
  }
  b.beam([-w / 2 - 0.2, 2.02, 0], [w / 2 + 0.2, 2.02, 0], 0.1, PAINT.driftwood);
  const cord = b.shade("#4f8580", 0.04);
  const wave = (x, y) => [0, 0, 0.12 * Math.min(1, (2 - y) / 1.5), x * 1.5, 1.3];
  const sag = (x, y) => 2 - y * (1.35 + 0.22 * Math.sin(x * 2.2 + 0.6));
  b.as("sway", () =>
    b.moving(wave, () => {
      const [nx, ny] = b.low ? [9, 5] : [15, 7];
      const ribbon = (p, q, dx, dy) => b.quad([p[0] - dx, p[1] - dy, 0.05], [q[0] - dx, q[1] - dy, 0.05], [q[0] + dx, q[1] + dy, 0.05], [p[0] + dx, p[1] + dy, 0.05], cord);
      const at = (i, j) => {
        const x = -w / 2 + (w * i) / nx;
        return [x, sag(x, j / ny)];
      };
      for (let i = 0; i <= nx; i++) for (let j = 0; j < ny; j++) ribbon(at(i, j), at(Math.min(nx, i + (j % 2 ? 0 : 1)), j + 1), 0.011, 0);
      for (let j = 1; j <= ny; j++) for (let i = 0; i < nx; i++) ribbon(at(i, j), at(i + 1, j), 0, j === ny ? 0.03 : 0.011);
    })
  );
  for (let i = 0; i < 6; i++) b.ball(0.09, i % 2 ? "#e07a4a" : PAINT.white, [-w / 2 + 0.3 + i * 0.52, 0.06 + 0.5, 0.1]);
}

/** A rowing boat keel up on trestles, half way through its spring coat. */
function onTrestles(b) {
  for (const z of [-1.1, 1.1]) {
    b.beam([-0.75, 0.72, z], [0.75, 0.72, z], 0.12, PAINT.driftwood);
    for (const s of [-1, 1]) for (const e of [-1, 1]) b.beam([s * 0.6, 0.72, z], [s * 0.72, -0.15, z + e * 0.3], 0.08, PAINT.driftwood, { caps: false });
  }
  // Keel up: turned half way round its own length.
  b.at([0, 1.38, 0], [0, 0, Math.PI], () => hull(b, { color: PAINT.falu, inside: PAINT.birch, rim: PAINT.white, stern: 0.45 }));
  b.box([0.07, 0.09, 3.1], PAINT.white, [0, 1.37, 0], 0, { skip: "b" });
  b.tube(0.14, 0.16, 0.24, PAINT.iron, [1.15, 0, 0.5], 0, { sides: 8, topColor: PAINT.falu });
  b.tube(0.12, 0.14, 0.2, PAINT.cream, [1.35, 0, 0.05], 0, { sides: 8, topColor: PAINT.white });
  b.box([0.5, 0.42, 0.42], PAINT.timber, [-1.2, 0, 1.1], 0.4);
}

export default function harbour(b) {
  boathouses.forEach((site, i) => boathouse(b, site, SHEDS[i]));
  quay(b);
  b.on(lamp.x, lamp.z, lamp.yaw, () => lampPost(b, { h: 2.7 }));
  b.on(net.x, net.z, net.yaw, () => nets(b));
  b.on(trestles.x, trestles.z, trestles.yaw, () => onTrestles(b));
  b.on(seat.x, seat.z, seat.yaw, () => bench(b, { w: seat.w }));

  b.on(crates.x, crates.z, crates.yaw, () => {
    crate(b, [-0.35, 0.05, 0], 0.1, { s: 0.7 });
    crate(b, [0.45, 0.05, 0.15], -0.2, { s: 0.62, color: "#7f9ea3" });
    crate(b, [0, 0.77, 0.05], 0.5, { s: 0.55 });
    barrel(b, [-0.15, 0.03, 0.85], { r: 0.32, h: 0.8 });
    for (const [x, z] of [[0.55, 0.9], [0.8, 0.72]]) b.ball(0.16, "#e07a4a", [x, 0.16, z]);
    for (let i = 0; i < 3; i++) b.tube(0.3 - i * 0.03, 0.3 - i * 0.03, 0.07, PAINT.rope, [-0.95, 0.04 + i * 0.065, 0.6], i, { sides: 9 });
  });

  // Boats, with their moorings to the pier.
  const west = PIER.x - PIER.halfX;
  const east = PIER.x + PIER.halfX;
  const float = WATER_Y - 0.26;
  b.at([west - 1.5, float, 2], 0, () => afloat(b, () => snipa(b), { phase: 0.3, roll: 0.03 }));
  rope(b, [west - 0.9, float + 1.15, 4.6], [west + 0.12, PIER.y + 0.3, 5.6], { sag: 0.16 });
  rope(b, [west - 1, float + 1.1, -0.9], [west + 0.12, PIER.y + 0.3, -1.6], { sag: 0.16 });
  b.at([east + 1.5, float, 6.6], Math.PI, () => afloat(b, () => sloop(b), { phase: 1.9, roll: 0.03, heave: 0.04 }));
  rope(b, [east + 0.9, float + 1.15, 9], [east - 0.12, PIER.y + 0.3, 9.6], { sag: 0.15 });
  rope(b, [east + 1, float + 1.2, 4], [east - 0.12, PIER.y + 0.3, 3.2], { sag: 0.15 });
  b.at([104.6, WATER_Y - 0.17, -2.7], 1.15, () =>
    afloat(b, () => rowboat(b, { color: PAINT.falu, inside: PAINT.birch, rim: PAINT.white }), { phase: 3.1 })
  );
  b.at([90.8, WATER_Y - 0.17, 0.9], 0.12, () =>
    afloat(b, () => rowboat(b, { color: "#5f9a86", inside: PAINT.birch, rim: PAINT.white }), { phase: 4.4 })
  );

  // Gulls: one on a boathouse ridge, two on the kerb.
  b.at([83.4, FLOOR + 2.9 + 1.75, -0.4], 0.6, () => gull(b));
  b.at([96.6, 0.3, edgeZ(96.6)], 2.4, () => gull(b));
  b.at([106, 0.3, edgeZ(106)], -0.7, () => gull(b));
}
