// What a spruce, a lupin or a mossy stone looks like. Several of each, so a
// wood isn't one tree repeated; sizes are in world units at scale 1.

import { mulberry32, lerp } from "@lib/3d/terrain";
import { Shape, blend, rgb } from "@lib/3d/shape";

const BARK = rgb("#6d4f3a");
const BARK_DARK = rgb("#4f3a2e");

function many(seed, count, build) {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    const shape = new Shape();
    build(shape, rand, i);
    return shape;
  });
}

// --- trees -------------------------------------------------------------------

const spruce = many(11, 5, (s, rand, i) => {
  const storeys = 5 + (i % 2);
  const width = 1.55 + rand() * 0.55;
  const height = 6.6 + rand() * 1.4;
  s.tube([[0, -0.4, 0, 0.26], [0, height * 0.5, 0, 0.14]], 5, BARK_DARK, BARK);
  const heart = rgb("#2c5a48");
  const rim = rgb(i % 2 ? "#6d9c5c" : "#5c9263");
  const under = rgb("#23453a");
  for (let k = 0; k < storeys; k++) {
    const t = k / (storeys - 1);
    s.skirt({
      y: 0.95 + t * (height - 2.5),
      rise: lerp(2, 1.55, t),
      r: width * lerp(1, 0.3, t ** 0.85),
      sides: k < 2 ? 9 : 8,
      heart,
      rim: blend(rim, rgb("#8fb26a"), t * 0.35),
      under,
      sway: 0.02 + 0.13 * t * t,
      rand,
    });
  }
});

const pine = many(23, 4, (s, rand) => {
  const lean = (rand() - 0.5) * 0.9;
  const h = 6.2 + rand() * 1.4;
  s.tube(
    [[0, -0.4, 0, 0.27], [lean * 0.25, h * 0.45, 0, 0.19], [lean, h, 0.1, 0.07]],
    5,
    rgb("#6b4c3c"),
    rgb("#c98a58"),
    { sway: 0.1 }
  );
  const top = rgb("#8fae62");
  const bottom = rgb("#35594a");
  // Lumps climbing round the top half of the trunk, smaller as they go up, so
  // the crown is ragged and taller than wide like a Scots pine's.
  const spin = rand() * 6.28;
  const lumps = 6;
  for (let k = 0; k < lumps; k++) {
    const t = k / (lumps - 1);
    const a = spin + k * 2.3;
    const d = lerp(0.95, 0, t ** 1.5);
    const r = lerp(1.05, 0.72, t) * (0.88 + rand() * 0.24);
    s.ball({
      at: [lerp(lean * 0.45, lean, t) + Math.cos(a) * d, h * lerp(0.6, 1.08, t), Math.sin(a) * d],
      r: [r * 1.12, r * 0.74, r * 1.12],
      top, bottom, rough: 0.4, sway: 0.06 + t * 0.08, rand,
    });
  }
});

const birch = many(37, 5, (s, rand) => {
  const lean = (rand() - 0.5) * 0.9;
  const h = 5.6 + rand() * 1.2;
  const white = rgb("#f3eee2");
  s.tube(
    [[0, -0.4, 0, 0.17], [lean * 0.3, h * 0.5, 0, 0.12], [lean, h * 0.95, 0, 0.05]],
    5,
    white,
    rgb("#d9d2c4"),
    { sway: 0.12 }
  );
  // The black marks, as chips standing just proud of the bark.
  const mark = rgb("#4a4440");
  for (let k = 0; k < 7; k++) {
    const y = 0.25 + k * 0.36 + rand() * 0.15;
    const t = (y + 0.4) / (h * 0.5 + 0.4);
    const x = lean * 0.3 * t;
    const r = lerp(0.17, 0.12, t) + 0.012;
    const a = rand() * 6.28;
    const w = 0.5 + rand() * 0.4;
    const p = [a, a + w, a + w / 2].map((b, n) =>
      s.vertex(x + Math.cos(b) * r, y + (n === 2 ? 0.1 : 0), Math.sin(b) * r, mark, 0, 0)
    );
    s.faceFrom(p[0], p[1], p[2], x, y, 0);
  }
  const top = rgb("#bdd36a");
  const bottom = rgb("#6c9a4c");
  const lump = (x, y, z, r, tall, fine, sway) =>
    s.ball({ at: [x, y, z], r: [r, r * tall, r], top, bottom, fine, rough: 0.36, sway, rand });
  lump(lean * 0.55, h * 0.64, 0, 1.15, 0.95, true, 0.1);
  lump(lean * 0.6 + 0.62, h * 0.78, 0.25, 0.82, 1, false, 0.13);
  lump(lean * 0.7 - 0.6, h * 0.8, -0.3, 0.8, 1.05, false, 0.13);
  lump(lean, h * 0.97, 0.05, 0.78, 1.15, false, 0.17);
});

