import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import InteriorFloor43D from './InteriorFloor43D';
import WebGLFallback, { hasWebGL } from './WebGLFallback';

export interface CanvasApi {
  rotate: (deg: number) => void;
  reset: () => void;
  focus: (pos: [number, number, number]) => void;
}

interface Props {
  activeDoor?: string | null;
  onSelectDoor: (doorId: string) => void;
  onAnchorsReady?: (map: Record<string, [number, number, number]>) => void;
  apiRef?: React.MutableRefObject<CanvasApi | null>;
}

const DEFAULT_CAM = { pos: [0, 92, 74] as [number, number, number], target: [0, 2, 0] as [number, number, number] };

/** Transisi kamera halus: overview <-> fokus pintu. */
function CameraRig({ request }: { request: { pos: [number, number, number]; target: [number, number, number] } }) {
  const { camera, controls } = useThree();
  const anim = useRef({ active: false, t: 0, fromPos: new THREE.Vector3(), toPos: new THREE.Vector3(), fromT: new THREE.Vector3(), toT: new THREE.Vector3() });
  useEffect(() => {
    const ctrl = controls as unknown as { target?: THREE.Vector3 } | null;
    anim.current = {
      active: true, t: 0,
      fromPos: camera.position.clone(),
      toPos: new THREE.Vector3(...request.pos),
      fromT: ctrl?.target ? ctrl.target.clone() : new THREE.Vector3(),
      toT: new THREE.Vector3(...request.target),
    };
  }, [request, camera, controls]);
  useFrame((_, dt) => {
    const a = anim.current;
    if (!a.active) return;
    a.t = Math.min(1, a.t + dt * 1.8);
    const e = 1 - Math.pow(1 - a.t, 3);
    camera.position.lerpVectors(a.fromPos, a.toPos, e);
    const ctrl = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    if (ctrl) { ctrl.target.lerpVectors(a.fromT, a.toT, e); ctrl.update(); }
    else camera.lookAt(a.toT);
    if (a.t >= 1) a.active = false;
  });
  return null;
}

function ApiBridge({ apiRef }: { apiRef?: React.MutableRefObject<CanvasApi | null> }) {
  const { camera, controls } = useThree();
  const focusReq = useRef<{ pos: [number, number, number]; target: [number, number, number] }>(DEFAULT_CAM);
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
        camera.position.set(...DEFAULT_CAM.pos);
        const ctrl = getCtrl();
        if (ctrl) { ctrl.target.set(...DEFAULT_CAM.target); ctrl.update(); } else camera.lookAt(new THREE.Vector3(...DEFAULT_CAM.target));
      },
      focus: (pos: [number, number, number]) => {
        // tempatkan kamera di depan pintu, sedikit tinggi & dari arah koridor (z+)
        const camPos: [number, number, number] = [pos[0] * 0.55, 30, 46];
        const tgt: [number, number, number] = [pos[0], pos[1] * 0.4, pos[2]];
        focusReq.current = { pos: camPos, target: tgt };
        // trigger re-render animasi lewat state kecil
        setFocusTick((t) => t + 1);
      },
    };
    return () => { if (apiRef) apiRef.current = null; };
  }, [camera, controls, apiRef]);
  const [focusTick, setFocusTick] = React.useState(0);
  return <CameraRig request={focusReq.current} key={focusTick} />;
}

class CanvasBoundary extends React.Component<{ children: React.ReactNode; fallback: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch() {}
  render() { return this.state.hasError ? this.props.fallback : this.props.children; }
}

/**
 * CampusCanvas3D — <Canvas> Three.js untuk Tur 3D Lantai 4.
 * Pencahayaan realistis + bayangan lembut, OrbitControls 360°, animasi fokus pintu,
 * Suspense, dan deteksi WebGL otomatis (fallback gambar bila tidak didukung).
 */
export default function CampusCanvas3D({ activeDoor, onSelectDoor, onAnchorsReady, apiRef }: Props) {
  const webgl = hasWebGL();
  const fallback = <WebGLFallback onSelectDoor={onSelectDoor} compact />;
  if (!webgl) return fallback;

  return (
    <CanvasBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: DEFAULT_CAM.pos, fov: 45, near: 0.1, far: 3000 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02; }}
      >
        <color attach="background" args={['#eef3fa']} />
        <ambientLight intensity={0.6} />
        <hemisphereLight args={['#ffffff', '#9aa7b8', 0.5]} />
        <directionalLight position={[40, 90, 50]} intensity={1.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-80} shadow-camera-right={80} shadow-camera-top={80} shadow-camera-bottom={-80} shadow-camera-near={1} shadow-camera-far={260} shadow-bias={-0.0004} />
        <directionalLight position={[-50, 40, -30]} intensity={0.28} color="#dfe8f7" />
        <Suspense fallback={null}>
          <InteriorFloor43D activeDoor={activeDoor} onSelectDoor={onSelectDoor} onAnchorsReady={onAnchorsReady} />
          <ContactShadows position={[0, 0.05, 0]} opacity={0.3} scale={220} blur={2.4} far={60} resolution={1024} color="#1e293b" />
        </Suspense>
        <ApiBridge apiRef={apiRef} />
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} enablePan minDistance={40} maxDistance={200} maxPolarAngle={Math.PI * 0.49} target={DEFAULT_CAM.target as unknown as [number, number, number]} />
      </Canvas>
    </CanvasBoundary>
  );
}
