import { LANDMARKS, distanceToPath } from "@constants/worldData";
import { terrainHeight } from "@lib/3d/terrain";
import {
  PAINT, barrel, bench, boards, chimney, cloth, crate, door, fire, footing, gableRoof, hood, house, lantern,
  lightTower, onTower, onWall, plank, sack, turf, window, woodpile,
} from "@components/3d/places/kit";

// The old village's buildings. Where each one stands is in constants/worldData.js.

const find = (id) => LANDMARKS.find((l) => l.id === id);

/** Floor frame for a landmark: level, with its stone foot in the ground. */
function standing(b, { position: [x, z], rotation }, size, draw, clearance) {
  const { floor, drop } = footing({ x, z, yaw: rotation, ...size }, clearance);
  b.at([x, floor, z], rotation, () => draw(drop));
}

/** Flat stones from a front door towards the road. */
function steppingStones(b, { position: [x, z], rotation }, from) {
  for (let d = from; d < from + 8; d += 0.85) {
    const side = (b.rand() - 0.5) * 0.5;
    const px = x + Math.sin(rotation) * d + Math.cos(rotation) * side;
    const pz = z + Math.cos(rotation) * d - Math.sin(rotation) * side;
    if (distanceToPath(px, pz) < 1.9) return;
    b.tube(0.42, 0.38, 0.14, b.rand() < 0.5 ? PAINT.stone : "#b9b3a2", [px, terrainHeight(px, pz) - 0.07, pz], b.rand() * 3, { sides: 7 });
  }
}

// --- cottages ------------------------------------------------------------------

const COTTAGE = { w: 5, d: 4.2 };
const BLOOMS = ["#d4574a", "#f4ead0", "#e7a2b4", "#e9b95c"];

export function cottage(b, landmark) {
  const { wall = PAINT.falu, roof = PAINT.tile, front = PAINT.door, shutters, grass, smoke, extra } = landmark;
  const size = COTTAGE;
  const [h, rise] = [2.5, 1.85];
  standing(b, landmark, size, (drop) => {
    const white = wall === PAINT.white;
    const trim = white ? "#93aab0" : PAINT.white;
    house(b, { ...size, h, rise, wall, trim, drop, roof: grass ? "#8aa552" : roof, rows: grass ? 2 : 5, overhang: 0.45, gable: 0.38, corner: 0.2 });
    if (grass) turf(b, { ...size, h, rise });
    onWall(b, size, "front", 0, 0, () => {
      door(b, { w: 0.95, h: 1.95, color: front, trim, steps: 2 });
      hood(b, { roof: grass ? PAINT.timberDark : roof, trim });
    });
    for (const u of [-1.6, 1.6]) {
      onWall(b, size, "front", u, 1.4, () => window(b, { w: 0.8, h: 1, trim, shutters, flowers: BLOOMS }));
      onWall(b, size, "back", u * 0.8, 1.4, () => window(b, { w: 0.75, h: 0.9, trim }));
    }
    for (const side of ["left", "right"]) {
      onWall(b, size, side, 0, 1.4, () => window(b, { w: 0.85, h: 1, trim, shutters }));
      onWall(b, size, side, 0, 2.95, () => window(b, { w: 0.5, h: 0.6, trim, lintel: false }));
    }
    chimney(b, [1.25, h + 0.85, -0.5], { h: 1.75, w: 0.6, color: white ? "#b0705a" : PAINT.white, smoke });
    if (extra === "wood") b.at([0.9, 0.05 - drop + 0.5, -size.d / 2 - 0.4], Math.PI, () => woodpile(b, { w: 2.2, h: 1, d: 0.5 }));
    if (extra === "barrel") {
      barrel(b, [size.w / 2 + 0.2, 0.4 - drop, size.d / 2 + 0.25], { r: 0.34, h: 0.95 });
      b.tube(0.05, 0.05, 2.2, PAINT.slate, [size.w / 2 + 0.16, 1.2 - drop, size.d / 2 + 0.1], 0, { sides: 5 });
    }
    if (extra === "bench") b.at([1.6, 0.5 - drop, size.d / 2 + 0.55], 0, () => bench(b, { w: 1.3, back: false }));
  });
  steppingStones(b, landmark, size.d / 2 + 1.3);
}

// --- the inn -------------------------------------------------------------------

