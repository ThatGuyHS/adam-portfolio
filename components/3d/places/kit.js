import { TRAILS } from "@constants/places";
import { terrainHeight } from "@lib/3d/terrain";

// The shared box of building parts: windows with muntins, doors, boarded
// houses with white corners, boats, fences, flags. Every part takes a Builder
// first and draws in its current frame. Parts that go on a wall have the wall
// at z = 0 and face +z; parts that stand have their foot at y = 0.

export const PAINT = {
  falu: "#a9402f",
  faluDark: "#8c3426",
  ochre: "#e9b95c",
  white: "#f6f0e2",
  cream: "#eadfc6",
  tile: "#b9614a",
  slate: "#5f6067",
  tar: "#54433a",
  timber: "#a87a4d",
  timberDark: "#74502f",
  driftwood: "#ab9478",
  birch: "#d9c9a6",
  birchBark: "#efe9dc",
  birchMark: "#4a4540",
  stone: "#a9a79c",
  stoneDark: "#86857d",
  moss: "#7f9a4e",
  iron: "#474b53",
  door: "#47787a",
  doorBlue: "#4a6f96",
  glass: "#5f7d88",
  straw: "#e2c270",
  sack: "#d2bb8c",
  rope: "#d3c199",
  flagBlue: "#1a6aa8",
  flagYellow: "#fecb1c",
  leaf: "#6f9a48",
  leafDark: "#557d3e",
};

/** Floor height for a box site on sloping ground, and how deep its stone foot
 *  has to reach to stay in the ground all the way round. */
export function footing({ x, z, yaw, w, d }, clearance = 0.14) {
  let top = -Infinity;
  let bottom = Infinity;
  for (const u of [-0.5, 0, 0.5]) {
    for (const v of [-0.5, 0, 0.5]) {
      const [lx, lz] = [u * w, v * d];
      const y = terrainHeight(
        x + lx * Math.cos(yaw) + lz * Math.sin(yaw),
        z - lx * Math.sin(yaw) + lz * Math.cos(yaw)
      );
      top = Math.max(top, y);
      bottom = Math.min(bottom, y);
    }
  }
  return { floor: top + clearance, drop: top - bottom + clearance + 0.5 };
}

const LIT = { low: "#ffdd9c", high: "#f5ab58" };
const LAMP = "#ffe3a0";

/** Flat board from one point to another. */
export function plank(b, from, to, width, color, thick = 0.07) {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const length = Math.hypot(dx, dy, dz);
  b.at(
    [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2],
    [-Math.asin(dy / length), Math.atan2(dx, dz), 0],
    () => b.box([width, thick, length], color, [0, -thick, 0], 0, { skip: "b" })
  );
}

// --- on walls ----------------------------------------------------------------

/** Window, measured from its middle. */
export function window(b, { w = 0.85, h = 1.05, cols = 2, rows = 2, lit = true, trim = PAINT.white, sill = true, lintel = true, shutters = null, flowers = null } = {}) {
  const x = w / 2;
  const y = h / 2;
  const pane = () =>
    b.quad([-x, -y, 0.03], [x, -y, 0.03], [x, y, 0.03], [-x, y, 0.03],
      b.shade(lit ? LIT.low : PAINT.glass, 0.03),
      b.shade(lit ? LIT.high : "#8fb0ba", 0.03));
  if (lit) b.as("glow", pane);
  else pane();

  const t = 0.1;
  b.box([w + t * 2, t, 0.1], trim, [0, y, 0.05], 0, { skip: "k" });
  b.box([w + t * 2, t, 0.1], trim, [0, -y - t, 0.05], 0, { skip: "k" });
  for (const s of [-1, 1]) b.box([t, h, 0.1], trim, [s * (x + t / 2), -y, 0.05], 0, { skip: "kbt" });
  for (let i = 1; i < cols; i++) {
    b.box([0.055, h, 0.05], trim, [-x + (w * i) / cols, -y, 0.05], 0, { skip: "kbt" });
  }
  for (let i = 1; i < rows; i++) {
    b.box([w, 0.055, 0.05], trim, [0, -y + (h * i) / rows - 0.027, 0.05], 0, { skip: "klr" });
  }
  if (lintel) b.box([w + 0.36, 0.09, 0.18], trim, [0, y + t, 0.07], 0, { skip: "k" });
  if (sill) b.box([w + 0.3, 0.07, 0.2], trim, [0, -y - t - 0.05, 0.08], 0, { skip: "k" });
  if (shutters) {
    for (const s of [-1, 1]) {
      b.box([w * 0.46, h + 0.1, 0.06], shutters, [s * (x + t + w * 0.24), -y - 0.05, 0.05], 0, { skip: "k" });
    }
  }
  if (flowers) {
    b.box([w + 0.1, 0.2, 0.24], PAINT.timberDark, [0, -y - t - 0.24, 0.16], 0, { skip: "k" });
    const n = Math.round(w / 0.2);
    for (let i = 0; i < n; i++) {
      const fx = -x + ((i + 0.5) * w) / n;
      b.ball([0.11, 0.1, 0.1], PAINT.leaf, [fx, -y - t - 0.01, 0.17], i);
      b.ball(0.075, flowers[i % flowers.length], [fx + 0.03, -y - t + 0.08, 0.2], i * 2);
    }
  }
}