const oak = many(41, 4, (s, rand) => {
  s.tube([[0, -0.4, 0, 0.5], [0.05, 1.3, 0, 0.32], [0.1, 2.9, 0, 0.24]], 6, BARK_DARK, BARK);
  const top = rgb("#9dbb55");
  const bottom = rgb("#44703c");
  const lump = (x, y, z, r, fine) =>
    s.ball({
      at: [x, y, z],
      r: [r, r * 0.82, r],
      top: blend(top, bottom, Math.max(0, 4.4 - y) * 0.22),
      bottom,
      fine,
      rough: 0.26,
      sway: 0.03 + y * 0.012,
      rand,
    });
  lump(0, 3.9, 0, 2, true);
  const spin = rand() * 6.28;
  for (let k = 0; k < 5; k++) {
    const a = spin + (k / 5) * 6.28 + rand() * 0.4;
    const d = 1.3 + rand() * 0.35;
    lump(Math.cos(a) * d, 3.35 + rand() * 0.7, Math.sin(a) * d, 1.15 + rand() * 0.35, false);
  }
  lump(0.2, 5.1, -0.1, 1.35, true);
});

const apple = many(53, 3, (s, rand) => {
  s.tube([[0, -0.3, 0, 0.2], [0.08, 1.6, 0, 0.12]], 5, BARK_DARK, BARK);
  const top = rgb("#a3c05c");
  const bottom = rgb("#54823f");
  s.ball({ at: [0, 2.15, 0], r: [1.3, 1, 1.3], top, bottom, fine: true, rough: 0.24, sway: 0.05, rand });
  s.ball({ at: [0.45, 2.85, 0.15], r: 0.8, top, bottom, rough: 0.24, sway: 0.07, rand });
  const red = rgb("#d4503a");
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4 + rand();
    const y = 1.7 + rand() * 1.1;
    const r = 1.18 - Math.abs(y - 2.15) * 0.35;
    s.ball({
      at: [Math.cos(a) * r, y, Math.sin(a) * r],
      r: 0.13,
      top: red,
      bottom: red,
      rough: 0,
      sway: 0.05,
      tint: 0,
      rand,
    });
  }
});

const bush = many(67, 5, (s, rand, i) => {
  const top = rgb(i % 2 ? "#9fbb5a" : "#7fa757");
  const bottom = rgb("#41693d");
  const lumps = 2 + (i % 3);
  for (let k = 0; k < lumps; k++) {
    const a = k * 2.2 + rand();
    const d = k === 0 ? 0 : 0.55 + rand() * 0.25;
    const r = 0.72 - k * 0.1 + rand() * 0.15;
    s.ball({
      at: [Math.cos(a) * d, r * 0.55, Math.sin(a) * d],
      r: [r, r * 0.85, r],
      top,
      bottom,
      rough: 0.3,
      sway: 0.03,
      rand,
      flat: -0.55,
    });
  }
});

/** Juniper: the dark candle of a dry slope. */
const juniper = many(71, 3, (s, rand) => {
  const heart = rgb("#3f6a56");
  const rim = rgb("#7c9f72");
  const h = 1.9 + rand() * 0.9;
  s.skirt({ y: 0.1, rise: h, r: 0.62, sides: 7, heart: rim, rim: heart, sway: 0.03, rand });
  s.skirt({ y: 0.25, rise: h * 0.7, r: 0.5, sides: 6, heart: rim, rim: heart, sway: 0.03, rand, x: 0.3, z: 0.18 });
});

// --- stone and dead wood -------------------------------------------------------

const MOSS = rgb("#7d9a4a");

