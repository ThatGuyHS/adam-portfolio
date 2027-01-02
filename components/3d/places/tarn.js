import { SITES } from "@constants/places";
import { WATER_Y, terrainHeight } from "@lib/3d/terrain";
import {
  PAINT, afloat, bench, chimney, door, footing, house, lantern, onWall, rope, rowboat, washingLine, window, woodpile,
} from "@components/3d/places/kit";
import { hayRack } from "@components/3d/places/hay";

// The sauna by the Mirror Tarn. Warm first, then the jetty.

const { sauna, woodpile: wood, lineWest, lineEast, boat, hay } = SITES.tarn;

export default function tarn(b) {
  const { floor, drop } = footing(sauna, 0.28);
  const size = { w: sauna.w, d: sauna.d };
  b.at([sauna.x, floor, sauna.z], sauna.yaw, () => {
    house(b, { ...size, h: 2.15, rise: 1.25, drop, roof: "#4f4a4a", rows: 4, overhang: 0.55, gable: 0.55 });
    onWall(b, size, "left", 0.35, 0, () => door(b, { w: 0.85, h: 1.85, steps: 2 }));
    onWall(b, size, "left", -0.95, 1.35, () => window(b, { w: 0.5, h: 0.6, cols: 1 }));
    onWall(b, size, "front", -0.9, 1.25, () => window(b, { w: 1.1, h: 0.85, cols: 3 }));
    onWall(b, size, "front", 1.25, 1.25, () => window(b, { w: 0.6, h: 0.85, cols: 1 }));
    onWall(b, size, "right", 0, 1.35, () => window(b, { w: 0.6, h: 0.6 }));
    onWall(b, size, "left", 1.1, 1.95, () => {
      b.beam([0, 0, 0], [0, 0.05, 0.4], 0.06, PAINT.iron);
      lantern(b, [0, 0.03, 0.36], 0.8);
    });
    // Stove pipe rather than brick: saunas don't get a mason.
    b.tube(0.15, 0.15, 1.5, PAINT.iron, [1.3, 2.5, -0.6], 0, { sides: 7 });
    b.tube(0.26, 0.02, 0.18, PAINT.iron, [1.3, 4.05, -0.6], 0, { sides: 7 });
    chimney(b, [1.3, 3.85, -0.6], { h: 0.1, w: 0.1, color: PAINT.iron });

    // Terrace on the water side, where you sit and steam.
    for (let i = 0; i < 9; i++) b.box([0.48, 0.08, 1.5], i % 3 ? PAINT.timber : PAINT.driftwood, [-2.1 + i * 0.52, -0.16, sauna.d / 2 + 0.85]);
    b.box([4.6, 0.3, 1.3], PAINT.timberDark, [0, -0.48, sauna.d / 2 + 0.85]);
    b.at([0.1, -0.08, sauna.d / 2 + 0.38], 0, () => bench(b, { w: 1.7, back: false }));
    b.tube(0.16, 0.2, 0.26, PAINT.birch, [1.5, -0.08, sauna.d / 2 + 0.6], 0, { sides: 8, topColor: "#7fb0bd" });
    b.tube(0.14, 0.14, 0.03, PAINT.timberDark, [1.5, 0.1, sauna.d / 2 + 0.6], 0, { sides: 8 });
  });

  for (const rack of hay) b.on(rack.x, rack.z, rack.yaw, () => hayRack(b, rack));

  b.on(wood.x, wood.z, wood.yaw, () => woodpile(b, { w: wood.w, h: 1.15, d: wood.d }));

  const mid = [(lineWest.x + lineEast.x) / 2, (lineWest.z + lineEast.z) / 2];
  const yaw = Math.atan2(-(lineEast.z - lineWest.z), lineEast.x - lineWest.x);
  b.at([mid[0], terrainHeight(...mid), mid[1]], yaw, () =>
    washingLine(b, {
      length: Math.hypot(lineEast.x - lineWest.x, lineEast.z - lineWest.z),
      cloths: [
        { colors: [PAINT.white, "#d2705c"] },
        { colors: ["#7fb3bd", "#7fb3bd", PAINT.white], h: 0.8 },
        { colors: ["#e9c46a", PAINT.white, "#e9c46a", "#e9c46a", "#e9c46a"], h: 1.05 },
      ],
    })
  );

  b.at([boat.x, WATER_Y - 0.17, boat.z], boat.yaw, () =>
    afloat(b, () => rowboat(b, { color: "#5b8fa8", inside: PAINT.birch, rim: PAINT.white }), { phase: 0.6 })
  );
  rope(b, [boat.x + 0.1, WATER_Y + 0.62, boat.z - 1.7], [-5.15, 0.5, 54.2], { sag: 0.14 });
}
