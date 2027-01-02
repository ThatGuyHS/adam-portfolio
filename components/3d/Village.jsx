import { NPCS, STALLS } from "@constants/worldData";
import { terrainHeight } from "@lib/3d/terrain";
import { useVillage } from "@lib/3d/store";
import { LanternGlowDriver } from "@components/3d/buildings";
import NPC from "@components/3d/NPC";
import Places from "@components/3d/places";
import Tag from "@components/3d/Tag";
import Fireworks from "@components/3d/Fireworks";
import Scatter from "@components/3d/Scatter";
import TourPath from "@components/3d/TourPath";
import Terrain from "@components/3d/Terrain";
import Outlands from "@components/3d/Outlands";
import SkyText from "@components/3d/SkyText";
import River from "@components/3d/River";
import Boat from "@components/3d/Boat";
import Plane from "@components/3d/Plane";
import { ProximitySensor, SelectionRing } from "@components/3d/Interactions";
import StaticBatch from "@components/3d/StaticBatch";

export default function Village({ quality }) {
  const visited = useVillage((state) => state.visited);
  const celebrated = useVillage((state) => state.celebrated);

  return (
    <group>
      <Terrain quality={quality} />
      <SkyText />
      <River />
      <Boat />
      <Plane />
      <Scatter quality={quality} />
      <TourPath />
      <Places quality={quality} />

      <StaticBatch deps={[quality]}>
        <Outlands quality={quality} />
      </StaticBatch>

      {STALLS.map((stall) => {
        const [x, z] = stall.position;
        return (
          <Tag
            key={stall.id}
            at={stall.position}
            position={[x, terrainHeight(x, z) + 3.3, z]}
            className="village-tag--stall"
            range={9}
          >
            <span className="village-tag__name">{stall.sign}</span>
            <span className="village-tag__title">
              {stall.projects.length} project
              {stall.projects.length === 1 ? "" : "s"}
            </span>
          </Tag>
        );
      })}

      {NPCS.map((npc) => (
        <NPC key={npc.id} npc={npc} visited={Boolean(visited[npc.id])} shadows={quality === "high"} />
      ))}

      <Fireworks active={celebrated} />
      <LanternGlowDriver />

      <ProximitySensor />
      <SelectionRing />
    </group>
  );
}