const stone = many(79, 6, (s, rand, i) => {
  const grey = rgb(["#a7a49a", "#96968f", "#b1a897"][i % 3]);
  const dark = rgb("#6e6c6a");
  const mossy = i % 2 === 0;
  s.ball({
    at: [0, 0.12, 0],
    r: [0.55 + rand() * 0.25, 0.36 + rand() * 0.14, 0.45 + rand() * 0.2],
    top: blend(grey, rgb("#dcd4c2"), 0.45),
    moss: mossy ? MOSS : null,
    bottom: blend(grey, dark, 0.7),
    rough: 0.34,
    rand,
    flat: -0.5,
  });
});

const boulder = many(83, 4, (s, rand, i) => {
  const wet = rgb("#6d7075");
  s.ball({
    at: [0, 0.25, 0],
    r: [1.1 + rand() * 0.5, 0.85 + rand() * 0.35, 1 + rand() * 0.4],
    top: rgb("#bdb8ab"),
    moss: i % 2 ? MOSS : null,
    bottom: wet,
    fine: true,
    rough: 0.3,
    rand,
    flat: -0.6,
  });
});

const log = many(89, 2, (s, rand) => {
  const length = 1.5 + rand() * 0.8;
  const sides = 6;
  const rings = [-length, length].map((x) =>
    Array.from({ length: sides }, (_, k) => {
      const a = (k / sides) * Math.PI * 2;
      const up = Math.sin(a);
      return s.vertex(
        x,
        0.22 + up * 0.26,
        Math.cos(a) * 0.26,
        up > 0.4 ? blend(BARK, MOSS, 0.7) : BARK_DARK,
        0,
        0
      );
    })
  );
  for (let k = 0; k < sides; k++) {
    const n = (k + 1) % sides;
    s.faceFrom(rings[0][k], rings[0][n], rings[1][k], 0, 0.22, 0);
    s.faceFrom(rings[0][n], rings[1][n], rings[1][k], 0, 0.22, 0);
  }
  for (const x of [-length, length]) {
    const c = s.vertex(x, 0.22, 0, rgb("#d8b27c"), 0, 0);
    const ring = Array.from({ length: sides }, (_, k) => {
      const a = (k / sides) * Math.PI * 2;
      return s.vertex(x, 0.22 + Math.sin(a) * 0.26, Math.cos(a) * 0.26, rgb("#c39a66"), 0, 0);
    });
    for (let k = 0; k < sides; k++) s.faceFrom(c, ring[k], ring[(k + 1) % sides], 0, 0.22, 0);
  }
});

const mushroom = many(97, 3, (s, rand, i) => {
  const cap = rgb(["#cf4430", "#d8a05a", "#b9693f"][i]);
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1 + rand();
    const d = k === 0 ? 0 : 0.22 + rand() * 0.16;
    const h = 0.3 - k * 0.06;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    s.tube([[x, -0.05, z, 0.045], [x, h, z, 0.035]], 4, rgb("#efe6d3"), rgb("#efe6d3"));
    s.skirt({
      y: h - 0.03, rise: 0.12, r: 0.17 - k * 0.03, sides: 6, x, z,
      heart: blend(cap, [1, 1, 1], 0.12), rim: cap, under: rgb("#e9dcc2"), sway: 0, rand,
    });
  }
});

// --- small life, drawn as blades -----------------------------------------------

const WHITE = [1, 1, 1];

/** Grass is modelled in greys and takes the ground's own colour as its tint. */
const grass = many(101, 6, (s, rand, i) => {
  const blades = 6;
  for (let k = 0; k < blades; k++) {
    const a = k * 2.5 + rand();
    const d = 0.05 + rand() * 0.24;
    s.blade(
      Math.cos(a) * d, Math.sin(a) * d, rand() * 6.28,
      0.13 + rand() * 0.07,
      0.3 + rand() * 0.34 + (i > 3 ? 0.14 : 0),
      (rand() - 0.5) * 0.42,
      [0.8, 0.84, 0.8],
      [1.3, 1.25, 1],
      0.12,
      { y: -0.06, tint: 1 }
    );
  }
});

/** Taller grass gone to seed, straw at the tips. */
const hay = many(103, 4, (s, rand) => {
  for (let k = 0; k < 6; k++) {
    const a = k * 2.5 + rand();
    const d = 0.06 + rand() * 0.2;
    s.blade(
      Math.cos(a) * d, Math.sin(a) * d, rand() * 6.28,
      0.07 + rand() * 0.04, 0.65 + rand() * 0.45, (rand() - 0.5) * 0.5,
      [0.86, 0.86, 0.84], [2.0, 1.62, 1.3], 0.22, { y: -0.06, tint: 1 }
    );
  }
});