/** Door with its frame; the foot of the wall is y = 0. */
export function door(b, { w = 0.95, h = 2, color = PAINT.door, trim = PAINT.white, lit = true, steps = 0, stone = PAINT.stone } = {}) {
  b.box([w, h, 0.08], color, [0, 0, 0.03], 0, { skip: "kb" });
  for (const s of [-1, 1]) b.box([0.14, h + 0.14, 0.14], trim, [s * (w / 2 + 0.07), 0, 0.05], 0, { skip: "kb" });
  b.box([w + 0.28, 0.14, 0.14], trim, [0, h, 0.05], 0, { skip: "k" });
  b.box([w + 0.5, 0.08, 0.24], trim, [0, h + 0.14, 0.08], 0, { skip: "k" });
  const pw = w * 0.62;
  const pane = () =>
    b.quad([-pw / 2, h * 0.58, 0.085], [pw / 2, h * 0.58, 0.085], [pw / 2, h * 0.88, 0.085], [-pw / 2, h * 0.88, 0.085],
      b.shade(lit ? LIT.low : PAINT.glass, 0.02), b.shade(lit ? LIT.high : PAINT.glass, 0.02));
  if (lit) b.as("glow", pane);
  else pane();
  b.box([0.05, h * 0.3, 0.03], trim, [0, h * 0.58, 0.09], 0, { skip: "kbt" });
  b.box([pw, h * 0.34, 0.03], color, [0, h * 0.13, 0.08], 0, { skip: "k" });
  b.box([0.06, 0.12, 0.08], PAINT.iron, [w * 0.38, h * 0.47, 0.09], 0, { skip: "k" });
  for (let i = 0; i < steps; i++) {
    b.box([w + 0.7 - i * 0.05, 0.2 + 0.25, 0.34 * (steps - i)], stone, [0, -0.2 * i - 0.45, 0.17 * (steps - i) + 0.05], 0, { skip: "k" });
  }
}

/** Boarded wall `width` wide, as tall as `heightAt(x)` says. `open` leaves a
 *  hole [from, to, height] in it. */
export function boards(b, width, heightAt, color, { step = 0.46, open } = {}) {
  const n = Math.max(2, Math.round(width / step / 2) * 2);
  for (let i = 0; i < n; i++) {
    const x0 = -width / 2 + (width * i) / n;
    const x1 = -width / 2 + (width * (i + 1)) / n;
    const c = b.shade(color, 0.055);
    const foot = open && x1 > open[0] + 0.01 && x0 < open[1] - 0.01 ? open[2] : 0;
    b.quad([x0, foot, 0], [x1, foot, 0], [x1, heightAt(x1), 0], [x0, heightAt(x0), 0], foot ? c : c.map((v) => v * 0.86), c);
  }
}

// --- houses ------------------------------------------------------------------

/** Gable roof with its ridge along x. y = 0 is the top of the walls. */
export function gableRoof(b, { length, span, rise, overhang = 0.42, gable = 0.34, color = PAINT.tile, trim = PAINT.white, rows = 5 }) {
  const eaveZ = span / 2 + overhang;
  const eaveY = (-overhang * rise) / (span / 2);
  const x = length / 2 + gable;
  const run = Math.hypot(rise - eaveY, eaveZ);
  const up = eaveZ / run;
  const out = (rise - eaveY) / run;
  const lift = 0.075;
  const thick = 0.16;

  for (const yaw of [0, Math.PI]) {
    b.at([0, 0, 0], yaw, () => {
      for (let i = 0; i < rows; i++) {
        const t0 = i / rows;
        const t1 = (i + 1) / rows;
        const [y0, z0] = [eaveY + (rise - eaveY) * t0, eaveZ * (1 - t0)];
        const [y1, z1] = [eaveY + (rise - eaveY) * t1, eaveZ * (1 - t1)];
        const low = [y0 + up * lift, z0 + out * lift];
        const c = b.shade(color, 0.06);
        b.quad([-x, low[0], low[1]], [x, low[0], low[1]], [x, y1, z1], [-x, y1, z1], c);
        b.quad([-x, y0, z0], [x, y0, z0], [x, low[0], low[1]], [-x, low[0], low[1]], c.map((v) => v * 0.72));
      }
      b.quad([x, eaveY - thick, eaveZ], [-x, eaveY - thick, eaveZ], [-x, rise - thick, 0], [x, rise - thick, 0], b.shade(PAINT.timberDark));
      b.box([x * 2, thick, 0.08], trim, [0, eaveY - thick, eaveZ - 0.03], 0, { skip: "bk" });
      for (const s of [-1, 1]) {
        b.slab(
          [[-eaveZ - 0.05, eaveY - thick - 0.06], [0, rise - thick - 0.06], [0, rise + 0.12], [-eaveZ - 0.05, eaveY + 0.12]],
          0.09, trim, [s * (x + 0.02), 0, 0], Math.PI / 2
        );
      }
    });
  }
  // Ridge cap, its edges resting on both slopes.
  const sit = (0.15 * rise) / (span / 2);
  b.box([x * 2 + 0.06, sit + 0.1, 0.3], color, [0, rise - sit - 0.01, 0], 0, { skip: "b", taper: 0.97 });
}

/**
 * A boarded house with its ridge along x and its long front facing +z. The
 * floor is y = 0; the stone foot reaches `drop` below it for sloping ground.
 */
