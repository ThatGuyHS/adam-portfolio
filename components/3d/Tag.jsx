import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { player } from "@lib/3d/playerState";

// A name tag is HTML on top of the canvas, so nothing in the world can cover
// it. Past this distance there is usually a hill in between.
const RANGE = 40;

/** Name tag over a villager or a stall at a fixed spot; hidden from far away
 *  by touching the element directly, so nothing re-renders. */
export default function Tag({ at: [x, z], position, className = "", children }) {
  const tag = useRef();
  const shown = useRef(true);

  useFrame(() => {
    if (!tag.current) return;
    const dx = player.position.x - x;
    const dz = player.position.z - z;
    const near = dx * dx + dz * dz < RANGE * RANGE;
    if (near === shown.current) return;
    shown.current = near;
    tag.current.style.visibility = near ? "" : "hidden";
  });

  return (
    <Html
      position={position}
      center
      distanceFactor={16}
      zIndexRange={[20, 0]}
      style={{ pointerEvents: "none", userSelect: "none" }}
    >
      <div ref={tag} className={`village-tag ${className}`}>
        {children}
      </div>
    </Html>
  );
}
