import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { BlePartId } from '../../data';

interface Props {
  activePart: BlePartId;
  onSelectPart: (id: BlePartId) => void;
}

function Exploded({ activePart, onSelectPart }: Props) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    g.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.32) * 0.35 + 0.35;
  });

  const isEsp = activePart === 'esp32';
  const isBat = activePart === 'baterai';
  const isTp = activePart === 'tp4056';
  const isCas = activePart === 'casing';

  return (
    <group ref={g}>
      {/* Pelat dudukan dinding */}
      <mesh position={[-2.9, 1.4, 0]} receiveShadow>
        <boxGeometry args={[0.18, 3.8, 3.8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>

      {/* ESP32 DevKit */}
      <group
        position={[-0.2, 0.35, 0]}
        scale={isEsp ? 1.09 : 1}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('esp32');
        }}
        onPointerOver={() => onSelectPart('esp32')}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.1, 0.42, 2.0]} />
          <meshStandardMaterial
            color="#1E3A8A"
            roughness={0.4}
            metalness={0.35}
            emissive={isEsp ? '#3b82f6' : '#000000'}
            emissiveIntensity={isEsp ? 0.45 : 0}
          />
        </mesh>
        {/* Modul RF Shield ESP32 */}
        <mesh position={[-0.85, 0.28, 0]} castShadow>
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

      {/* Baterai Li-Ion 18650 */}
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
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.52, 2.9, 28]} />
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

      {/* Modul Charger TP4056 */}
      <group
        position={[2.35, 1.15, 0]}
        scale={isTp ? 1.12 : 1}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('tp4056');
        }}
        onPointerOver={() => onSelectPart('tp4056')}
      >
        <mesh castShadow receiveShadow>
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

      {/* Casing 3D semi-transparan */}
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

/** Seksi "Bedah Teknologi BLE": visual exploded interaktif ESP32 BLE Beacon. */
export default function BeaconExploded3D({ activePart, onSelectPart }: Props) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [6.5, 5.5, 8.8], fov: 42 }} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#f4f8fd']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[10, 16, 10]} intensity={1.15} castShadow />
      <directionalLight position={[-8, 6, -6]} intensity={0.4} color="#dfe8f7" />
      <Suspense fallback={null}>
        <Exploded activePart={activePart} onSelectPart={onSelectPart} />
      </Suspense>
      <OrbitControls makeDefault enableDamping enablePan={false} enableZoom={false} minDistance={7} maxDistance={18} maxPolarAngle={Math.PI * 0.52} target={[0, 1.4, 0]} />
    </Canvas>
  );
}
