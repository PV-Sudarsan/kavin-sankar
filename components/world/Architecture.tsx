'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FLOOR_Y, WRITING_POS } from '@/lib/layout';
import { env } from './shared';

/**
 * The building around the hall: concrete piers in two colonnades, a lit slot
 * down the inner face of each, and lighting trusses spanning the hall with
 * lamps whose shafts fall through the haze. Everything is instanced, so the
 * whole structure costs a handful of draw calls. Mirrored copies under the
 * glossy floor stand in for reflections.
 */
const PIER_X = 12.5;
const PIER = { w: 1.1, d: 1.6, h: 15 };
const CEIL_Y = FLOOR_Y + 12.5;
const FIRST_Z = -8;
const STEP = 14;
const COUNT = Math.ceil((FIRST_Z - (WRITING_POS[2] - 14)) / STEP) + 1;
const LAMP_X = [-5.5, 5.5];

const shaftVert = /* glsl */ `
varying float vY;
varying vec3 vN;
varying vec3 vView;
varying float vDist;
void main() {
  vY = uv.y;
  #ifdef USE_INSTANCING
    mat4 m = modelMatrix * instanceMatrix;
  #else
    mat4 m = modelMatrix;
  #endif
  vec4 w = m * vec4(position, 1.0);
  vec4 mv = viewMatrix * w;
  vN = normalize(mat3(viewMatrix) * mat3(m) * normal);
  vView = normalize(-mv.xyz);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const shaftFrag = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vY;
varying vec3 vN;
varying vec3 vView;
varying float vDist;
void main() {
  float core = abs(dot(normalize(vN), normalize(vView)));
  core = core * core * core;
  float fall = smoothstep(0.0, 0.6, vY) * (0.3 + 0.7 * vY);
  // the far hall dissolves into the dark, like the scene fog
  float haze = exp(-max(vDist - 6.0, 0.0) * 0.035);
  gl_FragColor = vec4(uColor * core * fall * haze * uOpacity, 1.0);
}`;

function useInstances(mesh: React.RefObject<THREE.InstancedMesh | null>, place: (i: number, o: THREE.Object3D) => void, count: number) {
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      o.position.set(0, 0, 0);
      o.rotation.set(0, 0, 0);
      o.scale.set(1, 1, 1);
      place(i, o);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    // place is a stable module-level layout; count is the only input that changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
}