export function house(b, { w, d, h, rise, wall = PAINT.falu, trim = PAINT.white, roof = PAINT.tile, plinth = PAINT.stoneDark, drop = 0.9, rows = 5, overhang, gable, step, corner = 0.24, open }) {
  b.box([w + 0.18, drop + 0.1, d + 0.18], plinth, [0, -drop, 0], 0, { skip: "b" });
  const peak = (u) => h + rise * (1 - Math.abs(u) / (d / 2));
  b.at([0, 0, d / 2], 0, () => boards(b, w, () => h, wall, { step, open }));
  b.at([0, 0, -d / 2], Math.PI, () => boards(b, w, () => h, wall, { step }));
  b.at([w / 2, 0, 0], Math.PI / 2, () => boards(b, d, peak, wall, { step }));
  b.at([-w / 2, 0, 0], -Math.PI / 2, () => boards(b, d, peak, wall, { step }));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box([corner, h - 0.14, corner], trim, [sx * (w / 2 - corner / 2 + 0.05), 0.02, sz * (d / 2 - corner / 2 + 0.05)], 0, { skip: "bt" });
    }
  }
  b.at([0, h, 0], 0, () => gableRoof(b, { length: w, span: d, rise, color: roof, trim, rows, overhang, gable }));
}

const SIDES = { front: 0, right: Math.PI / 2, back: Math.PI, left: -Math.PI / 2 };

/** Put something on a wall of a house of that size: `u` along, `y` up. */
export function onWall(b, { w, d }, side, u, y, draw) {
  const yaw = SIDES[side];
  const out = side === "front" || side === "back" ? d / 2 : w / 2;
  b.at([0, 0, 0], yaw, () => b.at([u, y, out], 0, draw));
}

/** Chimney from `y` up through a roof; the smoke rises from its top. */
export function chimney(b, position, { h = 1.5, w = 0.62, color = "#b0705a", smoke = true } = {}) {
  b.at(position, 0, () => {
    b.box([w, h, w], color, [0, 0, 0], 0, { skip: "bt" });
    b.box([w + 0.16, 0.16, w + 0.16], PAINT.stoneDark, [0, h, 0], 0, { skip: "" });
    b.box([w * 0.6, 0.06, w * 0.6], "#2f2a28", [0, h + 0.14, 0]);
    if (smoke) smokeFrom(b, [0, h + 0.2, 0]);
  });
}

export function smokeFrom(b, position, { puffs = 7, size = 0.42, color = "#fbf1e6" } = {}) {
  for (let i = 0; i < puffs; i++) {
    b.puffAt(position, i / puffs + b.rand() * 0.06, size * (0.8 + b.rand() * 0.5), color);
  }
}

/** Small roofed porch in front of a door, on a wall. */
export function porch(b, { w = 2, d = 1.3, h = 2.3, rise = 0.8, roof = PAINT.tile, trim = PAINT.white, drop = 0.9 } = {}) {
  b.box([w, drop + 0.02, d], PAINT.stone, [0, -drop, d / 2], 0, { skip: "bk" });
  b.box([w * 0.62, 0.3 + drop * 0.5, 0.45], PAINT.stone, [0, -0.25 - drop * 0.5, d + 0.2], 0, { skip: "bk" });
  for (const s of [-1, 1]) {
    b.box([0.13, h, 0.13], trim, [s * (w / 2 - 0.1), 0, d - 0.1], 0, { skip: "bt" });
    b.box([0.07, 0.08, d - 0.1], trim, [s * (w / 2 - 0.1), 0.85, d / 2], 0, { skip: "" });
    for (let i = 1; i < 4; i++) b.box([0.05, 0.85, 0.05], trim, [s * (w / 2 - 0.1), 0, (d * i) / 4 - 0.05], 0, { skip: "bt" });
  }
  b.box([w, 0.16, 0.12], trim, [0, h - 0.16, d - 0.1], 0, { skip: "" });
  b.at([0, h, d / 2 - 0.1], Math.PI / 2, () =>
    gableRoof(b, { length: d, span: w, rise, color: roof, trim, rows: 3, overhang: 0.18, gable: 0.14 })
  );
  b.at([0, h, d - 0.1], 0, () =>
    b.tri([-w / 2, 0, 0], [w / 2, 0, 0], [0, rise, 0], b.shade(trim))
  );
}

/** Little roof on brackets over a door. */
export function hood(b, { w = 1.7, d = 0.85, y = 2.35, rise = 0.5, roof = PAINT.tile, trim = PAINT.white } = {}) {
  b.at([0, y, d / 2], Math.PI / 2, () => gableRoof(b, { length: d, span: w, rise, color: roof, trim, rows: 2, overhang: 0.14, gable: 0.06 }));
  b.at([0, y, d], 0, () => b.tri([-w / 2, 0, 0], [w / 2, 0, 0], [0, rise, 0], b.shade(trim)));
  for (const s of [-1, 1]) {
    b.beam([s * (w / 2 - 0.08), y - 0.06, 0], [s * (w / 2 - 0.08), y - 0.06, d], 0.1, trim);
    b.beam([s * (w / 2 - 0.08), y - 0.62, 0.02], [s * (w / 2 - 0.08), y - 0.1, d * 0.72], 0.08, trim);
  }
}

