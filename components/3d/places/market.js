import { STALLS, STREET } from "@constants/worldData";
import { terrainHeight } from "@lib/3d/terrain";
import {
  PAINT, barrel, bench, boulder, bunting, crate, fire, gableRoof, lampPost, lantern, rope, sack, smokeFrom,
} from "@components/3d/places/kit";
import { longTable } from "@components/3d/places/village";

// The market row and the square: stalls, lamps, the well, the fountain and the
// small things you can walk up to.

// --- stalls --------------------------------------------------------------------

const GOLD = "#e9bd4e";

/** What each stall has on its counter. Falls back to fruit for a new theme. */
const WARES = {
  // Robot mowers and magazines.
  guides: (b) => {
    for (const [x, c] of [[-1.15, "#5d6b62"], [-0.35, "#c9503e"]]) {
      b.at([x, 0, 0.05], 0.3, () => {
        b.box([0.42, 0.14, 0.56], c, [0, 0.03, 0], 0, { taper: 0.82 });
        b.box([0.2, 0.05, 0.24], "#33373c", [0, 0.17, -0.02]);
        for (const s of [-1, 1]) b.tube(0.1, 0.1, 0.06, "#33373c", [s * 0.21 - 0.03, 0.1, -0.16], [0, 0, -Math.PI / 2], { sides: 8, bottom: true });
      });
    }
    const covers = ["#5b8fa8", "#e9b95c", "#d2604c", "#8fb06a", PAINT.white];
    covers.forEach((c, i) => b.box([0.3, 0.4, 0.03], c, [0.25 + i * 0.26, 0.02, -0.12 + (i % 2) * 0.1], [-0.35, -0.1, 0], { skip: "" }));
    for (let i = 0; i < 5; i++) b.box([0.34, 0.035, 0.44], covers[(i + 2) % 5], [1.1, i * 0.037, 0.32], i * 0.1);
  },
  // Cups and a shield.
  esports: (b) => {
    for (const [x, s] of [[-1.1, 0.9], [-0.55, 1.25], [0, 0.9]]) {
      b.at([x, 0, 0], 0, () => {
        b.box([0.24 * s, 0.1 * s, 0.24 * s], "#5d4636", [0, 0, 0]);
        b.tube(0.05 * s, 0.04 * s, 0.14 * s, GOLD, [0, 0.1 * s, 0], 0, { sides: 7 });
        b.tube(0.07 * s, 0.2 * s, 0.26 * s, GOLD, [0, 0.24 * s, 0], 0, { sides: 9, topColor: "#b98c2e" });
        for (const e of [-1, 1]) b.beam([e * 0.17 * s, 0.44 * s, 0], [e * 0.1 * s, 0.28 * s, 0], 0.04 * s, GOLD);
      });
    }
    b.slab([[0, 0], [0.27, 0.24], [0.27, 0.56], [-0.27, 0.56], [-0.27, 0.24]], 0.06, "#5b8fa8", [0.72, 0.02, -0.1], [-0.25, 0, 0]);
    b.slab([[0, 0.08], [0.18, 0.27], [0.18, 0.48], [-0.18, 0.48], [-0.18, 0.27]], 0.08, PAINT.white, [0.72, 0.02, -0.1], [-0.25, 0, 0]);
    for (let i = 0; i < 3; i++) b.tube(0.09, 0.09, 0.025, [GOLD, "#c3c8ca", "#b98050"][i], [1.16 + (i % 2) * 0.16, 0.01, -0.05 + i * 0.17], 0, { sides: 9 });
  },
  // Cogs, a hammer and a slow cooker.
  tools: (b) => {
    const cog = (x, y, r, c) => b.at([x, y, 0], [-0.3, 0, 0], () => {
      b.tube(r, r, 0.08, c, [0, 0, -0.04], [Math.PI / 2, 0, 0], { sides: 10, bottom: true });
      for (let i = 0; i < 8; i++) b.at([0, 0, 0], [0, 0, (i * Math.PI) / 4], () => b.box([r * 0.36, r * 0.34, 0.08], c, [0, r * 0.92, 0], 0, { skip: "b" }));
      b.tube(r * 0.3, r * 0.3, 0.1, "#55453a", [0, 0, -0.05], [Math.PI / 2, 0, 0], { sides: 8, bottom: true });
    });
    cog(-1.15, 0.29, 0.22, "#c98a4a");
    cog(-0.68, 0.22, 0.15, "#8f979c");
    b.beam([-0.45, 0.05, 0.3], [0.12, 0.05, 0.38], 0.05, PAINT.timber);
    b.box([0.12, 0.14, 0.3], "#8f979c", [0.14, 0, 0.38]);
    b.at([0.62, 0, 0], 0, () => {
      b.tube(0.25, 0.3, 0.3, "#c9503e", [0, 0, 0], 0, { sides: 10 });
      b.tube(0.3, 0.08, 0.11, "#dfe7e6", [0, 0.3, 0], 0, { sides: 10 });
      b.ball(0.05, "#33373c", [0, 0.44, 0]);
    });
    b.box([0.34, 0.3, 0.24], "#5b6fae", [1.2, 0, 0.02]);
    for (const s of [-1, 1]) b.box([0.06, 0.07, 0.02], PAINT.white, [1.2 + s * 0.08, 0.14, 0.145], 0, { skip: "k" });
  },
  // Rolled maps, a globe and perfume bottles.
  directories: (b) => {
    for (let i = 0; i < 5; i++) b.beam([-1.3 + i * 0.12, 0.05 + (i % 2) * 0.1, -0.25], [-1.2 + i * 0.12, 0.05 + (i % 2) * 0.1, 0.4], 0.11, i % 2 ? PAINT.cream : "#e3cd9a", { sides: 6 });
    b.at([-0.28, 0, 0], 0, () => {
      b.tube(0.15, 0.12, 0.06, PAINT.timberDark, [0, 0, 0], 0, { sides: 8 });
      b.beam([0, 0.05, 0], [0, 0.14, 0], 0.05, GOLD);
      b.ball(0.2, "#6fa9bd", [0, 0.32, 0], 0.4);
      b.ball([0.1, 0.12, 0.09], PAINT.leaf, [0.11, 0.36, 0.1]);
      b.ball([0.08, 0.07, 0.08], PAINT.leaf, [-0.08, 0.26, 0.14]);
    });
    ["#e7a2b4", "#9cc7d4", "#e9b95c", "#c6b4d8", "#b5d0a0"].forEach((c, i) => {
      const [x, z] = [0.32 + i * 0.24, (i % 2) * 0.2 - 0.06];
      b.box([0.15, 0.2 + (i % 3) * 0.05, 0.11], c, [x, 0, z]);
      b.box([0.06, 0.08, 0.06], GOLD, [x, 0.2 + (i % 3) * 0.05, z]);
    });
  },
  // Paint pots, brushes and a small canvas.
  studio: (b) => {
    ["#c9503e", "#e9b95c", "#5b8fa8", "#8fb06a"].forEach((c, i) => {
      b.tube(0.13, 0.13, 0.22, "#d5d9d8", [-1.2 + i * 0.33, 0, (i % 2) * 0.22 - 0.05], 0, { sides: 9, topColor: c });
    });
    b.tube(0.1, 0.12, 0.2, PAINT.birch, [0.2, 0, 0.1], 0, { sides: 8 });
    for (let i = 0; i < 4; i++) {
      const [dx, dz] = [Math.sin(i * 1.8) * 0.12, Math.cos(i * 1.8) * 0.1];
      b.beam([0.2, 0.12, 0.1], [0.2 + dx, 0.46, 0.1 + dz], 0.03, PAINT.timber);
      b.ball([0.035, 0.06, 0.035], ["#c9503e", "#5b8fa8", GOLD, PAINT.white][i], [0.2 + dx, 0.5, 0.1 + dz]);
    }
    b.at([0.95, 0.02, -0.1], [-0.3, 0, 0], () => {
      b.box([0.82, 0.62, 0.05], PAINT.timber, [0, 0, 0], 0, { skip: "" });
      b.box([0.72, 0.52, 0.02], "#a9d0da", [0, 0.05, 0.03], 0, { skip: "k" });
      b.box([0.72, 0.18, 0.02], PAINT.leaf, [0, 0.05, 0.035], 0, { skip: "k" });
      b.slab([[-0.2, 0.2], [0.16, 0.2], [-0.02, 0.44]], 0.02, PAINT.white, [0.1, 0, 0.04]);
    });
  },
};