/** Board on an iron arm, swinging: a mug with foam on it. */
function innSign(b) {
  b.beam([0, 0, 0], [0, 0, 1.35], 0.08, PAINT.iron);
  b.beam([0, -0.5, 0], [0, 0, 0.7], 0.06, PAINT.iron);
  b.as("sway", () =>
    b.at([0, -0.06, 0.82], Math.PI / 2, () =>
      b.moving((x, y) => [0, 0, 0.1 * -y, 0.4, 1.9], () => {
        for (const x of [-0.3, 0.3]) b.beam([x, 0, 0], [x, -0.16, 0], 0.025, PAINT.iron, { caps: false });
        b.box([1, 0.9, 0.08], PAINT.door, [0, -1.06, 0], 0, { skip: "" });
        b.box([1.08, 0.07, 0.12], "#e9bd4e", [0, -0.2, 0], 0, { skip: "" });
        b.box([1.08, 0.07, 0.12], "#e9bd4e", [0, -1.1, 0], 0, { skip: "" });
        for (const s of [-1, 1]) {
          b.at([0, -0.93, s * 0.045], s > 0 ? 0 : Math.PI, () => {
            b.box([0.36, 0.42, 0.03], "#e9b95c", [-0.05, 0, 0], 0, { skip: "k" });
            b.box([0.42, 0.15, 0.04], PAINT.white, [-0.05, 0.38, 0], 0, { skip: "k" });
            b.beam([0.13, 0.33, 0.015], [0.27, 0.3, 0.015], 0.05, "#e9b95c");
            b.beam([0.27, 0.32, 0.015], [0.27, 0.1, 0.015], 0.05, "#e9b95c");
            b.beam([0.13, 0.08, 0.015], [0.27, 0.11, 0.015], 0.05, "#e9b95c");
          });
        }
      })
    )
  );
}

export function longTable(b) {
  b.box([2.4, 0.08, 0.8], PAINT.timber, [0, 0.72, 0], 0, { skip: "" });
  for (const s of [-1, 1]) {
    b.beam([s * 0.95, 0.72, -0.3], [s * 0.95, -0.1, 0.34], 0.09, PAINT.timberDark);
    b.beam([s * 0.95, 0.72, 0.3], [s * 0.95, -0.1, -0.34], 0.09, PAINT.timberDark);
    b.at([0, 0, s * 0.78], 0, () => bench(b, { w: 2.3, back: false }));
  }
  for (const [x, z] of [[-0.7, 0.15], [0.1, -0.18], [0.75, 0.12]]) {
    b.tube(0.08, 0.085, 0.17, "#e9b95c", [x, 0.8, z], 0, { sides: 7, topColor: PAINT.white });
  }
  b.tube(0.2, 0.22, 0.03, PAINT.white, [-0.25, 0.8, 0.12], 0, { sides: 8 });
  b.ball([0.12, 0.08, 0.1], "#c98d4b", [-0.25, 0.87, 0.12]);
}

