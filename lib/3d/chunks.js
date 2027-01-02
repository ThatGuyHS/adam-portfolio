// Stamps plants into square blocks of country. Every block becomes one mesh
// with one draw call, whatever grows in it, and is culled as a unit.

import { PLANTS } from "@lib/3d/plants";

export const SWAY_MAX = 0.5; // world units; what a full alpha channel stands for

/**
 * `items` are { kind, variant, x, y, z, turn, width, height, tint, rank }.
 * Rank (0..1) decides who goes first when the machine can't keep up: items
 * are laid out in rank order, so drawing the first `lean` indices draws the
 * plants ranked below `leanRank`.
 */
export function buildChunks(items, size, leanRank = 1) {
  const blocks = new Map();
  for (const item of items) {
    const key = `${Math.floor(item.x / size)},${Math.floor(item.z / size)}`;
    if (!blocks.has(key)) blocks.set(key, []);
    blocks.get(key).push(item);
  }
  return [...blocks.entries()].map(([key, list]) => stampBlock(key, list, leanRank));
}

function stampBlock(key, items, leanRank) {
  items.sort((a, b) => a.rank - b.rank);
  let vertices = 0;
  let indices = 0;
  for (const item of items) {
    const kinds = PLANTS[item.kind];
    item.shape = kinds[item.variant % kinds.length];
    vertices += item.shape.count;
    indices += item.shape.index.length;
  }

  const position = new Float32Array(vertices * 3);
  const color = new Uint8Array(vertices * 4);
  const index = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  let v = 0;
  let n = 0;
  let lean = 0;

  for (const { shape, x, y, z, turn, width, height, tint, rank } of items) {
    const { points, colors, sway } = shape;
    const cos = Math.cos(turn) * width;
    const sin = Math.sin(turn) * width;
    const base = v;
    for (let i = 0; i < shape.index.length; i++) index[n++] = base + shape.index[i];
    if (rank < leanRank) lean = n;

    for (let i = 0; i < sway.length; i++, v++) {
      const px = points[i * 3];
      const pz = points[i * 3 + 2];
      const wx = x + px * cos + pz * sin;
      const wy = y + points[i * 3 + 1] * height;
      const wz = z - px * sin + pz * cos;
      position[v * 3] = wx;
      position[v * 3 + 1] = wy;
      position[v * 3 + 2] = wz;
      if (wx < min[0]) min[0] = wx;
      if (wy < min[1]) min[1] = wy;
      if (wz < min[2]) min[2] = wz;
      if (wx > max[0]) max[0] = wx;
      if (wy > max[1]) max[1] = wy;
      if (wz > max[2]) max[2] = wz;

      const share = shape.tint[i];
      for (let c = 0; c < 3; c++) {
        const value = colors[i * 3 + c] * (1 + (tint[c] - 1) * share);
        // Stored as square roots, squared back in the shader (foliage.js).
        color[v * 4 + c] = value >= 1 ? 255 : Math.sqrt(value) * 255;
      }
      const reach = (sway[i] * height) / SWAY_MAX;
      color[v * 4 + 3] = reach >= 1 ? 255 : reach * 255;
    }
  }
  for (const item of items) item.shape = null;

  return {
    key,
    position,
    color,
    index,
    lean,
    center: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
    radius: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2 + 0.5,
  };
}
