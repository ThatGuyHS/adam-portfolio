import { Suspense, memo, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Sky } from "@react-three/drei";
import * as THREE from "three";
import Village from "@components/3d/Village";
import Player from "@components/3d/Player";
import DevHook from "@components/3d/DevHook";
import { flight } from "@lib/3d/playerState";
import { FOG, SUN } from "@lib/3d/light";
import { damp } from "@lib/3d/terrain";

// Late afternoon, sun low in the west — the whole village is lit by one warm
// directional light plus a sky-coloured hemisphere fill.

// On the ground the haze keeps the village cosy; from the plane it would hide
// everything worth flying to, so the fog breathes out on takeoff and back in
// on landing. The river's shader reads these values off the scene every frame.
const FLIGHT_FOG = { near: 130, far: 430 };

function FlightFog() {
  useFrame((state, delta) => {
    const fog = state.scene.fog;
    if (!fog) return;
    const dt = Math.min(delta, 0.05);
    const target = flight.active ? FLIGHT_FOG : FOG;
    fog.near = damp(fog.near, target.near, 0.9, dt);
    fog.far = damp(fog.far, target.far, 0.9, dt);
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
  const shadows = quality === "high" && !degraded;

  useEffect(() => {
    if (quality === "low") setDegraded(true);
  }, [quality]);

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
      dpr={[1, quality === "low" || degraded ? 1 : 1.75]}
      camera={{ fov: 52, near: 0.4, far: 1300, position: [-52, 8, -8] }}
      gl={{
        antialias: quality === "high",
        powerPreference: "high-performance",
        // Neutral keeps the palette close to the hex values it was picked in;
        // the default filmic curve turned every green nearly black.
        toneMapping: THREE.NeutralToneMapping,
      }}
    >
      <PerformanceMonitor onDecline={() => setDegraded(true)} />

      <fog attach="fog" args={[FOG.color, FOG.near, FOG.far]} />
      <FlightFog />
      <Sky
        distance={4000}
        sunPosition={SUN}
        turbidity={7}
        rayleigh={2.6}
        mieCoefficient={0.012}
        mieDirectionalG={0.85}
      />

      <hemisphereLight args={["#ffd9a8", "#6a7a48", 0.85]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={SUN}
        intensity={1.45}
        color="#ffdcae"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-near={20}
        shadow-camera-far={260}
        shadow-camera-left={-62}
        shadow-camera-right={62}
        shadow-camera-top={62}
        shadow-camera-bottom={-62}
      />

      <Suspense fallback={null}>
        <Village quality={degraded ? "low" : quality} />
        <Player />
        {process.env.NODE_ENV !== "production" && <DevHook />}
        <ShaderPrewarm onDone={markWarm} />
      </Suspense>

      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}

export default memo(World);