export function inn(b, landmark) {
  const size = { w: 9, d: 6 };
  const [h, rise] = [3.3, 2.5];
  standing(b, landmark, size, (drop) => {
    house(b, { ...size, h, rise, drop, wall: PAINT.ochre, roof: PAINT.tile, rows: 7, overhang: 0.5, gable: 0.45, corner: 0.28 });
    // Gabled dormer over the door, the way inns here have them.
    b.at([0, h - 0.1, size.d / 2 + 0.06], 0, () => {
      boards(b, 3, (u) => 0.75 + 1.25 * (1 - Math.abs(u) / 1.5), PAINT.ochre);
      b.at([0, 1.05, 0], 0, () => window(b, { w: 1.3, h: 0.95, cols: 3 }));
      for (const s of [-1, 1]) {
        b.box([0.2, 0.75, 0.16], PAINT.white, [s * 1.44, 0, -0.03], 0, { skip: "k" });
        const side = [[s * 1.5, 0, 0], [s * 1.5, 0.75, 0], [s * 1.5, 0.75, -0.95]];
        if (s > 0) side.reverse();
        b.tri(side[0], side[1], side[2], b.shade(PAINT.ochre));
      }
      b.at([0, 0.75, -1.05], Math.PI / 2, () => gableRoof(b, { length: 2.1, span: 3, rise: 1.25, rows: 3, overhang: 0.25, gable: 0.28 }));
    });
    onWall(b, size, "front", 0, 0, () => {
      door(b, { w: 1.35, h: 2.25, color: PAINT.falu, steps: 2 });
      hood(b, { w: 2.3, d: 1.1, y: 2.65, rise: 0.6 });
      for (const s of [-1, 1]) lantern(b, [s * 1.3, 2.3, 0.28], 0.9);
    });
    for (const u of [-3.4, -2, 2, 3.4]) {
      onWall(b, size, "front", u, 1.6, () => window(b, { w: 0.85, h: 1.25, rows: 3, flowers: BLOOMS }));
      onWall(b, size, "back", u, 1.6, () => window(b, { w: 0.8, h: 1.1, rows: 3 }));
    }
    for (const side of ["left", "right"]) {
      for (const u of [-1.5, 1.5]) onWall(b, size, side, u, 1.6, () => window(b, { w: 0.85, h: 1.25, rows: 3 }));
      for (const u of [-0.75, 0.75]) onWall(b, size, side, u, 3.95, () => window(b, { w: 0.7, h: 0.95 }));
      onWall(b, size, side, 0, 2.95, () => b.box([size.d, 0.17, 0.07], PAINT.white, [0, 0, 0.02], 0, { skip: "k" }));
    }
    chimney(b, [2.9, h + 1.5, -0.4], { h: 2, w: 0.85, color: PAINT.white });
    chimney(b, [-2.9, h + 1.5, -0.4], { h: 1.9, w: 0.7, color: PAINT.white, smoke: false });
    onWall(b, size, "front", 4.3, 3.15, () => innSign(b));
    const ground = 0.45 - drop;
    barrel(b, [-4.25, ground, size.d / 2 + 0.55], { r: 0.42, h: 1.05 });
    barrel(b, [-3.35, ground, size.d / 2 + 0.6], { r: 0.38, h: 0.95 });
    b.at([-3.8, ground + 1.05, size.d / 2 + 0.55], [0, 0, 0], () => barrel(b, [0, -0.05, 0], { r: 0.33, h: 0.8 }));
  });
  steppingStones(b, landmark, size.d / 2 + 1.4);
}

// --- the workshop -----------------------------------------------------------------

