import { SITES } from "@constants/places";
import { terrainHeight } from "@lib/3d/terrain";
import { PAINT, bench, boulder, flagpole, hillSteps } from "@components/3d/places/kit";

// The lookout: a flag you can see from the village, a bench facing the river,
// and a beacon pyre, the kind that used to pass a warning from hill to hill.

const { bench: seat, flag, spyglass, cairn, beacon } = SITES.lookout;

function pyre(b) {
  const poles = 15;
  for (let i = 0; i < poles; i++) {
    const a = (i / poles) * Math.PI * 2;
    const r = 1.75 + b.rand() * 0.2;
    const reach = 5 + b.rand() * 0.9;
    const t = reach / 5.1;
    b.beam(
      [Math.sin(a) * r, -0.3, Math.cos(a) * r],
      [Math.sin(a) * r * (1 - t) - Math.sin(a) * 0.1, reach, Math.cos(a) * r * (1 - t) - Math.cos(a) * 0.1],
      0.22, i % 3 ? PAINT.timberDark : PAINT.driftwood, { sides: 5, end: 0.13 }
    );
  }
  for (const [y, r] of [[1.35, 1.36], [3.1, 0.78]]) {
    for (let i = 0; i < 10; i++) {
      const [a0, a1] = [(i / 10) * Math.PI * 2, ((i + 1) / 10) * Math.PI * 2];
      b.beam([Math.sin(a0) * r, y, Math.cos(a0) * r], [Math.sin(a1) * r, y, Math.cos(a1) * r], 0.09, PAINT.rope, { caps: false });
    }
  }
  for (let i = 0; i < 9; i++) b.beam([(b.rand() - 0.5) * 1.6, 0.2 + b.rand() * 0.5, -0.9], [(b.rand() - 0.5) * 1.6, 0.3 + b.rand() * 0.7, 0.9], 0.14, PAINT.birch, { sides: 5 });
}

function telescope(b) {
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    b.beam([Math.sin(a) * 0.42, -0.15, Math.cos(a) * 0.42], [0, 1.22, 0], 0.07, PAINT.timberDark);
  }
  b.at([0, 1.26, 0], [0.1, 0, 0], () => {
    b.ball(0.1, PAINT.iron);
    b.beam([0, 0.1, -0.5], [0, 0.1, 0.15], 0.15, "#c89a3f", { sides: 7 });
    b.beam([0, 0.1, 0.15], [0, 0.1, 0.72], 0.2, "#d8ab4c", { sides: 7 });
    b.beam([0, 0.1, 0.68], [0, 0.1, 0.76], 0.24, "#b5862f", { sides: 7 });
  });
}

export default function lookout(b) {
  // Flat stones worn into the top of the hill, around the bench.
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4;
    const r = 0.55 * Math.sqrt(i) + 0.3;
    const [x, z] = [-64 + Math.sin(a) * r * 1.25, 72.9 + Math.cos(a) * r * 0.9];
    b.tube(0.44 + b.rand() * 0.16, 0.42, 0.14, i % 3 ? PAINT.stone : PAINT.stoneDark, [x, terrainHeight(x, z) - 0.08, z], b.rand() * 3, { sides: 6 });
  }
  hillSteps(b, [-64, 74], 32);
  b.on(seat.x, seat.z, seat.yaw, () => bench(b, { w: seat.w }));
  b.on(flag.x, flag.z, flag.yaw, () => flagpole(b, { h: 9.5, w: 3.4 }));
  b.on(spyglass.x, spyglass.z, spyglass.yaw + 0.5, telescope);
  b.on(beacon.x, beacon.z, beacon.yaw, pyre);
  b.on(cairn.x, cairn.z, 0, () => {
    const layers = [[0.95, 7, 0.46], [0.72, 6, 0.4], [0.5, 5, 0.36], [0.28, 3, 0.32]];
    let y = 0;
    for (const [r, n, size] of layers) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + y * 3;
        b.ball([size, size * 0.66, size * 0.85], b.rand() < 0.5 ? PAINT.stone : PAINT.stoneDark, [Math.sin(a) * r * 0.8, y + size * 0.4, Math.cos(a) * r * 0.8], a, { rough: 0.14 });
      }
      y += size * 1.02;
    }
    b.ball([0.3, 0.36, 0.28], PAINT.stone, [0, y + 0.14, 0], 1, { rough: 0.12 });
  });
  boulder(b, [-61.9, terrainHeight(-61.9, 79) , 79], 0.7, PAINT.stone, true);
}
