import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

/** Satu komponen perangkat BLE dengan garis anotasi ke label. */
function Part({ position, color, size, label }: { position: [number, number, number]; color: string; size: [number, number, number]; label: string }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.25} />
      </mesh>
      <Html position={[0, size[1] / 2 + 0.6, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <span className="ble-part-label">{label}</span>
      </Html>
    </group>
  );
}

function Exploded() {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    g.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.5 + 0.4;
  });
  return (
    <group ref={g}>
      {/* ESP32 board (bawah) */}
      <Part position={[0, 0.4, 0]} color="#1E3A8A" size={[3.2, 0.5, 2.2]} label="ESP32 DevKit" />
      {/* Baterai 18650 */}
      <group position={[0, 1.9, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.55, 0.55, 3, 24]} />
          <meshStandardMaterial color="#059669" roughness={0.4} metalness={0.4} />
        </mesh>
        <Html position={[0, 2.1, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <span className="ble-part-label">Baterai 18650</span>
        </Html>
      </group>
      {/* TP4056 */}
      <Part position={[2.6, 1.2, 0]} color="#D97706" size={[1.8, 0.35, 1.3]} label="Modul TP4056" />
      {/* Casing transparan */}
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[5.4, 3.4, 3.4]} />
        <meshStandardMaterial color="#94a3b8" transparent opacity={0.12} />
      </mesh>
      <Html position={[0, 3.4, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <span className="ble-part-label ble-part-casing">Casing 3D</span>
      </Html>
    </group>
  );
}

/** Seksi "Bedah Teknologi BLE": visual exploded ESP32 BLE Beacon. */
export default function BeaconExploded3D() {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [7, 6, 9], fov: 42 }} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#f4f8fd']} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 16, 10]} intensity={1.1} castShadow />
      <directionalLight position={[-8, 6, -6]} intensity={0.35} color="#dfe8f7" />
      <Suspense fallback={null}>
        <Exploded />
      </Suspense>
      <OrbitControls makeDefault enableDamping enablePan={false} minDistance={8} maxDistance={22} maxPolarAngle={Math.PI * 0.5} target={[0, 1.4, 0]} />
    </Canvas>
  );
}
