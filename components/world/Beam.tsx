'use client';
import { forwardRef, useMemo } from 'react';
import * as THREE from 'three';

const vertex = /* glsl */ `
  varying float vY;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    vY = uv.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vY;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    // brightest along the axis, fading to nothing at the silhouette, so it reads as haze, not a shade
    float core = abs(dot(normalize(vN), normalize(vView)));
    core = core * core * core;
    // uv.y is 1 at the lamp and 0 at the floor
    float fall = smoothstep(0.0, 0.55, vY) * (0.35 + 0.65 * vY);
    gl_FragColor = vec4(uColor * core * fall * uOpacity, 1.0);
  }
`;

/**
 * A soft shaft of light through the haze, from a lamp to its subject.
 * Additive and never writes depth, so it never blocks what it lights.
 * Drive it through `uniforms.uOpacity`.
 */
export const Beam = forwardRef<THREE.ShaderMaterial, { from: [number, number, number]; to: [number, number, number]; radius: number; color?: string }>(
  function Beam({ from, to, radius, color = '#FFC896' }, ref) {
    const { quat, length } = useMemo(() => {
      const a = new THREE.Vector3(...from);
      const b = new THREE.Vector3(...to);
      const dir = b.clone().sub(a);
      const len = dir.length();
      // cylinder axis is +Y with the narrow top at +Y; aim -Y (the wide end) at the subject
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
      return { quat: q, length: len };
    }, [from, to]);
    const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 } }), [color]);
    const mid: [number, number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
    return (
      <mesh position={mid} quaternion={quat} renderOrder={2}>
        <cylinderGeometry args={[0.06, radius, length, 48, 1, true]} />
        <shaderMaterial
          ref={ref}
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.FrontSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    );
  },
);
