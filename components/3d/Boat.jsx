import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import StaticBatch from "@components/3d/StaticBatch";
import { PALETTE } from "@constants/worldData";
import { TARN, WATER_Y, riverZ } from "@lib/3d/terrain";
import {
  boxGeo,
  coneGeo,
  cylGeo,
  sharedGeometry,
  sharedMaterial,
  sphereGeo,
} from "@components/3d/materials";
import { Lantern, Piece } from "@components/3d/buildings";

// The traffic on the water: a barge working the village reach, a skiff below
// the bridge, a sailing boat out in the bay and somebody fishing on the tarn.
// The first three keep to long loops that follow the river, so none of them
// has to duck a mast under a bridge or turn round on the spot. All their fixed
// parts cast shadows: a batch splits on that, and this keeps a boat to one draw.

/** Up and down the river, keeping to the starboard side both ways. */
const reach = (centreX, halfLength, lane) => (phase, out) => {
  const x = centreX + Math.sin(phase) * halfLength;
  out.set(x, riverZ(x) + Math.cos(phase) * lane);
};

const circuit = (x, z, rx, rz) => (phase, out) => {
  out.set(x + Math.sin(phase) * rx, z + Math.cos(phase) * rz);
};

const ROUTES = {
  barge: { at: reach(-24, 38, 2.4), period: 150, start: 1.35 },
  skiff: { at: reach(60, 27, 2.6), period: 96, start: 3.6 },
  sloop: { at: circuit(154, 45, 31, 15), period: 92, start: 2.4 },
  rower: { at: circuit(TARN.x - 3, TARN.z + 1, 5, 2.5), period: 170, start: 0.4 },
};

// --- shapes ------------------------------------------------------------------

// Half beam, sheer and keel at five stations from the transom to the stem, as
// shares of the boat's own size.
const STATIONS = [
  { z: -0.5, beam: 0.74, top: 0.12, keel: -0.52 },
  { z: -0.22, beam: 0.97, top: 0.02, keel: -0.68 },
  { z: 0.08, beam: 1, top: 0, keel: -0.7 },
  { z: 0.33, beam: 0.68, top: 0.14, keel: -0.6 },
  { z: 0.5, beam: 0.03, top: 0.42, keel: -0.16 },
];

function triangles(key, build) {
  return sharedGeometry(key, () => {
    const points = [];
    const quad = (a, b, c, d) => points.push(...a, ...b, ...c, ...a, ...c, ...d);
    const tri = (a, b, c) => points.push(...a, ...b, ...c);
    build(quad, tri);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    return geometry;
  });
}

/** Planked sides down to the keel. y = 0 is the gunwale amidships. */
const hullGeo = (length, beam, depth) =>
  triangles(`hull:${length},${beam},${depth}`, (quad) => {
    const rib = (s, side) => [
      [side * s.beam * beam * 0.5, s.top * depth, s.z * length],
      [side * s.beam * beam * 0.36, (s.top + s.keel) * 0.55 * depth, s.z * length * 0.98],
      [0, s.keel * depth, s.z * length * 0.94],
    ];
    for (const side of [-1, 1]) {
      for (let i = 0; i < STATIONS.length - 1; i++) {
        const a = rib(STATIONS[i], side);
        const b = rib(STATIONS[i + 1], side);
        for (let k = 0; k < 2; k++) {
          if (side > 0) quad(a[k], a[k + 1], b[k + 1], b[k]);
          else quad(a[k], b[k], b[k + 1], a[k + 1]);
        }
      }
    }
    const left = rib(STATIONS[0], -1);
    const right = rib(STATIONS[0], 1);
    quad(left[0], left[1], right[1], right[0]);
    quad(left[1], left[2], right[2], right[1]);
  });

