import * as THREE from "three";
import { mulberry32, terrainHeight } from "@lib/3d/terrain";

// A farm is a few hundred boards, posts and window panes. As React elements
// that would be a few hundred objects for three.js to walk every frame, even
// after StaticBatch has hidden them. The places are written straight into
// vertex buffers instead: one Builder per place, one mesh per kind of surface.
//
//   solid  plain painted wood and stone, lit and shadowed
//   sway   the same, but the wind or the water moves it: flags, boats, washing
//   glow   lit from within: window panes, lanterns, flames
//   smoke  chimney puffs
//
// Shapes are drawn in the current frame. `at` nests frames, `on` stands one on
// the ground. Yaw 0 faces +z, the same way the village's buildings do.

const COLORS = new Map();

function rgb(color) {
  let c = COLORS.get(color);
  if (!c) {
    c = new THREE.Color(color);
    COLORS.set(color, c);
  }
  return c;
}

const A = new THREE.Vector3();
const B = new THREE.Vector3();
const C = new THREE.Vector3();
const N = new THREE.Vector3();
const E1 = new THREE.Vector3();
const E2 = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

const ICO = (() => {
  const t = (1 + Math.sqrt(5)) / 2;
  const s = 1 / Math.hypot(1, t);
  const v = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map((p) => p.map((n) => n * s));
  const f = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  return { v, f };
})();

const KINDS = ["solid", "sway", "glow", "smoke"];

class Surface {
  constructor() {
    this.position = [];
    this.normal = [];
    this.color = [];
    this.push = [];
    this.beat = [];
  }
}

export class Builder {
  constructor(seed = 1, { low = false } = {}) {
    this.low = low;
    this.rand = mulberry32(seed);
    this.frame = new THREE.Matrix4();
    this.surfaces = {};
    this.kind = "solid";
    this.tint = 0.07;
    this.motion = null;
  }

  // --- frames --------------------------------------------------------------

  /** Draw inside a moved and turned frame; `turn` is a yaw or [x, y, z]. */
  at(position, turn, draw) {
    const outer = this.frame;
    const euler = Array.isArray(turn)
      ? new THREE.Euler(turn[0], turn[1], turn[2], "YXZ")
      : new THREE.Euler(0, turn || 0, 0);
    this.frame = outer
      .clone()
      .multiply(
        new THREE.Matrix4().compose(
          new THREE.Vector3(...position),
          new THREE.Quaternion().setFromEuler(euler),
          new THREE.Vector3(1, 1, 1)
        )
      );
    draw(this);
    this.frame = outer;
    return this;
  }

  /** Same, standing on the ground at a world position. */
  on(x, z, yaw, draw, lift = 0) {
    return this.at([x, terrainHeight(x, z) + lift, z], yaw, draw);
  }

  /** Everything drawn inside ends up on another surface. */
  as(kind, draw) {
    const outer = this.kind;
    this.kind = kind;
    draw(this);
    this.kind = outer;
    return this;
  }

  /**
   * Let the drawn shapes move. `move(x, y, z)` gets a point in the current
   * frame and returns [dx, dy, dz, phase, speed, pulse]: how far that point
   * swings and in which direction, and for glowing things how much it flickers.
   */
  moving(move, draw) {
    const outer = this.motion;
    const frame = this.frame.clone();
    this.motion = {
      move,
      inverse: frame.clone().invert(),
      turn: new THREE.Matrix3().setFromMatrix4(frame),
    };
    draw(this);
    this.motion = outer;
    return this;
  }

  /** A little lighter or darker every time, so no two boards quite match. */
  shade(color, amount = this.tint) {
    const c = rgb(color);
    const k = 1 + (this.rand() - 0.5) * 2 * amount;
    return [c.r * k, c.g * k, c.b * k];
  }

  // --- shapes --------------------------------------------------------------

