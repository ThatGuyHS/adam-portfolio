import { AIRSTRIP } from "@constants/worldData";
import { PAINT, boulder } from "@components/3d/places/kit";

// Whitewashed stones along the strip, so it can be found from the air.

export default function airstrip(b) {
  for (const side of [-1, 1]) {
    for (let dx = -10; dx <= 10; dx += 4) {
      b.on(AIRSTRIP.x + dx, AIRSTRIP.z + side * 3.7, 0, () => boulder(b, [0, 0, 0], 0.3, PAINT.white));
    }
  }
}
