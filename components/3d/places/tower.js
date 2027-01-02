import { SITES } from "@constants/places";
import { terrainHeight } from "@lib/3d/terrain";
import { PAINT, boulder, hillSteps } from "@components/3d/places/kit";

// The old watchtower: two thirds still standing, the rest lying around it.

const { tower: keep, stub, blocks } = SITES.tower;

const SEGMENTS = 18;
const COURSE = 0.62;
const HIGH = 10.4;
const DOOR = Math.atan2(-1.5, 5.8); // towards the trail

const turnTo = (a, to) => {
  let d = a - to;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};

/** How much wall is left standing at an angle: tall at the back and the west,
 *  broken down towards the east. */
function wallHeight(a) {
  // Full height over half the circle, then down in a ragged slope.
  const away = Math.abs(turnTo(a, 3.9));
  const k = 1 - Math.min(1, Math.max(0, (away - 1.35) / 1.35));
  const crown = k > 0.99 ? (Math.floor(a * 2.9) % 2 ? 0 : -1) : 0.5 * Math.sin(a * 7);
  return 3.6 + (HIGH - 3.6) * k + crown;
}

const outer = (y) => 3.75 - 0.045 * y;

function wall(b) {
  const step = (Math.PI * 2) / SEGMENTS;
  for (let c = -1; c * COURSE < HIGH + 1; c++) {
    const y = c * COURSE;
    for (let i = 0; i < SEGMENTS; i++) {
      const a = (i + (c % 2 ? 0.5 : 0)) * step;
      const rest = wallHeight(a) - y;
      if (rest < 0.25) continue;
      // Doorway, and the merlons that are left along the top.
      if (c >= 0 && c < 4 && Math.abs(turnTo(a, DOOR)) < 0.3) continue;
      const r = outer(y) + (b.rand() - 0.5) * 0.09;
      const w = 2 * r * Math.tan(step / 2) * 0.995;
      const loose = rest < COURSE * 1.4 ? (b.rand() - 0.5) * 0.14 : 0;
      const color = b.rand() < 0.24 ? PAINT.stoneDark : b.rand() < 0.12 ? "#b9b09a" : PAINT.stone;
      b.tint = 0.1;
      b.at([Math.sin(a) * (r - 0.35), y, Math.cos(a) * (r - 0.35)], [0, a + loose, loose * 0.4], () =>
        b.box([w, COURSE * (rest < COURSE ? 0.8 : 1), 0.7], color, [0, 0, 0])
      );
      b.tint = 0.07;
    }
  }
}

function slit(b, a, y) {
  const r = outer(y) + 0.02;
  b.at([Math.sin(a) * r, y, Math.cos(a) * r], a, () => {
    b.box([0.62, 1.34, 0.12], "#bdb6a4", [0, -0.16, 0], 0, { skip: "k" });
    b.box([0.2, 1, 0.14], "#3a3a3e", [0, 0, 0.01], 0, { skip: "k" });
  });
}

/** Ivy climbing the west side, thinning out with height. */
function ivy(b) {
  for (let i = 0; i < 420; i++) {
    const climb = b.rand() ** 1.5;
    const a = -1.55 + (b.rand() - 0.5) * (1.9 - climb * 1.1) + 0.3 * Math.sin(climb * 5);
    const y = climb * Math.min(8.4, wallHeight(a) - 0.1);
    const r = outer(y) + 0.06 + b.rand() * 0.12;
    const s = 0.13 + b.rand() * 0.17;
    b.at([Math.sin(a) * r, y, Math.cos(a) * r], [(b.rand() - 0.6) * 0.9, a + (b.rand() - 0.5) * 0.9, b.rand() * 6], () => {
      const c = b.shade(b.rand() < 0.35 ? PAINT.leaf : b.rand() < 0.1 ? "#b0764a" : PAINT.leafDark, 0.14);
      b.quad([-s, 0, 0], [0, -s * 0.8, 0.03], [s, 0, 0], [0, s * 0.9, 0.03], c);
    });
  }
}

