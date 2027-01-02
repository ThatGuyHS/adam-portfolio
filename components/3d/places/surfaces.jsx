import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sharedMaterial, vertexColorMat } from "@components/3d/materials";
import { player } from "@lib/3d/playerState";
import { Builder } from "@components/3d/places/build";

// What a Builder's surfaces are painted with. Everything that moves does so in
// the vertex shader off one clock, so a harbour full of boats costs the CPU
// nothing per frame.

const clock = { value: 0 };

/** Mounted once, in Village.jsx. */
export function PlacesClock() {
  useFrame((_, delta) => {
    clock.value += Math.min(delta, 0.1);
  });
  return null;
}

const MOTION_PARS = /* glsl */ `
  uniform float uClock;
  attribute vec3 aPush;
  attribute vec3 aBeat; // phase, speed, pulse
`;

const MOTION = /* glsl */ `
  float beat = uClock * aBeat.y - aBeat.x;
  transformed += aPush * (sin(beat) + 0.35 * sin(beat * 1.73 + 1.1));
`;

function withMotion(material, { pulse = false } = {}) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uClock = clock;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${MOTION_PARS}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${MOTION}`);
    if (pulse) {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <color_vertex>",
        `#include <color_vertex>
        float pulseBeat = uClock * aBeat.y - aBeat.x;
        vColor.rgb *= 1.0 + aBeat.z * (sin(pulseBeat) + 0.5 * sin(pulseBeat * 2.3 + 0.7));`
      );
    }
  };
  material.customProgramCacheKey = () => `places-motion-${pulse}`;
  return material;
}

const swayMat = () =>
  sharedMaterial("places:sway", () =>
    withMotion(
      new THREE.MeshLambertMaterial({
        vertexColors: true,
        flatShading: true,
        side: THREE.DoubleSide,
      })
    )
  );

const glowMat = () =>
  sharedMaterial("places:glow", () =>
    withMotion(new THREE.MeshBasicMaterial({ vertexColors: true }), { pulse: true })
  );

const smokeMat = () =>
  sharedMaterial("places:smoke", () => {
    const material = new THREE.MeshLambertMaterial({
      vertexColors: true,
      flatShading: true,
      transparent: true,
      depthWrite: false,
      // Or it turns to soot whenever the sun is behind it.
      emissive: "#7d746c",
    });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uClock = clock;
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uClock;
          attribute vec3 aPush; // where the puff leaves the chimney
          attribute vec3 aBeat; // phase, size
          varying float vLife;`
        )
        .replace(
          "#include <begin_vertex>",
          `vLife = fract(uClock * 0.11 + aBeat.x);
          float grow = aBeat.y * (0.4 + 1.5 * vLife) * smoothstep(0.0, 0.08, vLife) * (1.0 - smoothstep(0.6, 1.0, vLife) * 0.6);
          vec3 transformed = aPush + (position - aPush) * grow;
          transformed.y += 4.6 * vLife * (1.0 - 0.25 * vLife);
          transformed.x += 2.6 * vLife * vLife + 0.22 * sin(uClock * 0.9 + aBeat.x * 20.0) * vLife;
          transformed.z += 0.5 * sin(uClock * 0.5 + aBeat.x * 9.0) * vLife;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vLife;")
        .replace(
          "#include <color_fragment>",
          "#include <color_fragment>\ndiffuseColor.a *= 0.85 * (1.0 - vLife * vLife);"
        );
    };
    material.customProgramCacheKey = () => "places-smoke";
    return material;
  });

const SURFACES = {
  solid: { material: vertexColorMat, shadows: true },
  sway: { material: swayMat, shadows: true },
  glow: { material: glowMat, shadows: false },
  smoke: { material: smokeMat, shadows: false, renderOrder: 3 },
};

/**
 * Runs `make(builder)` once and draws the result: one mesh per surface used.
 * `make` has to be a stable reference (module scope), `low` is the phone
 * version. Shadows can be left out for small things.
 */
export function Built({ make, seed = 1, low = false, shadows = true }) {
  const surfaces = useMemo(() => {
    const builder = new Builder(seed, { low });
    make(builder);
    return builder.finish();
  }, [make, seed, low]);

  useEffect(
    () => () => surfaces.forEach(({ geometry }) => geometry.dispose()),
    [surfaces]
  );

  return surfaces.map(({ kind, geometry }) => {
    const surface = SURFACES[kind];
    return (
      // dispose={null}: the materials are shared, the geometry goes above.
      <mesh
        key={kind}
        geometry={geometry}
        material={surface.material()}
        castShadow={shadows && surface.shadows}
        receiveShadow={surface.shadows}
        renderOrder={surface.renderOrder ?? 0}
        // Already merged and partly shader-driven: a StaticBatch around it
        // has to leave it alone.
        userData={{ dynamic: true }}
        dispose={null}
      />
    );
  });
}

/** Small things nobody can make out from across the valley: hidden, and not
 *  animated by `onFrame`, while the player is further than `range` away. */
export function Nearby({ at: [x, z], range = 70, onFrame, children }) {
  const group = useRef();
  useFrame((state, delta) => {
    if (!group.current) return;
    const dx = player.position.x - x;
    const dz = player.position.z - z;
    const near = dx * dx + dz * dz < range * range;
    group.current.visible = near;
    if (near) onFrame?.(state, Math.min(delta, 0.05));
  });
  return <group ref={group}>{children}</group>;
}
