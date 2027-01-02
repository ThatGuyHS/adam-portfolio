import { SITES } from "@constants/places";
import { shoreDistance, terrainHeight } from "@lib/3d/terrain";
import { PAINT, bench, boulder, lampPost, plank } from "@components/3d/places/kit";

// The falls: a boarded viewpoint along the pool, a turf-roofed lean-to to wait
// out the rain in, and what's left of a watermill.

const { shelter, bench: seat, lamp, millstones, sunken } = SITES.spring;

/** Where the water's edge runs along the viewpoint. */
function edgeZ(x) {
  let z = -48;
  while (z < -38 && shoreDistance(x, z) > 0.15) z += 0.1;
  return z;
}

function viewpoint(b) {
  const west = -122.2;
  const east = -115.2;
  for (let x = west; x < east; x += 0.36) {
    const [z0, z1] = [edgeZ(x) + 0.1, -46.9 + 0.25 * b.rand()];
    plank(b, [x, terrainHeight(x, z1) + 0.09, z1], [x, Math.max(0.06, terrainHeight(x, z0)) + 0.1, z0], 0.31, b.rand() < 0.3 ? PAINT.driftwood : PAINT.timber);
  }
  const posts = [];
  for (let x = west; x <= east + 0.1; x += 1.4) posts.push([x, Math.max(0.1, terrainHeight(x, edgeZ(x))), edgeZ(x)]);
  posts.forEach(([x, y, z], i) => {
    b.box([0.14, 1.9, 0.14], PAINT.timberDark, [x, y - 0.85, z], 0, { skip: "b" });
    const next = posts[i + 1];
    if (!next) return;
    for (const h of [0.98, 0.55]) b.beam([x, y + h, z], [next[0], next[1] + h, next[2]], 0.1, PAINT.timber, { caps: false });
  });
}

/** Lean-to of round logs: open front, low back, turf on the roof. */
function leanTo(b) {
  const { w, d } = shelter;
  const front = 2.45;
  const back = 1.25;
  const roofAt = (z) => back + ((front - back) * (z + d / 2)) / d;
  b.box([w, 0.7, d], PAINT.stoneDark, [0, -0.5, 0]);
  for (let i = 0; i < 7; i++) b.box([w - 0.3, 0.05, d / 7 - 0.03], PAINT.timber, [0, 0.2, -d / 2 + (d * (i + 0.5)) / 7]);

  const log = (from, to) => b.beam(from, to, 0.24, PAINT.timberDark, { sides: 6 });
  for (let y = 0.32; y < back; y += 0.215) log([-w / 2 - 0.2, y, -d / 2], [w / 2 + 0.2, y, -d / 2]);
  for (const s of [-1, 1]) {
    for (let y = 0.42, i = 0; y < front - 0.15; y += 0.215, i++) {
      const start = y < back ? -d / 2 - 0.2 : -d / 2 + ((y - back) / (front - back)) * d + 0.1;
      log([s * (w / 2), y, start], [s * (w / 2), y, d / 2 + (i % 2 ? 0.02 : 0.1)]);
    }
    b.beam([s * (w / 2), -0.2, d / 2], [s * (w / 2), front, d / 2], 0.2, PAINT.timberDark, { sides: 6 });
  }
  b.beam([-w / 2 - 0.35, front - 0.02, d / 2], [w / 2 + 0.35, front - 0.02, d / 2], 0.2, PAINT.timberDark, { sides: 6 });

  const z0 = -d / 2 - 0.4;
  const z1 = d / 2 + 0.5;
  const pitch = -Math.atan2(front - back, d);
  const length = Math.hypot(z1 - z0, roofAt(z1) - roofAt(z0));
  b.at([0, roofAt((z0 + z1) / 2) + 0.1, (z0 + z1) / 2], [pitch, 0, 0], () => {
    b.box([w + 0.9, 0.1, length], PAINT.birchMark, [0, 0, 0], 0, { skip: "" });
    b.box([w + 0.8, 0.2, length - 0.1], PAINT.moss, [0, 0.1, 0], 0, { taper: 0.97 });
    for (const z of [-1, 1]) b.box([w + 0.94, 0.3, 0.08], PAINT.timber, [0, 0, (z * length) / 2], 0, { skip: "" });
    for (let i = 0; i < 26; i++) {
      const x = (b.rand() - 0.5) * (w + 0.5);
      const z = (b.rand() - 0.5) * (length - 0.4);
      b.tube(0.07, 0, 0.2 + b.rand() * 0.22, b.rand() < 0.5 ? PAINT.leaf : PAINT.moss, [x, 0.28, z], [0.2 * b.rand(), b.rand() * 6, 0.25 * b.rand()], { sides: 3 });
    }
  });
  b.at([0, 0.2, -d / 2 + 0.5], 0, () => bench(b, { w: w - 1, back: false }));
}

export function millstone(b, { r = 0.8, h = 0.26, color = PAINT.stone } = {}) {
  b.tube(r, r, h, color, [0, 0, 0], 0, { sides: 14, bottom: true });
  for (const y of [-0.01, h]) b.tube(0.15, 0.15, 0.015, "#55534d", [0, y, 0], 0, { sides: 8, bottom: true });
  for (let i = 0; i < 8; i++) {
    b.at([0, h, 0], (i / 8) * Math.PI * 2, () => b.box([0.035, 0.012, r * 0.68], PAINT.stoneDark, [0.05, 0, r * 0.56]));
  }
}

export default function spring(b) {
  viewpoint(b);
  b.on(shelter.x, shelter.z, shelter.yaw, leanTo, 0.1);
  b.on(seat.x, seat.z, seat.yaw, () => bench(b, { w: seat.w }), 0.06);
  b.on(lamp.x, lamp.z, lamp.yaw, () => lampPost(b, { h: 2.6 }));

  b.on(millstones.x, millstones.z, millstones.yaw, () => {
    boulder(b, [-0.3, 0, -0.1], [0.5, 0.36, 0.5], PAINT.stoneDark);
    boulder(b, [0.35, 0, 0.1], [0.45, 0.34, 0.5], PAINT.stoneDark, false);
    b.at([0, 0.34, 0], 0.4, () => millstone(b, { r: 0.86 }));
    b.at([0.2, -0.1, 0.98], [-1.22, 0.2, 0], () => millstone(b, { r: 0.72, h: 0.22, color: PAINT.stoneDark }));
  });
  b.on(sunken.x, sunken.z, sunken.yaw, () => {
    b.at([0, -0.32, 0], [1.3, 0, 0.25], () => millstone(b, { r: 0.85 }));
    boulder(b, [0.75, 0, 0.3], 0.4, PAINT.stone, true);
  });
}