/** The painted plank along the gunwale, seen from both sides. */
const strakeGeo = (length, beam, depth) =>
  triangles(`strake:${length},${beam},${depth}`, (quad) => {
    for (const side of [-1, 1]) {
      for (let i = 0; i < STATIONS.length - 1; i++) {
        const edge = (s, out, y) => [
          side * (s.beam * beam * 0.5 + out),
          s.top * depth + y,
          s.z * length,
        ];
        const [s, t] = [STATIONS[i], STATIONS[i + 1]];
        const ring = (n) => [edge(n, 0.05, -0.14), edge(n, 0.05, 0.1), edge(n, -0.06, 0.1), edge(n, -0.06, -0.14)];
        const a = ring(s);
        const b = ring(t);
        for (let k = 0; k < 3; k++) {
          if (side > 0) quad(a[k], a[k + 1], b[k + 1], b[k]);
          else quad(a[k], b[k], b[k + 1], a[k + 1]);
        }
      }
    }
  });

const deckGeo = (length, beam, drop) =>
  triangles(`deck:${length},${beam},${drop}`, (quad) => {
    for (let i = 0; i < STATIONS.length - 1; i++) {
      const s = STATIONS[i];
      const t = STATIONS[i + 1];
      const at = (n, side) => [side * n.beam * beam * 0.46, -drop, n.z * length * 0.97];
      quad(at(s, -1), at(t, -1), at(t, 1), at(s, 1));
    }
  });

/** A three-cornered sail with some wind in it. Corners as [height, aft]. */
const sailGeo = (tack, head, clew, belly) =>
  triangles(`sail:${[tack, head, clew, belly].join("|")}`, (_, tri) => {
    const corners = [tack, head, clew].map(([y, aft]) => [0, y, -aft]);
    const middle = [
      belly,
      (tack[0] + head[0] * 0.7 + clew[0]) / 2.7,
      -(tack[1] + head[1] * 0.7 + clew[1]) / 2.7,
    ];
    for (let i = 0; i < 3; i++) {
      const a = corners[i];
      const b = corners[(i + 1) % 3];
      tri(a, b, middle);
      tri(b, a, middle);
    }
  });

/** Foam spreading from the stern, thinning out to nothing. */
const wakeGeo = () =>
  sharedGeometry("wake", () => {
    const positions = [];
    const colors = [];
    const strip = (x0, x1, w0, w1, length, strength) => {
      const rows = [
        [x0 - w0, 0, 0, strength], [x0 + w0, 0, 0, strength],
        [x1 + w1, 0, -length, 0], [x1 - w1, 0, -length, 0],
      ];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        positions.push(rows[i][0], rows[i][1], rows[i][2]);
        colors.push(0.97, 0.99, 0.97, rows[i][3]);
      }
    };
    strip(0, 0, 0.3, 0.75, 5, 0.55);
    strip(0.32, 2.3, 0.1, 0.16, 9, 0.6);
    strip(-0.32, -2.3, 0.1, 0.16, 9, 0.6);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 4));
    return geometry;
  });

const wakeMaterial = () =>
  sharedMaterial(
    "wake",
    () =>
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
  );

// --- sailing -----------------------------------------------------------------

/** Moves a boat along its route, bow first, with a roll and a wake. */
function Voyage({ route, draught, roll = 0.04, wake = 1, children }) {
  const boat = useRef();
  const foam = useRef();
  const scratch = useMemo(() => [new THREE.Vector2(), new THREE.Vector2()], []);

  useFrame(({ clock }) => {
    if (!boat.current) return;
    const t = clock.elapsedTime;
    const phase = route.start + (t / route.period) * Math.PI * 2;
    const [here, ahead] = scratch;
    const step = (Math.PI * 2) / route.period; // a second's worth
    route.at(phase, here);
    route.at(phase + step, ahead);
    ahead.sub(here);
    const speed = ahead.length();
    const yaw = Math.atan2(ahead.x, ahead.y);

    const bob = Math.sin(t * 1.5 + here.x * 0.22) * 0.06 + Math.sin(t * 0.9) * 0.04;
    boat.current.position.set(here.x, WATER_Y + draught + bob, here.y);
    boat.current.rotation.set(
      Math.sin(t * 1.3 + 0.7) * 0.025,
      yaw,
      Math.sin(t * 1.05) * roll,
      "YXZ"
    );
    if (foam.current) {
      foam.current.position.set(here.x, WATER_Y + 0.07, here.y);
      foam.current.rotation.y = yaw;
      const stretch = Math.min(1.2, speed / 1.7);
      foam.current.scale.set(wake, 1, wake * stretch);
    }
  });

  return (
    <group>
      <group ref={boat}>
        <StaticBatch>{children}</StaticBatch>
      </group>
      {wake > 0 && (
        <mesh
          ref={foam}
          geometry={wakeGeo()}
          material={wakeMaterial()}
          dispose={null}
          renderOrder={2}
        />
      )}
    </group>
  );
}

