import { BRIDGES, DECKS, WATER_Y, bridgeDeckY, terrainHeight } from "@lib/3d/terrain";
import { PAINT, afloat, crate, lampPost, lantern, plank, rope, rowboat } from "@components/3d/places/kit";
import { gull } from "@components/3d/places/harbour";

// Everything you can stand on over water. Where the bridges and decks are and
// how high they carry you is decided in lib/3d/terrain.js; this only builds
// what's listed there.

/** Birch log: white bark with a few dark scars. */
function birchLog(b, from, to, size) {
  b.beam(from, to, size, PAINT.birchBark, { sides: 6, caps: true });
  if (b.low && size < 0.16) return; // the rails are in scars from end to end
  const scars = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) / 0.7));
  for (let i = 0; i < scars; i++) {
    const t = (i + 0.25 + b.rand() * 0.5) / scars;
    const p = (k) => from.map((v, n) => v + (to[n] - v) * k);
    b.beam(p(t), p(Math.min(1, t + 0.05 / Math.max(0.4, scars * 0.5))), size * 1.06, PAINT.birchMark, { sides: 6, caps: false });
  }
}

const STYLES = {
  village: { board: PAINT.timber, odd: "#94683e", frame: PAINT.timberDark },
  birch: { board: PAINT.birch, odd: "#cbb78d", frame: PAINT.birchBark, log: true },
};

function archedBridge(b, bridge, style) {
  const { halfWidth, halfLength } = bridge;
  const y = (z) => bridgeDeckY(z, bridge);
  const beam = style.log
    ? (from, to, size) => birchLog(b, from, to, size)
    : (from, to, size) => b.beam(from, to, size, style.frame, { caps: false });

  const boards = Math.round((halfLength * 2) / 0.42);
  for (let i = 0; i < boards; i++) {
    const [z0, z1] = [-halfLength + (i * 2 * halfLength) / boards, -halfLength + ((i + 1) * 2 * halfLength) / boards - 0.04];
    plank(b, [0, y(z0), z0], [0, y(z1), z1], halfWidth * 2 + 0.36 + b.rand() * 0.1, b.rand() < 0.3 ? style.odd : style.board, 0.11);
  }

  const bays = Math.round((halfLength * 2) / 1.9);
  const at = (i) => -halfLength + 0.35 + (i * (halfLength * 2 - 0.7)) / bays;
  for (const s of [-1, 1]) {
    const x = s * (halfWidth + 0.12);
    for (let i = 0; i <= bays; i++) {
      const z = at(i);
      beam([x, y(z) - 0.3, z], [x, y(z) + 1.08, z], 0.17);
      if (i === bays) break;
      const z2 = at(i + 1);
      beam([x, y(z) + 1.02, z - 0.05], [x, y(z2) + 1.02, z2 + 0.05], 0.15);
      if (style.log) {
        b.beam([x, y(z) + 0.16, z], [x, y(z2) + 0.9, z2], 0.08, PAINT.timber, { caps: false });
        b.beam([x, y(z) + 0.9, z], [x, y(z2) + 0.16, z2], 0.08, PAINT.timber, { caps: false });
      } else {
        b.beam([x, y(z) + 0.56, z], [x, y(z2) + 0.56, z2], 0.1, PAINT.timber, { caps: false });
      }
      // Bearers under the deck.
      b.beam([x * 0.86, y(z) - 0.26, z - 0.04], [x * 0.86, y(z2) - 0.26, z2 + 0.04], 0.3, PAINT.timberDark, { caps: false });
    }
  }
  return y;
}

function villageBridge(b, bridge) {
  const { halfWidth, halfLength } = bridge;
  const y = archedBridge(b, bridge, STYLES.village);
  for (const z of [-4.5, 4.5]) {
    const top = y(z) - 0.35;
    b.box([halfWidth * 2 + 0.7, 2.9 + top, 1.25], PAINT.stoneDark, [0, -2.9, z], 0, { taper: 0.9 });
    b.box([halfWidth * 2 + 0.9, 0.22, 1.4], PAINT.stone, [0, top - 0.08, z], 0, { skip: "" });
    // Cutwaters, so the piers look like they've met the river before.
    for (const s of [-1, 1]) b.at([s * (halfWidth + 0.3), -2.9, z], 0, () => b.tube(0.72, 0.5, 2.9 + top - 0.3, PAINT.stoneDark, [0, 0, 0], 0, { sides: 6 }));
  }
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) {
      const z = e * (halfLength - 0.35);
      b.box([0.3, 1.5, 0.3], PAINT.timberDark, [s * (halfWidth + 0.12), y(z) - 0.1, z]);
      b.box([0.42, 0.1, 0.42], PAINT.timber, [s * (halfWidth + 0.12), y(z) + 1.38, z], 0, { skip: "" });
      if (s !== e) lantern(b, [s * (halfWidth + 0.12), y(z) + 2.02, z]);
    }
  }
}

