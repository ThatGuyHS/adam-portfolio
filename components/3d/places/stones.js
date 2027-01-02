import { SITES, STONE_RING } from "@constants/places";
import { PAINT, boulder, fire, smokeFrom } from "@components/3d/places/kit";

// One standing stone for each job, oldest first. The marks are made up: a
// stave with as many twigs as the stone's number, the way twig runes counted.

const DUSK = "#ffc38e";

function marks(b, n, z, h) {
  const left = Math.ceil(n / 2);
  const right = n - left;
  const base = h * 0.3;
  const top = h * 0.8;
  b.as("glow", () =>
    b.moving(() => [0, 0, 0, n * 0.9, 0.9, 0.16], () => {
      const stroke = (x0, y0, x1, y1) => {
        const length = Math.hypot(x1 - x0, y1 - y0);
        b.at([x0, y0, z + 0.015], [0, 0, Math.atan2(-(x1 - x0), y1 - y0)], () =>
          b.quad([-0.024, 0, 0], [0.024, 0, 0], [0.024, length, 0], [-0.024, length, 0], b.shade(DUSK, 0.02))
        );
      };
      stroke(0, base, 0, top);
      const gap = Math.min(0.2, (top - base - 0.15) / Math.max(left, right));
      for (let i = 0; i < left; i++) stroke(0, top - 0.06 - i * gap, -0.2, top - 0.16 - i * gap);
      for (let i = 0; i < right; i++) stroke(0, top - 0.14 - i * gap, 0.2, top - 0.02 - i * gap);
    })
  );
}

/** Rough slab with one dressed face towards +z. */
function standingStone(b, { h, w, d, lean }) {
  const r = () => 1 + (b.rand() - 0.5) * 0.16;
  const outline = [
    [-w * 0.46, d / 2], [w * 0.46, d / 2], [w * 0.56 * r(), d * 0.05],
    [w * 0.36 * r(), -d * 0.52], [-w * 0.34 * r(), -d * 0.56], [-w * 0.57 * r(), -d * 0.04],
  ];
  const slant = (b.rand() - 0.5) * 0.34;
  const levels = [[-0.7, 1.04], [h * 0.3, 1.02], [h * 0.72, 0.92], [h * 0.93, 0.7]];
  const rings = levels.map(([y, k], l) =>
    outline.map(([x, z], i) => [
      x * k + lean * Math.max(0, y),
      y + (l === 3 ? slant * x + (i > 1 ? -0.05 : 0) : 0),
      i < 2 ? z : z * k,
    ])
  );
  const n = outline.length;
  for (let l = 0; l < rings.length - 1; l++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const c = b.shade(PAINT.stone, 0.09);
      b.quad(rings[l][i], rings[l][j], rings[l + 1][j], rings[l + 1][i], l === 0 ? c.map((v) => v * 0.72) : c, c);
    }
  }
  const crown = [lean * h, h, -d * 0.06];
  for (let i = 0; i < n; i++) b.tri(crown, rings[3][i], rings[3][(i + 1) % n], b.shade(PAINT.stone, 0.05));
}

export default function stones(b) {
  STONE_RING.forEach(({ x, z, yaw }, i) => {
    b.on(x, z, yaw + (b.rand() - 0.5) * 0.16, () => {
      const h = 2.1 + 1.25 * (i / Math.max(1, STONE_RING.length - 1)) + b.rand() * 0.55;
      const d = 0.58 + b.rand() * 0.16;
      standingStone(b, { h, w: 1.1 + b.rand() * 0.25, d, lean: (b.rand() - 0.5) * 0.09 });
      marks(b, i + 1, d / 2, h);
      for (let k = 0; k < 3; k++) {
        b.ball([0.34, 0.14, 0.3], k % 2 ? PAINT.moss : PAINT.leaf, [(k - 1) * 0.5, 0.02, d * 0.4 * (k % 2 ? 1 : -1)], k, { rough: 0.25 });
      }
      if (i % 3 === 1) b.ball([0.36, 0.1, 0.26], PAINT.moss, [0, h * 0.95, -0.08], 1, { rough: 0.25 });
    });
  });

  const { firepit } = SITES.stones;
  b.on(firepit.x, firepit.z, 0, () => {
    b.tube(1, 0.95, 0.12, "#6d6257", [0, -0.06, 0], 0, { sides: 10, topColor: "#4d4742" });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      boulder(b, [Math.sin(a) * 1, 0, Math.cos(a) * 1], [0.27, 0.22, 0.24], i % 2 ? PAINT.stone : PAINT.stoneDark);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      b.beam([Math.sin(a) * 0.55, 0.08, Math.cos(a) * 0.55], [-Math.sin(a) * 0.1, 0.5, -Math.cos(a) * 0.1], 0.13, PAINT.timberDark, { sides: 5 });
    }
    b.at([0, 0.14, 0], 0, () => fire(b, 0.85));
    smokeFrom(b, [0, 1, 0], { puffs: 5, size: 0.26, color: "#eee3da" });
  });
}
