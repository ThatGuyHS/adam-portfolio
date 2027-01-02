import { useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { camState, flight, player, teleport } from "@lib/3d/playerState";
import { useVillage } from "@lib/3d/store";

// Development only (World.jsx leaves it out of production builds): a handle
// for scripted screenshots. Setting `view` pins the camera, so the same spot
// can be compared before and after a change; `null` gives it back to the
// player. Mounted after Player, so this frame callback has the last word.
export default function DevHook({ onDegrade }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    window.__village = {
      gl,
      scene,
      camera,
      player,
      camState,
      flight,
      teleport,
      store: useVillage,
      view: null,
      degrade: onDegrade,
      frames: 0,
    };
    return () => {
      delete window.__village;
    };
  }, [gl, scene, camera, onDegrade]);

  useFrame(() => {
    const hook = window.__village;
    if (!hook) return;
    hook.frames += 1;
    if (!hook.view) return;
    camera.position.set(...hook.view.pos);
    camera.lookAt(...hook.view.look);
  });

  return null;
}