const AWNINGS = ["#c9503e", "#4f87a5", "#e0a63f", "#6f9a58", "#a8699c"];

function stall(b, { id }, index) {
  const color = AWNINGS[index % AWNINGS.length];
  const stripes = [color, PAINT.cream];
  // Boarded counter.
  const n = 8;
  for (let i = 0; i < n; i++) b.box([3.3 / n - 0.02, 1.25, 1.3], i % 2 ? PAINT.timber : "#9c7048", [-1.65 + ((i + 0.5) * 3.3) / n, -0.35, 0], 0, { skip: "bt" });
  b.box([3.65, 0.1, 1.65], PAINT.birch, [0, 0.9, 0], 0, { skip: "" });
  b.box([3.34, 0.44, 1.34], PAINT.timberDark, [0, -0.36, 0], 0, { skip: "bt" });
  for (const x of [-1.68, 1.68]) {
    b.box([0.12, 2.96, 0.12], PAINT.timberDark, [x, -0.4, 0.72]);
    b.box([0.12, 3.37, 0.12], PAINT.timberDark, [x, -0.4, -0.72]);
  }
  // Striped awning, higher at the back, with a scalloped edge.
  const count = 8;
  const half = 1.95;
  const [zb, yb, zf, yf] = [-0.95, 3.12, 1.35, 2.5];
  for (let i = 0; i < count; i++) {
    const [x0, x1] = [-half + (i * half * 2) / count, -half + ((i + 1) * half * 2) / count];
    const c = b.shade(stripes[i % 2], 0.03);
    b.quad([x0, yf, zf], [x1, yf, zf], [x1, yb, zb], [x0, yb, zb], c);
    b.quad([x1, yf - 0.02, zf], [x0, yf - 0.02, zf], [x0, yb - 0.02, zb], [x1, yb - 0.02, zb], c.map((v) => v * 0.7));
    b.as("sway", () =>
      b.moving((x, y) => [0, 0, 0.16 * Math.max(0, yf - y), index * 2 + x * 1.6, 2.5], () => {
        const mid = (x0 + x1) / 2;
        b.quad([x0, yf - 0.2, zf], [x1, yf - 0.2, zf], [x1, yf, zf], [x0, yf, zf], c);
        b.tri([x0, yf - 0.2, zf], [mid, yf - 0.38, zf], [x1, yf - 0.2, zf], c);
      })
    );
  }
  // Back wall with a shelf of small things.
  for (let i = 0; i < 6; i++) b.box([3.3, 0.17, 0.06], i % 2 ? PAINT.timber : "#9c7048", [0, 1.5 + i * 0.185, -0.74], 0, { skip: "" });
  // The side the river sees: a valance, a coil of rope and a sack on a peg.
  b.beam([-half, yb - 0.05, zb + 0.04], [half, yb - 0.05, zb + 0.04], 0.11, PAINT.timberDark);
  for (let i = 0; i < count; i++) {
    const [x0, x1] = [-half + (i * half * 2) / count, -half + ((i + 1) * half * 2) / count];
    const c = b.shade(stripes[i % 2], 0.03);
    b.as("sway", () =>
      b.moving((x, y) => [0, 0, 0.12 * Math.max(0, yb - y), index * 2 + x * 1.6, 2.5], () => {
        b.quad([x1, yb - 0.24, zb], [x0, yb - 0.24, zb], [x0, yb, zb], [x1, yb, zb], c);
        b.tri([x1, yb - 0.24, zb], [(x0 + x1) / 2, yb - 0.42, zb], [x0, yb - 0.24, zb], c);
      })
    );
  }
  for (let i = 0; i < 9; i++) {
    const [a0, a1] = [(i / 9) * Math.PI * 2, ((i + 1) / 9) * Math.PI * 2];
    b.beam([-0.95 + Math.sin(a0) * 0.23, 2 + Math.cos(a0) * 0.27, -0.82], [-0.95 + Math.sin(a1) * 0.23, 2 + Math.cos(a1) * 0.27, -0.82], 0.08, PAINT.rope, { caps: false });
  }
  for (const [x, c] of [[0.35, PAINT.cream], [0.8, color]]) {
    b.box([0.34, 0.5, 0.1], c, [x, 1.68, -0.84], 0, { skip: "", taper: 0.6 });
    b.box([0.06, 0.1, 0.12], PAINT.timberDark, [x, 2.18, -0.8], 0, { skip: "" });
  }
  b.box([3.1, 0.06, 0.3], PAINT.birch, [0, 1.85, -0.58], 0, { skip: "" });
  for (let i = 0; i < 7; i++) {
    const c = [color, PAINT.cream, "#8f979c", GOLD][(i + index) % 4];
    const x = -1.3 + i * 0.43;
    if (i % 2) b.box([0.22, 0.2 + (i % 3) * 0.05, 0.18], c, [x, 1.91, -0.58], i);
    else b.tube(0.1, 0.08, 0.26, c, [x, 1.91, -0.58], 0, { sides: 7 });
  }
  lantern(b, [1.45, 2.42, 0.9], 0.8);
  b.at([0, 1, 0.1], 0, () => (WARES[id] ?? fruit)(b));
  if (index % 2) {
    crate(b, [-2.1, 0, 0.5], 0.2, { s: 0.6 });
    for (let i = 0; i < 6; i++) b.ball(0.1, i % 2 ? "#d2604c" : "#a9b84f", [-2.25 + (i % 3) * 0.15, 0.64, 0.4 + Math.floor(i / 3) * 0.2]);
  } else {
    barrel(b, [2.1, 0, 0.35], { r: 0.3, h: 0.8 });
    sack(b, [2.05, 0, -0.35], 0.5, { s: 0.95 });
  }
}

