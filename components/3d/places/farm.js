import { FENCES, SITES } from "@constants/places";
import { terrainHeight } from "@lib/3d/terrain";
import {
  PAINT, barrel, cart, chimney, door, footing, house, lantern, onWall, porch, roundBale, roundpoleFence, sack, strawBale, window,
} from "@components/3d/places/kit";
import { hayRack } from "@components/3d/places/hay";

// The red farm: a house with a glazed porch, a barn big enough to see from the
// trail, and a roundpole fence the sheep don't respect.

const { house: home, barn, tractor, wagon, bales, coop, hay } = SITES.farm;

function farmhouse(b) {
  const { floor, drop } = footing(home, 0.35);
  const size = { w: home.w, d: home.d };
  const h = 3.5;
  b.at([home.x, floor, home.z], home.yaw, () => {
    house(b, { ...size, h, rise: 2.3, drop, roof: PAINT.tile, rows: 6, overhang: 0.5, gable: 0.4 });
    const blooms = ["#d4574a", "#f4ead0", "#e7a2b4"];
    for (const u of [-3, 3]) {
      onWall(b, size, "front", u, 1.5, () => window(b, { w: 1, h: 1.35, rows: 3, flowers: blooms }));
      onWall(b, size, "back", u, 1.5, () => window(b, { w: 0.9, h: 1.2, rows: 3 }));
    }
    for (const side of ["left", "right"]) {
      for (const u of [-1.35, 1.35]) onWall(b, size, side, u, 1.5, () => window(b, { w: 0.9, h: 1.25, rows: 3 }));
      onWall(b, size, side, 0, 3.95, () => window(b, { w: 0.9, h: 1.1 }));
      // White board across the gable, where the attic starts.
      onWall(b, size, side, 0, 3.02, () => b.box([size.d, 0.16, 0.07], PAINT.white, [0, 0, 0.02], 0, { skip: "k" }));
    }
    onWall(b, size, "front", 0, 0, () => {
      porch(b, { w: 2.5, d: 1.5, h: 2.5, rise: 0.95, roof: PAINT.tile, drop });
      door(b, { w: 1, h: 2.05, color: "#4f8a86" });
      lantern(b, [0, 2.45, 1.15], 0.85);
    });
    onWall(b, size, "back", 0, 0, () => door(b, { w: 0.9, h: 2, steps: 2 }));
    chimney(b, [-1.5, h + 1.3, 0], { h: 1.9, w: 0.75, color: PAINT.white });
    chimney(b, [2.1, h + 1.3, 0], { h: 1.9, w: 0.65, color: PAINT.white, smoke: false });
  });
}

/** Double doors with the white cross every barn here has. */
function barnDoors(b, { w = 3, h = 2.9, color = PAINT.falu } = {}) {
  b.box([w + 0.3, h + 0.15, 0.08], PAINT.white, [0, 0, 0.02], 0, { skip: "kb" });
  for (const s of [-1, 1]) {
    b.at([(s * w) / 4, 0, 0.1], 0, () => {
      const hw = w / 2 - 0.08;
      b.box([hw, h - 0.06, 0.06], color, [0, 0.03, 0], 0, { skip: "kb" });
      for (const y of [0.05, h / 2 - 0.05, h - 0.2]) b.box([hw, 0.13, 0.05], PAINT.white, [0, y, 0.05], 0, { skip: "k" });
      for (const x of [-1, 1]) b.box([0.13, h - 0.1, 0.05], PAINT.white, [x * (hw / 2 - 0.065), 0.05, 0.05], 0, { skip: "k" });
      b.beam([-s * (hw / 2 - 0.1), 0.15, 0.06], [s * (hw / 2 - 0.1), h / 2 - 0.05, 0.06], 0.09, PAINT.white, { caps: false });
      b.beam([-s * (hw / 2 - 0.1), h - 0.15, 0.06], [s * (hw / 2 - 0.1), h / 2 + 0.05, 0.06], 0.09, PAINT.white, { caps: false });
    });
  }
}