const STEM = rgb("#5f8f45");
const STEM_DARK = rgb("#48753c");

function stemmed(seed, { stems, height, petals, heart, spread = 0.3, size = 0.13, leaves = 2 }) {
  return many(seed, 4, (s, rand) => {
    for (let k = 0; k < leaves; k++) {
      s.blade((rand() - 0.5) * 0.2, (rand() - 0.5) * 0.2, rand() * 6.28, 0.12, 0.24, 0.15, STEM_DARK, STEM, 0.04);
    }
    for (let k = 0; k < stems; k++) {
      const a = k * 2.4 + rand();
      const d = spread * Math.sqrt((k + 0.3) / stems);
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d;
      const h = height * (0.75 + rand() * 0.5);
      const sway = 0.12 * (h / 0.5);
      s.blade(x, z, rand() * 3, 0.045, h, 0, STEM_DARK, STEM, sway, { y: -0.05 });
      // A five-petalled cup, tipped a little towards the viewer's side.
      const r = size * (0.8 + rand() * 0.4);
      const c = s.vertex(x, h - 0.02, z, heart, sway, 0);
      // Petals rather than a disc: every other point pulled in to the heart.
      const inner = blend(petals, heart, 0.35);
      const ring = Array.from({ length: 10 }, (_, n) => {
        const b = n * 0.6283 + a;
        const q = n % 2 ? r * 0.42 : r;
        return s.vertex(
          x + Math.cos(b) * q, h + 0.045 + Math.sin(b + k) * q * 0.35, z + Math.sin(b) * q,
          n % 2 ? inner : petals, sway
        );
      });
      for (let n = 0; n < 10; n++) s.face(c, ring[(n + 1) % 10], ring[n]);
    }
  });
}

const daisy = stemmed(107, { stems: 5, height: 0.44, petals: rgb("#fdfaf0"), heart: rgb("#f2b632"), size: 0.13 });
const buttercup = stemmed(109, { stems: 5, height: 0.34, petals: rgb("#f9d443"), heart: rgb("#e0a128"), size: 0.09 });
const poppy = stemmed(113, { stems: 4, height: 0.5, petals: rgb("#e2573c"), heart: rgb("#5d2a26"), size: 0.16 });
const cornflower = stemmed(127, { stems: 5, height: 0.48, petals: rgb("#6f92e2"), heart: rgb("#4450a8"), size: 0.095 });

/** Lupins: spires, tinted per plant from blue to pink. */
const lupin = many(131, 5, (s, rand) => {
  for (let k = 0; k < 5; k++) {
    s.blade((rand() - 0.5) * 0.3, (rand() - 0.5) * 0.3, rand() * 6.28, 0.2, 0.32, 0.26, STEM_DARK, STEM, 0.05);
  }
  const spires = 3 + Math.floor(rand() * 2);
  for (let k = 0; k < spires; k++) {
    const a = k * 2.2 + rand();
    const d = k === 0 ? 0 : 0.2 + rand() * 0.14;
    const h = 0.34 + rand() * 0.22;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    s.blade(x, z, rand() * 3, 0.05, h + 0.1, 0, STEM_DARK, STEM, 0.1, { y: -0.05 });
    s.spire(x, h, z, 0.125, 0.5 + rand() * 0.24, [0.66, 0.6, 0.66], [1.35, 1.4, 1.2], 0.15, { turn: rand() * 2 });
  }
});

/** Rosebay willowherb, the magenta edge of every clearing. */
const fireweed = many(137, 4, (s, rand) => {
  for (let k = 0; k < 4; k++) {
    const a = k * 2.3 + rand();
    const d = 0.1 + rand() * 0.25;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    const h = 0.7 + rand() * 0.35;
    s.blade(x, z, rand() * 3, 0.07, h, 0, STEM_DARK, STEM, 0.16, { y: -0.05 });
    s.spire(x, h * 0.78, z, 0.1, 0.56 + rand() * 0.16, rgb("#e08cba"), rgb("#bd5f9c"), 0.2, { tint: 0, turn: rand() * 2 });
  }
});