function fruit(b) {
  for (let i = 0; i < 14; i++) b.ball(0.13, ["#d2604c", "#e9b95c", "#a9b84f"][i % 3], [-1.3 + (i % 7) * 0.42, 0.12, Math.floor(i / 7) * 0.3]);
}

// --- small things ------------------------------------------------------------------

export function well(b) {
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < 10; i++) {
      const a = ((i + (c % 2) * 0.5) / 10) * Math.PI * 2;
      b.at([Math.sin(a) * 0.86, c * 0.32 - 0.1, Math.cos(a) * 0.86], a, () =>
        b.box([0.62, 0.31, 0.32], b.rand() < 0.3 ? PAINT.stoneDark : PAINT.stone, [0, 0, 0])
      );
    }
  }
  b.tube(0.72, 0.72, 0.04, "#3d6f82", [0, 0.55, 0], 0, { sides: 10 });
  for (const s of [-1, 1]) b.box([0.15, 2.6, 0.15], PAINT.timberDark, [s * 0.98, 0, 0]);
  b.beam([-1.1, 1.75, 0], [1.28, 1.75, 0], 0.16, PAINT.timber, { sides: 7 });
  b.beam([1.28, 1.75, 0], [1.28, 1.45, 0.16], 0.06, PAINT.iron);
  b.beam([1.28, 1.45, 0.16], [1.5, 1.45, 0.16], 0.06, PAINT.iron);
  b.at([0, 2.55, 0], 0, () => gableRoof(b, { length: 2.1, span: 1.5, rise: 0.75, rows: 3, color: PAINT.slate, overhang: 0.22, gable: 0.15 }));
  for (const s of [-1, 1]) b.at([s * 0.98, 2.55, 0], (s * Math.PI) / 2, () => b.tri([-0.75, 0, 0], [0.75, 0, 0], [0, 0.72, 0], b.shade(PAINT.falu)));
  b.as("sway", () =>
    b.moving((x, y) => [0.05 * (1.7 - y), 0, 0.03 * (1.7 - y), 1, 1.4], () => {
      b.beam([0, 1.72, 0], [0, 1.32, 0], 0.035, PAINT.rope, { caps: false });
      b.tube(0.15, 0.19, 0.3, PAINT.timber, [0, 1, 0], 0, { sides: 8, topColor: "#5f8fa3" });
    })
  );
}