function bigBarn(b) {
  const { floor, drop } = footing(barn, 0.1);
  const size = { w: barn.w, d: barn.d };
  const h = 3.9;
  b.at([barn.x, floor, barn.z], barn.yaw, () => {
    house(b, { ...size, h, rise: 3, drop, wall: PAINT.falu, roof: PAINT.slate, rows: 7, overhang: 0.45, gable: 0.45, step: 0.62, corner: 0.3 });
    onWall(b, size, "front", -1.6, 0, () => {
      barnDoors(b, { w: 3.4, h: 3.1 });
      // Earth ramp up to the doors, for hay wagons.
      const foot = floor - terrainHeight(barn.x - 1.6, barn.z + barn.d / 2 + 2.4);
      b.quad([-2.1, -foot - 0.1, 3.1], [2.1, -foot - 0.1, 3.1], [1.9, 0.02, 0.05], [-1.9, 0.02, 0.05], b.shade("#a58a5c"));
      for (const s of [-1, 1]) {
        const p = [[s * 2.1, -foot - 0.1, 3.1], [s * 1.9, 0.02, 0.05], [s * 2.3, -foot - 0.3, 0.05]];
        if (s > 0) b.tri(p[0], p[2], p[1], b.shade("#8d9a50"));
        else b.tri(p[0], p[1], p[2], b.shade("#8d9a50"));
      }
    });
    for (const u of [2, 3.6, 5.2]) onWall(b, size, "front", u, 1.6, () => window(b, { w: 0.72, h: 0.72, lit: u !== 3.6 }));
    for (const u of [-5.1, -4]) onWall(b, size, "front", u, 1.6, () => window(b, { w: 0.6, h: 0.6, lit: false }));
    for (const side of ["left", "right"]) {
      onWall(b, size, side, 0, 3.75, () => {
        b.box([1.5, 1.6, 0.06], PAINT.white, [0, -0.1, 0.02], 0, { skip: "k" });
        b.box([1.24, 1.34, 0.06], "#4a332b", [0, 0.03, 0.05], 0, { skip: "k" });
        b.beam([-0.58, 0.06, 0.13], [0.58, 1.32, 0.13], 0.09, PAINT.white, { caps: false });
        b.beam([0.58, 0.06, 0.13], [-0.58, 1.32, 0.13], 0.09, PAINT.white, { caps: false });
      });
      for (const u of [-2, 2]) onWall(b, size, side, u, 1.6, () => window(b, { w: 0.66, h: 0.72, lit: side === "left" }));
      onWall(b, size, side, 0, h - 0.28, () => b.box([size.d, 0.18, 0.06], PAINT.white, [0, 0, 0.02], 0, { skip: "k" }));
    }
    // The back, which the trail from the tower looks down on: byre windows, a
    // small door and a ladder that never gets put away.
    for (const u of [-4.9, -3.3, -1.7, 1.5]) onWall(b, size, "back", u, 1.6, () => window(b, { w: 0.72, h: 0.72, lit: u !== -3.3 }));
    onWall(b, size, "back", -0.1, 0, () => door(b, { w: 1, h: 2, color: PAINT.faluDark, lit: false, steps: 2 }));
    onWall(b, size, "back", 4, 0, () => {
      b.box([1.5, 1.3, 0.06], PAINT.white, [0, 2.2, 0.02], 0, { skip: "k" });
      b.box([1.24, 1.06, 0.06], "#4a332b", [0, 2.32, 0.05], 0, { skip: "k" });
      for (const s of [-1, 1]) b.beam([s * 0.24, -drop + 0.3, 1.15], [s * 0.24, 2.9, 0.16], 0.08, PAINT.driftwood);
      for (let i = 0; i < 9; i++) {
        const t = (i + 0.7) / 9.5;
        const y = -drop + 0.3 + (2.6 + drop) * t;
        b.beam([-0.3, y, 1.15 - 0.99 * t], [0.3, y, 1.15 - 0.99 * t], 0.06, PAINT.driftwood, { caps: false });
      }
    });
    // Ridge vent with a weathercock.
    b.at([1.2, h + 2.85, 0], 0, () => {
      b.box([1.1, 0.85, 1.1], PAINT.white, [0, 0, 0]);
      b.box([0.8, 0.45, 1.14], "#6b5a50", [0, 0.22, 0], 0, { skip: "bt" });
      b.box([1.14, 0.45, 0.8], "#6b5a50", [0, 0.22, 0], 0, { skip: "bt" });
      b.tube(1, 0.05, 0.75, PAINT.slate, [0, 0.85, 0], 0, { sides: 4, spin: 0.5, bottom: true });
      b.tube(0.03, 0.03, 0.9, PAINT.iron, [0, 1.5, 0], 0, { sides: 4 });
      b.beam([-0.45, 2.15, 0], [0.45, 2.15, 0], 0.05, PAINT.iron);
      b.slab([[-0.3, 2.3], [0.2, 2.2], [0.42, 2.62], [0.05, 2.5], [-0.25, 2.75]], 0.04, "#d8a93f");
    });
  });
}