export function workshop(b, landmark) {
  const size = { w: 9.5, d: 6.5 };
  const [h, rise] = [3.3, 2.4];
  const wall = "#8a6248";
  const trim = "#d9b98a";
  const [from, to, top] = [-1.9, 2.85, 2.75];
  standing(b, landmark, size, (drop) => {
    house(b, { ...size, h, rise, drop, wall, trim, roof: PAINT.slate, rows: 6, overhang: 0.55, gable: 0.45, corner: 0.26, open: [from, to, top] });
    b.at([0, 0, size.d / 2], 0, () => {
      // The open front and the room behind it.
      const deep = -3.4;
      const dark = (k) => b.shade("#5a4234", 0.03).map((v) => v * k);
      b.quad([from, 0.11, 0.05], [to, 0.11, 0.05], [to, 0.11, deep], [from, 0.11, deep], b.shade("#84664c"));
      b.quad([from, 0, deep], [to, 0, deep], [to, top, deep], [from, top, deep], dark(0.9), dark(0.55));
      b.quad([from, 0, 0], [from, 0, deep], [from, top, deep], [from, top, 0], dark(0.95), dark(0.7));
      b.quad([to, 0, deep], [to, 0, 0], [to, top, 0], [to, top, deep], dark(0.95), dark(0.7));
      b.quad([from, top, deep], [to, top, deep], [to, top, 0], [from, top, 0], dark(0.4));
      for (const x of [from, to]) b.box([0.24, top, 0.24], trim, [x, 0, 0.02], 0, { skip: "b" });
      b.box([to - from + 0.5, 0.26, 0.26], trim, [(from + to) / 2, top, 0.02], 0, { skip: "" });
      // Doors folded back against the wall.
      b.at([to + 0.12, 0.05, 0.12], -0.12, () => {
        b.box([1.55, top - 0.1, 0.07], PAINT.door, [0.8, 0, 0], 0, { skip: "" });
        b.beam([0.1, 0.2, 0.06], [1.5, top - 0.35, 0.06], 0.09, trim, { caps: false });
      });

      // Forge, with its hood running up into the roof.
      b.at([-0.95, 0.1, deep + 0.68], 0, () => {
        b.box([1.8, 0.85, 1.2], "#96604c", [0, 0, 0]);
        b.box([1.95, 0.12, 1.35], PAINT.stoneDark, [0, 0.85, 0], 0, { skip: "" });
        b.box([1.7, 1.3, 1.1], "#7d5040", [0, 1.75, -0.05], 0, { skip: "", taper: 0.55 });
        b.as("glow", () => b.box([1.1, 0.05, 0.75], "#ff8a35", [0, 0.96, 0]));
        b.at([0, 0.98, 0], 0, () => fire(b, 0.62));
      });
      b.at([1.15, 0.1, -1.35], 0.3, () => {
        b.tube(0.34, 0.32, 0.55, PAINT.timberDark, [0, 0, 0], 0, { sides: 8 });
        b.box([0.3, 0.2, 0.3], PAINT.iron, [0, 0.55, 0]);
        b.box([0.9, 0.17, 0.3], PAINT.iron, [0, 0.73, 0], 0, { skip: "" });
        b.beam([-0.05, 0.93, 0], [0.45, 1.02, 0.2], 0.05, PAINT.timber);
        b.box([0.2, 0.12, 0.12], PAINT.iron, [-0.1, 0.9, 0]);
      });
      for (let i = 0; i < 5; i++) {
        b.beam([1.2 + i * 0.32, 2.1, deep + 0.06], [1.2 + i * 0.32, 1.35 + (i % 2) * 0.2, deep + 0.06], 0.05, PAINT.timber);
        b.box([0.2, 0.12, 0.07], "#8f979c", [1.2 + i * 0.32, 1.28 + (i % 2) * 0.2, deep + 0.05]);
      }
    });
    for (const u of [-3.5]) onWall(b, size, "front", u, 1.6, () => window(b, { w: 1.2, h: 1.1, cols: 3, trim }));
    for (const side of ["left", "right"]) {
      for (const u of [-1.6, 1.6]) onWall(b, size, side, u, 1.6, () => window(b, { w: 0.9, h: 1, trim }));
      onWall(b, size, side, 0, 3.9, () => window(b, { w: 0.8, h: 0.8, trim }));
    }
    chimney(b, [-0.95, h + 1.3, 0.3], { h: 2.2, w: 0.95, color: "#a8674f" });

    const ground = 0.42 - drop;
    // Workbench under the window, timber, and a grindstone.
    b.at([-3.5, ground, size.d / 2 + 0.72], 0, () => {
      b.box([2, 0.12, 0.72], PAINT.timber, [0, 0.82, 0], 0, { skip: "" });
      for (const x of [-0.85, 0.85]) for (const z of [-0.25, 0.25]) b.box([0.12, 1, 0.12], PAINT.timberDark, [x, -0.15, z]);
      b.box([0.5, 0.2, 0.26], PAINT.iron, [-0.55, 0.94, 0.1]);
      b.box([0.9, 0.06, 0.2], PAINT.birch, [0.35, 0.94, -0.1], 0.2);
      b.tube(0.09, 0.09, 0.16, "#5b8fa8", [0.75, 0.94, 0.15], 0, { sides: 7 });
    });
    b.at([4.25, ground, size.d / 2 + 0.8], 0.1, () => {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) b.box([0.34, 0.14, 2.3], (i + j) % 3 ? PAINT.birch : PAINT.timber, [(i - 1) * 0.38, j * 0.17, 0.3 + (b.rand() - 0.5) * 0.2], 0, { skip: "" });
    });
  });
  steppingStones(b, landmark, size.d / 2 + 1.6);
}

// --- the tournament tent ---------------------------------------------------------

