import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import userData from "@constants/data";
import { damp } from "@lib/3d/terrain";
import { cloudMaterial, cloudShape } from "@components/3d/Clouds";
import { flight } from "@lib/3d/playerState";

// Skywriting: the CV, told to whoever takes the mail plane up. Each banner is
// a line of giant text on a bank of cloud. They only exist while someone is
// airborne; from the ground the sky belongs to the birds.

// Tenor Sans parses in the browser but troika's font engine maps every glyph
// to .notdef — the sky filled with tofu boxes. Poppins is known-good.
const FONT = "/fonts/Poppins-Bold.ttf";

// Over the place they belong to, between the hilltops and the plane's ceiling,
// and far enough apart that one leads on to the next.
const BANNERS = [
  {
    text: "ADAM PELEBACK",
    sub: userData.designation,
    position: [-64, 27, -10],
  },
  {
    text: "BUILDING FOR THE WEB SINCE 2017",
    sub: "upstream is where it started",
    position: [-130, 47, -40],
  },
  {
    text: `${userData.projects.length} PROJECTS SHIPPED`,
    sub: "browse them at the market stalls below",
    position: [30, 46, -44],
  },
  {
    text: "TYPESCRIPT · REACT · NEXT.JS",
    sub: "the daily toolkit",
    position: [-52, 42, -112],
  },
  {
    text: `BASED IN ${userData.address.toUpperCase()}`,
    sub: "by rather colder water than this",
    position: [146, 34, 42],
  },
  {
    text: "SAY HEJ",
    sub: userData.email,
    position: [44, 38, 104],
  },
  {
    text: "ESPORTS · QA · FRONTEND",
    sub: "the road so far, in order",
    position: [-104, 42, 62],
  },
];

function Banner({ banner, index, register }) {
  // Rough width of the cloud bank from the headline length.
  const width = Math.max(24, banner.text.length * 2.9);
  const cloud = useMemo(
    () => cloudShape(300 + index, Math.max(5, Math.round(width / 9))),
    [index, width]
  );
  useEffect(() => () => cloud.dispose(), [cloud]);

  return (
    <group position={banner.position}>
      <group ref={(el) => register(index, el)}>
        <Text
          font={FONT}
          fontSize={4}
          letterSpacing={0.08}
          color="#2f4b66"
          anchorX="center"
          anchorY="middle"
        >
          {banner.text}
        </Text>
        {banner.sub && (
          <Text
            font={FONT}
            fontSize={1.7}
            letterSpacing={0.1}
            color="#7a5a3c"
            anchorX="center"
            anchorY="middle"
            position={[0, -3.3, 0]}
          >
            {banner.sub}
          </Text>
        )}
        <mesh
          geometry={cloud}
          material={cloudMaterial()}
          dispose={null}
          position={[0, -6.4, -5]}
          scale={[width * 0.72, 19, 9]}
        />
      </group>
    </group>
  );
}

export default function SkyText() {
  const root = useRef();
  const inner = useRef([]);
  const fade = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    fade.current = damp(fade.current, flight.active ? 1 : 0, 2, dt);
    if (root.current) root.current.visible = fade.current > 0.02;
    if (!root.current?.visible) return;

    const t = state.clock.elapsedTime;
    const { x, z } = state.camera.position;
    inner.current.forEach((group, i) => {
      if (!group) return;
      // Turned to whoever is reading, but upright, like a cloud.
      const [bx, , bz] = BANNERS[i].position;
      group.rotation.y = Math.atan2(x - bx, z - bz);
      group.scale.setScalar(0.3 + 0.7 * fade.current);
      group.position.y = Math.sin(t * 0.4 + i * 1.9) * 0.9;
    });
  });

  return (
    <group ref={root} visible={false}>
      {BANNERS.map((banner, i) => (
        <Banner
          key={banner.text}
          banner={banner}
          index={i}
          register={(index, el) => {
            inner.current[index] = el;
          }}
        />
      ))}
    </group>
  );
}