const WATER = "#8fcbd8";

/** Bronze salmon bent in a leap, tail down at the origin and nose towards +x. */
function salmon(b) {
  const bronze = "#6fa08c";
  const pale = "#a9c9b6";
  // Along the back: where the spine is, and half its height and width there.
  const spine = [
    [-0.34, 0.14, 0.05, 0.03], [-0.26, 0.4, 0.13, 0.07], [-0.1, 0.72, 0.22, 0.12],
    [0.14, 0.98, 0.25, 0.14], [0.42, 1.12, 0.2, 0.12], [0.64, 1.12, 0.1, 0.07], [0.74, 1.08, 0.02, 0.02],
  ];
  const ring = spine.map(([x, y, tall, wide], i) => {
    const [px, py] = spine[Math.max(0, i - 1)];
    const [nx, ny] = spine[Math.min(spine.length - 1, i + 1)];
    const len = Math.hypot(nx - px, ny - py);
    const [ux, uy] = [-(ny - py) / len, (nx - px) / len];
    return Array.from({ length: 6 }, (_, k) => {
      const a = (k / 6) * Math.PI * 2;
      return [x + ux * Math.cos(a) * tall, y + uy * Math.cos(a) * tall, Math.sin(a) * wide];
    });
  });
  for (let i = 1; i < ring.length; i++) {
    for (let k = 0; k < 6; k++) {
      const n = (k + 1) % 6;
      const belly = k === 2 || k === 3;
      b.quad(ring[i - 1][k], ring[i - 1][n], ring[i][n], ring[i][k], b.shade(belly ? pale : bronze));
    }
  }
  const fin = (outline) => b.slab(outline, 0.04, bronze, [0, 0, -0.02]);
  fin([[-0.3, 0.2], [-0.62, 0.06], [-0.44, -0.02], [-0.34, -0.14], [-0.26, 0.16]]);
  fin([[-0.06, 1.12], [-0.3, 1.2], [-0.24, 0.84]]);
  fin([[0.16, 0.78], [0.3, 0.9], [0.24, 0.56]]);
  for (const s of [-1, 1]) b.ball(0.035, "#2f3b38", [0.56, 1.16, s * 0.095]);
}

