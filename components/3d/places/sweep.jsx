import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sharedMaterial } from "@components/3d/materials";

// The sweep of a lighthouse lamp: two faint cones of haze, brightest at the
// lamp and along their middle, gone well before they end.

const beamMat = () =>
  sharedMaterial("places:beam", () =>
    new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color("#ffe2a6") } },
      vertexShader: /* glsl */ `
        varying vec3 vNormalView;
        varying vec3 vToEye;
        varying float vAlong;
        void main() {
          vAlong = uv.y;
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalMatrix * normal;
          vToEye = -p.xyz;
          gl_Position = projectionMatrix * p;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec3 vNormalView;
        varying vec3 vToEye;
        varying float vAlong;
        void main() {
          float facing = abs(dot(normalize(vNormalView), normalize(vToEye)));
          float soft = smoothstep(0.0, 0.9, facing);
          float fade = pow(1.0 - vAlong, 2.2);
          // Haze far off swallows it like everything else.
          float far = exp(-length(vToEye) * 0.008);
          gl_FragColor = vec4(uColor * soft * soft * fade * far * 0.2, 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );

export default function LightSweep({ position, length = 24, spread = 2.4, speed = 0.45 }) {
  const turn = useRef();
  const geometry = useMemo(() => {
    const cone = new THREE.CylinderGeometry(spread, 0.3, length, 20, 1, true);
    cone.translate(0, length / 2, 0);
    return cone;
  }, [length, spread]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (turn.current) turn.current.rotation.y += Math.min(delta, 0.05) * speed;
  });

  return (
    <group ref={turn} position={position}>
      {[1, -1].map((s) => (
        <mesh key={s} geometry={geometry} material={beamMat()} rotation={[0, 0, (s * Math.PI) / 2]} renderOrder={4} dispose={null} />
      ))}
    </group>
  );
}
