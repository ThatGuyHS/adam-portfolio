import { SITES } from "@constants/places";
import { terrainHeight } from "@lib/3d/terrain";
import { PAINT, cart, door, hillSteps, sack, window } from "@components/3d/places/kit";
import { millstone } from "@components/3d/places/spring";

// The mill on the hill: a boarded smock on a stone foot, tall enough to be the
// first thing you see to the north of the village.

const { mill, cart: wagon, sacks } = SITES.windmill;

const FOOT = 2.7;
const SHOULDER = 10.9;
const LEAN = Math.atan((1.55 * 0.924) / (SHOULDER - FOOT));

/** Middle of the shaft, in world coordinates, and its slight upward tilt. */
export const SAIL_HUB = {
  position: [mill.x, terrainHeight(mill.x, mill.z) + 11.75, mill.z + 3.5],
  tilt: -0.07,
};

const radius = (y) => 3.5 - (1.55 * (y - FOOT)) / (SHOULDER - FOOT);
const corner = (i, r, y) => {
  const a = ((i + 0.5) / 8) * Math.PI * 2;
  return [Math.sin(a) * r, y, Math.cos(a) * r];
};

/** Draw on one of the eight leaning sides; side 0 faces +z. */
function onSide(b, side, y, draw) {
  const a = (side / 8) * Math.PI * 2;
  const out = radius(y) * 0.924;
  b.at([Math.sin(a) * out, y, Math.cos(a) * out], [-LEAN, a, 0], draw);
}

function body(b) {
  // Stone foot in rough courses.
  const courses = 5;
  for (let c = 0; c < courses; c++) {
    const [y0, y1] = [-1 + (c * (FOOT + 1)) / courses, -1 + ((c + 1) * (FOOT + 1)) / courses];
    const r = (y) => 4.05 - 0.07 * (y + 1);
    for (let i = 0; i < 8; i++) {
      for (let k = 0; k < 3; k++) {
        const mix = (r0, y, t) => {
          const [p, q] = [corner(i, r0, y), corner(i + 1, r0, y)];
          return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t];
        };
        const shift = c % 2 ? 0.16 : 0;
        const [t0, t1] = [k === 0 ? 0 : k / 3 + shift, k === 2 ? 1 : (k + 1) / 3 + shift];
        b.quad(mix(r(y0), y0, t0), mix(r(y0), y0, t1), mix(r(y1), y1, t1), mix(r(y1), y1, t0), b.shade(c === 0 ? PAINT.stoneDark : PAINT.stone, 0.1));
      }
    }
  }

  // Boarded sides with white corners.
  const rows = 9;
  for (let j = 0; j < rows; j++) {
    const [y0, y1] = [FOOT + ((SHOULDER - FOOT) * j) / rows, FOOT + ((SHOULDER - FOOT) * (j + 1)) / rows];
    for (let i = 0; i < 8; i++) {
      const out = (p) => [p[0] * 1.012, p[1], p[2] * 1.012];
      const [p, q] = [out(corner(i, radius(y0), y0)), out(corner(i + 1, radius(y0), y0))];
      const c = b.shade(PAINT.falu, 0.05);
      b.quad(p, q, corner(i + 1, radius(y1), y1), corner(i, radius(y1), y1), c);
      b.quad(corner(i, radius(y0), y0), corner(i + 1, radius(y0), y0), q, p, c.map((v) => v * 0.5));
    }
  }
  for (let i = 0; i < 8; i++) b.beam(corner(i, radius(FOOT), FOOT), corner(i, radius(SHOULDER), SHOULDER), 0.26, PAINT.white, { caps: false, end: 0.2 });
}

function gallery(b) {
  const r = 5;
  for (let i = 0; i < 8; i++) {
    const [a0, a1, b0, b1] = [corner(i, 3.3, FOOT), corner(i + 1, 3.3, FOOT), corner(i, r, FOOT), corner(i + 1, r, FOOT)];
    const lower = (p) => [p[0], p[1] - 0.16, p[2]];
    b.quad(b0, b1, a1, a0, b.shade(PAINT.timber));
    b.quad(lower(b1), lower(b0), lower(a0), lower(a1), b.shade(PAINT.timberDark));
    b.quad(lower(b0), lower(b1), b1, b0, b.shade(PAINT.white));
    b.beam(corner(i, 3.9, FOOT - 1.5), corner(i, r - 0.35, FOOT - 0.12), 0.16, PAINT.timberDark, { caps: false });
    for (const h of [0.5, 1]) {
      b.beam(corner(i, r - 0.08, FOOT + h), corner(i + 1, r - 0.08, FOOT + h), 0.09, PAINT.white, { caps: false });
    }
    for (let k = 0; k < 3; k++) {
      const t = k / 3;
      const p = b0.map((v, n) => v + (b1[n] - v) * t);
      b.box([0.11, 1.05, 0.11], PAINT.white, [p[0] * 0.985, FOOT, p[2] * 0.985]);
    }
  }
}

