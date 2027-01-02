import { useMemo } from "react";
import { PLACES, TRAILS } from "@constants/places";
import { PATH_POINTS, SPAWN, STALLS } from "@constants/worldData";
import {
  BRIDGES,
  FALLS,
  HILLS,
  ISLET,
  TARN,
  WALK_BOUNDS,
  riverHalfWidth,
  riverZ,
} from "@lib/3d/terrain";
import { camState, flight, player, travelTo } from "@lib/3d/playerState";
import { useVillage } from "@lib/3d/store";

// The map is drawn from the same functions that shape the land, so moving the
// river or a place moves it here too. North is up (-Z), as in the world.

const EDGE = { x: WALK_BOUNDS.halfX + 4, z: WALK_BOUNDS.halfZ + 4 };

/** Stops in the village itself, which has no entry in PLACES. */
const VILLAGE_STOPS = [
  { id: "village", name: "The Village", stand: [SPAWN.x, SPAWN.z], look: [-37, -15] },
  {
    id: "market",
    name: "Market row",
    stand: [STALLS[2].position[0], STALLS[2].position[1] - 3],
    look: STALLS[2].position,
  },
  { id: "square", name: "The Square", stand: [31, 11], look: [33, 15] },
];

const STOPS = [
  ...VILLAGE_STOPS,
  ...PLACES.map((place) => ({
    id: place.id,
    name: place.name,
    stand: place.position,
    look: place.look ?? place.centre,
    place: true,
  })),
];

/** Where each label hangs off its dot, so that no two collide. */
const LABEL_SIDE = {
  market: "above",
  square: "below",
  tower: "above",
  islet: "below",
};

const line = (points) => points.map(([x, z]) => `${x},${z}`).join(" ");

function useRiverOutline() {
  return useMemo(() => {
    const north = [];
    const south = [];
    for (let x = -EDGE.x - 6; x <= EDGE.x + 6; x += 3) {
      const upper = x < FALLS.x;
      const half = upper ? riverHalfWidth(x) * 0.9 : riverHalfWidth(x);
      north.push([x, +(riverZ(x) - half).toFixed(1)]);
      south.unshift([x, +(riverZ(x) + half).toFixed(1)]);
    }
    return line([...north, ...south]);
  }, []);
}

function Stop({ stop, found, onTravel, disabled }) {
  const [x, z] = stop.stand;
  const below = LABEL_SIDE[stop.id] !== "above";
  return (
    <g
      onClick={disabled ? undefined : () => onTravel(stop)}
      className={disabled ? undefined : "group cursor-pointer"}
    >
      {/* Generous invisible hit area; the list under the map is the keyboard
          and screen reader route to the same thing. */}
      <circle cx={x} cy={z} r={11} fill="transparent" />
      <circle
        cx={x}
        cy={z}
        r={found || !stop.place ? 3 : 2.6}
        fill={found || !stop.place ? "#ffcf7a" : "#3a4a33"}
        stroke="#2a1c12"
        strokeWidth="0.9"
        className="transition group-hover:stroke-[#fff6df]"
      />
      <text
        x={x}
        y={below ? z + 10 : z - 5.5}
        textAnchor="middle"
        className="hidden fill-[#2a1c12] text-[6.4px] font-semibold sm:block"
        stroke="#c9d6a0"
        strokeWidth="1.8"
        paintOrder="stroke"
      >
        {stop.name.replace(/^The /, "")}
      </text>
    </g>
  );
}

export default function VillageMap({ onTravelled }) {
  const found = useVillage((state) => state.found);
  const flying = useVillage((state) => state.flying);
  const river = useRiverOutline();
  const airborne = flying || flight.active;

  const travel = (stop) => {
    travelTo(stop.stand, stop.look);
    onTravelled();
  };

  // Read once per opening: the world is paused while the map covers it.
  const me = { x: player.position.x, z: player.position.z, looking: camState.yaw };

  return (
    <>
      <svg
        viewBox={`${-EDGE.x} ${-EDGE.z} ${EDGE.x * 2} ${EDGE.z * 2}`}
        className="h-auto w-full rounded-xl border border-amber-200/20 bg-[#b9ca8a]"
        role="img"
        aria-label="Map of the valley, from the falls in the west to the sea in the east"
      >
        {HILLS.map((hill) => (
          <g key={hill.id}>
            <circle cx={hill.x} cy={hill.z} r={hill.r * 0.8} fill="#a8bb78" />
            <circle cx={hill.x} cy={hill.z} r={hill.r * 0.5} fill="#98ad69" />
          </g>
        ))}
        {/* The high ground the river falls from. */}
        <path
          d={`M${-EDGE.x} -94 Q${FALLS.x - 4} -84 ${FALLS.x} -62 L${FALLS.x} -8 Q${FALLS.x - 4} 18 ${-EDGE.x} 26 Z`}
          fill="#98ad69"
        />

        <polygon points={river} fill="#6fb0c4" stroke="#e3d6a4" strokeWidth="1.6" />
        <ellipse
          cx={TARN.x}
          cy={TARN.z}
          rx={TARN.rx}
          ry={TARN.rz}
          fill="#6fb0c4"
          stroke="#e3d6a4"
          strokeWidth="1.6"
        />
        <circle cx={ISLET.x} cy={ISLET.z} r={ISLET.r} fill="#b9ca8a" stroke="#e3d6a4" strokeWidth="1.6" />

        {TRAILS.map((points, i) => (
          <polyline
            key={i}
            points={line(points)}
            fill="none"
            stroke="#a5814e"
            strokeWidth="1.3"
            strokeDasharray="2.6 1.8"
            strokeLinejoin="round"
          />
        ))}
        <polyline
          points={line(PATH_POINTS)}
          fill="none"
          stroke="#a5814e"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {BRIDGES.map((bridge) => (
          <rect
            key={bridge.id}
            x={bridge.x - bridge.halfWidth}
            y={bridge.z - bridge.halfLength}
            width={bridge.halfWidth * 2}
            height={bridge.halfLength * 2}
            fill="#7a4f2a"
          />
        ))}

        {STOPS.map((stop) => (
          <Stop
            key={stop.id}
            stop={stop}
            found={Boolean(found[stop.id])}
            onTravel={travel}
            disabled={airborne}
          />
        ))}

        {/* You, as an arrow pointing the way you look. */}
        <g
          transform={`translate(${me.x} ${me.z}) rotate(${(-me.looking * 180) / Math.PI})`}
        >
          <path d="M0 -6.5 L4.4 4.6 L0 2.2 L-4.4 4.6 Z" fill="#c2402c" stroke="#fff6df" strokeWidth="1" />
        </g>
      </svg>

      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {STOPS.map((stop) => (
          <li key={stop.id}>
            <button
              type="button"
              disabled={airborne}
              onClick={() => travel(stop)}
              className="flex min-h-[2.75rem] w-full items-center gap-2.5 rounded-xl border border-amber-200/15 bg-amber-100/5 px-3 py-2 text-left text-sm text-amber-50 transition hover:border-amber-200/40 hover:bg-amber-100/10 disabled:opacity-40"
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  found[stop.id] || !stop.place
                    ? "bg-amber-300"
                    : "border border-amber-200/50"
                }`}
              />
              {stop.name}
              {found[stop.id] && <span className="sr-only">, found</span>}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