function Hull({ length, beam, depth, color, trim, drop = 0.3 }) {
  return (
    <>
      <Piece geometry={hullGeo(length, beam, depth)} color={color} />
      <Piece geometry={strakeGeo(length, beam, depth)} color={trim} />
      <Piece geometry={deckGeo(length, beam, drop)} color={PALETTE.wood} />
    </>
  );
}

/** A pennant that flies is a draw of its own, so only the boats seen up close
 *  get a moving one. */
function Mast({ height, z, pennant = PALETTE.roofRed, flying = false }) {
  const flag = useRef();
  useFrame(({ clock }) => {
    if (flag.current) flag.current.rotation.y = Math.sin(clock.elapsedTime * 4.2) * 0.35;
  });
  return (
    <group position={[0, 0, z]}>
      <Piece geometry={cylGeo(0.06, 0.1, height, 6)} color={PALETTE.woodDark} position={[0, height / 2 - 0.3, 0]} />
      <group ref={flag} position={[0, height - 0.45, 0]} userData={{ dynamic: flying }}>
        <Piece geometry={boxGeo(0.05, 0.26, 0.8)} color={pennant} position={[0, 0, -0.42]} castShadow={!flying} />
      </group>
    </group>
  );
}

function Sailor({ position, coat, hat = "#f0e0bd", rotation }) {
  return (
    <group position={position} rotation={rotation}>
      <Piece geometry={cylGeo(0.2, 0.28, 0.62, 7)} color={coat} position={[0, 0.31, 0]} />
      <Piece geometry={sphereGeo(0.2, 8)} color="#e8b98c" position={[0, 0.78, 0]} />
      <Piece geometry={cylGeo(0.3, 0.3, 0.05, 8)} color={hat} position={[0, 0.9, 0]} />
      <Piece geometry={coneGeo(0.19, 0.2, 7)} color={hat} position={[0, 1.02, 0]} />
    </group>
  );
}

const CREAM = "#fbf3de";

function Barge() {
  return (
    <Voyage route={ROUTES.barge} draught={0.5} wake={0.9}>
      <Hull length={6.4} beam={2.1} depth={1.15} color={PALETTE.wood} trim={PALETTE.roofRed} />
      <Mast height={5.4} z={0.9} flying />
      <Piece geometry={cylGeo(0.05, 0.05, 3, 5)} color={PALETTE.woodDark} position={[0, 0.72, -0.55]} rotation={[Math.PI / 2, 0, 0]} />
      <Piece geometry={sailGeo([0.85, 0.05], [4.7, 0.05], [0.85, 2.9], 0.42)} color={CREAM} position={[0, 0, 0.85]} />
      <Piece geometry={sailGeo([0.55, 0.1], [4.1, 2], [0.75, 1.95], 0.25)} color={PALETTE.canvas} position={[0, 0, 3]} />
      <Piece geometry={boxGeo(0.62, 0.6, 0.62)} color={PALETTE.canvas} position={[-0.42, 0, -0.2]} rotation={[0, 0.3, 0]} />
      <Piece geometry={cylGeo(0.3, 0.3, 0.7, 8)} color={PALETTE.woodDark} position={[0.45, 0.05, 0.2]} />
      <Piece geometry={cylGeo(0.26, 0.26, 0.6, 8)} color={PALETTE.stoneDark} position={[0.38, 0, 1.9]} />
      <Sailor position={[0, -0.3, -2]} coat="#3c6f8c" />
      <Piece geometry={cylGeo(0.05, 0.05, 1.7, 6)} color={PALETTE.woodDark} position={[0, 0.75, -2.95]} />
      <Lantern position={[0, 1.75, -2.95]} />
    </Voyage>
  );
}