  /** One triangle; colours are [r, g, b] from `shade`. */
  tri(a, b, c, ca, cb = ca, cc = ca) {
    const s = (this.surfaces[this.kind] ??= new Surface());
    A.set(a[0], a[1], a[2]).applyMatrix4(this.frame);
    B.set(b[0], b[1], b[2]).applyMatrix4(this.frame);
    C.set(c[0], c[1], c[2]).applyMatrix4(this.frame);
    N.crossVectors(E1.subVectors(B, A), E2.subVectors(C, A)).normalize();
    s.position.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z);
    s.normal.push(N.x, N.y, N.z, N.x, N.y, N.z, N.x, N.y, N.z);
    s.color.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
    if (this.kind !== "solid") {
      this.pushMotion(s, A);
      this.pushMotion(s, B);
      this.pushMotion(s, C);
    }
  }

  pushMotion(s, point) {
    if (this.kind === "smoke") {
      const { origin, phase, size } = this.puff;
      s.push.push(origin.x, origin.y, origin.z);
      s.beat.push(phase, size, 0);
      return;
    }
    if (!this.motion) {
      s.push.push(0, 0, 0);
      s.beat.push(0, 0, 0);
      return;
    }
    const p = E1.copy(point).applyMatrix4(this.motion.inverse);
    const [dx, dy, dz, phase = 0, speed = 1, pulse = 0] = this.motion.move(p.x, p.y, p.z);
    E2.set(dx, dy, dz).applyMatrix3(this.motion.turn);
    s.push.push(E2.x, E2.y, E2.z);
    s.beat.push(phase, speed, pulse);
  }

  /** Counter-clockwise from the front. */
  quad(a, b, c, d, color, top = color) {
    this.tri(a, b, c, color, color, top);
    this.tri(a, c, d, color, top, top);
  }

  /**
   * Box, standing on its base: `position` is the middle of the bottom face.
   * `taper` scales the top, `skip` leaves out hidden faces (b, t, k for back,
   * f, l, r).
   */
  box([w, h, d], color, position = [0, 0, 0], turn = 0, { skip = "b", taper = 1, lean = 0 } = {}) {
    const x = w / 2;
    const z = d / 2;
    const tx = x * taper;
    const tz = z * taper;
    return this.at(position, turn, () => {
      const c = this.shade(color);
      const f = (k) => c.map((v) => v * k);
      const p = [
        [-x, 0, z], [x, 0, z], [x, 0, -z], [-x, 0, -z],
        [-tx + lean, h, tz], [tx + lean, h, tz], [tx + lean, h, -tz], [-tx + lean, h, -tz],
      ];
      if (!skip.includes("f")) this.quad(p[0], p[1], p[5], p[4], c);
      if (!skip.includes("k")) this.quad(p[2], p[3], p[7], p[6], c);
      if (!skip.includes("r")) this.quad(p[1], p[2], p[6], p[5], f(0.98));
      if (!skip.includes("l")) this.quad(p[3], p[0], p[4], p[7], f(0.98));
      if (!skip.includes("t")) this.quad(p[4], p[5], p[6], p[7], f(1.04));
      if (!skip.includes("b")) this.quad(p[3], p[2], p[1], p[0], f(0.9));
    });
  }

  /** Round thing standing on its base: posts, barrels, towers, cones. */
  tube(rBottom, rTop, h, color, position = [0, 0, 0], turn = 0, { sides = 8, top = true, bottom = false, topColor = color, spin = 0 } = {}) {
    return this.at(position, turn, () => {
      const c = this.shade(color);
      const ct = this.shade(topColor, 0.02);
      const ring = (r, y) =>
        Array.from({ length: sides }, (_, i) => {
          const a = ((i + spin) / sides) * Math.PI * 2;
          return [Math.sin(a) * r, y, Math.cos(a) * r];
        });
      const lo = ring(rBottom, 0);
      const hi = ring(rTop, h);
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        const k = c.map((v) => v * (0.985 + 0.03 * ((i * 7) % 3) * 0.5));
        if (rTop > 0.001) this.quad(lo[i], lo[j], hi[j], hi[i], k);
        else this.tri(lo[i], lo[j], [0, h, 0], k);
        if (top && rTop > 0.001) this.tri([0, h, 0], hi[i], hi[j], ct);
        if (bottom) this.tri([0, 0, 0], lo[j], lo[i], c);
      }
    });
  }

  /** Straight piece of timber or rope between two points. */
  beam(from, to, size, color, { sides = 4, end = size, caps = true } = {}) {
    A.set(...from);
    B.set(...to);
    const length = A.distanceTo(B);
    if (length < 0.001) return this;
    const q = new THREE.Quaternion().setFromUnitVectors(UP, B.clone().sub(A).divideScalar(length));
    const outer = this.frame;
    this.frame = outer
      .clone()
      .multiply(new THREE.Matrix4().compose(A.clone(), q, new THREE.Vector3(1, 1, 1)));
    const r = (s) => (sides === 4 ? s * 0.7071 : s / 2);
    this.tube(r(size), r(end), length, color, [0, 0, 0], sides === 4 ? Math.PI / 4 : 0, {
      sides,
      top: caps,
      bottom: caps,
    });
    this.frame = outer;
    return this;
  }

  /** Lump: `size` is a radius or [x, y, z] radii, `rough` dents it. */
  ball(size, color, position = [0, 0, 0], turn = 0, { rough = 0, flat = -Infinity } = {}) {
    const [sx, sy, sz] = Array.isArray(size) ? size : [size, size, size];
    return this.at(position, turn, () => {
      const pts = ICO.v.map(([x, y, z]) => {
        const k = 1 + (this.rand() - 0.5) * 2 * rough;
        return [x * sx * k, Math.max(flat, y * sy * k), z * sz * k];
      });
      for (const [a, b, c] of ICO.f) {
        this.tri(pts[a], pts[b], pts[c], this.shade(color, this.tint * 0.6));
      }
    });
  }

  /** Flat outline [[x, y], ...] (counter-clockwise, convex) with a depth. */
  slab(outline, depth, color, position = [0, 0, 0], turn = 0) {
    return this.at(position, turn, () => {
      const c = this.shade(color);
      const z = depth / 2;
      const n = outline.length;
      for (let i = 1; i < n - 1; i++) {
        const [a, b, d] = [outline[0], outline[i], outline[i + 1]];
        this.tri([a[0], a[1], z], [b[0], b[1], z], [d[0], d[1], z], c);
        this.tri([a[0], a[1], -z], [d[0], d[1], -z], [b[0], b[1], -z], c);
      }
      for (let i = 0; i < n; i++) {
        const a = outline[i];
        const b = outline[(i + 1) % n];
        this.quad([a[0], a[1], -z], [b[0], b[1], -z], [b[0], b[1], z], [a[0], a[1], z], c.map((v) => v * 0.97));
      }
    });
  }

  /** One puff of smoke. The shader carries it up from `position`. */
  puffAt(position, phase, size, color) {
    const outer = this.kind;
    this.kind = "smoke";
    this.puff = {
      origin: new THREE.Vector3(...position).applyMatrix4(this.frame),
      phase,
      size,
    };
    this.ball(1, color, position, [this.rand() * 3, this.rand() * 3, 0], { rough: 0.12 });
    this.kind = outer;
    return this;
  }

  finish() {
    return KINDS.filter((kind) => this.surfaces[kind]).map((kind) => {
      const s = this.surfaces[kind];
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(s.position, 3));
      geometry.setAttribute("normal", new THREE.Float32BufferAttribute(s.normal, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(s.color, 3));
      if (kind !== "solid") {
        geometry.setAttribute("aPush", new THREE.Float32BufferAttribute(s.push, 3));
        geometry.setAttribute("aBeat", new THREE.Float32BufferAttribute(s.beat, 3));
      }
      geometry.computeBoundingSphere();
      // Room for whatever the shader moves.
      if (kind !== "solid") geometry.boundingSphere.radius += kind === "smoke" ? 6 : 1.5;
      return { kind, geometry };
    });
  }
}