const fern = many(139, 4, (s, rand) => {
  const fronds = 7;
  const low = rgb("#3f7040");
  const high = rgb("#8dbb58");
  for (let k = 0; k < fronds; k++) {
    const a = (k / fronds) * 6.28 + rand() * 0.5;
    const r = 0.5 + rand() * 0.25;
    const h = 0.36 + rand() * 0.16;
    const cx = Math.cos(a);
    const cz = Math.sin(a);
    const w = 0.13;
    const root = s.vertex(0, 0, 0, low, 0);
    const left = s.vertex(cx * r * 0.55 - cz * w, h, cz * r * 0.55 + cx * w, blend(low, high, 0.6), 0.05);
    const right = s.vertex(cx * r * 0.55 + cz * w, h, cz * r * 0.55 - cx * w, blend(low, high, 0.8), 0.05);
    const tip = s.vertex(cx * r * 1.15, h * 0.72, cz * r * 1.15, high, 0.08);
    s.face(root, left, right);
    s.face(left, tip, right);
  }
});

const reed = many(149, 5, (s, rand, i) => {
  const low = rgb("#5b7f45");
  const high = rgb("#b5c267");
  for (let k = 0; k < 8; k++) {
    const a = k * 2.4 + rand();
    const d = 0.08 + rand() * 0.32;
    s.blade(Math.cos(a) * d, Math.sin(a) * d, rand() * 6.28, 0.085, 1.1 + rand() * 0.9, (rand() - 0.5) * 0.7, low, high, 0.26, { y: -0.3 });
  }
  if (i < 2) {
    for (let k = 0; k < 2; k++) {
      const x = (rand() - 0.5) * 0.5;
      const z = (rand() - 0.5) * 0.5;
      const h = 1.25 + rand() * 0.5;
      s.blade(x, z, rand() * 3, 0.05, h + 0.55, 0, low, rgb("#a89a5c"), 0.26, { y: -0.3 });
      s.tube(
        [[x, h - 0.08, z, 0.02], [x, h, z, 0.05], [x, h + 0.3, z, 0.045], [x, h + 0.38, z, 0.01]],
        4, rgb("#6b452c"), rgb("#8a5c3c"), { sway: 0.24, carried: true }
      );
    }
  }
});

/** Pads lie on the water; y 0 is the surface. */
const lily = many(151, 4, (s, rand, i) => {
  const pads = 3;
  for (let k = 0; k < pads; k++) {
    const a = k * 2.2 + rand();
    const d = k === 0 ? 0 : 0.55 + rand() * 0.3;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    const r = 0.3 + rand() * 0.16;
    const green = blend(rgb("#5d9350"), rgb("#8ab35c"), rand());
    const c = s.vertex(x, 0.01, z, blend(green, rgb("#3c6b41"), 0.4), 0);
    const ring = Array.from({ length: 8 }, (_, n) => {
      const b = a + 0.25 + (n / 7) * 5.75;
      return s.vertex(x + Math.cos(b) * r, 0.03, z + Math.sin(b) * r, green, 0);
    });
    for (let n = 0; n < 7; n++) s.face(c, ring[n + 1], ring[n]);
  }
  if (i < 2) {
    const petal = rgb(i ? "#f6c9d6" : "#fdf9f2");
    for (let k = 0; k < 7; k++) {
      s.blade(0.1, 0.05, k * 0.9, 0.13, 0.17, 0.17, blend(petal, rgb("#f0cf72"), 0.35), petal, 0, { y: 0.03 });
    }
  }
});

/** One plant of a lavender row; they stand close enough to close the row. */
const lavender = many(157, 5, (s, rand) => {
  const low = rgb("#6f8558");
  for (let k = 0; k < 9; k++) {
    const a = k * 0.7 + rand() * 0.4;
    const d = 0.1 + rand() * 0.12;
    s.blade(Math.cos(a) * d, Math.sin(a) * d, a + 1.57, 0.3, 0.4, -0.18, low, rgb("#92a06f"), 0.05, { y: -0.08 });
  }
  for (let k = 0; k < 20; k++) {
    const a = k * 2.4 + rand() * 0.6;
    const d = 0.5 * Math.sqrt((k + 0.4) / 20);
    const h = 0.62 - d * d * 1.1 + rand() * 0.1;
    s.blade(Math.cos(a) * d * 0.9, Math.sin(a) * d * 0.9, a + 1.57, 0.2, 0.34, -0.1 - d * 0.2,
      rgb("#8467b6"), blend(rgb("#b18cd8"), rgb("#dbb4e6"), rand()), 0.11, { y: h - 0.26, tint: 1 });
  }
});

