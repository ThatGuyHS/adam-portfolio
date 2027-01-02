// Builds the land as one continuous surface, from the village green to the
// mountains. It is a quadtree of square cells: small where the eye is close or
// the ground turns sharply (banks, trails, the cliff), large out in the far
// country. Where a big cell meets small ones it is fanned from its middle
// through every corner on its rim, so there is no crack and no seam anywhere.
//
// Corners are nudged off the grid and each facet keeps its own shade, which is
// what makes it read as cut by hand rather than computed.

import {
  FALLS,
  OUTLANDS,
  beyondIsland,
  mulberry32,
  noise2,
  plateauMask,
  riverZ,
  shoreDistance,
  smoothstep,
  terrainHeight,
} from "@lib/3d/terrain";
import { distanceToPath, stripDistance } from "@constants/worldData";
import { fieldAt } from "@lib/3d/habitat";
import { paintGround, paintSlope } from "@lib/3d/ground";

const UNIT = 0.625; // the smallest cell, used on the cliff only
const ROOT = 32; // the largest, in units
const SPAN = (OUTLANDS.extent * 2) / UNIT;
const ROW = SPAN + 1;
const CHUNKS = 4; // per side; each is culled on its own

const at = (i) => i * UNIT - OUTLANDS.extent;

/** Does this cell need to be cut finer? `size` is its side in world units. */
function needsSplit(x, z, size, low) {
  const half = size * 0.71;
  const outside = beyondIsland(x, z) - half;
  const shore = Math.abs(shoreDistance(x, z)) - size;

  if (outside > 0) {
    if (shore < 3 && outside < 260) return size > 5;
    if (x > 190 && shoreDistance(x, z) < -size * 1.5) return false; // open sea
    return size > (outside < (low ? 18 : 95) ? 5 : 10);
  }
  if (size > 2.5) return true;
  const cliff = x < FALLS.x + 9 && x > FALLS.x - 11 && Math.abs(z + 34) < 78;
  if (size < 2) return cliff && !low && onFace(x, z, size);
  if (cliff) return true;
  // A phone gets small cells only where big ones show: a trail is narrower
  // than they are and would smear into the grass, and the waterline would zigzag.
  if (low) return shore < -size * 0.45 || distanceToPath(x, z) - half < 0.9;
  if (shore < 3.2) return true;
  if (distanceToPath(x, z) - half < 2.8 || stripDistance(x, z) < half) return true;
  return Boolean(fieldAt(x, z, half));
}

const onFace = (x, z, by) =>
  plateauMask(x + by, z) < 0.99 && plateauMask(x - by, z) > 0.01;

/** The cliff as it is drawn: the smooth slope the feet know about, cut into
 *  ledges. It is far too steep to stand on, so nobody can tell. The falls
 *  themselves keep the plain slope, since the water was fitted to it. */
function ledges(x, z) {
  const mask = plateauMask(x, z);
  if (mask <= 0.01 || mask >= 0.99) return 0;
  const clear =
    smoothstep((Math.abs(z - riverZ(x)) - 7) / 5) *
    (1 - smoothstep((Math.abs(x - FALLS.x) - 7) / 4)); // not the plateau's flanks
  if (clear <= 0) return 0;
  const shift = (noise2(z / 7.5, 4.2) - 0.5) * 0.9;
  const k = mask * 3 + shift * Math.sin(mask * Math.PI);
  const step = Math.floor(k);
  const cut = (step + smoothstep((k - step - 0.34) / 0.32)) / 3;
  return (Math.min(1, Math.max(0, cut)) - mask) * FALLS.plateau * clear * 0.9;
}

function collectCells(low) {
  const cells = [];
  const visit = (i, j, size) => {
    const x = at(i + size / 2);
    const z = at(j + size / 2);
    if (size > 1 && needsSplit(x, z, size * UNIT, low)) {
      const h = size / 2;
      visit(i, j, h);
      visit(i + h, j, h);
      visit(i, j + h, h);
      visit(i + h, j + h, h);
    } else {
      cells.push(i, j, size);
    }
  };
  for (let j = 0; j < SPAN; j += ROOT) for (let i = 0; i < SPAN; i += ROOT) visit(i, j, ROOT);
  return cells;
}