export function pavilion(b, { position: [x, z], rotation }) {
  const n = 16;
  const r = 4.15;
  const eave = 2.75;
  const stripes = ["#c9503e", PAINT.cream];
  b.on(x, z, rotation, () => {
    // Plank floor, low enough to step onto.
    b.tube(3.95, 3.95, 0.5, PAINT.timberDark, [0, -0.36, 0], 0, { sides: n });
    for (let i = 0; i < 17; i++) {
      const px = -3.68 + i * 0.46;
      const half = Math.sqrt(Math.max(0.1, 3.85 ** 2 - px * px));
      plank(b, [px, 0.19, -half], [px, 0.19, half], 0.42, b.rand() < 0.3 ? PAINT.driftwood : PAINT.timber, 0.04);
    }
    const at = (i, rad, y) => {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      return [Math.sin(a) * rad, y, Math.cos(a) * rad];
    };
    // Roof in two sagging slopes, striped, with a loose valance round the eave.
    for (let i = 0; i < n; i++) {
      const c = b.shade(stripes[i % 2], 0.03);
      const under = c.map((v) => v * 0.72);
      const levels = [[r + 0.25, eave], [r * 0.52, eave + 0.95], [0.16, eave + 2.75]];
      for (let l = 0; l < 2; l++) {
        const [[r0, y0], [r1, y1]] = [levels[l], levels[l + 1]];
        b.quad(at(i, r0, y0), at(i + 1, r0, y0), at(i + 1, r1, y1), at(i, r1, y1), c);
        b.quad(at(i + 1, r0, y0), at(i, r0, y0), at(i, r1, y1), at(i + 1, r1, y1), under);
      }
      b.as("sway", () =>
        b.moving((px, py) => [0.03 * (eave - py), 0, 0.12 * (eave - py), i * 0.9, 2.3], () => {
          const [p, q] = [at(i, r + 0.25, eave), at(i + 1, r + 0.25, eave)];
          const mid = p.map((v, k) => (v + q[k]) / 2);
          const drop = (v, d) => [v[0], eave - d, v[2]];
          const d2 = b.shade(stripes[(i + 1) % 2], 0.03);
          b.quad(drop(p, 0.28), drop(q, 0.28), q, p, d2);
          b.tri(drop(p, 0.28), drop(mid, 0.52), drop(q, 0.28), d2);
        })
      );
      if (i % 2 === 0) {
        const foot = at(i, r, 0);
        b.beam([foot[0], -0.4, foot[2]], [foot[0], eave + 0.02, foot[2]], 0.13, PAINT.white, { sides: 6 });
        const peg = at(i, r + 1.5, 0);
        const ground = terrainHeight(x + peg[0] * Math.cos(rotation) + peg[2] * Math.sin(rotation), z - peg[0] * Math.sin(rotation) + peg[2] * Math.cos(rotation)) - terrainHeight(x, z);
        if (peg[2] < 2.6) b.beam(at(i, r + 0.22, eave - 0.04), [peg[0], ground + 0.05, peg[2]], 0.03, PAINT.rope, { caps: false });
      }
      // Canvas walls round the back.
      const a = ((i + 1) / n) * Math.PI * 2;
      if (Math.cos(a) < -0.3) {
        b.quad(at(i, r, 0.1), at(i + 1, r, 0.1), at(i + 1, r, eave), at(i, r, eave), c);
        b.quad(at(i + 1, r, 0.1), at(i, r, 0.1), at(i, r, eave), at(i + 1, r, eave), c.map((v) => v * 0.8));
      }
    }
    b.tube(0.1, 0.07, 3.4, PAINT.white, [0, eave + 2.3, 0], 0, { sides: 6 });
    b.ball(0.14, "#e9bd4e", [0, eave + 5.75, 0]);
    b.at([0.06, eave + 5.6, 0], 0, () =>
      cloth(b, { w: 1.9, h: 0.75, columns: [0, 0.25, 0.5, 0.75, 1], rows: [0, 0.5, 1], paint: (u, v) => ((u < 0.5) === (v > 0.5) ? "#c9503e" : PAINT.cream), amount: 0.13, speed: 5 })
    );

    // The bracket board: what this whole place is actually about.
    b.at([0, 0.2, -2.3], 0, () => {
      for (const s of [-1, 1]) b.box([0.14, 2.45, 0.14], PAINT.timberDark, [s * 1.75, 0, 0]);
      b.box([3.5, 1.75, 0.1], "#3f5f5a", [0, 0.62, 0], 0, { skip: "" });
      b.box([3.7, 0.12, 0.18], PAINT.timber, [0, 2.36, 0], 0, { skip: "" });
      const slot = (px, py, won) => b.box([0.72, 0.2, 0.03], won ? "#f3cf7a" : PAINT.white, [px, py, 0.06], 0, { skip: "k" });
      const line = (x0, y0, x1, y1) => b.box([Math.max(0.03, Math.abs(x1 - x0)), Math.max(0.03, Math.abs(y1 - y0)), 0.015], PAINT.cream, [(x0 + x1) / 2, Math.min(y0, y1), 0.055], 0, { skip: "k" });
      for (let i = 0; i < 4; i++) {
        const y = 0.78 + i * 0.4;
        slot(-1.22, y, i === 1 || i === 2);
        line(-0.86, y + 0.1, -0.68, y + 0.1);
      }
      for (const [k, y] of [[0, 0.78], [1, 1.58]]) {
        line(-0.68, y + 0.1, -0.68, y + 0.5);
        line(-0.68, y + 0.3, -0.5, y + 0.3);
        slot(-0.14, y + 0.2, k === 1);
        line(0.22, y + 0.3, 0.42, y + 0.3);
      }
      line(0.42, 1.08, 0.42, 1.9);
      line(0.42, 1.48, 0.6, 1.48);
      slot(0.98, 1.38, true);
      // Cup next to the winner.
      b.tube(0.06, 0.17, 0.24, "#e9bd4e", [1.5, 1.42, 0.12], 0, { sides: 7 });
      b.tube(0.1, 0.05, 0.1, "#e9bd4e", [1.5, 1.32, 0.12], 0, { sides: 7 });
    });

    // Two desks with a screen each, and somewhere to sit.
    for (const [px, pz, yaw] of [[2.25, -0.5, -0.9], [-2.25, -0.4, 0.9]]) {
      b.at([px, 0.2, pz], yaw, () => {
        b.box([1.5, 0.08, 0.72], PAINT.timber, [0, 0.72, 0], 0, { skip: "" });
        for (const lx of [-0.62, 0.62]) b.box([0.1, 0.72, 0.6], PAINT.timberDark, [lx, 0, 0]);
        b.box([0.16, 0.12, 0.14], PAINT.iron, [0, 0.8, -0.16]);
        b.at([0, 0.9, -0.16], [-0.08, 0, 0], () => {
          b.box([0.92, 0.54, 0.05], PAINT.iron, [0, 0, 0], 0, { skip: "" });
          b.as("glow", () => b.quad([-0.42, 0.05, 0.03], [0.42, 0.05, 0.03], [0.42, 0.49, 0.03], [-0.42, 0.49, 0.03], b.shade("#79c3e0", 0.02), b.shade("#4a86c0", 0.02)));
        });
        b.box([0.56, 0.03, 0.2], "#4b4f54", [0, 0.8, 0.16]);
        b.at([0, 0, 0.75], 0, () => {
          b.box([0.46, 0.06, 0.46], PAINT.timber, [0, 0.44, 0], 0, { skip: "" });
          for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box([0.06, 0.44, 0.06], PAINT.timberDark, [lx * 0.18, 0, lz * 0.18]);
        });
      });
    }
    crate(b, [-3.1, 0.2, 1.4], 0.4, { s: 0.6 });
    sack(b, [3.1, 0.2, 1.1], 0.3);
    lantern(b, [0, eave + 0.55, 0], 1.3);
    b.beam([0, eave + 2.6, 0], [0, eave + 0.55, 0], 0.03, PAINT.iron, { caps: false });
  });
}

