// A tiny modelling kit. Every plant and stone in the country is a handful of
// cones, lumps and blades built with these calls into plain arrays, once, and
// then stamped out by the thousand (lib/3d/chunks.js).
//
// Each vertex carries a colour, how far the wind moves it (world units) and
// how much of its instance's tint it takes: a birch in October turns yellow
// but keeps its white trunk.

import * as THREE from "three";
import { lerp } from "@lib/3d/terrain";

const scratch = new THREE.Color();

/** Hex to linear rgb, as the shaders want it. */
export function rgb(hex) {
  scratch.set(hex);
  return [scratch.r, scratch.g, scratch.b];
}

export const blend = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_POINTS = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map((p) => p.map((v) => v / Math.hypot(1, PHI)));
const ICO_FACES = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];

/** The same ball with every facet cut in four. */
const FINE_BALL = (() => {
  const points = ICO_POINTS.map((p) => [...p]);
  const faces = [];
  const seen = new Map();
  const middle = (a, b) => {
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    if (!seen.has(key)) {
      const m = points[a].map((v, i) => v + points[b][i]);
      const length = Math.hypot(...m);
      seen.set(key, points.push(m.map((v) => v / length)) - 1);
    }
    return seen.get(key);
  };
  for (const [a, b, c] of ICO_FACES) {
    const ab = middle(a, b);
    const bc = middle(b, c);
    const ca = middle(c, a);
    faces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
  }
  return { points, faces };
})();
const COARSE_BALL = { points: ICO_POINTS, faces: ICO_FACES };

export class Shape {
  constructor() {
    this.points = [];
    this.colors = [];
    this.sway = [];
    this.tint = [];
    this.index = [];
  }

  get count() {
    return this.sway.length;
  }

  vertex(x, y, z, color, sway = 0, tint = 1) {
    this.points.push(x, y, z);
    this.colors.push(color[0], color[1], color[2]);
    this.sway.push(sway);
    this.tint.push(tint);
    return this.sway.length - 1;
  }

  face(a, b, c) {
    this.index.push(a, b, c);
  }

  /** A face wound so that it looks away from the given point. */
  faceFrom(a, b, c, ox, oy, oz) {
    const p = this.points;
    const ux = p[b * 3] - p[a * 3];
    const uy = p[b * 3 + 1] - p[a * 3 + 1];
    const uz = p[b * 3 + 2] - p[a * 3 + 2];
    const vx = p[c * 3] - p[a * 3];
    const vy = p[c * 3 + 1] - p[a * 3 + 1];
    const vz = p[c * 3 + 2] - p[a * 3 + 2];
    const out =
      (uy * vz - uz * vy) * (p[a * 3] - ox) +
      (uz * vx - ux * vz) * (p[a * 3 + 1] - oy) +
      (ux * vy - uy * vx) * (p[a * 3 + 2] - oz);
    if (out >= 0) this.index.push(a, b, c);
    else this.index.push(a, c, b);
  }

  /** A lump: leaves, a stone, an apple. Light on top, dark underneath. */
  ball({ at, r, top, bottom, fine = false, rough = 0.2, sway = 0, tint = 1, rand, flat = -2, moss = null }) {
    const { points, faces } = fine ? FINE_BALL : COARSE_BALL;
    const [rx, ry, rz] = Array.isArray(r) ? r : [r, r, r];
    const spin = rand() * 6.28;
    const cos = Math.cos(spin);
    const sin = Math.sin(spin);
    const base = this.count;
    for (const [x, y, z] of points) {
      const k = 1 + (rand() - 0.5) * rough;
      const py = Math.max(y, flat) * ry * k;
      const shade = Math.min(1, Math.max(0, y * 0.55 + 0.5 + (rand() - 0.5) * 0.16));
      this.vertex(
        at[0] + (x * cos - z * sin) * rx * k,
        at[1] + py,
        at[2] + (x * sin + z * cos) * rz * k,
        moss && y > 0.42 ? moss : blend(bottom, top, shade),
        sway,
        tint
      );
    }
    for (const [a, b, c] of faces) {
      this.faceFrom(base + a, base + b, base + c, at[0], at[1], at[2]);
    }
  }

  /** A flower spike: little petals in tiers round a stem, shrinking upwards. */
  spire(x, y, z, r, height, low, high, sway, { tiers = 4, tint = 1, turn = 0 } = {}) {
    for (let t = 0; t < tiers; t++) {
      const k = t / tiers;
      const foot = y + height * k;
      const reach = r * (1 - k * 0.72);
      const color = blend(low, high, k);
      const edge = blend(low, high, Math.min(1, k + 0.35));
      for (let p = 0; p < 3; p++) {
        const a = turn + p * 2.094 + t * 1.05;
        const cx = Math.cos(a);
        const cz = Math.sin(a);
        const a0 = this.vertex(x + cz * reach * 0.62, foot, z - cx * reach * 0.62, color, sway, tint);
        const a1 = this.vertex(x - cz * reach * 0.62, foot, z + cx * reach * 0.62, color, sway, tint);
        const tip = this.vertex(
          x + cx * reach, foot + (height / tiers) * 1.45, z + cz * reach, edge, sway * 1.1, tint
        );
        this.face(a0, tip, a1);
      }
    }
  }