/** Grass growing on a turf roof of a house of that size. */
export function turf(b, { w, d, h, rise }, count = 46) {
  for (let i = 0; i < count; i++) {
    const side = b.rand() < 0.5 ? -1 : 1;
    const t = b.rand() * 1.1;
    const z = side * (d / 2) * t;
    const tall = 0.14 + b.rand() * 0.22;
    b.at([(b.rand() - 0.5) * (w + 0.4), h + rise * (1 - t) + 0.02, z], [(b.rand() - 0.5) * 0.5, b.rand() * 6, (b.rand() - 0.5) * 0.5], () => {
      b.tube(0.1, 0, tall, b.rand() < 0.5 ? PAINT.leaf : "#9db55c", [0, 0, 0], 0, { sides: 3 });
      if (b.rand() < 0.16) b.ball(0.06, b.rand() < 0.5 ? "#f4e3a0" : "#f4f0e4", [0.03, tall, 0]);
    });
  }
}

/**
 * Round lighthouse: `bands` are painted from the ground up, `h` is the height
 * of the shaft. Returns how high the lamp hangs.
 */
export function lightTower(b, { h, r0, r1, bands, accent = PAINT.falu, base = PAINT.stoneDark }) {
  const sides = { sides: 14 };
  const radius = (y) => r0 + ((r1 - r0) * y) / h;
  b.tube(r0 * 1.42, r0 * 1.3, 1.2, base, [0, -0.7, 0], 0, { ...sides, topColor: PAINT.stone });
  const rings = Math.max(bands.length, 6);
  for (let i = 0; i < rings; i++) {
    const [y0, y1] = [(h * i) / rings, (h * (i + 1)) / rings];
    b.tube(radius(y0), radius(y1), y1 - y0, bands[Math.floor((i * bands.length) / rings)], [0, 0.5 + y0, 0], 0, { ...sides, top: false });
  }
  const y = h + 0.5;
  const g = r1 * 1.6; // gallery
  b.tube(r1, g * 0.95, 0.34, accent, [0, y - 0.3, 0], 0, { ...sides, bottom: true });
  b.tube(g, g, 0.11, accent, [0, y, 0], 0, { ...sides, bottom: true });
  for (let i = 0; i < 14; i++) {
    const [a0, a1] = [(i / 14) * Math.PI * 2, ((i + 1) / 14) * Math.PI * 2];
    const p = (a, up) => [Math.sin(a) * (g - 0.07), y + up, Math.cos(a) * (g - 0.07)];
    b.beam(p(a0, 0.1), p(a0, 0.95), 0.05, PAINT.white, { caps: false });
    for (const up of [0.52, 0.95]) b.beam(p(a0, up), p(a1, up), 0.05, PAINT.white, { caps: false });
  }
  const r = r1 * 0.94;
  const glass = r1 * 1.15;
  b.tube(r, r, 0.45, accent, [0, y + 0.1, 0], 0, sides);
  b.as("glow", () =>
    b.moving(() => [0, 0, 0, 0, 1.1, 0.1], () => b.tube(r * 0.8, r * 0.8, glass, "#ffdf95", [0, y + 0.55, 0], 0, sides))
  );
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.beam([Math.sin(a) * r * 0.93, y + 0.5, Math.cos(a) * r * 0.93], [Math.sin(a) * r * 0.93, y + 0.6 + glass, Math.cos(a) * r * 0.93], 0.07, accent, { caps: false });
  }
  const top = y + 0.52 + glass;
  b.tube(r * 1.25, r * 0.82, 0.45, accent, [0, top, 0], 0, { ...sides, bottom: true, top: false });
  b.tube(r * 0.82, r * 0.13, 0.45, accent, [0, top + 0.45, 0], 0, sides);
  b.ball(0.18, "#e9bd4e", [0, top + 1, 0]);
  b.tube(0.03, 0.02, 0.9, PAINT.iron, [0, top + 1.1, 0], 0, { sides: 4 });
  return { lamp: y + 0.55 + glass / 2, radiusAt: (up) => radius(up - 0.5) };
}

/** Something on the side of a round tower, `a` round from +z and `y` up. */
export function onTower(b, { radiusAt }, a, y, draw) {
  const r = radiusAt(y) * 0.975;
  b.at([Math.sin(a) * r, y, Math.cos(a) * r], [-0.07, a, 0], draw);
}

/** Line of small flags between two points. */
export function bunting(b, from, to, { sag = 0.45, colors = ["#d2604c", PAINT.white, "#e9b95c", "#5b8fa8"] } = {}) {
  const n = 8;
  rope(b, from, to, { sag, n, size: 0.03 });
  const length = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const count = Math.round(length / 0.42);
  const yaw = Math.atan2(-(to[2] - from[2]), to[0] - from[0]);
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const p = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t];
    b.as("sway", () =>
      b.at(p, yaw, () =>
        b.moving((x, y) => [0, 0, -0.34 * y, i * 0.8, 3.1], () =>
          b.tri([-0.13, 0, 0], [0.02, -0.34, 0], [0.13, 0, 0], b.shade(colors[i % colors.length], 0.02))
        )
      )
    );
  }
}

// --- light -------------------------------------------------------------------

/** Lantern, hanging from y = 0. */
export function lantern(b, position = [0, 0, 0], size = 1) {
  b.at(position, 0, () => {
    const s = size;
    b.tube(0.2 * s, 0.05 * s, 0.14 * s, PAINT.iron, [0, -0.14 * s, 0], 0, { sides: 4, spin: 0.5, bottom: true });
    b.box([0.24 * s, 0.05 * s, 0.24 * s], PAINT.iron, [0, -0.53 * s, 0], 0, { skip: "" });
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      b.box([0.03 * s, 0.34 * s, 0.03 * s], PAINT.iron, [x * 0.1 * s, -0.48 * s, z * 0.1 * s], 0, { skip: "bt" });
    }
    b.as("glow", () =>
      b.moving(() => [0, 0, 0, b.glowPhase ?? 0, 3.1, 0.06], () =>
        b.box([0.18 * s, 0.33 * s, 0.18 * s], LAMP, [0, -0.475 * s, 0], 0, { skip: "b", taper: 0.85 })
      )
    );
  });
}

