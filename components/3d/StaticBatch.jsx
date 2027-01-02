import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { vertexColorMat } from "@components/3d/materials";

// The world is built from thousands of small pieces that would each be a draw
// call (two with shadows). After the children mount, this merges every static
// mesh under it and hides the originals. Plain coloured pieces have their
// colour baked into the vertices, so a whole batch of them is a single draw;
// anything glowing keeps its own material and is merged per material.
//
// Give each place its own batch rather than wrapping the whole world in one:
// a batch is culled as a unit, and one that spans the map is always on screen.
//
// Left alone: anything under an object with userData.dynamic (the parts that
// useFrame animates), transparent materials (merging would change their draw
// order), instanced meshes and multi-material meshes. Pass the values that
// change what the children render as `deps` so the batch is rebuilt.

// Skipped: anything animated (userData.dynamic) or currently hidden, since a
// hidden group (the plane's pilot) may be shown later and must stay its own
// object.
function isDynamic(object, root) {
  for (let o = object; o && o !== root; o = o.parent) {
    if (o.userData?.dynamic || o.visible === false) return true;
  }
  return false;
}

function attributeSignature(geometry) {
  const names = Object.keys(geometry.attributes).sort().join(",");
  return `${names}|${geometry.index ? "indexed" : "flat"}`;
}

/** Position, normal, a baked colour and always an index, so every plain piece
 *  can be merged with every other whatever it was built from. */
function bakeColor(geometry, color) {
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([color.r, color.g, color.b], i * 3);

  const baked = new THREE.BufferGeometry();
  baked.setAttribute("position", geometry.attributes.position.clone());
  baked.setAttribute("normal", geometry.attributes.normal.clone());
  baked.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  baked.setIndex(
    geometry.index
      ? Array.from(geometry.index.array)
      : Array.from({ length: count }, (_, i) => i)
  );
  return baked;
}

export default function StaticBatch({ children, deps = [] }) {
  const root = useRef();

  useLayoutEffect(() => {
    const group = root.current;
    if (!group) return undefined;

    group.updateWorldMatrix(true, true);
    const toLocal = new THREE.Matrix4().copy(group.matrixWorld).invert();
    const buckets = new Map();

    group.traverse((object) => {
      if (
        !object.isMesh ||
        object.isInstancedMesh ||
        object.isSkinnedMesh ||
        !object.visible ||
        Array.isArray(object.material) ||
        object.material.transparent ||
        isDynamic(object, group)
      ) {
        return;
      }
      const plain = Boolean(object.material.userData.plain);
      const key = [
        plain ? "plain" : object.material.uuid,
        object.castShadow,
        object.receiveShadow,
        plain ? "" : attributeSignature(object.geometry),
      ].join("|");
      if (!buckets.has(key)) {
        buckets.set(key, {
          plain,
          material: plain ? vertexColorMat() : object.material,
          meshes: [],
        });
      }
      buckets.get(key).meshes.push(object);
    });

    const merged = [];
    const hidden = [];
    for (const { plain, material, meshes } of buckets.values()) {
      if (meshes.length < 2) continue;
      const geometries = meshes.map((mesh) =>
        (plain
          ? bakeColor(mesh.geometry, mesh.material.color)
          : mesh.geometry.clone()
        ).applyMatrix4(
          new THREE.Matrix4().multiplyMatrices(toLocal, mesh.matrixWorld)
        )
      );
      const geometry = mergeGeometries(geometries);
      geometries.forEach((g) => g.dispose());
      if (!geometry) continue;

      const batch = new THREE.Mesh(geometry, material);
      batch.castShadow = meshes[0].castShadow;
      batch.receiveShadow = meshes[0].receiveShadow;
      batch.userData.staticBatch = true;
      group.add(batch);
      merged.push(batch);
      meshes.forEach((mesh) => {
        mesh.visible = false;
        hidden.push(mesh);
      });
    }

    return () => {
      merged.forEach((batch) => {
        group.remove(batch);
        batch.geometry.dispose();
      });
      hidden.forEach((mesh) => {
        mesh.visible = true;
      });
    };
    // deps decide when the children's meshes change; the effect reads refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return <group ref={root}>{children}</group>;
}