/** Stone basin with a leaping salmon. */
export function fountain(b) {
  const sides = { sides: 12 };
  b.tube(2.62, 2.5, 0.72, PAINT.stone, [0, -0.15, 0], 0, { ...sides, top: false });
  b.tube(2.7, 2.7, 0.16, "#bdb9ac", [0, 0.56, 0], 0, { ...sides, bottom: true });
  b.tube(2.28, 2.28, 0.04, "#62a9bd", [0, 0.7, 0], 0, { ...sides, topColor: "#74b9c9" });
  b.tube(0.72, 0.5, 1.15, PAINT.stoneDark, [0, 0.3, 0], 0, { sides: 8 });
  b.tube(0.5, 1.18, 0.3, PAINT.stone, [0, 1.42, 0], 0, { ...sides, topColor: "#74b9c9" });
  b.tube(0.28, 0.2, 0.5, PAINT.stoneDark, [0, 1.7, 0], 0, { sides: 7 });
  b.at([0, 2.1, 0], 0.5, () => {
    salmon(b);
  });
  // Water falling from the upper bowl, as thin arcs that shiver.
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    b.as("sway", () =>
      b.at([0, 0, 0], a, () =>
        b.moving((x, y, z) => [0.025 * (z - 1), 0.02, 0.05 * (z - 1), i * 1.9 + y * 4, 9], () => {
          let prev = [0, 1.7, 1.12];
          for (let k = 1; k <= 5; k++) {
            const t = k / 5;
            const next = [0, 1.7 + 0.16 * Math.sin(t * Math.PI) * (1 - t) - 0.98 * t * t, 1.12 + 0.72 * t];
            b.beam(prev, next, 0.09 - t * 0.02, k % 2 ? WATER : "#d9f0f2", { caps: false });
            prev = next;
          }
          for (let k = 0; k < 3; k++) b.ball([0.1, 0.05, 0.1], "#eaf7f6", [(k - 1) * 0.12, 0.74, 1.84 + (k % 2) * 0.06], k);
        })
      )
    );
  }
}

