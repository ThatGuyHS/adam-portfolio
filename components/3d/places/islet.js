import { ISLET, terrainHeight } from "@lib/3d/terrain";
import { SITES } from "@constants/places";
import { PAINT, bench, boulder, door, footing, house, lightTower, onTower, onWall, rope, rowboat, window } from "@components/3d/places/kit";
import { gull } from "@components/3d/places/harbour";

// The islet: a beacon, the shed its keeper kept the oil in, and a bench with
// nothing in front of it but water.

const { light, hut, bench: seat, dinghy, rocks } = SITES.islet;

/** The lamp, in world coordinates. */
export const LAMP = [light.x, terrainHeight(light.x, light.z) + 7.15, light.z];

export default function islet(b) {
  b.on(light.x, light.z, light.yaw, () => {
    const shaft = lightTower(b, { h: 5.5, r0: 1.42, r1: 0.97, bands: [PAINT.white] });
    onTower(b, shaft, 0, 0.5, () => door(b, { w: 0.85, h: 1.75, color: PAINT.falu, steps: 2, lit: false }));
    for (const [a, y] of [[0, 3.6], [1.57, 2.4], [1.57, 4.5], [-1.57, 3.2], [3.14, 4]]) {
      onTower(b, shaft, a, y, () => window(b, { w: 0.4, h: 0.6, cols: 1, trim: PAINT.falu, lintel: false }));
    }
  });

  const { floor, drop } = footing(hut);
  const size = { w: hut.w, d: hut.d };
  b.at([hut.x, floor, hut.z], hut.yaw, () => {
    house(b, { ...size, h: 1.95, rise: 0.95, drop, roof: PAINT.slate, rows: 3, overhang: 0.28, gable: 0.24, corner: 0.17 });
    onWall(b, size, "front", -0.45, 0, () => door(b, { w: 0.8, h: 1.65, steps: 1, lit: false }));
    onWall(b, size, "front", 0.7, 1.15, () => window(b, { w: 0.5, h: 0.6 }));
    onWall(b, size, "right", 0, 1.15, () => window(b, { w: 0.55, h: 0.6 }));
    // Lifebuoy on the gable.
    onWall(b, size, "left", 0, 1.2, () => {
      for (let i = 0; i < 10; i++) {
        const [a0, a1] = [(i / 10) * Math.PI * 2, ((i + 1) / 10) * Math.PI * 2];
        b.beam([Math.cos(a0) * 0.3, Math.sin(a0) * 0.3, 0.1], [Math.cos(a1) * 0.3, Math.sin(a1) * 0.3, 0.1], 0.13, i % 5 < 3 ? PAINT.white : "#e0603f", { caps: false });
      }
    });
  });

  b.on(seat.x, seat.z, seat.yaw, () => bench(b, { w: seat.w }));

  // Flat stones from the boardwalk up to the keeper's door.
  for (let i = 0; i < 9; i++) {
    const z = 2.5 + i * 0.92;
    const x = 122 + Math.sin(i * 0.9) * 0.28 + (i / 8) * 0.35;
    b.on(x, z, b.rand() * 3, () => b.tube(0.42 + b.rand() * 0.14, 0.4, 0.13, i % 3 ? PAINT.stone : PAINT.stoneDark, [0, -0.07, 0], 0, { sides: 6 }));
  }

  // The rock comes through the turf here and there.
  for (const { x, z, yaw, r } of rocks) {
    b.on(x, z, yaw, () => {
      boulder(b, [0, -0.1, 0], [r * 1.15, r * 0.62, r * 0.85], "#b5aa9a", true);
      boulder(b, [r * 0.85, -0.15, r * 0.35], [r * 0.6, r * 0.4, r * 0.55], PAINT.stone);
    });
  }

  // The keeper's dinghy, pulled up on the sand and tied to a stake.
  b.at([dinghy.x, terrainHeight(dinghy.x, dinghy.z) - 0.02, dinghy.z], [0.1, dinghy.yaw, 0.14], () =>
    rowboat(b, { color: "#5f9a86", inside: PAINT.birch, rim: PAINT.white, length: 3.2 })
  );
  const stake = [117.1, terrainHeight(117.1, 5.7), 5.7];
  b.tube(0.07, 0.06, 0.95, PAINT.timberDark, [stake[0], stake[1] - 0.35, stake[2]], 0, { sides: 6 });
  rope(b, [stake[0], stake[1] + 0.5, stake[2]], [116.2, terrainHeight(116.2, 5) + 0.5, 5], { sag: 0.08 });

  // Rocks around the shore, thickest on the sea side.
  for (let i = 0; i < 30; i++) {
    const a = b.rand() * Math.PI * 2;
    if (Math.abs(a - Math.PI) < 0.42) continue; // where the boardwalk lands
    const r = ISLET.r * (0.94 + b.rand() * 0.14);
    const [x, z] = [ISLET.x + Math.sin(a) * r, ISLET.z + Math.cos(a) * r];
    const s = 0.4 + b.rand() * 0.75;
    boulder(b, [x, Math.max(-0.9, terrainHeight(x, z)), z], [s, s * 0.7, s * 0.85], b.rand() < 0.4 ? PAINT.stoneDark : "#b5aa9a");
  }
  b.at([129.6, 0.42, 14.6], 0, () => {
    boulder(b, [0, -0.5, 0], [1, 0.7, 0.9], "#b5aa9a");
    gull(b, 1.2);
  });
}