  /** One storey of a spruce: a ragged cone, its rim lighter than its heart. */
  skirt({ y, rise, r, sides = 8, heart, rim, under, sway, rand, x = 0, z = 0 }) {
    const top = this.vertex(x, y + rise, z, heart, sway * 1.1);
    const spin = rand() * 6.28;
    const ring = [];
    for (let k = 0; k < sides; k++) {
      const a = spin + (k / sides) * Math.PI * 2;
      const reach = r * (k % 2 ? 0.78 : 1) * (0.9 + rand() * 0.2);
      ring.push(
        this.vertex(
          x + Math.cos(a) * reach,
          y - (k % 2 ? 0 : 0.16 * r) + rand() * 0.1,
          z + Math.sin(a) * reach,
          blend(rim, heart, k % 2 ? 0.45 : rand() * 0.15),
          sway
        )
      );
    }
    const core = under && this.vertex(x, y + rise * 0.3, z, under, sway);
    for (let k = 0; k < sides; k++) {
      const a = ring[k];
      const b = ring[(k + 1) % sides];
      this.faceFrom(top, a, b, x, y, z);
      if (under) this.faceFrom(core, a, b, x, y + rise, z);
    }
  }

  /** A tube through `points` of [x, y, z, radius]: trunks, stems, logs. It bends
   *  from its foot, unless it is `carried` by something that bends already. */
  tube(points, sides, low, high, { sway = 0, tint = 0, cap = false, carried = false } = {}) {
    let previous = null;
    points.forEach(([x, y, z, r], i) => {
      const t = i / (points.length - 1);
      const color = blend(low, high, t);
      const ring = [];
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * Math.PI * 2;
        ring.push(
          this.vertex(x + Math.cos(a) * r, y, z + Math.sin(a) * r, color, carried ? sway : sway * t * t, tint)
        );
      }
      if (previous) {
        const [qx, qy, qz] = points[i - 1];
        const mx = (x + qx) / 2;
        const my = (y + qy) / 2;
        const mz = (z + qz) / 2;
        for (let k = 0; k < sides; k++) {
          const n = (k + 1) % sides;
          this.faceFrom(previous[k], previous[n], ring[k], mx, my, mz);
          this.faceFrom(previous[n], ring[n], ring[k], mx, my, mz);
        }
      }
      previous = ring;
      if (cap && i === points.length - 1) {
        const c = this.vertex(x, y, z, high, sway, tint);
        for (let k = 0; k < sides; k++) {
          this.faceFrom(c, ring[k], ring[(k + 1) % sides], x, y - 1, z);
        }
      }
    });
  }

  /** A single blade or petal: two feet and a tip. */
  blade(x, z, angle, width, height, lean, low, high, sway, { y = 0, tint = 0 } = {}) {
    const wx = Math.cos(angle) * width * 0.5;
    const wz = Math.sin(angle) * width * 0.5;
    const a = this.vertex(x - wx, y, z - wz, low, 0, tint);
    const b = this.vertex(x + wx, y, z + wz, low, 0, tint);
    const c = this.vertex(
      x - Math.sin(angle) * lean,
      y + height,
      z + Math.cos(angle) * lean,
      high,
      sway,
      tint
    );
    this.face(a, b, c);
  }

  /** A slim three-sided spindle: a lupin's spire, a cattail, an ear of wheat. */
  spindle(x, y, z, r, height, low, high, sway, tint = 1, belly = 0.3) {
    const foot = this.vertex(x, y, z, low, sway, tint);
    const tip = this.vertex(x, y + height, z, high, sway * 1.15, tint);
    const ring = [0, 1, 2].map((k) => {
      const a = k * 2.094 + x * 9 + z * 5;
      return this.vertex(
        x + Math.cos(a) * r,
        y + height * belly,
        z + Math.sin(a) * r,
        blend(low, high, k === 0 ? 0.55 : 0.2),
        sway,
        tint
      );
    });
    for (let k = 0; k < 3; k++) {
      this.face(foot, ring[k], ring[(k + 1) % 3]);
      this.face(tip, ring[(k + 1) % 3], ring[k]);
    }
  }

  /** An axis-aligned box standing on y, turned by `angle`: a house wall. */
  box(x, y, z, w, h, d, color, angle = 0) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const base = this.count;
    for (const [sx, sy, sz] of [
      [-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1],
      [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1],
    ]) {
      const px = (sx * w) / 2;
      const pz = (sz * d) / 2;
      this.vertex(x + px * cos + pz * sin, y + sy * h, z - px * sin + pz * cos, color, 0, 0);
    }
    for (const [a, b, c, e] of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]]) {
      this.faceFrom(base + a, base + b, base + c, x, y + h / 2, z);
      this.faceFrom(base + a, base + c, base + e, x, y + h / 2, z);
    }
  }

  /** A gable roof sitting on y, its ridge along the local z axis. */
  gable(x, y, z, w, h, d, color, angle = 0) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const base = this.count;
    for (const [px, py, pz] of [
      [-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [0, h, -d / 2],
      [-w / 2, 0, d / 2], [w / 2, 0, d / 2], [0, h, d / 2],
    ]) {
      this.vertex(x + px * cos + pz * sin, y + py, z - px * sin + pz * cos, color, 0, 0);
    }
    for (const [a, b, c] of [[0, 1, 2], [3, 4, 5], [0, 2, 5], [0, 5, 3], [1, 2, 5], [1, 5, 4]]) {
      this.faceFrom(base + a, base + b, base + c, x, y + h / 3, z);
    }
  }
}
