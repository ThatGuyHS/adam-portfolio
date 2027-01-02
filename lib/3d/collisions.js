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

/** Push a point out of any building or villager it has ended up inside. */
function pushOut(x, z) {
  let px = x;
  let pz = z;
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const c of COLLIDERS) {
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
