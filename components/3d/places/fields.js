import { SITES } from "@constants/places";
import { terrainHeight } from "@lib/3d/terrain";
import { PAINT, door, footing, house, onWall, window } from "@components/3d/places/kit";

// The flower fields: hives along the edge, a tool shed, somebody's lunch.

const { shed, hives, scarecrow, wheelbarrow, picnic } = SITES.fields;

const PASTELS = ["#f2c879", "#9cc7d4", "#eab0a2", "#b5d0a0", "#f4ead0", "#c6b4d8"];

function hive(b, i) {
  const color = PASTELS[i % PASTELS.length];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box([0.08, 0.5, 0.08], PAINT.timberDark, [x * 0.24, -0.15, z * 0.24]);
  b.box([0.66, 0.08, 0.66], PAINT.timberDark, [0, 0.33, 0], 0, { skip: "" });
  const boxes = 2 + (i % 2);
  for (let k = 0; k < boxes; k++) {
    b.box([0.6, 0.27, 0.6], k === 1 ? PASTELS[(i + 3) % PASTELS.length] : color, [0, 0.41 + k * 0.285, 0], 0, { skip: "" });
    b.box([0.2, 0.04, 0.04], PAINT.white, [0, 0.55 + k * 0.285, 0.31], 0, { skip: "k" });
  }
  const top = 0.41 + boxes * 0.285;
  b.box([0.74, 0.08, 0.74], PAINT.white, [0, top - 0.01, 0], 0, { skip: "" });
  b.box([0.7, 0.06, 0.7], "#b9bdbb", [0, top + 0.07, 0], 0, { taper: 0.92 });
  if (i % 3 === 1) b.ball([0.15, 0.1, 0.13], PAINT.stoneDark, [0.05, top + 0.2, 0], i, { rough: 0.2 });
  b.box([0.34, 0.05, 0.02], "#3a322c", [0, 0.43, 0.305], 0, { skip: "k" });
  b.box([0.44, 0.03, 0.22], PAINT.timber, [0, 0.39, 0.4], [0.25, 0, 0], { skip: "" });
}

function scare(b) {
  b.box([0.1, 2.2, 0.1], PAINT.timberDark, [0, -0.5, 0]);
  b.beam([-0.85, 1.36, 0], [0.85, 1.3, 0], 0.08, PAINT.timberDark);
  b.tube(0.34, 0.2, 0.75, "#5a7fa0", [0, 0.72, 0], 0, { sides: 7 });
  for (const s of [-1, 1]) {
    b.beam([s * 0.12, 1.34, 0], [s * 0.66, 1.3, 0], 0.22, "#5a7fa0", { sides: 6, end: 0.26 });
    for (let i = 0; i < 4; i++) b.beam([s * 0.66, 1.3, 0], [s * (0.84 + 0.05 * i), 1.18 + 0.08 * i, (i - 1.5) * 0.06], 0.03, PAINT.straw, { sides: 3 });
  }
  b.box([0.16, 0.16, 0.02], "#e2b45a", [0.1, 0.9, 0.3], [0, 0.3, 0.1], { skip: "k" });
  b.ball(0.21, PAINT.sack, [0, 1.66, 0]);
  b.tube(0.42, 0.4, 0.04, PAINT.straw, [0, 1.78, 0], 0, { sides: 9, bottom: true });
  b.tube(0.24, 0.17, 0.24, PAINT.straw, [0, 1.8, 0], 0, { sides: 8 });
  b.as("sway", () =>
    b.moving((x, y) => [0.02, 0, 0.14 * Math.max(0, -y) * 2, x * 3, 3.2], () =>
      b.at([0.05, 1.5, 0.2], 0, () => {
        for (let j = 0; j < 3; j++) b.quad([-0.07, -0.18 * (j + 1), 0], [0.09, -0.18 * (j + 1), 0], [0.09, -0.18 * j, 0], [-0.07, -0.18 * j, 0], b.shade("#c9503e"));
      })
    )
  );
}

