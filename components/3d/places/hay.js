import { PAINT } from "@components/3d/places/kit";

// Hay hung to dry on racks, the way it was done here before there were bales.

const HAY = ["#cdbb63", "#bdb45e", "#d8c573"];

/** Rack along x: hay thrown over rails between poles, thick at the foot. */
export function hayRack(b, { w = 4.4 } = {}) {
  const bays = 7;
  const ridge = [];
  for (let i = 0; i <= bays; i++) {
    const t = i / bays;
    const end = i === 0 || i === bays ? 0.72 : 1;
    const x = (t - 0.5) * w;
    const bump = () => 1 + (b.rand() - 0.5) * 0.24;
    const top = 1.86 * (0.96 + b.rand() * 0.1) * (end < 1 ? 0.94 : 1);
    ridge.push([
      [x, 0.34 * bump(), 0.56 * end * bump()],
      [x, 1.02, 0.47 * end * bump()],
      [x, 1.58, 0.3 * end * bump()],
      [x, top, 0],
      [x, 1.58, -0.3 * end * bump()],
      [x, 1.02, -0.47 * end * bump()],
      [x, 0.34 * bump(), -0.56 * end * bump()],
    ]);
  }
  for (let i = 0; i < bays; i++) {
    const [p, q] = [ridge[i], ridge[i + 1]];
    for (let k = 0; k < p.length - 1; k++) {
      const c = b.shade(HAY[(i * 2 + k) % 3], 0.06);
      b.quad(p[k], q[k], q[k + 1], p[k + 1], c);
    }
    b.quad(q[0], p[0], p[6], q[6], b.shade("#8f8346"));
  }
  for (const [ring, out] of [[ridge[0], -1], [ridge[bays], 1]]) {
    const c = b.shade("#b3a555");
    for (let k = 1; k < ring.length - 1; k++) {
      if (out > 0) b.tri(ring[0], ring[k + 1], ring[k], c);
      else b.tri(ring[0], ring[k], ring[k + 1], c);
    }
  }
  // Poles through it, and a prop at either end.
  for (let i = 0; i < 4; i++) {
    const x = (i / 3 - 0.5) * (w - 0.5);
    b.beam([x, -0.4, 0], [x + (b.rand() - 0.5) * 0.12, 2.2 + b.rand() * 0.2, 0], 0.1, PAINT.driftwood, { sides: 5 });
  }
  for (const s of [-1, 1]) b.beam([s * (w / 2 + 0.75), -0.2, 0], [s * (w / 2 - 0.3), 1.75, 0], 0.09, PAINT.driftwood, { sides: 5 });
  b.beam([-w / 2 - 0.3, 0.5, 0], [w / 2 + 0.3, 0.5, 0], 0.07, PAINT.driftwood);
}
