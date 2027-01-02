// The light of the place: where the sun stands, what the sky looks like and
// what the haze does. Shared by the scene's lights, the sky dome, the fog and
// the water, so the far land, the sea and the sky all end in the same colour.

/** Direction to the light that models the land and casts the shadows. */
export const SUN = [-90, 44, 38];

/** Where the disc is drawn. Lower than the light: a sun this low would leave
 *  the ground in the dark, but it's what the evening should look like. */
export const SUN_DISC = [-90, 21, 38];

/** Sky and haze, as they end up on screen (they skip the tone mapping). */
export const SKY = {
  zenith: "#5ea6d8",
  high: "#93c8e4",
  low: "#dfe3d6",
  // The haze at the horizon: gold towards the sun, dusty rose away from it.
  hazeSun: "#ffdcaa",
  hazeFar: "#f3decb",
  // Nearby haze is cooler than the horizon, which is what makes hills recede.
  veil: "#b9d3d8",
  sun: "#fff6da",
  glow: "#ffcf8a",
};

export const LIGHTS = {
  sun: { color: "#ffe4bd", intensity: 4.4 },
  hemisphere: { sky: "#b9d6ff", ground: "#a3a07c", intensity: 1.8 },
  ambient: { color: "#d9d4f2", intensity: 0.22 },
};

/** The far edge of the country, as a distance from the middle of the village.
 *  Everything has turned into haze by then, wherever you look from. */
export const WORLD_RIM = { near: 430, far: 548 };

/** Haze by camera height: cosy in the village, wide open from a hill or the
 *  mail plane. Continuous, so a climb never shows a switch. */
export function hazeRange(cameraY, target) {
  const t = Math.min(1, Math.max(0, (cameraY - 5) / 65));
  const k = t * (2 - t);
  target.near = 42 + 90 * k;
  target.far = 390 + 270 * k;
  return target;
}

/** What the fog starts out as; World.jsx moves it with the camera. */
export const FOG = { color: SKY.hazeFar, near: 42, far: 390 };