/** The little grey tractor that every farm has and that always starts. */
function greyTractor(b) {
  const grey = "#9aa3a6";
  const tyre = (x, z, r, w) => {
    b.at([x, r, z], [0, 0, -Math.PI / 2], () => {
      b.tube(r, r, w, "#3d3b3c", [0, -w / 2, 0], 0, { sides: 12, bottom: true });
      b.tube(r * 0.55, r * 0.55, w + 0.05, "#c9503e", [0, -w / 2 - 0.025, 0], 0, { sides: 9, bottom: true });
      b.tube(r * 0.18, r * 0.18, w + 0.12, grey, [0, -w / 2 - 0.06, 0], 0, { sides: 6, bottom: true });
    });
  };
  for (const s of [-1, 1]) {
    tyre(s * 0.72, -0.7, 0.68, 0.34);
    tyre(s * 0.55, 1.08, 0.37, 0.22);
    // Mudguards over the big wheels.
    for (let i = 0; i < 4; i++) {
      const [a0, a1] = [0.35 + i * 0.58, 0.35 + (i + 1) * 0.58];
      const p = (a) => [Math.cos(a) * 0.78, Math.sin(a) * 0.78];
      const [q0, q1] = [p(a0), p(a1)];
      const [x0, x1] = [s * 0.52, s * 0.94];
      const quad = [[x0, 0.68 + q0[1], -0.7 + q0[0]], [x1, 0.68 + q0[1], -0.7 + q0[0]], [x1, 0.68 + q1[1], -0.7 + q1[0]], [x0, 0.68 + q1[1], -0.7 + q1[0]]];
      if (s < 0) quad.reverse();
      const c = b.shade(grey);
      b.quad(...quad, c);
      b.quad(...quad.reverse(), c.map((v) => v * 0.8));
    }
  }
  b.box([0.5, 0.5, 1.3], grey, [0, 0.62, 0.62], 0, { taper: 0.94 });
  b.box([0.36, 0.42, 0.04], "#4b4f54", [0, 0.66, 1.27], 0, { skip: "k" });
  for (const s of [-1, 1]) b.ball(0.08, "#f4e7b8", [s * 0.3, 0.98, 1.2]);
  b.box([0.55, 0.4, 0.9], "#7d8588", [0, 0.5, -0.45], 0, { skip: "" });
  b.beam([-0.55, 0.42, 1.08], [0.55, 0.42, 1.08], 0.1, PAINT.iron);
  b.beam([-0.7, 0.68, -0.7], [0.7, 0.68, -0.7], 0.14, PAINT.iron);
  b.box([0.46, 0.07, 0.4], "#c9503e", [0, 1.06, -0.72], 0, { skip: "" });
  b.box([0.46, 0.24, 0.06], "#c9503e", [0, 1.12, -0.92], [-0.2, 0, 0], { skip: "" });
  b.beam([0, 1, 0.05], [0, 1.34, -0.22], 0.05, PAINT.iron);
  b.tube(0.2, 0.2, 0.03, PAINT.iron, [0, 1.34, -0.24], [-0.7, 0, 0], { sides: 10, bottom: true });
  b.beam([0.17, 1.1, 0.75], [0.17, 1.75, 0.75], 0.07, PAINT.iron, { sides: 6 });
}

/** Hen house on legs, with a ladder. */
function henHouse(b) {
  const size = { w: coop.w, d: coop.d };
  const { floor, drop } = footing(coop, 0.5);
  b.at([coop.x, floor, coop.z], coop.yaw, () => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box([0.12, drop + 0.1, 0.12], PAINT.timberDark, [x * 0.8, -drop, z * 0.55]);
    house(b, { ...size, h: 1.05, rise: 0.6, drop: 0, wall: PAINT.ochre, roof: PAINT.slate, rows: 3, overhang: 0.22, gable: 0.2, corner: 0.12, step: 0.3 });
    onWall(b, size, "front", -0.35, 0.05, () => {
      b.box([0.5, 0.66, 0.04], PAINT.white, [0, 0, 0.02], 0, { skip: "k" });
      b.box([0.36, 0.54, 0.04], "#40322b", [0, 0, 0.045], 0, { skip: "k" });
      b.at([0, 0, 0.05], [0.62, 0, 0], () => {
        b.box([0.36, 0.04, 1.15], PAINT.timber, [0, -0.02, 0.55], 0, { skip: "" });
        for (let i = 0; i < 5; i++) b.box([0.36, 0.05, 0.05], PAINT.timberDark, [0, 0.02, 0.15 + i * 0.2]);
      });
    });
    onWall(b, size, "front", 0.5, 0.55, () => window(b, { w: 0.42, h: 0.4, lintel: false }));
  });
}

