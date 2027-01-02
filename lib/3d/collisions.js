import { COLLIDERS } from "@constants/worldData";
import { WALK_BOUNDS, clamp, groundY, isWater } from "@lib/3d/terrain";

const PLAYER_RADIUS = 0.55;

// The steepest ground you can walk up, as rise over run. Measured a stride
// ahead rather than one frame ahead, so it doesn't depend on the frame rate.
const MAX_CLIMB = 1.15;
const STRIDE = 0.7;

function tooSteep(fromX, fromZ, x, z) {
  const dx = x - fromX;
  const dz = z - fromZ;
  const length = Math.hypot(dx, dz);
  if (length < 0.0001) return false;
  const aheadX = fromX + (dx / length) * STRIDE;
  const aheadZ = fromZ + (dz / length) * STRIDE;
  return groundY(aheadX, aheadZ) - groundY(fromX, fromZ) > MAX_CLIMB * STRIDE;
}

// Tree trunks. There are far too many to test one by one, so they sit in a
// coarse grid and only the cells around the player are looked at.
const TRUNK_CELL = 6;
const TRUNK_RADIUS = { oak: 0.55, bush: 0, juniper: 0 };
const trunks = new Map();
const trunkKey = (i, j) => i * 4096 + j;

/** Scatter.jsx hands over the trees it draws, so nothing invisible blocks. */
export function setTrunks(trees) {
  trunks.clear();
  for (const tree of trees) {
    const r = (TRUNK_RADIUS[tree.kind] ?? 0.32) * tree.width;
    if (!r) continue;
    const key = trunkKey(Math.floor(tree.x / TRUNK_CELL), Math.floor(tree.z / TRUNK_CELL));
    if (!trunks.has(key)) trunks.set(key, []);
    trunks.get(key).push({ x: tree.x, z: tree.z, r });
  }
}

function* solidsNear(x, z) {
  yield* COLLIDERS;
  const ci = Math.floor(x / TRUNK_CELL);
  const cj = Math.floor(z / TRUNK_CELL);
  for (let i = ci - 1; i <= ci + 1; i++) {
    for (let j = cj - 1; j <= cj + 1; j++) {
      const cell = trunks.get(trunkKey(i, j));
      if (cell) yield* cell;
    }
  }
}

const BUILDING = 1.9; // colliders this wide are houses, not posts or people
const EAVES = 0.8; // porches and roofs reach further out than the walls

/**
 * How far the camera can go from the player before a building is in the way,
 * as a share of the distance it wants. 1 when the view is clear.
 */
export function clearView(fromX, fromZ, toX, toZ) {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const length = Math.hypot(dx, dz) || 1;
  let clear = 1;
  for (const c of COLLIDERS) {
    if (c.r < BUILDING || c.low) continue;
    const r = c.r + EAVES;
    const along = ((c.x - fromX) * dx + (c.z - fromZ) * dz) / length;
    if (along <= 0 || along - r > length) continue;
    const off2 = (c.x - fromX) ** 2 + (c.z - fromZ) ** 2 - along * along;
    if (off2 >= r * r) continue;
    clear = Math.min(clear, Math.max(0, along - Math.sqrt(r * r - off2)) / length);
  }
  return clear;
}

/** Push a point out of any building, villager or tree it has ended up inside. */
function pushOut(x, z) {
  let px = x;
  let pz = z;
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const c of solidsNear(px, pz)) {
      const dx = px - c.x;
      const dz = pz - c.z;
      const min = c.r + PLAYER_RADIUS;
      const d2 = dx * dx + dz * dz;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2) || 0.0001;
      px = c.x + (dx / d) * min;
      pz = c.z + (dz / d) * min;
      moved = true;
    }
    if (!moved) break;
  }
  return [px, pz];
}

/**
 * Resolve an attempted move. Buildings push you aside; water and cliffs refuse
 * the axis that would put you there, so you slide along them instead of
 * sticking.
 */
export function resolveMove(fromX, fromZ, toX, toZ) {
  const attempt = (x, z) => {
    let [px, pz] = pushOut(x, z);
    px = clamp(px, -WALK_BOUNDS.halfX, WALK_BOUNDS.halfX);
    pz = clamp(pz, -WALK_BOUNDS.halfZ, WALK_BOUNDS.halfZ);
    if (isWater(px, pz) || tooSteep(fromX, fromZ, px, pz)) return null;
    return [px, pz];
  };

  return (
    attempt(toX, toZ) ??
    attempt(toX, fromZ) ??
    attempt(fromX, toZ) ??
    [fromX, fromZ]
  );
}