// --- the lighthouse ------------------------------------------------------------

const TOWER = { h: 8.1, r0: 1.95, r1: 1.2 };

/** Where the village lighthouse's lamp hangs, in world coordinates. */
export const VILLAGE_LAMP = (() => {
  const [x, z] = find("lighthouse").position;
  return [x, terrainHeight(x, z) + TOWER.h + 1.75, z];
})();

export function lighthouse(b, { position: [x, z], rotation }) {
  b.on(x, z, rotation, () => {
    const red = "#c04a38";
    const shaft = lightTower(b, { ...TOWER, bands: [PAINT.white, red, PAINT.white, red, PAINT.white, red, PAINT.white], accent: red });
    // Its door faces the road, which is north of it.
    onTower(b, shaft, Math.PI, 0.5, () => door(b, { w: 0.95, h: 1.9, color: PAINT.door, steps: 2 }));
    for (const [a, y] of [[Math.PI, 3.9], [Math.PI, 6.4], [1.9, 2.9], [-1.5, 5.1], [0, 4.2], [0.3, 7]]) {
      onTower(b, shaft, a, y, () => window(b, { w: 0.44, h: 0.66, cols: 2, lintel: false }));
    }
  });
}

export const BUILDINGS = { tent: pavilion, tavern: inn, lighthouse, workshop, cottage };
