import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, RotateCw, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import type { BlePartId } from '../../data';

interface Props {
  activePart: BlePartId;
  onSelectPart: (id: BlePartId) => void;
}

interface BleCamApi {
  rotate: (deg: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

const BLE_DEFAULT = {
  pos: new THREE.Vector3(6.5, 5.5, 8.8),
  target: new THREE.Vector3(0, 1.4, 0),
};

function Exploded({
  activePart,
  onSelectPart,
  userMoved,
}: Props & { userMoved: React.MutableRefObject<boolean> }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current || userMoved.current) return;
    g.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.25 + 0.3;
  });

  const isEsp = activePart === 'esp32';
  const isBat = activePart === 'baterai';
  const isTp = activePart === 'tp4056';
  const isCas = activePart === 'casing';

  return (
    <group ref={g}>
      <mesh position={[-2.9, 1.4, 0]}>
        <boxGeometry args={[0.18, 3.8, 3.8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>

      <group
        position={[-0.2, 0.35, 0]}
        scale={isEsp ? 1.09 : 1}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('esp32');
        }}
        onPointerOver={() => onSelectPart('esp32')}
      >
        <mesh>
          <boxGeometry args={[3.1, 0.42, 2.0]} />
          <meshStandardMaterial
            color="#1E3A8A"
            roughness={0.4}
            metalness={0.35}
            emissive={isEsp ? '#3b82f6' : '#000000'}
            emissiveIntensity={isEsp ? 0.45 : 0}
          />
        </mesh>
        <mesh position={[-0.85, 0.28, 0]}>
          <boxGeometry args={[1.05, 0.18, 1.35]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} />
        </mesh>
        <Html position={[0, 0.95, 0]} center zIndexRange={[20, 0]}>
          <button
            type="button"
            className={`ble-part-label ${isEsp ? 'active' : ''}`}
            onClick={() => onSelectPart('esp32')}
            onMouseEnter={() => onSelectPart('esp32')}
          >
            ESP32 DevKit
          </button>
        </Html>
      </group>

      <group
        position={[-0.2, 1.95, 0]}
        rotation={[0, 0, Math.PI / 2]}
        scale={isBat ? 1.1 : 1}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('baterai');
        }}
        onPointerOver={() => onSelectPart('baterai')}
      >
        <mesh>
          <cylinderGeometry args={[0.52, 0.52, 2.9, 20]} />
          <meshStandardMaterial
            color="#059669"
            roughness={0.35}
            metalness={0.4}
            emissive={isBat ? '#10b981' : '#000000'}
            emissiveIntensity={isBat ? 0.45 : 0}
          />
        </mesh>
        <Html position={[0, 2.05, 0]} center zIndexRange={[20, 0]}>
          <button
            type="button"
            className={`ble-part-label ${isBat ? 'active' : ''}`}
            onClick={() => onSelectPart('baterai')}
            onMouseEnter={() => onSelectPart('baterai')}
          >
            Baterai 18650
          </button>
        </Html>
      </group>

      <group
        position={[2.35, 1.15, 0]}
        scale={isTp ? 1.12 : 1}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('tp4056');
        }}
        onPointerOver={() => onSelectPart('tp4056')}
      >
        <mesh>
          <boxGeometry args={[1.65, 0.34, 1.25]} />
          <meshStandardMaterial
            color="#D97706"
            roughness={0.45}
            metalness={0.3}
            emissive={isTp ? '#f59e0b' : '#000000'}
            emissiveIntensity={isTp ? 0.5 : 0}
          />
        </mesh>
        <Html position={[0, 0.85, 0]} center zIndexRange={[20, 0]}>
          <button
            type="button"
            className={`ble-part-label ${isTp ? 'active' : ''}`}
            onClick={() => onSelectPart('tp4056')}
            onMouseEnter={() => onSelectPart('tp4056')}
          >
            Modul TP4056
          </button>
        </Html>
      </group>

      <group
        position={[0.15, 1.4, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('casing');
        }}
        onPointerOver={() => onSelectPart('casing')}
      >
        <mesh>
          <boxGeometry args={[5.5, 3.3, 3.3]} />
          <meshStandardMaterial
            color={isCas ? '#1E3A8A' : '#94a3b8'}
            transparent
            opacity={isCas ? 0.24 : 0.12}
            roughness={0.3}
          />
        </mesh>
        <Html position={[0, 2.05, 0]} center zIndexRange={[20, 0]}>
          <button
            type="button"
            className={`ble-part-label ble-part-casing ${isCas ? 'active' : ''}`}
            onClick={() => onSelectPart('casing')}
            onMouseEnter={() => onSelectPart('casing')}
          >
            Casing 3D
          </button>
        </Html>
      </group>
    </group>
  );
}

