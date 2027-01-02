// The wider country around the village: the places worth walking to and the
// trails that lead there. Flavour only — nothing here makes a claim about the
// career, except the standing stones, which read constants/data.js.

/**
 * `position` is where you stand to take the place in (the prompt appears
 * there), `centre` is where its buildings are put, and `clear` is the radius
 * around `centre` that trees and grass keep out of.
 */
export const PLACES = [
  {
    id: "spring",
    name: "The Falls",
    position: [-117, -46],
    centre: [-117, -47],
    clear: 7,
    text: "The river comes off the high ground here, all at once. Everything downstream starts with this noise.",
  },
  {
    id: "stones",
    name: "The Standing Stones",
    kind: "timeline",
    position: [-102, 45],
    centre: [-102, 48],
    clear: 11,
    text: "One stone for each job, in order. Somebody keeps the moss off the dates.",
  },
  {
    id: "lookout",
    name: "The Lookout",
    position: [-64, 71],
    centre: [-64, 74],
    clear: 8,
    text: "From the bench you can follow the whole river with one finger, from the falls to the sea.",
  },
  {
    id: "tarn",
    name: "The Mirror Tarn",
    position: [-4, 52],
    centre: [4, 47],
    clear: 7,
    text: "A sauna, a jetty and very cold water. The villagers insist the order matters.",
  },
  {
    id: "fields",
    name: "The Flower Fields",
    position: [64, 57],
    centre: [66, 66],
    clear: 17,
    text: "Lavender in rows, and hives along the edge. The bees do most of the work.",
  },
  {
    id: "windmill",
    name: "Windmill Hill",
    position: [8, -63.5],
    centre: [8, -70],
    clear: 9,
    text: "The mill turns whenever there's wind, and up here there is always wind.",
  },
  {
    id: "farm",
    name: "The Red Farm",
    position: [58, -50],
    centre: [62, -58],
    clear: 15,
    text: "Red paint, white corners and a flock that goes where it likes.",
  },
  {
    id: "tower",
    name: "The Old Watchtower",
    position: [95, -67],
    centre: [96, -72],
    clear: 9,
    text: "Nobody remembers what it watched for. The view is the same either way.",
  },
  {
    id: "harbour",
    name: "The Harbour",
    position: [98, -11],
    centre: [93, -15],
    clear: 13,
    text: "The river widens, slows down and becomes the sea. Boats come and go from here.",
  },
  {
    id: "islet",
    name: "The Islet",
    position: [122, 5],
    centre: [122, 9],
    clear: 8,
    text: "As far downstream as you can walk. After this there is only water.",
  },
];

/** Footpaths from the village road out to the places. */
export const TRAILS = [
  // North bank, upstream to the falls.
  [[-48, -12.5], [-62, -15.5], [-74, -21.5], [-84, -28.5], [-98, -39], [-110, -46], [-117, -47]],
  // Over the birch bridge to the stones, the lookout and the tarn, and home.
  [[-84, -28.5], [-84, -2], [-88, 12], [-96, 28], [-102, 44]],
  [[-102, 44], [-92, 57], [-78, 66], [-64, 71]],
  [[-64, 71], [-50, 63], [-38, 53], [-22, 47.5], [-4, 48.5]],
  [[-4, 48.5], [8, 43], [17, 33], [25, 22], [30.5, 13]],
  // South to the flower fields.
  [[40, 20], [48, 31], [56, 44], [64, 56]],
  // North to the windmill, the farm and the tower.
  [[26, -11], [29, -24], [24, -38], [14, -52], [8, -64]],
  [[24, -38], [40, -45], [54, -48.5], [72, -56], [86, -63], [95, -68]],
  // Downstream to the harbour and out to the islet.
  [[26, -11], [40, -10.8], [56, -12.2], [70, -15], [84, -14], [98, -11.5], [110, -17], [122, -20.5]],
  [[54, -48.5], [66, -38], [76, -26], [84, -14]],
  [[122, 1.5], [122, 8]],
];

/** Solid things out in the country, as circles on the XZ plane. Every place
 *  lists its own here when it is built. */
export const PLACE_COLLIDERS = [];