export default function farm(b) {
  farmhouse(b);
  bigBarn(b);
  henHouse(b);
  b.on(tractor.x, tractor.z, tractor.yaw, () => greyTractor(b), 0.02);
  b.on(wagon.x, wagon.z, wagon.yaw, () =>
    cart(b, {
      load: () => {
        for (let i = 0; i < 7; i++) b.ball([0.5, 0.34, 0.5], PAINT.straw, [(b.rand() - 0.5) * 0.7, 0.3 + b.rand() * 0.35, (b.rand() - 0.5) * 1.3], i, { rough: 0.2 });
        b.beam([0.3, 0.5, 0.1], [0.75, 1.7, -0.3], 0.05, PAINT.birch);
      },
    })
  );
  b.on(bales.x, bales.z, bales.yaw, () => {
    const lower = (x, z) => terrainHeight(bales.x + x, bales.z + z) - terrainHeight(bales.x, bales.z);
    roundBale(b, [-0.8, lower(-0.8, -0.3) - 0.05, -0.3], 0.1);
    roundBale(b, [0.75, lower(0.75, -0.2) - 0.05, -0.2], -0.15);
    roundBale(b, [0, lower(0, -0.3) + 1.22, -0.25], 0.05);
    roundBale(b, [-0.2, lower(-0.2, 1.3) - 0.05, 1.3], 1.3);
  });
  for (const [x, z, t, up] of [[56.8, -66.2, 0.1, 0], [57.9, -66.1, -0.1, 0], [57.3, -66.2, 0.05, 0.5], [55.6, -65.4, 0.9, 0]]) {
    b.on(x, z, t, () => strawBale(b, [0, up, 0], 0), -0.03);
  }
  b.on(69.6, -65.1, 0, () => {
    barrel(b, [-0.9, -0.05, 0.2]);
    sack(b, [-1.5, -0.05, 0.35], 0.4);
  });
  for (const rack of hay) b.on(rack.x, rack.z, rack.yaw, () => hayRack(b, rack));
  for (const points of Object.values(FENCES)) roundpoleFence(b, points);
}

// --- animals -------------------------------------------------------------------

const WOOL = "#f1e9da";
const FACE = "#4b4345";

/** Body and legs; the head is its own shape so it can go down to graze. */
export function sheepBody(b) {
  b.ball([0.42, 0.36, 0.56], WOOL, [0, 0.66, -0.05], 0, { rough: 0.1 });
  b.ball([0.34, 0.3, 0.34], WOOL, [0, 0.78, -0.34], 1, { rough: 0.12 });
  b.ball([0.33, 0.3, 0.3], WOOL, [0, 0.76, 0.3], 2, { rough: 0.12 });
  b.ball(0.11, WOOL, [0, 0.74, -0.66]);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.tube(0.05, 0.065, 0.45, FACE, [x * 0.2, 0, z * 0.3 - 0.03], 0, { sides: 5 });
}

/** Neck joint at the origin, looking along +z. */
export function sheepHead(b) {
  b.ball([0.15, 0.17, 0.26], FACE, [0, 0.06, 0.28], 0);
  b.ball([0.2, 0.16, 0.17], WOOL, [0, 0.16, 0.1], 1, { rough: 0.1 });
  for (const s of [-1, 1]) {
    b.box([0.17, 0.05, 0.08], FACE, [s * 0.2, 0.12, 0.16], [0, 0, -s * 0.3], { skip: "" });
    b.box([0.03, 0.05, 0.04], "#f4ead0", [s * 0.125, 0.1, 0.36], 0, { skip: "" });
  }
}

export function henShape(b) {
  b.ball([0.13, 0.13, 0.2], "#f2ead8", [0, 0.25, 0]);
  b.ball([0.08, 0.15, 0.08], "#f2ead8", [0, 0.38, 0.13]);
  b.slab([[-0.3, 0.26], [-0.12, 0.2], [-0.1, 0.34], [-0.3, 0.48]], 0.06, "#dcd0b8", [0, 0, 0], -Math.PI / 2);
  b.box([0.03, 0.08, 0.1], "#cf4636", [0, 0.49, 0.13], 0, { skip: "" });
  b.tube(0.03, 0, 0.08, "#e2a33c", [0, 0.42, 0.2], [Math.PI / 2, 0, 0], { sides: 4 });
  for (const s of [-1, 1]) b.box([0.02, 0.16, 0.02], "#e2a33c", [s * 0.06, 0, 0]);
}