function birchBridge(b, bridge) {
  const { halfWidth } = bridge;
  const y = archedBridge(b, bridge, STYLES.birch);
  for (const z of [-5.2, 0, 5.2]) {
    for (const s of [-1, 1]) birchLog(b, [s * (halfWidth + 0.35), -3.4, z], [s * (halfWidth - 0.25), y(z) - 0.35, z], 0.3);
    b.beam([-halfWidth - 0.2, y(z) - 0.42, z], [halfWidth + 0.2, y(z) - 0.42, z], 0.26, PAINT.timberDark);
    b.beam([-halfWidth - 0.15, -0.9, z], [halfWidth, y(z) - 0.6, z], 0.12, PAINT.timber, { caps: false });
  }
}

function boardwalk(b, { x, z, halfWidth, halfLength, flat }) {
  const boards = Math.round((halfLength * 2) / 0.4);
  for (let i = 0; i < boards; i++) {
    const w = halfWidth * 2 + 0.1 + b.rand() * 0.12;
    b.box([w, 0.09, 0.355], b.rand() < 0.35 ? PAINT.driftwood : PAINT.timber, [(b.rand() - 0.5) * 0.06, flat - 0.09, -halfLength + ((i + 0.5) * halfLength * 2) / boards]);
  }
  for (const s of [-1, 1]) b.beam([s * (halfWidth - 0.2), flat - 0.2, -halfLength], [s * (halfWidth - 0.2), flat - 0.2, halfLength], 0.2, PAINT.timberDark);
  const bays = 9;
  for (let i = 0; i <= bays; i++) {
    const pz = -halfLength + 0.3 + (i * (halfLength * 2 - 0.6)) / bays;
    if (terrainHeight(x, z + pz) > flat) continue;
    b.beam([-halfWidth - 0.1, flat - 0.36, pz], [halfWidth + 0.1, flat - 0.36, pz], 0.16, PAINT.timberDark);
    for (const s of [-1, 1]) {
      const px = s * (halfWidth + 0.06);
      b.tube(0.1, 0.085, 4.1, PAINT.timberDark, [px, flat - 3.2, pz], 0, { sides: 6, topColor: PAINT.birch });
      const pz2 = pz + (halfLength * 2 - 0.6) / bays;
      if (i < bays && terrainHeight(x, z + pz2) < flat) rope(b, [px, flat + 0.8, pz], [px, flat + 0.8, pz2], { sag: 0.16, n: 5 });
    }
  }
}

function deckBoards(b, { halfX, halfZ, y }, { odd = PAINT.driftwood } = {}) {
  const n = Math.round((halfZ * 2) / 0.4);
  for (let i = 0; i < n; i++) {
    b.box([halfX * 2 + 0.06 + b.rand() * 0.08, 0.1, (halfZ * 2) / n - 0.045], b.rand() < 0.3 ? odd : PAINT.timber, [0, y - 0.1, -halfZ + ((i + 0.5) * halfZ * 2) / n]);
  }
  for (const s of [-1, 1]) b.beam([s * (halfX - 0.25), y - 0.22, -halfZ], [s * (halfX - 0.25), y - 0.22, halfZ], 0.22, PAINT.timberDark);
}

function piles(b, { x, z, halfX, halfZ, y }, { every, top = 0.3, r = 0.15 }) {
  const n = Math.max(1, Math.round((halfZ * 2 - 0.6) / every));
  const spots = [];
  for (let i = 0; i <= n; i++) {
    const pz = -halfZ + 0.3 + (i * (halfZ * 2 - 0.6)) / n;
    const wet = terrainHeight(x, z + pz) < WATER_Y + 0.3;
    for (const s of [-1, 1]) {
      b.tube(r, r, 4.2 + top, PAINT.timberDark, [s * halfX, y - 4.2, pz], 0, { sides: 7, topColor: PAINT.birch });
      if (wet) spots.push([s * halfX, y + top, pz]);
    }
  }
  return spots;
}

/** Ladder down into the water at the end of a deck, facing +z. */
function ladder(b, [x, y, z]) {
  for (const s of [-1, 1]) {
    b.beam([x + s * 0.24, y - 1.5, z + 0.06], [x + s * 0.24, y + 0.75, z + 0.06], 0.06, PAINT.white);
    b.beam([x + s * 0.24, y + 0.75, z + 0.06], [x + s * 0.24, y + 0.75, z - 0.35], 0.06, PAINT.white);
  }
  for (let i = 0; i < 5; i++) b.beam([x - 0.24, y - 1.3 + i * 0.28, z + 0.06], [x + 0.24, y - 1.3 + i * 0.28, z + 0.06], 0.05, PAINT.white, { caps: false });
}

