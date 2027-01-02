import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { player } from "@lib/3d/playerState";

// A name tag is HTML on top of the canvas, so nothing in the world can cover
// it: tags show only near the player, or they would pile up in the distance
// and shine through hills. They keep one size on screen, which stays readable
// at any zoom.
const RANGE = 26;

/** Name tag over a villager or a stall at a fixed spot; hidden from far away
 *  by touching the element directly, so nothing re-renders. */
export default function Tag({ at: [x, z], position, className = "", range = RANGE, children }) {
  const tag = useRef();
  const shown = useRef(true);

  useFrame(() => {
    if (!tag.current) return;
    const dx = player.position.x - x;
    const dz = player.position.z - z;
    const near = dx * dx + dz * dz < range * range;
    if (near === shown.current) return;
    shown.current = near;
    tag.current.style.visibility = near ? "" : "hidden";
  });

  return (
    <Html
      position={position}
      center
      zIndexRange={[20, 0]}
      style={{ pointerEvents: "none", userSelect: "none" }}
    >
      <div ref={tag} className={`village-tag ${className}`}>
        {children}
      </div>
    </Html>
  );
}