/** Lantern on a wooden post with an arm towards +z. */
export function lampPost(b, { h = 2.5, color = PAINT.timberDark } = {}) {
  b.box([0.15, h + 0.5, 0.15], color, [0, -0.5, 0], 0, { skip: "b", taper: 0.85 });
  b.beam([0, h - 0.12, -0.1], [0, h - 0.06, 0.55], 0.09, color);
  b.beam([0, h - 0.55, 0.02], [0, h - 0.12, 0.35], 0.07, color);
  lantern(b, [0, h - 0.12, 0.45]);
}

/** Flames over a bed of embers; grows from y = 0. */
export function fire(b, size = 1) {
  b.as("glow", () => {
    const tongues = [[0, 0, 0.26, 1, "#ff9a3c"], [0.14, 0.08, 0.17, 0.72, "#ffb648"], [-0.13, 0.09, 0.16, 0.62, "#ff8430"], [0.02, -0.14, 0.17, 0.66, "#ffc65a"], [0, 0.02, 0.13, 0.55, "#ffe9a6"]];
    tongues.forEach(([x, z, r, h, color], i) => {
      b.at([x * size, 0, z * size], i, () =>
        b.moving(
          (px, py) => [0.09 * size * (py / size) ** 2, 0.1 * (py / size), 0.07 * size * (py / size) ** 2, i * 2.1, 6.5 + i, 0.09],
          () => {
            b.tube(r * 0.55 * size, r * size, h * 0.3 * size, color, [0, 0, 0], 0, { sides: 5, top: false });
            b.tube(r * size, 0, h * 0.7 * size, color, [0, h * 0.3 * size, 0], 0, { sides: 5 });
          }
        )
      );
    });
  });
}

// --- cloth -------------------------------------------------------------------

/** Cloth hanging from a pole at x = 0, blown towards +x. `paint(u, v)` picks
 *  the colour of a cell from its middle, both 0..1. */
export function cloth(b, { w, h, columns, rows, paint, amount = 0.16, speed = 4.2 }) {
  const wave = (x, y) => {
    const k = Math.min(1, Math.max(0, x / w));
    return [0, 0.03 * k, amount * k * (0.4 + 0.6 * k), x * 2.4 + y * 0.5, speed];
  };
  b.as("sway", () =>
    b.moving(wave, () => {
      for (let i = 0; i < columns.length - 1; i++) {
        for (let j = 0; j < rows.length - 1; j++) {
          const [x0, x1] = [columns[i] * w, columns[i + 1] * w];
          const droop = (x) => -0.1 * h * (x / w) ** 2;
          const [y0, y1] = [-h + rows[j] * h, -h + rows[j + 1] * h];
          const c = b.shade(paint((columns[i] + columns[i + 1]) / 2, (rows[j] + rows[j + 1]) / 2), 0.02);
          b.quad([x0, y0 + droop(x0), 0], [x1, y0 + droop(x1), 0], [x1, y1 + droop(x1), 0], [x0, y1 + droop(x0), 0], c);
        }
      }
    })
  );
}

/** Swedish flag on a white pole with a gold ball. */
export function flagpole(b, { h = 8, w = 2.6, yaw = 0 } = {}) {
  b.tube(0.34, 0.28, 0.4, PAINT.stone, [0, -0.15, 0], 0, { sides: 7 });
  b.tube(0.085, 0.05, h, PAINT.white, [0, 0, 0], 0, { sides: 6 });
  b.ball(0.13, "#e9bd4e", [0, h + 0.08, 0]);
  const ratio = w * 0.625;
  b.at([0.06, h - 0.25, 0], yaw, () =>
    cloth(b, {
      w, h: ratio,
      columns: [0, 0.16, 0.3125, 0.4375, 0.58, 0.72, 0.86, 1],
      rows: [0, 0.4, 0.6, 1],
      paint: (u, v) => ((u > 0.3125 && u < 0.4375) || (v > 0.4 && v < 0.6) ? PAINT.flagYellow : PAINT.flagBlue),
    })
  );
  b.beam([0.1, 0.9, 0.02], [0.1, h - 0.3, 0.02], 0.02, PAINT.rope, { caps: false });
}

/** Washing line between two posts along x, with cloths on it. */
export function washingLine(b, { length = 3.4, h = 1.9, cloths }) {
  const sagAt = (t) => -0.22 * 4 * t * (1 - t);
  for (const s of [-1, 1]) {
    b.box([0.12, h + 0.45, 0.12], PAINT.driftwood, [(s * length) / 2, -0.4, 0], 0, { taper: 0.8 });
  }
  const n = 8;
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i / n, (i + 1) / n];
    b.beam([(t0 - 0.5) * length, h - 0.08 + sagAt(t0), 0], [(t1 - 0.5) * length, h - 0.08 + sagAt(t1), 0], 0.025, PAINT.rope, { caps: false });
  }
  const step = length / (cloths.length + 0.6);
  cloths.forEach(({ w = 0.62, h: drop = 0.95, colors }, i) => {
    const x = -length / 2 + step * (i + 0.8);
    const top = h - 0.08 + sagAt(x / length + 0.5);
    b.as("sway", () =>
      b.at([x, top, 0], 0, () =>
        b.moving((px, py) => [0, 0, 0.17 * (-py / drop) ** 1.4, px * 1.2 + i * 1.7 - py, 1.7], () => {
          const bands = 5;
          for (let j = 0; j < bands; j++) {
            const [y0, y1] = [(-drop * (j + 1)) / bands, (-drop * j) / bands];
            b.quad([-w / 2, y0, 0.02], [w / 2, y0, 0.02], [w / 2, y1, 0.02], [-w / 2, y1, 0.02], b.shade(colors[j % colors.length], 0.02));
          }
        })
      )
    );
  });
}