/** Board-formed concrete, drawn once: mottled tone with faint vertical pour lines. */
function concreteTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#7a7a7a';
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 2600; i++) {
    const v = 90 + Math.random() * 70;
    g.fillStyle = `rgba(${v},${v},${v},${0.08 + Math.random() * 0.12})`;
    const r = 1 + Math.random() * 6;
    g.fillRect(Math.random() * c.width, Math.random() * c.height, r, r);
  }
  for (let y = 0; y < c.height; y += 64) {
    g.fillStyle = 'rgba(40,40,40,0.35)';
    g.fillRect(0, y, c.width, 1);
  }
  for (let x = 0; x < c.width; x += 32) {
    g.fillStyle = 'rgba(160,160,160,0.08)';
    g.fillRect(x, 0, 1, c.height);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const capAt = (i: number, o: THREE.Object3D) => {
  const side = i % 2 ? 1 : -1;
  const top = Math.floor(i / 2) % 2;
  const row = Math.floor(i / 4);
  o.position.set(side * PIER_X, top ? FLOOR_Y + PIER.h - 0.3 : FLOOR_Y + 0.3, FIRST_Z - row * STEP);
};
const rodAt = (i: number, o: THREE.Object3D) => {
  o.position.set(LAMP_X[i % 2], CEIL_Y - 0.15, FIRST_Z - Math.floor(i / 2) * STEP);
};
const canAt = (i: number, o: THREE.Object3D) => {
  o.position.set(LAMP_X[i % 2], CEIL_Y - 0.65, FIRST_Z - Math.floor(i / 2) * STEP);
  // tipped toward the aisle, the way the shafts fall
  o.rotation.set(-0.24, 0, (i % 2 ? -1 : 1) * 0.1);
};

const pierAt = (i: number, o: THREE.Object3D) => {
  const side = i % 2 ? 1 : -1;
  o.position.set(side * PIER_X, FLOOR_Y + PIER.h / 2, FIRST_Z - Math.floor(i / 2) * STEP);
};
const slotAt = (i: number, o: THREE.Object3D) => {
  const side = i % 2 ? 1 : -1;
  o.position.set(side * (PIER_X - PIER.w / 2 - 0.01), FLOOR_Y + 5.2, FIRST_Z - Math.floor(i / 2) * STEP);
  o.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
};
const beamAt = (i: number, o: THREE.Object3D) => {
  const row = Math.floor(i / 2);
  o.position.set(0, CEIL_Y + (i % 2) * 0.9, FIRST_Z - row * STEP);
};
const lampAt = (i: number, o: THREE.Object3D) => {
  // the lens at the mouth of each can
  canAt(i, o);
  o.translateY(-0.36);
  o.rotateX(Math.PI / 2);
};
const SHAFT_LEN = CEIL_Y - 0.4 - FLOOR_Y;
const shaftAt = (i: number, o: THREE.Object3D) => {
  // a slight rake toward the camera's side of the hall, so shafts read as angled light, not poles
  const x = LAMP_X[i % 2];
  const top = new THREE.Vector3(x, CEIL_Y - 0.4, FIRST_Z - Math.floor(i / 2) * STEP);
  const bottom = new THREE.Vector3(x * 0.82, FLOOR_Y, top.z + 3.2);
  const dir = bottom.clone().sub(top);
  o.position.copy(top).add(bottom).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
};

function Structure({ mirrored }: { mirrored: boolean }) {
  const piers = useRef<THREE.InstancedMesh>(null);
  const slots = useRef<THREE.InstancedMesh>(null);
  const beams = useRef<THREE.InstancedMesh>(null);
  const lamps = useRef<THREE.InstancedMesh>(null);
  const caps = useRef<THREE.InstancedMesh>(null);
  const rods = useRef<THREE.InstancedMesh>(null);
  const cans = useRef<THREE.InstancedMesh>(null);
  useInstances(caps, capAt, COUNT * 4);
  useInstances(rods, rodAt, COUNT * 2);
  useInstances(cans, canAt, COUNT * 2);
  useInstances(piers, pierAt, COUNT * 2);
  useInstances(slots, slotAt, COUNT * 2);
  useInstances(beams, beamAt, COUNT * 2);
  useInstances(lamps, lampAt, COUNT * 2);

  const concrete = useMemo(() => {
    const t = concreteTexture();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 3);
    return t;
  }, []);
  useEffect(() => () => concrete.dispose(), [concrete]);
  const slotMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#B9A4FF', toneMapped: false, side: THREE.DoubleSide }), []);
  const lampMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#E6DEFF', toneMapped: false, side: THREE.DoubleSide }), []);
  useEffect(
    () => () => {
      slotMat.dispose();
      lampMat.dispose();
    },
    [slotMat, lampMat],
  );
  const base = useMemo(() => new THREE.Color('#B9A4FF'), []);
  const warm = useMemo(() => new THREE.Color('#E6DEFF'), []);

  useFrame(() => {
    const on = env.intro;
    const dim = mirrored ? 0.5 : 1;
    slotMat.color.copy(base).multiplyScalar((0.25 + 2.6 * env.flood) * on * dim + 0.0001);
    lampMat.color.copy(warm).multiplyScalar((0.6 + 2.2 * env.flood) * on * dim + 0.0001);
  });

  const side = mirrored ? THREE.DoubleSide : THREE.FrontSide;
  return (
    <>
      <instancedMesh ref={piers} args={[undefined, undefined, COUNT * 2]} frustumCulled={false}>
        <boxGeometry args={[PIER.w, PIER.h, PIER.d]} />
        <meshStandardMaterial color="#2A2B33" map={concrete} roughnessMap={concrete} roughness={0.85} metalness={0.15} side={side} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[undefined, undefined, COUNT * 4]} frustumCulled={false}>
        <boxGeometry args={[PIER.w + 0.35, 0.6, PIER.d + 0.35]} />
        <meshStandardMaterial color="#16171E" roughness={0.35} metalness={0.8} side={side} />
      </instancedMesh>
      <instancedMesh ref={rods} args={[undefined, undefined, COUNT * 2]} frustumCulled={false}>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
        <meshStandardMaterial color="#1A1B23" roughness={0.4} metalness={0.85} side={side} />
      </instancedMesh>
      <instancedMesh ref={cans} args={[undefined, undefined, COUNT * 2]} frustumCulled={false}>
        <cylinderGeometry args={[0.24, 0.34, 0.72, 24, 1, true]} />
        <meshStandardMaterial color="#101117" roughness={0.3} metalness={0.9} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={slots} args={[undefined, undefined, COUNT * 2]} material={slotMat} frustumCulled={false}>
        <planeGeometry args={[0.07, 7.5]} />
      </instancedMesh>
      <instancedMesh ref={beams} args={[undefined, undefined, COUNT * 2]} frustumCulled={false}>
        <boxGeometry args={[PIER_X * 2, 0.22, 0.22]} />
        <meshStandardMaterial color="#1A1B23" roughness={0.4} metalness={0.85} side={side} />
      </instancedMesh>
      <instancedMesh ref={lamps} args={[undefined, undefined, COUNT * 2]} material={lampMat} frustumCulled={false}>
        <circleGeometry args={[0.31, 24]} />
      </instancedMesh>
    </>
  );
}

function Shafts({ full }: { full: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useInstances(mesh, shaftAt, COUNT * 2);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: shaftVert,
        fragmentShader: shaftFrag,
        uniforms: { uColor: { value: new THREE.Color('#D6C8FF') }, uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => {
    mat.uniforms.uOpacity.value = ((full ? 0.2 : 0.14) + 0.85 * env.flood) * env.intro;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT * 2]} material={mat} frustumCulled={false} renderOrder={2}>
      <cylinderGeometry args={[0.22, 2.6, SHAFT_LEN, 32, 1, true]} />
    </instancedMesh>
  );
}

/** Fill light that rises while the visitor holds the hall lights on. */
function Fill() {
  const hemi = useRef<THREE.HemisphereLight>(null);
  useFrame(() => {
    if (hemi.current) hemi.current.intensity = 0.35 + 3.2 * env.flood;
  });
  return <hemisphereLight ref={hemi} args={['#3D3270', '#08060F', 0.35]} />;
}

export function Architecture({ full }: { full: boolean }) {
  return (
    <>
      <Fill />
      <Structure mirrored={false} />
      <group position={[0, 2 * FLOOR_Y, 0]} scale={[1, -1, 1]}>
        <Structure mirrored />
      </group>
      <Shafts full={full} />
    </>
  );
}