function BleCamBridge({
  apiRef,
  controlsRef,
  userMoved,
}: {
  apiRef: React.MutableRefObject<BleCamApi | null>;
  controlsRef: React.MutableRefObject<any>;
  userMoved: React.MutableRefObject<boolean>;
}) {
  const { camera } = useThree();
  React.useEffect(() => {
    apiRef.current = {
      rotate: (deg: number) => {
        userMoved.current = true;
        const ctrl = controlsRef.current;
        const tgt = ctrl?.target ? ctrl.target.clone() : BLE_DEFAULT.target.clone();
        const off = camera.position.clone().sub(tgt);
        const rad = (deg * Math.PI) / 180;
        const x = off.x * Math.cos(rad) - off.z * Math.sin(rad);
        const z = off.x * Math.sin(rad) + off.z * Math.cos(rad);
        camera.position.set(tgt.x + x, camera.position.y, tgt.z + z);
        camera.lookAt(tgt);
        ctrl?.update();
      },
      zoom: (factor: number) => {
        userMoved.current = true;
        const ctrl = controlsRef.current;
        const tgt = ctrl?.target ? ctrl.target.clone() : BLE_DEFAULT.target.clone();
        const off = camera.position.clone().sub(tgt);
        const nextLen = THREE.MathUtils.clamp(off.length() * factor, 5, 22);
        off.normalize().multiplyScalar(nextLen);
        camera.position.copy(tgt.clone().add(off));
        ctrl?.update();
      },
      reset: () => {
        userMoved.current = false;
        const ctrl = controlsRef.current;
        camera.position.copy(BLE_DEFAULT.pos);
        if (ctrl) {
          ctrl.target.copy(BLE_DEFAULT.target);
          ctrl.update();
        }
      },
    };
    return () => { apiRef.current = null; };
  }, [camera, controlsRef, apiRef, userMoved]);
  return null;
}

/** Seksi "Bedah Teknologi BLE": visual exploded interaktif ESP32 BLE Beacon (putar 360° & geser bebas). */
export default function BeaconExploded3D({ activePart, onSelectPart }: Props) {
  const userMoved = useRef(false);
  const controlsRef = useRef<any>(null);
  const apiRef = useRef<BleCamApi | null>(null);

  return (
    <>
      <div className="mini-3d-toolbar" role="group" aria-label="Kontrol 3D BLE Beacon">
        <button type="button" onClick={() => apiRef.current?.rotate(-35)} title="Putar Kiri" aria-label="Putar Kiri"><RotateCcw size={14} /></button>
        <button type="button" onClick={() => apiRef.current?.rotate(35)} title="Putar Kanan" aria-label="Putar Kanan"><RotateCw size={14} /></button>
        <button type="button" onClick={() => apiRef.current?.zoom(0.8)} title="Zoom In" aria-label="Zoom In"><ZoomIn size={14} /></button>
        <button type="button" onClick={() => apiRef.current?.zoom(1.25)} title="Zoom Out" aria-label="Zoom Out"><ZoomOut size={14} /></button>
        <button type="button" onClick={() => apiRef.current?.reset()} title="Reset Kamera" aria-label="Reset Kamera"><RefreshCw size={14} /></button>
      </div>
      <Canvas dpr={[1, 1.5]} camera={{ position: [BLE_DEFAULT.pos.x, BLE_DEFAULT.pos.y, BLE_DEFAULT.pos.z], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <color attach="background" args={['#f4f8fd']} />
        <ambientLight intensity={0.95} />
        <directionalLight position={[10, 16, 10]} intensity={1.1} />
        <directionalLight position={[-8, 6, -6]} intensity={0.4} color="#dfe8f7" />
        <Suspense fallback={null}>
          <Exploded activePart={activePart} onSelectPart={onSelectPart} userMoved={userMoved} />
        </Suspense>
        <BleCamBridge apiRef={apiRef} controlsRef={controlsRef} userMoved={userMoved} />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enableRotate
          enablePan
          screenSpacePanning
          enableZoom
          minDistance={5}
          maxDistance={22}
          maxPolarAngle={Math.PI * 0.75}
          target={[BLE_DEFAULT.target.x, BLE_DEFAULT.target.y, BLE_DEFAULT.target.z]}
          onStart={() => { userMoved.current = true; }}
        />
      </Canvas>
    </>
  );
}