export default function tower(b) {
  hillSteps(b, [keep.x, keep.z], 36);
  b.on(keep.x, keep.z, 0, () => {
    wall(b);
    b.tube(3.2, 3.2, 0.1, "#8d8468", [0, -0.05, 0], 0, { sides: 14 });
    // Arch over the doorway.
    for (let i = 0; i < 5; i++) {
      const t = (i - 2) / 2;
      const a = DOOR + t * 0.3;
      const r = outer(2.6) + 0.06;
      b.at([Math.sin(a) * (r - 0.35), 2.62 - 0.34 * t * t, Math.cos(a) * (r - 0.35)], [0, a, -t * 0.5], () =>
        b.box([0.56, 0.62, 0.84], "#bdb6a4", [0, 0, 0], 0, { skip: "", taper: 1.12 })
      );
    }
    slit(b, -2.5, 6);
    slit(b, -1.1, 6.6);
    slit(b, 2.9, 4.4);
    slit(b, -0.45, 4.6);
    // Floor beams that used to carry an upper room.
    for (const [x, tilt] of [[-1.7, 0], [-0.6, 0.02], [0.6, -0.16], [1.6, 0.42]]) {
      const z = Math.sqrt(Math.max(0, 2.9 ** 2 - x * x));
      b.beam([x, 4.3, -z], [x, 4.3 - tilt * 5, tilt > 0.2 ? z * 0.4 : z], 0.26, PAINT.timberDark);
    }
    ivy(b);
    for (let i = 0; i < 16; i++) {
      const a = 1 + b.rand() * 1.5;
      const r = 1.2 + b.rand() * 1.6;
      b.at([Math.sin(a) * r, 0, Math.cos(a) * r], [b.rand(), b.rand() * 3, b.rand()], () =>
        b.box([0.6, 0.45, 0.5], b.rand() < 0.5 ? PAINT.stone : PAINT.stoneDark, [0, -0.1, 0], 0, { skip: "" })
      );
    }
  });

  // What's left of the curtain wall, running off to the east.
  const n = 8;
  for (let c = -2; c < 4; c++) {
    for (let i = 0; i < n; i++) {
      const t = (i + (c % 2 ? 0.5 : 0)) / n;
      if (c > 3.2 * (1 - t) + Math.sin(i * 2.3) * 0.7) continue;
      const along = (t - 0.5) * stub.w;
      const x = stub.x + along * Math.cos(stub.yaw);
      const z = stub.z - along * Math.sin(stub.yaw);
      b.at([x, terrainHeight(x, z) + c * 0.55, z], stub.yaw + (b.rand() - 0.5) * 0.08, () =>
        b.box([stub.w / n, 0.55, 0.95 + b.rand() * 0.1], b.rand() < 0.3 ? PAINT.stoneDark : PAINT.stone, [0, 0, 0])
      );
    }
  }

  for (const { x, z, yaw, r } of blocks) {
    b.on(x, z, yaw, () => {
      b.box([r * 1.7, r * 1.1, r * 1.3], PAINT.stone, [0, -0.15, 0], [0.16, 0, 0.2], { skip: "b" });
      b.ball([r * 0.7, r * 0.2, r * 0.5], PAINT.moss, [0.1, r * 0.85, 0], 0, { rough: 0.3 });
    });
  }
  for (let i = 0; i < 18; i++) {
    const a = 0.6 + b.rand() * 2.1;
    const r = 4.6 + b.rand() * 3;
    const [x, z] = [keep.x + Math.sin(a) * r, keep.z + Math.cos(a) * r];
    b.on(x, z, b.rand() * 3, () => {
      if (i % 3) b.box([0.34, 0.24, 0.28], PAINT.stoneDark, [0, -0.06, 0], [0.2, 0, 0.3]);
      else boulder(b, [0, 0, 0], 0.26, PAINT.stone, i % 2 === 0);
    });
  }
}