function Skiff() {
  return (
    <Voyage route={ROUTES.skiff} draught={0.34} wake={0.62}>
      <Hull length={4.2} beam={1.5} depth={0.85} color="#e9e2d0" trim={PALETTE.roofBlue} drop={0.24} />
      <Mast height={3.9} z={0.6} pennant={PALETTE.gold} />
      <Piece geometry={sailGeo([0.6, 0.05], [3.4, 0.05], [0.7, 2.1], 0.3)} color={CREAM} position={[0, 0, 0.56]} />
      <Sailor position={[0.1, -0.24, -1.2]} coat="#a8553f" />
      <Piece geometry={boxGeo(0.5, 0.4, 0.5)} color={PALETTE.wood} position={[0, 0, 1]} rotation={[0, 0.5, 0]} />
    </Voyage>
  );
}

function Sloop() {
  return (
    <Voyage route={ROUTES.sloop} draught={0.72} roll={0.07} wake={1.3}>
      <Hull length={8.4} beam={2.5} depth={1.5} color="#f3eee2" trim="#31536b" drop={0.12} />
      <Mast height={9.4} z={0.9} />
      <Piece geometry={cylGeo(0.06, 0.06, 4.2, 5)} color={PALETTE.woodDark} position={[0, 0.95, -1.15]} rotation={[Math.PI / 2, 0, 0]} />
      <Piece geometry={sailGeo([1.1, 0.05], [8.6, 0.05], [1.1, 4.1], 0.7)} color="#c9573c" position={[0, 0, 0.85]} />
      <Piece geometry={sailGeo([0.8, 0], [7.6, 3.2], [0.95, 2.9], 0.4)} color={CREAM} position={[0, 0, 4.1]} />
      <Piece geometry={boxGeo(1.3, 0.55, 1.9)} color={PALETTE.wood} position={[0, 0.14, -0.4]} />
      <Sailor position={[0.2, -0.1, -2.9]} coat={PALETTE.gold} hat="#31536b" />
    </Voyage>
  );
}

function Rower() {
  return (
    <Voyage route={ROUTES.rower} draught={0.3} roll={0.025} wake={0}>
      <Hull length={3.4} beam={1.35} depth={0.75} color={PALETTE.roofRed} trim="#f3eee2" drop={0.24} />
      <Piece geometry={boxGeo(1.05, 0.08, 0.34)} color={PALETTE.wood} position={[0, -0.05, -0.3]} />
      <Sailor position={[0, -0.1, -0.35]} coat="#4d7c52" />
      {/* A rod over the side, and the line down to its float. */}
      <Piece geometry={cylGeo(0.02, 0.035, 2.4, 4)} color={PALETTE.woodDark} position={[1, 0.95, 0.1]} rotation={[0.2, 0, -1.05]} />
      <Piece geometry={boxGeo(0.015, 1.75, 0.015)} color="#f4ead2" position={[2.02, 0.68, 0.34]} />
      <Piece geometry={sphereGeo(0.09, 6)} color={PALETTE.roofRed} position={[2.02, -0.24, 0.34]} />
    </Voyage>
  );
}

export default function Boat() {
  return (
    <group>
      <Barge />
      <Skiff />
      <Sloop />
      <Rower />
    </group>
  );
}