// --- fences and stones ---------------------------------------------------------

/** Split a polyline [[x, z], ...] into steps of about `gap`. */
export function walk(points, gap) {
  const out = [];
  points.slice(1).forEach(([bx, bz], i) => {
    const [ax, az] = points[i];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / gap));
    for (let k = i === 0 ? 0 : 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  });
  return out;
}

/** Roundpole fence: slanting rails laid between pairs of stakes, following the
 *  ground. Points are world positions. */
export function roundpoleFence(b, points, { h = 1.15, color = PAINT.driftwood } = {}) {
  const stakes = walk(points, 1.5);
  stakes.forEach(([x, z], i) => {
    const y = terrainHeight(x, z);
    const [nx, nz] = stakes[i + 1] ?? [2 * x - stakes[i - 1][0], 2 * z - stakes[i - 1][1]];
    const length = Math.hypot(nx - x, nz - z) || 1;
    const [sx, sz] = [(-(nz - z) / length) * 0.1, ((nx - x) / length) * 0.1];
    for (const s of [-1, 1]) {
      b.beam([x + sx * s, y - 0.25, z + sz * s], [x + sx * s * 0.7 + (b.rand() - 0.5) * 0.08, y + h + b.rand() * 0.18, z + sz * s * 0.7], 0.085, color, { end: 0.05 });
    }
    const [x2, z2] = stakes[Math.min(stakes.length - 1, i + 1)];
    if (i === stakes.length - 1) return;
    const y2 = terrainHeight(x2, z2);
    for (let k = 0; k < 4; k++) {
      const a = k * 0.24 + 0.02;
      b.beam(
        [x - (x2 - x) * 0.18, y + a, z - (z2 - z) * 0.18],
        [x2 + (x2 - x) * 0.1, y2 + a + 0.34 + b.rand() * 0.05, z2 + (z2 - z) * 0.1],
        0.08, color, { end: 0.06, caps: false }
      );
    }
  });
}

/** Stone steps laid into the trails wherever they climb the hill around a
 *  place, level on top and let into the slope at the back. */
export function hillSteps(b, [cx, cz], reach, { steep = 0.24 } = {}) {
  for (const trail of TRAILS) {
    const spots = walk(trail, 1.15);
    for (let i = 1; i < spots.length - 1; i++) {
      const [[x0, z0], [x, z], [x1, z1]] = [spots[i - 1], spots[i], spots[i + 1]];
      if (Math.hypot(x - cx, z - cz) > reach) continue;
      const climb = (terrainHeight(x1, z1) - terrainHeight(x0, z0)) / Math.hypot(x1 - x0, z1 - z0);
      if (Math.abs(climb) < steep) continue;
      // Local +z looks downhill.
      const yaw = Math.atan2(x1 - x0, z1 - z0) + (climb > 0 ? Math.PI : 0);
      // One broad stone or two that nearly meet, never quite in line.
      const wide = 1.3 + b.rand() * 0.9;
      const split = b.rand() < 0.45 ? 0.35 + b.rand() * 0.3 : 0;
      b.on(x + (b.rand() - 0.5) * 0.25, z + (b.rand() - 0.5) * 0.25, yaw + (b.rand() - 0.5) * 0.3, () => {
        for (const [from, to] of split ? [[0, split - 0.03], [split + 0.03, 1]] : [[0, 1]]) {
          b.box(
            [(to - from) * wide, 0.5, 0.5 + b.rand() * 0.22], b.rand() < 0.3 ? PAINT.stone : "#bdb09a",
            [((from + to) / 2 - 0.5) * wide, -0.42 + b.rand() * 0.04, (b.rand() - 0.5) * 0.1], (b.rand() - 0.5) * 0.14, { taper: 0.92 }
          );
        }
      });
    }
  }
}

/** Boulder half sunk into the ground. */
export function boulder(b, position, size, color = PAINT.stone, moss = false) {
  const [sx, sy, sz] = Array.isArray(size) ? size : [size, size * 0.72, size * 0.9];
  b.ball([sx, sy, sz], color, [position[0], position[1] + sy * 0.25, position[2]], b.rand() * 6, { rough: 0.16 });
  if (moss) b.ball([sx * 0.72, sy * 0.3, sz * 0.72], PAINT.moss, [position[0], position[1] + sy * 1.02, position[2]], b.rand() * 6, { rough: 0.2 });
}

// --- things lying about ----------------------------------------------------------