const DECK_STYLES = {
  "fishing-pier": (b, deck) => {
    const { x, z, halfX, halfZ, y } = deck;
    deckBoards(b, deck);
    piles(b, deck, { every: 2.2, top: 0.25 });
    b.at([halfX, y - 0.05, halfZ - 0.4], -Math.PI / 2, () => lampPost(b, { h: 2.2 }));
    crate(b, [-0.8, y, -halfZ + 1.1], 0.3, { s: 0.6 });
    b.tube(0.17, 0.2, 0.32, "#7f9ea3", [0.9, y, 0.7], 0, { sides: 8, topColor: "#4f6f78" });
    // Rod left leaning over the end, line in the water.
    b.beam([0.3, y + 0.1, halfZ - 0.9], [0.55, y + 1.5, halfZ + 1.1], 0.045, PAINT.timberDark, { end: 0.02 });
    b.beam([0.55, y + 1.5, halfZ + 1.1], [0.6, WATER_Y, halfZ + 1.6], 0.012, PAINT.white, { caps: false });
    b.at([-halfX - 1.05, WATER_Y - 0.17, halfZ - 0.9], 0.2, () => afloat(b, () => rowboat(b, { color: PAINT.timber, rim: PAINT.falu }), { phase: x + z }));
  },
  "harbour-pier": (b, deck) => {
    const { halfX, halfZ, y } = deck;
    deckBoards(b, deck);
    const tops = piles(b, deck, { every: 3, top: 0.34, r: 0.17 });
    for (const [s, z] of [[-1, -halfZ + 0.9], [1, 1.2], [-1, halfZ - 0.5]]) {
      b.at([s * (halfX - 0.16), y, z], (-s * Math.PI) / 2, () => lampPost(b, { h: 2.5 }));
    }
    // Ramp up from the quay.
    for (let i = 0; i < 4; i++) {
      const at = (k) => [0, y - 0.42 + k * 0.42, -halfZ - 1.1 + k * 1.15];
      plank(b, at(i / 4), at((i + 0.9) / 4), halfX * 2 - 0.1 - b.rand() * 0.12, i === 1 ? PAINT.driftwood : PAINT.timber, 0.1);
    }
    ladder(b, [0.7, y, halfZ]);
    crate(b, [1.15, y, halfZ - 1.6], 0.2, { s: 0.6 });
    crate(b, [1.1, y, halfZ - 2.4], -0.3, { s: 0.52, color: "#7f9ea3" });
    for (let i = 0; i < 3; i++) b.tube(0.3 - i * 0.03, 0.3 - i * 0.03, 0.07, PAINT.rope, [-1.1, y + i * 0.065, 3.2], i, { sides: 9 });
    const perch = tops.filter((_, i) => i % 5 === 2);
    perch.forEach((p, i) => b.at(p, 0, () => gull(b, i * 2.1 + 0.4)));
  },
  "tarn-jetty": (b, deck) => {
    const { halfX, halfZ, y } = deck;
    deckBoards(b, deck);
    piles(b, deck, { every: 2.4, top: 0.06, r: 0.12 });
    ladder(b, [-0.4, y, halfZ]);
    b.at([halfX - 0.1, y, halfZ - 0.3], -Math.PI / 2, () => lampPost(b, { h: 1.7 }));
    b.box([0.5, 0.05, 0.34], PAINT.birch, [0.75, y + 0.36, halfZ - 1.5], 0, { skip: "" });
    for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box([0.05, 0.36, 0.05], PAINT.timberDark, [0.75 + lx * 0.19, y, halfZ - 1.5 + lz * 0.12]);
    b.box([0.42, 0.09, 0.28], PAINT.white, [0.75, y + 0.41, halfZ - 1.5], 0.1);
    b.box([0.42, 0.06, 0.28], "#d2705c", [0.75, y + 0.5, halfZ - 1.5], 0.06);
  },
};

const BRIDGE_STYLES = { bridge: villageBridge, "birch-bridge": birchBridge };

/** Draws one bridge or deck from terrain.js by its id. */
export function crossing(b, id) {
  const bridge = BRIDGES.find((item) => item.id === id);
  if (bridge) {
    const draw = bridge.flat !== undefined ? boardwalk : BRIDGE_STYLES[id] ?? villageBridge;
    return b.at([bridge.x, 0, bridge.z], 0, () => draw(b, bridge));
  }
  const deck = DECKS.find((item) => item.id === id);
  return b.at([deck.x, 0, deck.z], 0, () => {
    if (DECK_STYLES[id]) return DECK_STYLES[id](b, deck);
    deckBoards(b, deck);
    return piles(b, deck, { every: 2.4 });
  });
}
