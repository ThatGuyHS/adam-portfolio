import airstrip from "@components/3d/places/airstrip";
import farm from "@components/3d/places/farm";
import fields from "@components/3d/places/fields";
import harbour from "@components/3d/places/harbour";
import islet, { LAMP } from "@components/3d/places/islet";
import lookout from "@components/3d/places/lookout";
import spring from "@components/3d/places/spring";
import stones from "@components/3d/places/stones";
import tarn from "@components/3d/places/tarn";
import tower from "@components/3d/places/tower";
import windmill from "@components/3d/places/windmill";
import { crossing } from "@components/3d/places/crossings";
import { LANDMARKS } from "@constants/worldData";
import { BUILDINGS, VILLAGE_LAMP } from "@components/3d/places/village";
import {
  campfire, fountain, innGarden, mailbox, marketRow, noticeBoard, seats, streetLamps, well,
} from "@components/3d/places/market";
import { Bees, Hens, Sails, Sheep } from "@components/3d/places/life";
import Signposts from "@components/3d/places/Signposts";
import LightSweep from "@components/3d/places/sweep";
import { Built, PlacesClock } from "@components/3d/places/surfaces";

// Everything that's built in the world: the village in three parts, and the
// places out in the country. One build each, so a place is a handful of draw
// calls and disappears as a unit when it's behind you.

const CAMPFIRE = [-46.5, -15.5];
const SMALL = { well, fountain, noticeboard: noticeBoard, mailbox };

/** The landmarks of constants/worldData.js on one side of the village. */
function landmarks(b, here) {
  for (const landmark of LANDMARKS.filter(here)) {
    const { kind, position: [x, z], rotation } = landmark;
    if (BUILDINGS[kind]) BUILDINGS[kind](b, landmark);
    else if (SMALL[kind]) b.on(x, z, rotation, () => SMALL[kind](b));
  }
}

/** A place together with the crossings that lead to it. */
const withCrossings = (make, ...ids) => (b) => {
  make?.(b);
  ids.forEach((id) => crossing(b, id));
};

const BUILDS = {
  spring,
  stones,
  lookout,
  tarn: withCrossings(tarn, "tarn-jetty"),
  fields,
  windmill,
  farm,
  tower,
  harbour: withCrossings(harbour, "harbour-pier"),
  islet: withCrossings(islet, "boardwalk"),
  "village-west": (b) => {
    landmarks(b, ({ position: [x, z] }) => z < 0 && x < -5);
    b.on(...CAMPFIRE, 0, () => campfire(b));
    innGarden(b);
    streetLamps(b, true);
    crossing(b, "fishing-pier");
  },
  "village-east": (b) => {
    landmarks(b, ({ position: [x, z] }) => z < 0 && x >= -5);
    marketRow(b);
    airstrip(b);
  },
  "village-square": (b) => {
    landmarks(b, ({ position: [, z] }) => z > 0);
    seats(b);
    streetLamps(b, false);
    crossing(b, "bridge");
  },
  upstream: withCrossings(null, "birch-bridge"),
};

export default function Places({ quality }) {
  const low = quality === "low";
  return (
    <group>
      <PlacesClock />
      {Object.entries(BUILDS).map(([id, make], i) => (
        <Built key={id} make={make} seed={100 + i * 17} low={low} />
      ))}
      <Signposts />
      <Sails />
      <LightSweep position={LAMP} length={26} spread={2.2} />
      <LightSweep position={VILLAGE_LAMP} length={30} spread={2.6} speed={0.4} />
      <Sheep low={low} />
      <Hens low={low} />
      <Bees low={low} />
    </group>
  );
}