function cereal(seed, low, ear, tip, height) {
  return many(seed, 5, (s, rand) => {
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4 + rand();
      const d = 0.12 + rand() * 0.28;
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d;
      const h = height * (0.85 + rand() * 0.3);
      s.blade(x, z, rand() * 6.28, 0.1, h, (rand() - 0.5) * 0.2, low, ear, 0.16, { y: -0.06 });
      s.blade(x, z, rand() * 6.28, 0.13, 0.34, (rand() - 0.5) * 0.3, ear, tip, 0.2, { y: h - 0.16 });
    }
  });
}
const wheat = cereal(163, rgb("#b08a44"), rgb("#e3b85a"), rgb("#f6dd90"), 0.72);
const barley = cereal(167, rgb("#8f9a52"), rgb("#cfc678"), rgb("#efe6a8"), 0.66);

const kale = many(173, 3, (s, rand) => {
  // Broad outer leaves lying open round a pale head.
  const low = rgb("#4f8560");
  for (let k = 0; k < 8; k++) {
    const a = k * 0.785 + rand() * 0.3;
    const out = k % 2 ? 0.16 : 0.1;
    s.blade(Math.cos(a) * out, Math.sin(a) * out, a + 1.57, 0.4, k % 2 ? 0.16 : 0.28, k % 2 ? -0.3 : -0.2, low,
      blend(rgb("#86b98c"), rgb("#a9cf97"), rand()), 0.02, { y: -0.03 });
  }
  s.ball({ at: [0, 0.16, 0], r: 0.19, top: rgb("#c6de9f"), bottom: rgb("#7fb183"), rough: 0.2, rand });
});

/** Heather on the dry ground under the pines. */
const heather = many(179, 4, (s, rand) => {
  for (let k = 0; k < 16; k++) {
    const a = k * 2.4 + rand();
    const d = 0.5 * Math.sqrt((k + 0.3) / 16);
    s.blade(Math.cos(a) * d, Math.sin(a) * d, rand() * 6.28, 0.13, 0.28 + rand() * 0.12, (rand() - 0.5) * 0.2,
      rgb("#5d6b41"), blend(rgb("#b76a98"), rgb("#d99abb"), rand()), 0.03, { y: -0.05 });
  }
});

// --- the same country seen from far away ------------------------------------------

/** Two storeys and no trunk: all a spruce is at two hundred paces. */
const farSpruce = many(181, 4, (s, rand) => {
  const rim = rgb("#5f9160");
  const heart = rgb("#315f4b");
  const h = 6.5 + rand() * 2;
  s.skirt({ y: 0.3, rise: h * 0.62, r: 1.9, sides: 6, heart, rim, sway: 0, rand });
  s.skirt({ y: h * 0.42, rise: h * 0.58, r: 1.25, sides: 5, heart, rim: blend(rim, WHITE, 0.06), sway: 0, rand });
});

const farLeaf = many(191, 4, (s, rand) => {
  s.ball({ at: [0, 2.5, 0], r: [2, 2.3, 2], top: rgb("#a2bd5e"), bottom: rgb("#4f7d44"), rough: 0.3, rand, flat: -0.9 });
});

/** A whole stand of trees in two dozen triangles, for the farthest woods. */
const farStand = many(193, 5, (s, rand) => {
  for (let k = 0; k < 6; k++) {
    const a = k * 2.4 + rand();
    const d = k === 0 ? 0 : 3 + rand() * 4;
    const shade = rand() * 0.25;
    s.skirt({
      x: Math.cos(a) * d, z: Math.sin(a) * d, y: -0.5, rise: 7.5 + rand() * 4, r: 2.9, sides: 4,
      heart: blend(rgb("#5c8d60"), WHITE, shade * 0.3), rim: rgb("#33604b"), sway: 0, rand,
    });
  }
});

export const PLANTS = {
  spruce, pine, birch, oak, apple, bush, juniper,
  stone, boulder, log, mushroom,
  grass, hay, daisy, buttercup, poppy, cornflower, lupin, fireweed,
  fern, reed, lily, lavender, wheat, barley, kale, heather,
  farSpruce, farLeaf, farStand,
};
