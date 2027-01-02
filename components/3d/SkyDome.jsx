import { useMemo } from "react";
import { ATMOSPHERE_GLSL } from "@lib/3d/atmosphere";

// The sky: a gradient painted on the inside of a sphere that always sits
// around the camera. Drawn after everything solid and pushed to the far plane,
// so only the pixels nothing else covers pay for it.

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = clip.xyww;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vDir;
  ${ATMOSPHERE_GLSL}

  void main() {
    vec3 dir = normalize(vDir);
    vec3 color = skyGradient(dir);

    float toSun = dot(dir, SUN_DISC);
    float disc = smoothstep(0.99895, 0.9992, toSun);
    float corona = 0.42 * pow(max(toSun, 0.0), 420.0) + 0.22 * pow(max(toSun, 0.0), 90.0);
    color = mix(color, SUN_COLOR, max(disc, corona));

    // A long gradient over few colours bands on 8 bit screens; this breaks the
    // steps up with noise too fine to see.
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor = vec4(color + (grain - 0.5) / 255.0, 1.0);
  }
`;

export default function SkyDome() {
  const shaders = useMemo(() => ({ vertexShader, fragmentShader }), []);
  return (
    <mesh frustumCulled={false} renderOrder={1000}>
      <sphereGeometry args={[10, 48, 24]} />
      <shaderMaterial {...shaders} side={1} depthWrite={false} />
    </mesh>
  );
}
