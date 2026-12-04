import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import ExteriorBuilding3D from './ExteriorBuilding3D';
import InteriorFloor43D from './InteriorFloor43D';
import WebGLFallback, { hasWebGL } from './WebGLFallback';

export type Stage = 'exterior' | 'interior';

export interface CanvasApi {
  rotate: (deg: number) => void;
  reset: () => void;
}

interface Props {
  stage: Stage;
  onSelectRoom: (roomId: string) => void;
  activeRoom?: string | null;
  apiRef?: React.MutableRefObject<CanvasApi | null>;
}

type Preset = { pos: [number, number, number]; target: [number, number, number]; min: number; max: number };
// Sudut pandang (arah) + target per tahap; jarak dihitung agar pas di layar (portrait & landscape).
const SPEC: Record<Stage, { dir: [number, number, number]; target: [number, number, number]; r: number }> = {
  exterior: { dir: [0.62, 0.5, 0.72], target: [0, 13, 0], r: 66 },
  interior: { dir: [0.12, 1.0, 0.66], target: [0, 2, 1], r: 50 },
};
function computePreset(stage: Stage, aspect: number): Preset {
  const { dir, target, r } = SPEC[stage];
  const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const d: [number, number, number] = [dir[0] / len, dir[1] / len, dir[2] / len];
  const vFov = (45 * Math.PI) / 180;
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * (aspect || 1));
  const distV = r / Math.sin(vFov / 2);
  const distH = r / Math.sin(hFov / 2);
  const dist = Math.max(distV, distH) * 0.92;
  return {
    pos: [target[0] + d[0] * dist, target[1] + d[1] * dist, target[2] + d[2] * dist],
    target,
    min: r * 0.6,
    max: r * 5,
  };
}

/** Animasi transisi kamera halus antar tahap (eksterior <-> interior). */
function CameraRig({ stage, preset }: { stage: Stage; preset: Preset }) {
  const { camera, controls } = useThree();
  const anim = useRef({
    active: false,
    t: 0,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
  });

  useEffect(() => {
    const p = preset;
    const ctrl = controls as unknown as { target?: THREE.Vector3 } | null;
    anim.current = {
      active: true,
      t: 0,
      fromPos: camera.position.clone(),
      toPos: new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2]),
      fromTarget: ctrl?.target ? ctrl.target.clone() : new THREE.Vector3(0, 0, 0),
      toTarget: new THREE.Vector3(p.target[0], p.target[1], p.target[2]),
    };
  }, [stage, preset, camera, controls]);

  useFrame((_, dt) => {
    const a = anim.current;
    if (!a.active) return;
    a.t = Math.min(1, a.t + dt * 1.6);
    const e = 1 - Math.pow(1 - a.t, 3); // easeOutCubic
    camera.position.lerpVectors(a.fromPos, a.toPos, e);
    const ctrl = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    if (ctrl) {
      ctrl.target.lerpVectors(a.fromTarget, a.toTarget, e);
      ctrl.update();
    } else {
      camera.lookAt(a.toTarget);
    }
    if (a.t >= 1) a.active = false;
  });
  return null;
}

/** Menyediakan kontrol imperatif (putar kiri/kanan, reset) untuk UI di luar Canvas. */
function ApiBridge({ stage, preset, apiRef }: { stage: Stage; preset: Preset; apiRef?: React.MutableRefObject<CanvasApi | null> }) {
  const { camera, controls } = useThree();
  useEffect(() => {
    if (!apiRef) return;
    const getCtrl = () => controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    apiRef.current = {
      rotate: (deg: number) => {
        const ctrl = getCtrl();
        const target = ctrl ? ctrl.target.clone() : new THREE.Vector3();
        const off = camera.position.clone().sub(target);
        const a = (deg * Math.PI) / 180;
        const x = off.x * Math.cos(a) - off.z * Math.sin(a);
        const z = off.x * Math.sin(a) + off.z * Math.cos(a);
        camera.position.set(target.x + x, camera.position.y, target.z + z);
        camera.lookAt(target);
        if (ctrl) ctrl.update();
      },
      reset: () => {
        const p = preset;
        const ctrl = getCtrl();
        camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
        if (ctrl) {
          ctrl.target.set(p.target[0], p.target[1], p.target[2]);
          ctrl.update();
        } else {
          camera.lookAt(new THREE.Vector3(p.target[0], p.target[1], p.target[2]));
        }
      },
    };
    return () => {
      if (apiRef) apiRef.current = null;
    };
  }, [stage, preset, camera, controls, apiRef]);
  return null;
}

/** Error boundary: jika WebGL context gagal, tampilkan fallback gambar (bukan kotak error kosong). */
class CanvasBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    /* diamkan — fallback yang tampil */
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/** Menghitung framing sesuai rasio layar (portrait/landscape) & meneruskan ke kontrol. */
function SceneControls({ stage, apiRef }: { stage: Stage; apiRef?: React.MutableRefObject<CanvasApi | null> }) {
  const size = useThree((st) => st.size);
  const aspect = size.width / Math.max(size.height, 1);
  const preset = computePreset(stage, aspect);
  return (
    <>
      <CameraRig stage={stage} preset={preset} />
      <ApiBridge stage={stage} preset={preset} apiRef={apiRef} />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan
        minDistance={preset.min}
        maxDistance={preset.max}
        maxPolarAngle={Math.PI * 0.495}
        target={preset.target as unknown as [number, number, number]}
      />
    </>
  );
}

/**
 * CampusCanvas3D — pembungkus utama <Canvas> Three.js.
 * Pencahayaan realistis (ambient + directional dengan bayangan lembut),
 * OrbitControls 360°, zoom, animasi transisi kamera halus, Suspense,
 * dan deteksi WebGL otomatis (fallback gambar bila tidak didukung).
 */
export default function CampusCanvas3D({ stage, onSelectRoom, activeRoom, apiRef }: Props) {
  const webgl = hasWebGL();
  const fallback = <WebGLFallback onSelectRoom={onSelectRoom} compact />;

  if (!webgl) return fallback;

  const initial = computePreset(stage, 1.4);

  return (
    <CanvasBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: initial.pos, fov: 45, near: 0.1, far: 2000 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.02;
        }}
      >
        <color attach="background" args={['#eaf1fb']} />
        <fog attach="fog" args={['#eaf1fb', 240, 520]} />

        {/* pencahayaan realistis */}
        <ambientLight intensity={0.55} />
        <hemisphereLight args={['#ffffff', '#9aa7b8', 0.55]} />
        <directionalLight
          position={[55, 95, 45]}
          intensity={1.15}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-90}
          shadow-camera-right={90}
          shadow-camera-top={90}
          shadow-camera-bottom={-90}
          shadow-camera-near={1}
          shadow-camera-far={300}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-60, 50, -40]} intensity={0.3} color="#dfe8f7" />

        <Suspense fallback={null}>
          {stage === 'exterior' ? (
            <ExteriorBuilding3D />
          ) : (
            <InteriorFloor43D onSelectRoom={onSelectRoom} activeRoom={activeRoom} />
          )}
          <ContactShadows position={[0, 0.05, 0]} opacity={0.32} scale={200} blur={2.4} far={60} resolution={1024} color="#1e293b" />
        </Suspense>

        <SceneControls stage={stage} apiRef={apiRef} />
      </Canvas>
    </CanvasBoundary>
  );
}