/** One vertex list per chunk, ready to be handed to a BufferGeometry. */
export function buildLand(quality = "high") {
  const cells = collectCells(quality === "low");

  // Every cell corner becomes a shared vertex; `reach` remembers the smallest
  // cell around it, which limits how far it may be nudged.
  const lookup = new Int32Array(ROW * ROW).fill(-1);
  const keys = [];
  const reach = [];
  const corner = (i, j, size) => {
    const key = j * ROW + i;
    let v = lookup[key];
    if (v < 0) {
      v = lookup[key] = keys.length;
      keys.push(key);
      reach.push(size);
    } else if (size < reach[v]) reach[v] = size;
  };
  for (let c = 0; c < cells.length; c += 3) {
    const i = cells[c];
    const j = cells[c + 1];
    const s = cells[c + 2];
    corner(i, j, s);
    corner(i + s, j, s);
    corner(i, j + s, s);
    corner(i + s, j + s, s);
  }

  const rand = mulberry32(1337);
  const px = [];
  const py = [];
  const pz = [];
  const shade = []; // linear rgb, three per vertex
  const shoreOf = [];
  const paint = [0, 0, 0];
  const addVertex = (x, z) => {
    const y = terrainHeight(x, z) + ledges(x, z);
    px.push(x);
    py.push(y);
    pz.push(z);
    shoreOf.push(paintGround(x, z, y, paint));
    shade.push(paint[0], paint[1], paint[2]);
    return px.length - 1;
  };
  for (let v = 0; v < keys.length; v++) {
    const i = keys[v] % ROW;
    const j = (keys[v] - i) / ROW;
    const rim = i === 0 || j === 0 || i === SPAN || j === SPAN;
    const nudge = rim ? 0 : reach[v] * UNIT * 0.52;
    addVertex(at(i) + (rand() - 0.5) * nudge, at(j) + (rand() - 0.5) * nudge);
  }

  const chunks = Array.from({ length: CHUNKS * CHUNKS }, () => ({
    position: [],
    color: [],
  }));
  const face = [0, 0, 0];

  const triangle = (chunk, a, b, c) => {
    const ux = px[b] - px[a];
    const uy = py[b] - py[a];
    const uz = pz[b] - pz[a];
    const vx = px[c] - px[a];
    const vy = py[c] - py[a];
    const vz = pz[c] - pz[a];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const length = Math.hypot(nx, ny, nz) || 1;
    nx /= length;
    ny /= length;
    nz /= length;
    const tilt = Math.hypot(nx, nz) / Math.max(ny, 0.05);

    const mx = (px[a] + px[b] + px[c]) / 3;
    const my = (py[a] + py[b] + py[c]) / 3;
    const mz = (pz[a] + pz[b] + pz[c]) / 3;
    const shore = (shoreOf[a] + shoreOf[b] + shoreOf[c]) / 3;
    const grain = rand();
    const light = 0.95 + grain * 0.1;
    const soft = beyondIsland(mx, mz) > 6 ? 0 : 0.55;
    if (soft) {
      face[0] = (shade[a * 3] + shade[b * 3] + shade[c * 3]) / 3;
      face[1] = (shade[a * 3 + 1] + shade[b * 3 + 1] + shade[c * 3 + 1]) / 3;
      face[2] = (shade[a * 3 + 2] + shade[b * 3 + 2] + shade[c * 3 + 2]) / 3;
    } else paintGround(mx, mz, my, face);

    for (const v of [a, b, c]) {
      // Halfway between smooth and flat: soft trails, visible facets. The far
      // country is flat all the way, or its fields would smear together.
      paint[0] = (shade[v * 3] * soft + face[0] * (1 - soft)) * light;
      paint[1] = (shade[v * 3 + 1] * soft + face[1] * (1 - soft)) * light;
      paint[2] = (shade[v * 3 + 2] * soft + face[2] * (1 - soft)) * light;
      paintSlope(paint, mx, my, mz, tilt, shore, grain);
      chunk.position.push(px[v], py[v], pz[v]);
      // Square roots: eight bits go further in the darks, and the shader
      // squares them back (see foliage.js).
      chunk.color.push(
        Math.sqrt(paint[0]) * 255,
        Math.sqrt(paint[1]) * 255,
        Math.sqrt(paint[2]) * 255,
        0
      );
    }
  };

  const ring = [];
  for (let c = 0; c < cells.length; c += 3) {
    const i = cells[c];
    const j = cells[c + 1];
    const s = cells[c + 2];
    ring.length = 0;
    const walk = (fromI, fromJ, di, dj) => {
      for (let k = 0; k < s; k++) {
        const v = lookup[(fromJ + dj * k) * ROW + fromI + di * k];
        if (v >= 0) ring.push(v);
      }
    };
    walk(i, j, 0, 1);
    walk(i, j + s, 1, 0);
    walk(i + s, j + s, 0, -1);
    walk(i + s, j, -1, 0);

    const col = Math.min(CHUNKS - 1, Math.floor(((i + s / 2) / SPAN) * CHUNKS));
    const row = Math.min(CHUNKS - 1, Math.floor(((j + s / 2) / SPAN) * CHUNKS));
    const chunk = chunks[row * CHUNKS + col];

    if (ring.length === 4) {
      const [a, b, d, e] = ring;
      const across = Math.abs(py[a] - py[d]) - Math.abs(py[b] - py[e]);
      // Cut along the flatter diagonal so ridges and banks stay crisp.
      if (across < -0.02 || (across < 0.02 && (i / s + j / s) % 2 === 0)) {
        triangle(chunk, a, b, d);
        triangle(chunk, a, d, e);
      } else {
        triangle(chunk, a, b, e);
        triangle(chunk, b, d, e);
      }
    } else {
      const middle = addVertex(at(i + s / 2), at(j + s / 2));
      for (let k = 0; k < ring.length; k++) {
        triangle(chunk, middle, ring[k], ring[(k + 1) % ring.length]);
      }
    }
  }

  return chunks
    .filter((chunk) => chunk.position.length)
    .map((chunk) => ({
      position: new Float32Array(chunk.position),
      color: new Uint8Array(chunk.color),
    }));
}
