import { Suspense, memo, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import "@lib/3d/atmosphere"; // first: it rewrites the fog the materials compile with
import Village from "@components/3d/Village";
import Player from "@components/3d/Player";
import DevHook from "@components/3d/DevHook";
import SkyDome from "@components/3d/SkyDome";
import Sunlight from "@components/3d/Sunlight";
import Clouds from "@components/3d/Clouds";
import Birds from "@components/3d/Birds";
import Air from "@components/3d/Air";
import { FOG, hazeRange } from "@lib/3d/light";

// Golden hour, sun low in the west: one warm directional light, and a blue sky
// fill so the shadows come out cool instead of black.

// On the ground the haze keeps the village cosy; from a hill or the plane it
// would hide everything worth looking at, so it opens up with height.
function Haze() {
  useFrame(({ scene, camera }) => {
    if (scene.fog) hazeRange(camera.position.y, scene.fog);
  });
  return null;
}

function ReadySignal({ onReady }) {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current > 2) return;
    frames.current += 1;
    if (frames.current === 3) onReady();
  });
  return null;
}

// Compiles the village's shaders before the first frame. compileAsync lets
// the GPU driver compile in parallel where it supports that, so the main
// thread isn't blocked the way a first render that compiles everything
// inline would block it. Rendering waits behind the loading screen; the
// timeout makes sure a slow or failing compile can never keep it waiting.
function ShaderPrewarm({ onDone }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      onDone();
    };
    const timeout = setTimeout(done, 4000);
    Promise.resolve()
      .then(() => gl.compileAsync(scene, camera))
      .then(done, done);
    return () => clearTimeout(timeout);
  }, [gl, scene, camera, onDone]);

  return null;
}

// Memoised: VillageScene re-renders on every overlay/HUD store change, and
// without this each one would reconcile the entire Canvas tree.
function World({ quality, onReady }) {
  const [degraded, setDegraded] = useState(false);
  const [warm, setWarm] = useState(false);
  const markWarm = useCallback(() => setWarm(true), []);
  const degrade = useCallback(() => setDegraded(true), []);
  const shadows = quality === "high" && !degraded;
  const detail = degraded ? "low" : quality;

  // Backstop for ShaderPrewarm: it lives inside the Suspense boundary, so if
  // the village were to suspend for long it would never mount.
  useEffect(() => {
    const timeout = setTimeout(markWarm, 6000);
    return () => clearTimeout(timeout);
  }, [markWarm]);

  return (
    <Canvas
      frameloop={warm ? "always" : "never"}
      shadows={shadows}
      // A phone's screen is too sharp for one pixel per point to look right, so
      // it only drops that far once the frame rate asks for it.
      dpr={[1, degraded ? 1 : quality === "low" ? 1.5 : 1.75]}
      camera={{ fov: 52, near: 0.4, far: 1300, position: [-52, 8, -8] }}
      gl={{
        antialias: quality === "high",
        powerPreference: "high-performance",
        // Our own curve (lib/3d/atmosphere.js): hex colours come out as written.
        toneMapping: THREE.CustomToneMapping,
      }}
    >
      <PerformanceMonitor onDecline={degrade} />

      <fog attach="fog" args={[FOG.color, FOG.near, FOG.far]} />
      <Haze />
      <SkyDome />
      <Sunlight shadows={shadows} />

      <Suspense fallback={null}>
        <Village quality={detail} />
        <Player shadows={shadows} />
        <Clouds quality={detail} />
        <Birds />
        <Air quality={detail} />
        {process.env.NODE_ENV !== "production" && <DevHook onDegrade={degrade} />}
        <ShaderPrewarm onDone={markWarm} />
      </Suspense>

      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}

export default memo(World);