export function bench(b, { w = 1.8, color = PAINT.timber, leg = PAINT.timberDark, back = true } = {}) {
  for (const s of [-1, 1]) {
    b.box([0.12, 0.74, 0.5], leg, [s * (w / 2 - 0.22), -0.3, 0]);
    if (back) b.beam([s * (w / 2 - 0.22), 0.4, -0.2], [s * (w / 2 - 0.22), 0.95, -0.34], 0.1, leg);
  }
  for (let i = 0; i < 3; i++) b.box([w, 0.06, 0.16], color, [0, 0.44, -0.16 + i * 0.18], 0, { skip: "" });
  if (back) {
    b.box([w, 0.15, 0.05], color, [0, 0.58, -0.25], [-0.25, 0, 0], { skip: "" });
    b.box([w, 0.15, 0.05], color, [0, 0.79, -0.3], [-0.25, 0, 0], { skip: "" });
  }
}

export function barrel(b, position, { r = 0.36, h = 0.9, color = PAINT.timber } = {}) {
  b.at(position, b.rand() * 3, () => {
    b.tube(r * 0.82, r, h * 0.5, color, [0, 0, 0], 0, { sides: 9, top: false });
    b.tube(r, r * 0.82, h * 0.5, color, [0, h * 0.5, 0], 0, { sides: 9, topColor: PAINT.timberDark });
    for (const y of [0.16, 0.72]) b.tube(r * 1.01, r * 1.01, 0.07, PAINT.iron, [0, h * y, 0], 0, { sides: 9, top: false });
  });
}

export function crate(b, position, turn = 0, { s = 0.62, color = PAINT.timber } = {}) {
  b.at(position, turn, () => {
    b.box([s * 0.94, s * 0.94, s * 0.94], color, [0, 0.02, 0]);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      b.box([0.1, s, 0.1], PAINT.timberDark, [x * (s / 2 - 0.04), 0, z * (s / 2 - 0.04)]);
    }
    for (const y of [0, s - 0.1]) {
      for (const z of [-1, 1]) b.box([s, 0.1, 0.05], PAINT.timberDark, [0, y, z * (s / 2)], 0, { skip: "b" });
      for (const x of [-1, 1]) b.box([0.05, 0.1, s], PAINT.timberDark, [x * (s / 2), y, 0], 0, { skip: "b" });
    }
  });
}

export function sack(b, position, turn = 0, { s = 1, color = PAINT.sack } = {}) {
  b.at(position, turn, () => {
    b.tube(0.24 * s, 0.29 * s, 0.26 * s, color, [0, 0, 0], 0, { sides: 7, top: false });
    b.tube(0.29 * s, 0.13 * s, 0.26 * s, color, [0, 0.26 * s, 0], 0, { sides: 7 });
    b.tube(0.07 * s, 0.14 * s, 0.13 * s, color, [0, 0.5 * s, 0], 0, { sides: 6 });
  });
}

/** Spoked wheel in the xy plane, middle at the origin. */
export function wheel(b, r, { color = PAINT.timberDark, spokes = 8, width = 0.1 } = {}) {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    b.beam([Math.cos(a0) * r, Math.sin(a0) * r, 0], [Math.cos(a1) * r, Math.sin(a1) * r, 0], width, color, { caps: false });
  }
  for (let i = 0; i < spokes / 2; i++) {
    const a = (i / spokes) * Math.PI * 2;
    b.beam([-Math.cos(a) * r, -Math.sin(a) * r, 0], [Math.cos(a) * r, Math.sin(a) * r, 0], 0.055, color, { caps: false });
  }
  b.tube(0.1, 0.1, width * 2, PAINT.iron, [0, 0, -width], [Math.PI / 2, 0, 0], { sides: 6, bottom: true });
}

/** Two-wheeled cart resting on its shafts, which point to +z. */
export function cart(b, { load } = {}) {
  const tilt = 0.16;
  b.at([0, 0.62, 0], [tilt, 0, 0], () => {
    b.box([1.3, 0.08, 2], PAINT.timber, [0, 0, 0], 0, { skip: "" });
    for (const s of [-1, 1]) {
      b.box([0.06, 0.36, 2], PAINT.timber, [s * 0.65, 0.06, 0], 0, { skip: "" });
      b.beam([s * 0.45, 0, 0.8], [s * 0.38, 0, 2.6], 0.09, PAINT.timberDark);
    }
    b.box([1.3, 0.36, 0.06], PAINT.timber, [0, 0.06, -1], 0, { skip: "" });
    load?.(b);
  });
  for (const s of [-1, 1]) b.at([s * 0.78, 0.56, 0], Math.PI / 2, () => wheel(b, 0.54));
  b.beam([-0.78, 0.56, 0], [0.78, 0.56, 0], 0.09, PAINT.timberDark);
}

export function strawBale(b, position, turn = 0, { s = 1 } = {}) {
  b.at(position, turn, () => {
    b.box([1.1 * s, 0.5 * s, 0.6 * s], PAINT.straw, [0, 0, 0]);
    for (const x of [-0.28, 0.28]) b.box([0.05, 0.515 * s, 0.62 * s], PAINT.timber, [x * s, 0, 0]);
  });
}

/** Round bale lying on its side, its ends facing ±x. */
export function roundBale(b, position, turn = 0, { r = 0.72, w = 1.15 } = {}) {
  b.at(position, turn, () => {
    b.tube(r, r, w, PAINT.straw, [-w / 2, r * 0.94, 0], [0, 0, -Math.PI / 2], { sides: 11, bottom: true, topColor: "#cfa955" });
    b.tube(r * 0.6, r * 0.6, 0.02, "#d9b564", [w / 2, r * 0.94, 0], [0, 0, -Math.PI / 2], { sides: 9, topColor: "#dcb968" });
  });
}

