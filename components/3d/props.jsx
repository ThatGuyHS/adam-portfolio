import { PALETTE } from "@constants/worldData";
import { terrainHeight } from "@lib/3d/terrain";
import { cylGeo } from "@components/3d/materials";
import { Piece } from "@components/3d/buildings";

/** Ground shim so buildings on a slight slope don't show daylight underneath. */
export function GroundPatch({ radius = 3, position = [0, 0, 0] }) {
  const y = terrainHeight(position[0], position[2]);
  return (
    <Piece
      geometry={cylGeo(radius, radius, 0.6, 10)}
      color={PALETTE.dirt}
      position={[position[0], y - 0.3, position[2]]}
      castShadow={false}
    />
  );
}
