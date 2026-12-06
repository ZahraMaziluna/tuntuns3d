import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { Boxes } from 'lucide-react';
import InteriorFloor43D from './InteriorFloor43D';
import WebGLFallback, { hasWebGL } from './WebGLFallback';

export interface CanvasApi {
  rotate: (deg: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
  focus: (pos: [number, number, number]) => void;
}

interface Props {
  activeDoor?: string | null;
  onSelectDoor: (doorId: string) => void;
  onAnchorsReady?: (map: Record<string, [number, number, number]>) => void;
  apiRef?: React.MutableRefObject<CanvasApi | null>;
}

const DEFAULT_CAM = {
  pos: [0, 82, 86] as [number, number, number],
  target: [0, 2, 0] as [number, number, number],
};

const MIN_DIST = 18;
const MAX_DIST = 165;

interface AnimState {
  active: boolean;
  t: number;
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromT: THREE.Vector3;
  toT: THREE.Vector3;
}

function CameraController({
  apiRef,
  controlsRef,
}: {
  apiRef?: React.MutableRefObject<CanvasApi | null>;
  controlsRef: React.MutableRefObject<any>;
}) {
  const { camera, size } = useThree();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const aspect = size.width / Math.max(size.height, 1);
    if (aspect < 1.15) {
      camera.position.set(0, 96, 108);
      controlsRef.current?.update();
    }
  }, [size.width, size.height, camera, controlsRef]);
  const animRef = useRef<AnimState>({
    active: false,
    t: 0,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(...DEFAULT_CAM.pos),
    fromT: new THREE.Vector3(),
    toT: new THREE.Vector3(...DEFAULT_CAM.target),
  });

  // Cancel scripted lerp when user manually drags/zooms
  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const onStart = () => {
      animRef.current.active = false;
    };
    ctrl.addEventListener?.('start', onStart);
    return () => ctrl.removeEventListener?.('start', onStart);
  }, [controlsRef]);

  useEffect(() => {
    if (!apiRef) return;

    const startLerp = (toPos: THREE.Vector3, toT: THREE.Vector3) => {
      const ctrl = controlsRef.current;
      const curTarget = ctrl?.target ? ctrl.target.clone() : new THREE.Vector3(...DEFAULT_CAM.target);
      animRef.current = {
        active: true,
        t: 0,
        fromPos: camera.position.clone(),
        toPos,
        fromT: curTarget,
        toT,
      };
    };

    const getBaseVectors = () => {
      const a = animRef.current;
      const ctrl = controlsRef.current;
      const baseTarget = a.active
        ? a.toT.clone()
        : ctrl?.target
        ? ctrl.target.clone()
        : new THREE.Vector3(...DEFAULT_CAM.target);
      const basePos = a.active ? a.toPos.clone() : camera.position.clone();
      return { basePos, baseTarget };
    };

    apiRef.current = {
      rotate: (deg: number) => {
        const { basePos, baseTarget } = getBaseVectors();
        const off = basePos.sub(baseTarget);
        const rad = (deg * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const nx = off.x * cos - off.z * sin;
        const nz = off.x * sin + off.z * cos;
        startLerp(new THREE.Vector3(baseTarget.x + nx, baseTarget.y + off.y, baseTarget.z + nz), baseTarget);
      },
      zoom: (factor: number) => {
        const { basePos, baseTarget } = getBaseVectors();
        const off = basePos.sub(baseTarget);
        const curDist = off.length() || 40;
        const nextDist = THREE.MathUtils.clamp(curDist * factor, MIN_DIST, MAX_DIST);
        off.normalize().multiplyScalar(nextDist);
        const nextPos = baseTarget.clone().add(off);
        nextPos.y = Math.max(8, nextPos.y);
        startLerp(nextPos, baseTarget);
      },
      reset: () => {
        startLerp(new THREE.Vector3(...DEFAULT_CAM.pos), new THREE.Vector3(...DEFAULT_CAM.target));
      },
      focus: (pos: [number, number, number]) => {
        const tgt = new THREE.Vector3(pos[0], Math.max(1.5, pos[1] * 0.45), pos[2]);
        const camPos = new THREE.Vector3(pos[0] * 0.85, Math.max(18, pos[1] + 15), pos[2] + 30);
        startLerp(camPos, tgt);
      },
    };

    return () => {
      if (apiRef) apiRef.current = null;
    };
  }, [camera, controlsRef, apiRef]);

  useFrame((_, dt) => {
    const a = animRef.current;
    if (!a.active) return;
    a.t = Math.min(1, a.t + dt * 2.2);
    const e = 1 - Math.pow(1 - a.t, 3);
    camera.position.lerpVectors(a.fromPos, a.toPos, e);
    const ctrl = controlsRef.current;
    if (ctrl) {
      ctrl.target.lerpVectors(a.fromT, a.toT, e);
      ctrl.update();
    } else {
      camera.lookAt(a.toT);
    }
    if (a.t >= 1) a.active = false;
  });

  return null;
}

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
  componentDidCatch() {}
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/**
 * CampusCanvas3D — <Canvas> Three.js untuk Tur 3D Lantai 4.
 * Memuat /models/interior_lt4_fti_uii_akurat.glb (6 pintu Barat->Timur),
 * kontrol kamera OrbitControls mulus, animasi fokus pintu, dan fallback WebGL.
 */
export default function CampusCanvas3D({ activeDoor, onSelectDoor, onAnchorsReady, apiRef }: Props) {
  const [webgl] = useState(() => hasWebGL());
  const [modelReady, setModelReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const controlsRef = useRef<any>(null);

  const fallback = <WebGLFallback onSelectDoor={onSelectDoor} compact />;
  if (!webgl || contextLost) return fallback;

  return (
    <CanvasBoundary fallback={fallback}>
      {!modelReady && (
        <div className="visual-skeleton" aria-hidden="true">
          <div className="skeleton-shimmer" />
          <span className="skeleton-label"><Boxes size={16} /> Memuat model interior 3D Lantai 4…</span>
        </div>
      )}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: DEFAULT_CAM.pos, fov: 44, near: 0.1, far: 3000 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <color attach="background" args={['#eef3fa']} />
        <ambientLight intensity={0.75} />
        <hemisphereLight args={['#ffffff', '#a3b3c6', 0.6]} />
        <directionalLight
          position={[40, 90, 50]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-80}
          shadow-camera-right={80}
          shadow-camera-top={80}
          shadow-camera-bottom={-80}
          shadow-camera-near={1}
          shadow-camera-far={260}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-50, 40, -30]} intensity={0.35} color="#dfe8f7" />
        <Suspense fallback={null}>
          <InteriorFloor43D
            activeDoor={activeDoor}
            onSelectDoor={onSelectDoor}
            onAnchorsReady={onAnchorsReady}
            onReady={() => setModelReady(true)}
          />
          <ContactShadows frames={1} position={[0, 0.05, 0]} opacity={0.28} scale={220} blur={2.4} far={60} resolution={512} color="#1e293b" />
        </Suspense>
        <CameraController apiRef={apiRef} controlsRef={controlsRef} />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enableRotate
          enablePan
          screenSpacePanning
          enableZoom
          minDistance={MIN_DIST}
          maxDistance={MAX_DIST}
          maxPolarAngle={Math.PI * 0.49}
          target={DEFAULT_CAM.target}
        />
      </Canvas>
    </CanvasBoundary>
  );
}