/** Stack of firewood along x, cut ends facing ±z. */
export function woodpile(b, { w = 1.8, h = 0.9, d = 0.5 } = {}) {
  const r = 0.11;
  const cols = Math.floor(w / (r * 2));
  const layers = Math.floor(h / (r * 1.75));
  for (let j = 0; j < layers; j++) {
    for (let i = 0; i < cols - (j % 2); i++) {
      const x = -w / 2 + r + (i + (j % 2) * 0.5) * r * 2;
      b.tube(r, r, d * (0.9 + b.rand() * 0.15), i % 3 ? PAINT.timberDark : PAINT.birchMark, [x, r + j * r * 1.75, -d / 2], [Math.PI / 2, 0, 0], {
        sides: 6, bottom: true, topColor: "#dcb988",
      });
    }
  }
  for (const s of [-1, 1]) b.box([0.09, h + 0.35, 0.09], PAINT.timberDark, [s * (w / 2 + 0.06), -0.2, 0]);
}

// --- boats -------------------------------------------------------------------

/** Float whatever is drawn: it rides the water as one rigid thing. */
export function afloat(b, draw, { phase = 0, heave = 0.05, roll = 0.045, pitch = 0.018 } = {}) {
  b.as("sway", () =>
    b.moving((x, y, z) => [-y * roll * 0.5, heave + x * roll + z * pitch, 0, phase, 1.25], draw)
  );
}

/** Clinker-built hull, bow towards +z, keel at y = 0. `stern` is the width of
 *  a flat stern as a share of the beam; 0 is pointed at both ends. */
export function hull(b, { length = 3.8, beam = 1.35, depth = 0.6, color = PAINT.timber, inside = PAINT.timber, rim = PAINT.timberDark, stern = 0, strakes = 3, sheer = 0.28 } = {}) {
  const n = 9;
  const ring = (i, k = 1) => {
    const t = -1 + (2 * i) / (n - 1);
    const aft = t < 0 ? stern : 0;
    const width = (beam / 2) * k * (aft + (1 - aft) * (1 - Math.abs(t) ** 2.4) ** 0.75);
    const top = depth + sheer * t * t * (t > 0 ? 1 : 0.7);
    const keel = 0.34 * depth * Math.abs(t) ** 5 + (k < 1 ? 0.05 : 0);
    const z = (t * length * (k < 1 ? 0.96 : 1)) / 2;
    return Array.from({ length: strakes + 1 }, (_, s) => {
      const a = (s / strakes) * (Math.PI / 2);
      return [Math.sin(a) ** 0.8 * width, keel + (top - keel) * (1 - Math.cos(a)) ** 0.85, z];
    });
  };
  for (const side of [-1, 1]) {
    for (let s = 0; s < strakes; s++) {
      const outer = b.shade(color, 0.07);
      const inner = b.shade(inside, 0.05);
      for (let i = 0; i < n - 1; i++) {
        const quad = (k, c, flip) => {
          const m = (p) => [p[0] * side, p[1], p[2]];
          const [p0, p1] = [ring(i, k), ring(i + 1, k)];
          const q = [m(p0[s]), m(p1[s]), m(p1[s + 1]), m(p0[s + 1])];
          if ((side > 0) === flip) q.reverse();
          b.quad(q[0], q[1], q[2], q[3], c);
        };
        quad(1, outer, true);
        quad(0.9, inner.map((v) => v * 0.9), false);
      }
    }
    for (let i = 0; i < n - 1; i++) {
      const [p0, p1] = [ring(i)[strakes], ring(i + 1)[strakes]];
      b.beam([p0[0] * side * 0.98, p0[1], p0[2]], [p1[0] * side * 0.98, p1[1], p1[2]], 0.07, rim, { caps: false });
    }
  }
  if (stern > 0) {
    const edge = ring(0);
    for (let s = 0; s < strakes; s++) {
      const [a, c] = [edge[s], edge[s + 1]];
      b.quad([-c[0], c[1], c[2]], [-a[0], a[1], a[2]], [a[0], a[1], a[2]], [c[0], c[1], c[2]], b.shade(rim));
    }
  }
}

/** Open rowing boat with thwarts and oars shipped. */
export function rowboat(b, { color = PAINT.timber, inside = PAINT.timber, rim = PAINT.timberDark, oars = true, length = 3.8 } = {}) {
  hull(b, { length, color, inside, rim, stern: 0.45 });
  for (const z of [-0.95, 0.05, 0.95]) b.box([1.06 - Math.abs(z) * 0.16, 0.05, 0.28], inside, [0, 0.38, z], 0, { skip: "" });
  if (oars) {
    for (const s of [-1, 1]) {
      b.beam([s * 0.3, 0.52, 1.3], [s * 0.42, 0.56, -1.2], 0.05, PAINT.birch);
      b.box([0.15, 0.03, 0.5], PAINT.birch, [s * 0.43, 0.56, -1.4], 0, { skip: "" });
    }
  }
}

/** Rope between two points, sagging in the middle. */
export function rope(b, from, to, { sag = 0.2, size = 0.035, n = 6, color = PAINT.rope } = {}) {
  const p = (t) => [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t),
    from[2] + (to[2] - from[2]) * t,
  ];
  for (let i = 0; i < n; i++) b.beam(p(i / n), p((i + 1) / n), size, color, { caps: false });
}
