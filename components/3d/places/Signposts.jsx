import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { PLACES, SIGNPOSTS } from "@constants/places";
import { terrainHeight } from "@lib/3d/terrain";
import { PAINT } from "@components/3d/places/kit";
import { Built } from "@components/3d/places/surfaces";

// A signpost wherever two trails part. The names are painted once onto one
// small canvas, and every board shows its own strip of it.

const NAMES = [["village", "The Village"], ...PLACES.map(({ id, name }) => [id, name])];
const COLUMNS = 2;
const ROWS = Math.ceil(NAMES.length / COLUMNS);
const CELL = { w: 512, h: 84 };
const BOARD = { w: 2.15, h: 0.36 };
const WOOD = "#e6d6b4";
const TEXT = "#4a3626";

const HEIGHTS = [2.5, 2.06, 1.62, 1.18];

/** Each arm's place on its post and the way it points. */
const ARMS = SIGNPOSTS.flatMap((post) =>
  post.arms.map(([id, [tx, tz]], i) => ({
    id,
    x: post.x,
    y: terrainHeight(post.x, post.z) + HEIGHTS[i],
    z: post.z,
    // Arms run along local +x.
    yaw: Math.atan2(-(tz - post.z), tx - post.x),
  }))
);

function posts(b) {
  for (const { x, z } of SIGNPOSTS) {
    b.on(x, z, 0, () => {
      b.tube(0.13, 0.1, 3.3, PAINT.timberDark, [0, -0.4, 0], 0, { sides: 7 });
      b.tube(0.17, 0.02, 0.2, PAINT.falu, [0, 2.88, 0], 0, { sides: 7, bottom: true });
      for (let i = 0; i < 4; i++) b.ball([0.22, 0.16, 0.2], i % 2 ? PAINT.stone : PAINT.stoneDark, [Math.sin(i * 1.7) * 0.25, 0.02, Math.cos(i * 1.7) * 0.25], i, { rough: 0.15 });
    });
  }
  const { w, h } = BOARD;
  for (const arm of ARMS) {
    b.at([arm.x, arm.y, arm.z], arm.yaw, () =>
      b.slab([[-0.22, -h / 2], [w, -h / 2], [w + 0.24, 0], [w, h / 2], [-0.22, h / 2]], 0.075, WOOD, [0, 0, 0.13])
    );
  }
}

/** The painted faces, front and back, as one geometry. */
function faceGeometry() {
  const position = [];
  const normal = [];
  const uv = [];
  const point = new THREE.Vector3();
  const frame = new THREE.Matrix4();
  for (const arm of ARMS) {
    const cell = NAMES.findIndex(([id]) => id === arm.id);
    const u0 = (cell % COLUMNS) / COLUMNS;
    const v1 = 1 - Math.floor(cell / COLUMNS) / ROWS;
    const [u1, v0] = [u0 + 1 / COLUMNS, v1 - 1 / ROWS];
    frame.makeRotationY(arm.yaw).setPosition(arm.x, arm.y, arm.z);
    const [x0, x1, y] = [-0.18, BOARD.w, BOARD.h / 2 - 0.02];
    for (const side of [1, -1]) {
      const z = 0.13 + side * 0.041;
      const [a, c] = side > 0 ? [x0, x1] : [x1, x0];
      const corners = [[a, -y, u0, v0], [c, -y, u1, v0], [c, y, u1, v1], [a, -y, u0, v0], [c, y, u1, v1], [a, y, u0, v1]];
      for (const [px, py, u, v] of corners) {
        point.set(px, py, z).applyMatrix4(frame);
        position.push(point.x, point.y, point.z);
        normal.push(Math.sin(arm.yaw) * side, 0, Math.cos(arm.yaw) * side);
        uv.push(u, v);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geometry;
}

function paintNames(canvas, family) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = WOOD;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  NAMES.forEach(([, name], i) => {
    const x = (i % COLUMNS) * CELL.w;
    const y = Math.floor(i / COLUMNS) * CELL.h;
    // A hint of grain, so the boards aren't flat cream.
    ctx.fillStyle = "rgba(120, 84, 48, 0.1)";
    for (let k = 0; k < 4; k++) ctx.fillRect(x, y + 10 + k * 19 + ((i * 7 + k * 5) % 9), CELL.w, 2);
    ctx.fillStyle = TEXT;
    let size = 54;
    do ctx.font = `600 ${size--}px ${family}`;
    while (ctx.measureText(name).width > CELL.w - 44 && size > 20);
    ctx.fillText(name, x + CELL.w / 2, y + CELL.h / 2 + 2);
  });
}

export default function Signposts() {
  const geometry = useMemo(faceGeometry, []);
  const material = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = CELL.w * COLUMNS;
    canvas.height = CELL.h * ROWS;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return new THREE.MeshLambertMaterial({ map });
  }, []);

  // The site's own headline face, once it has loaded.
  useEffect(() => {
    let live = true;
    const host = document.querySelector("#__next > div") ?? document.body;
    const own = getComputedStyle(host).getPropertyValue("--font-display").trim();
    const family = `${own ? `${own}, ` : ""}Georgia, serif`;
    const paint = () => {
      if (!live) return;
      paintNames(material.map.image, family);
      material.map.needsUpdate = true;
    };
    paint();
    document.fonts?.load(`600 48px ${family}`).then(paint, () => {});
    return () => {
      live = false;
    };
  }, [material]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.map.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  return (
    <>
      <Built make={posts} seed={12} />
      <mesh geometry={geometry} material={material} dispose={null} receiveShadow />
    </>
  );
}