function barrow(b) {
  b.at([0, 0.34, 0], [-0.1, 0, 0], () => {
    b.box([0.72, 0.06, 0.95], "#6f8f73", [0, 0, 0], 0, { skip: "" });
    for (const s of [-1, 1]) {
      b.box([0.05, 0.3, 0.95], "#6f8f73", [s * 0.36, 0.03, 0], [0, 0, -s * 0.2], { skip: "" });
      b.beam([s * 0.3, -0.02, 0.55], [s * 0.34, 0.1, -1.15], 0.06, PAINT.timber);
      b.beam([s * 0.3, 0, -0.35], [s * 0.34, -0.38, -0.5], 0.06, PAINT.timberDark);
      b.beam([s * 0.3, 0, 0.5], [s * 0.05, -0.14, 0.82], 0.06, PAINT.timber);
    }
    b.box([0.72, 0.3, 0.05], "#6f8f73", [0, 0.03, 0.48], [0.25, 0, 0], { skip: "" });
    b.ball([0.34, 0.16, 0.44], "#6b4f3a", [0, 0.2, 0], 0, { rough: 0.15 });
    for (let i = 0; i < 9; i++) b.tube(0.05, 0, 0.24, i % 2 ? "#9a7fc0" : "#b598d6", [(b.rand() - 0.5) * 0.5, 0.28, (b.rand() - 0.5) * 0.6], [0.2 * b.rand(), 0, 0.3 * (b.rand() - 0.5)], { sides: 4 });
  });
  b.tube(0.19, 0.19, 0.08, PAINT.iron, [-0.04, 0.19, 0.86], [0, 0, -Math.PI / 2], { sides: 10, bottom: true });
}

/** Checked blanket, laid over the ground it's on. */
function lunch(b) {
  const n = 7;
  const s = 2.3 / n;
  const c = Math.cos(picnic.yaw);
  const k = Math.sin(picnic.yaw);
  const p = (i, j) => {
    const [lx, lz] = [(i - n / 2) * s, (j - n / 2) * s];
    const [x, z] = [picnic.x + lx * c + lz * k, picnic.z - lx * k + lz * c];
    return [x, terrainHeight(x, z) + 0.07, z];
  };
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const color = i % 2 && j % 2 ? "#c44f42" : i % 2 || j % 2 ? "#e29a8b" : PAINT.white;
      b.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), b.shade(color, 0.02));
    }
  }
  b.on(picnic.x, picnic.z, picnic.yaw, () => {
    b.at([-0.5, 0, -0.35], 0.5, () => {
      b.tube(0.24, 0.3, 0.3, PAINT.birch, [0, 0, 0], 0, { sides: 8, topColor: "#c9503e" });
      for (let i = 0; i < 6; i++) {
        const [a0, a1] = [(i / 6) * Math.PI, ((i + 1) / 6) * Math.PI];
        b.beam([Math.cos(a0) * 0.28, 0.28 + Math.sin(a0) * 0.28, 0], [Math.cos(a1) * 0.28, 0.28 + Math.sin(a1) * 0.28, 0], 0.045, PAINT.timber, { caps: false });
      }
    });
    b.tube(0.2, 0.22, 0.03, PAINT.white, [0.35, 0, 0.2], 0, { sides: 9 });
    b.ball([0.13, 0.09, 0.1], "#c98d4b", [0.35, 0.08, 0.2]);
    b.tube(0.07, 0.07, 0.2, "#4f7d62", [0.05, 0, -0.45], 0, { sides: 6, top: false });
    b.tube(0.07, 0.025, 0.14, "#4f7d62", [0.05, 0.2, -0.45], 0, { sides: 6 });
    b.ball(0.06, "#c9503e", [0.62, 0.05, -0.2]);
    b.ball(0.06, "#a9b84f", [0.7, 0.05, -0.08]);
  }, 0.08);
}

export default function fields(b) {
  const { floor, drop } = footing(shed);
  const size = { w: shed.w, d: shed.d };
  b.at([shed.x, floor, shed.z], shed.yaw, () => {
    house(b, { ...size, h: 2, rise: 1, drop, wall: PAINT.ochre, roof: PAINT.tile, rows: 3, overhang: 0.3, gable: 0.25, corner: 0.18 });
    onWall(b, size, "front", -0.5, 0, () => door(b, { w: 0.85, h: 1.55, steps: 1, lit: false }));
    onWall(b, size, "front", 0.8, 1.15, () => window(b, { w: 0.66, h: 0.72, flowers: ["#c9503e", "#f4ead0"] }));
    onWall(b, size, "right", 0, 1.2, () => window(b, { w: 0.55, h: 0.6 }));
    // Rake and spade left against the wall.
    onWall(b, size, "front", 1.32, 0, () => {
      b.beam([0, -0.1, 0.34], [0.03, 1.5, 0.05], 0.045, PAINT.birch);
      b.box([0.42, 0.05, 0.05], PAINT.timberDark, [0, 1.47, 0.06], 0, { skip: "" });
      b.beam([-0.16, -0.1, 0.3], [-0.14, 1.1, 0.05], 0.045, PAINT.timber);
    });
  });
  hives.forEach((h, i) => b.on(h.x, h.z, h.yaw, () => hive(b, i)));
  b.on(scarecrow.x, scarecrow.z, scarecrow.yaw, () => scare(b));
  b.on(wheelbarrow.x, wheelbarrow.z, wheelbarrow.yaw, () => barrow(b));
  lunch(b);
}