function cap(b) {
  const at8 = { sides: 8, spin: 0.5 };
  b.tube(2.35, 2.35, 0.42, PAINT.white, [0, SHOULDER - 0.1, 0], 0, { ...at8, bottom: true });
  b.tube(2.5, 2.12, 0.95, PAINT.slate, [0, SHOULDER + 0.3, 0], 0, { ...at8, bottom: true, top: false });
  b.tube(2.12, 1.25, 0.95, PAINT.slate, [0, SHOULDER + 1.25, 0], 0, { ...at8, top: false });
  b.tube(1.25, 0.2, 0.62, PAINT.slate, [0, SHOULDER + 2.2, 0], 0, at8);
  b.tube(0.07, 0.05, 1.1, PAINT.iron, [0, SHOULDER + 2.7, 0], 0, { sides: 5 });
  b.ball(0.17, "#e9bd4e", [0, SHOULDER + 3.1, 0]);
  // Shaft housing at the front.
  b.box([1.3, 1.15, 1.5], PAINT.falu, [0, SHOULDER + 0.3, 2], 0, { skip: "" });
  b.at([0, SHOULDER + 1.45, 2.05], Math.PI / 2, () => {
    b.slab([[-0.95, -0.05], [0.95, -0.05], [0, 0.55]], 0, PAINT.slate);
  });
  b.box([1.5, 0.12, 1.7], PAINT.white, [0, SHOULDER + 1.43, 2.05], 0, { skip: "" });
  const [, hubY] = SAIL_HUB.position;
  const y = hubY - terrainHeight(mill.x, mill.z);
  b.beam([0, y + 0.1, 1.6], [0, y, 3.5], 0.5, PAINT.timberDark, { sides: 8 });
}

export default function windmill(b) {
  hillSteps(b, [mill.x, mill.z], 36);
  b.on(mill.x, mill.z, mill.yaw, () => {
    body(b);
    gallery(b);
    cap(b);
    b.at([0, 0.12, 3.74], [-0.065, 0, 0], () => door(b, { w: 1.15, h: 1.95, steps: 2 }));
    for (const s of [-1, 1]) {
      const a = (s * Math.PI) / 4;
      b.at([Math.sin(a) * 3.62, 1.35, Math.cos(a) * 3.62], [-0.065, a, 0], () => window(b, { w: 0.6, h: 0.7, lintel: false }));
    }
    onSide(b, 0, 4.1, () => b.at([0, -FOOT + 1.3, 0], 0, () => door(b, { w: 0.85, h: 1.8 })));
    onSide(b, 0, 6.9, () => window(b, { w: 0.8, h: 1 }));
    for (const side of [2, 6]) {
      onSide(b, side, 4.6, () => window(b, { w: 0.8, h: 1 }));
      onSide(b, side, 8.2, () => window(b, { w: 0.66, h: 0.8 }));
    }
    for (const side of [1, 7, 4]) onSide(b, side, 6.2, () => window(b, { w: 0.66, h: 0.85 }));
  });

  b.on(wagon.x, wagon.z, wagon.yaw, () =>
    cart(b, {
      load: () => {
        for (const [x, z, t] of [[-0.3, -0.55, 0], [0.32, -0.5, 1], [-0.3, 0.1, 2], [0.3, 0.15, 3], [0, 0.6, 4]]) sack(b, [x, 0.08, z], t, { s: 1.05 });
        b.at([0, 0.52, -0.2], [1.4, 0.4, 0], () => sack(b, [0, 0, 0], 0));
      },
    })
  );
  b.on(sacks.x, sacks.z, sacks.yaw, () => {
    sack(b, [-0.3, 0, 0], 0.3, { s: 1.15 });
    sack(b, [0.3, 0, -0.06], 1.3, { s: 1.1 });
    sack(b, [0.02, 0, 0.46], 2.2, { s: 1 });
    b.at([0.05, 0.6, 0], [0.2, 0.5, 1.45], () => sack(b, [0, -0.25, 0], 0, { s: 1 }));
  });
  b.on(6.1, -65.5, 0.15, () => b.at([0, 0.05, 0], [1.28, 0, 0], () => millstone(b, { r: 0.72, h: 0.22 })), 0);
}

/** The four sails around their hub, facing +z. */
export function sails(b) {
  const reach = 8.2;
  b.tube(0.42, 0.34, 0.5, PAINT.iron, [0, 0, -0.1], [Math.PI / 2, 0, 0], { sides: 8, bottom: true });
  for (let i = 0; i < 4; i++) {
    b.at([0, 0, 0.12], [0, 0, (i * Math.PI) / 2], () => {
      b.beam([0, 0, 0], [0, reach, 0], 0.3, PAINT.timberDark, { end: 0.14 });
      // The frame twists a little along its length, like a real one.
      const edge = (y) => [1.72 - 0.25 * (y / reach), -0.42 + 0.34 * (y / reach)];
      const from = 1.7;
      const n = 8;
      for (let k = 0; k <= n; k++) {
        const y = from + ((reach - 0.15 - from) * k) / n;
        const [w, z] = edge(y);
        b.beam([-0.28, y, 0.02], [w, y, z], 0.075, PAINT.timberDark, { caps: false });
        if (k === n) break;
        const y2 = from + ((reach - 0.15 - from) * (k + 1)) / n;
        const [w2, z2] = edge(y2);
        const c = b.shade(PAINT.cream, 0.05);
        const p = [[0.1, y, -0.04], [w - 0.06, y, z - 0.05], [w2 - 0.06, y2, z2 - 0.05], [0.1, y2, -0.04]];
        b.quad(p[0], p[1], p[2], p[3], c);
        b.quad(p[3], p[2], p[1], p[0], c.map((v) => v * 0.94));
      }
      for (const t of [0.5, 1]) {
        const [w0, z0] = edge(from);
        const [w1, z1] = edge(reach);
        b.beam([w0 * t, from, z0 * t], [w1 * t, reach - 0.15, z1 * t], 0.075, PAINT.timberDark, { caps: false });
      }
      b.quad([-0.3, from, 0.02], [0, from, 0], [0, reach - 0.15, 0], [-0.26, reach - 0.15, 0.02], b.shade(PAINT.white));
      b.quad([-0.26, reach - 0.15, 0.01], [0, reach - 0.15, -0.01], [0, from, -0.01], [-0.3, from, 0.01], b.shade(PAINT.white));
    });
  }
}