export function noticeBoard(b) {
  for (const s of [-1, 1]) b.box([0.16, 3.1, 0.16], PAINT.timberDark, [s * 1.18, -0.4, 0]);
  b.box([2.3, 1.45, 0.08], PAINT.timber, [0, 1, 0], 0, { skip: "" });
  for (const y of [0.94, 2.42]) b.box([2.45, 0.1, 0.14], PAINT.white, [0, y, 0], 0, { skip: "" });
  b.at([0, 2.62, 0], 0, () => gableRoof(b, { length: 2.5, span: 0.9, rise: 0.48, rows: 2, color: PAINT.tile, overhang: 0.18, gable: 0.16 }));
  lantern(b, [0, 2.64, 0.34], 0.7);
  const notes = [[-0.8, 2.3, 0.5, 0.62, PAINT.white], [-0.22, 2.34, 0.46, 0.44, "#f3dfa0"], [0.4, 2.3, 0.56, 0.7, PAINT.white], [0.9, 2.32, 0.34, 0.5, "#cfe3e2"], [-0.74, 1.58, 0.56, 0.42, "#f0c8b8"], [-0.14, 1.78, 0.44, 0.6, PAINT.white], [0.84, 1.66, 0.42, 0.52, "#f3dfa0"]];
  notes.forEach(([x, top, w, h, color], i) => {
    const front = (dx, y, width, tall, c) => b.quad([x + dx - width / 2, y - tall, 0.056], [x + dx + width / 2, y - tall, 0.056], [x + dx + width / 2, y, 0.05], [x + dx - width / 2, y, 0.05], b.shade(c, 0.02));
    b.as("sway", () =>
      b.moving((px, y) => [0, 0, 0.05 * Math.max(0, top - y) ** 1.5 + 0.0, i * 1.3 + px, 2.2], () => {
        front(0, top, w, h, color);
        for (let k = 0; k < 3; k++) b.quad([x - w * 0.34, top - 0.14 - k * 0.1, 0.06], [x + w * (0.34 - k * 0.1), top - 0.14 - k * 0.1, 0.06], [x + w * (0.34 - k * 0.1), top - 0.11 - k * 0.1, 0.06], [x - w * 0.34, top - 0.11 - k * 0.1, 0.06], b.shade("#8d8175", 0.02));
      })
    );
    b.ball(0.03, "#c9503e", [x, top - 0.04, 0.07]);
  });
}

/** Yellow letter box on a post, its flag up. */
export function mailbox(b) {
  const yellow = "#f2c12e";
  b.box([0.16, 1.5, 0.16], PAINT.timberDark, [0, -0.35, 0]);
  for (let i = 0; i < 4; i++) b.ball([0.2, 0.15, 0.18], i % 2 ? PAINT.stone : PAINT.stoneDark, [Math.sin(i * 1.7) * 0.24, 0.02, Math.cos(i * 1.7) * 0.24], i, { rough: 0.15 });
  b.box([0.66, 0.78, 0.5], yellow, [0, 1.1, 0], 0, { skip: "" });
  b.at([0, 1.88, 0], Math.PI / 2, () => b.slab([[-0.3, 0], [0.3, 0], [0.3, 0.05], [0, 0.22], [-0.3, 0.05]], 0.74, "#2f5f94"));
  b.box([0.46, 0.06, 0.03], "#3a3a3e", [0, 1.66, 0.25], 0, { skip: "k" });
  b.box([0.5, 0.05, 0.08], "#2f5f94", [0, 1.73, 0.27], 0, { skip: "k" });
  b.box([0.34, 0.22, 0.02], PAINT.white, [0, 1.28, 0.25], 0, { skip: "k" });
  b.slab([[-0.17, 0.22], [0, 0.1], [0.17, 0.22]], 0.02, "#dcd5c4", [0, 1.28, 0.265]);
  b.as("sway", () =>
    b.at([0.36, 1.45, 0], 0, () =>
      b.moving((x, y) => [0, 0, 0.05 * y, 0, 2.2], () => {
        b.box([0.05, 0.75, 0.05], PAINT.timberDark);
        b.box([0.04, 0.2, 0.34], "#c9503e", [0, 0.55, 0.16], 0, { skip: "" });
      })
    )
  );
}

export function campfire(b) {
  b.tube(0.85, 0.8, 0.1, "#6d6257", [0, -0.06, 0], 0, { sides: 9, topColor: "#4d4742" });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    boulder(b, [Math.sin(a) * 0.86, 0, Math.cos(a) * 0.86], [0.23, 0.19, 0.2], i % 2 ? PAINT.stone : PAINT.stoneDark);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.beam([Math.sin(a) * 0.45, 0.04, Math.cos(a) * 0.45], [-Math.sin(a) * 0.08, 0.44, -Math.cos(a) * 0.08], 0.11, PAINT.timberDark, { sides: 5 });
  }
  b.at([0, 0.1, 0], 0, () => fire(b, 0.85));
  smokeFrom(b, [0, 1, 0], { puffs: 4, size: 0.14 });
  // Logs to sit on, a coffee pot and a mug.
  for (const [a, w] of [[2.5, 1.7], [-2.2, 1.5]]) {
    b.at([Math.sin(a) * 1.9, 0, Math.cos(a) * 1.9], a, () => {
      b.beam([-w / 2, 0.2, 0], [w / 2, 0.2, 0], 0.42, PAINT.timberDark, { sides: 7 });
      for (const s of [-1, 1]) b.tube(0.17, 0.17, 0.02, PAINT.birch, [(s * w) / 2, 0.2, 0], [0, 0, (-s * Math.PI) / 2], { sides: 7 });
    });
  }
  b.at([0.95, 0.12, 0.62], 0.6, () => {
    b.tube(0.15, 0.1, 0.24, "#4f7f8a", [0, 0, 0], 0, { sides: 8 });
    b.beam([0.1, 0.1, 0], [0.24, 0.2, 0], 0.05, "#4f7f8a");
    b.ball(0.03, PAINT.iron, [0, 0.27, 0]);
  });
}

// --- the street -----------------------------------------------------------------

export function marketRow(b) {
  STALLS.forEach((item, i) => {
    const [x, z] = item.position;
    b.on(x, z, Math.PI, () => stall(b, item, i));
  });
  const tops = STREET.marketLamps.map(({ x, z }) => [x, terrainHeight(x, z) + 3.55, z]);
  STREET.marketLamps.forEach(({ x, z, yaw }) =>
    b.on(x, z, yaw, () => {
      lampPost(b, { h: 2.75 });
      b.box([0.1, 1.2, 0.1], PAINT.timberDark, [0, 2.5, 0]);
    })
  );
  for (let i = 1; i < tops.length; i++) bunting(b, tops[i - 1], tops[i]);
}

export function streetLamps(b, west) {
  for (const { x, z, yaw } of STREET.lamps) if (x < -5 === west) b.on(x, z, yaw, () => lampPost(b, { h: 2.6 }));
}

export function seats(b) {
  for (const { x, z, yaw, w } of STREET.benches) b.on(x, z, yaw, () => bench(b, { w }));
  for (const { x, z } of STREET.planters) {
    b.on(x, z, 0.3, () => {
      b.tube(0.53, 0.57, 0.6, PAINT.timber, [0, -0.15, 0], 0, { sides: 8, topColor: "#6b4f3a" });
      b.tube(0.58, 0.57, 0.2, PAINT.timberDark, [0, -0.1, 0], 0, { sides: 8, top: false });
      b.tube(0.56, 0.58, 0.07, PAINT.timberDark, [0, 0.4, 0], 0, { sides: 8, top: false });
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        const r = 0.13 * Math.sqrt(i);
        b.ball([0.15, 0.13, 0.15], PAINT.leaf, [Math.sin(a) * r, 0.5, Math.cos(a) * r], i);
        b.ball(0.09, ["#d4574a", "#f4ead0", "#e9b95c"][i % 3], [Math.sin(a) * r, 0.65 + (i % 2) * 0.07, Math.cos(a) * r], i);
      }
    });
  }
}

export function innGarden(b) {
  const { x, z, yaw } = STREET.innTable;
  b.on(x, z, yaw, () => longTable(b));
}
