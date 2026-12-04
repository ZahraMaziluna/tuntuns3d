import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import RoomLabelBillboard from './RoomLabelBillboard';
import { COLORS } from '../../data';

export interface InteriorProps {
  onSelectRoom: (roomId: string) => void;
  activeRoom?: string | null;
}

type RoomKey = 'toilet' | 'robotika' | '0405' | '0406' | 'lift' | 'tangga';

interface RoomDef {
  key: RoomKey;
  x0: number; x1: number; z0: number; z1: number;
  color: string;
  label: string;
  selectable: boolean;
}

// Tata letak tunggal (sinkron dengan peta 2D Navigasi)
const ROOM_DEFS: RoomDef[] = [
  { key: 'toilet', x0: -32, x1: -21, z0: -22, z1: -8, color: COLORS.teal, label: 'Toilet Aksesibel', selectable: false },
  { key: 'robotika', x0: -21, x1: -1, z0: -22, z1: -8, color: COLORS.orange, label: 'Lab Robotika', selectable: true },
  { key: '0405', x0: -1, x1: 14, z0: -22, z1: -8, color: COLORS.orange, label: '04.05 GB', selectable: true },
  { key: '0406', x0: 14, x1: 32, z0: -22, z1: -8, color: COLORS.orange, label: '04.06 GB', selectable: true },
  { key: 'lift', x0: -32, x1: -16, z0: 6, z1: 22, color: COLORS.navy, label: 'Lift Lt. 4', selectable: false },
  { key: 'tangga', x0: 16, x1: 32, z0: 6, z1: 22, color: COLORS.stairs, label: 'Tangga', selectable: false },
];

function RoomBlock({ def, onSelect, active }: { def: RoomDef; onSelect: (k: string) => void; active: boolean }) {
  const [hover, setHover] = useState(false);
  const w = def.x1 - def.x0;
  const d = def.z1 - def.z0;
  const cx = (def.x0 + def.x1) / 2;
  const cz = (def.z0 + def.z1) / 2;
  const isTall = def.key === 'lift';
  const h = isTall ? 3 : 0.6;
  return (
    <group>
      <mesh
        position={[cx, h / 2, cz]}
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          if (def.selectable) {
            setHover(true);
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          if (def.selectable) {
            e.stopPropagation();
            onSelect(def.key);
          }
        }}
      >
        <boxGeometry args={[w - 0.6, h, d - 0.6]} />
        <meshStandardMaterial
          color={def.color}
          roughness={0.7}
          metalness={0.05}
          emissive={def.color}
          emissiveIntensity={active ? 0.5 : hover ? 0.32 : 0.08}
        />
      </mesh>
      {/* semi-transparent partition wall behind each room */}
      <mesh position={[cx, 1.3, def.z0]} >
        <boxGeometry args={[w - 0.4, 2.4, 0.18]} />
        <meshStandardMaterial color={def.color} transparent opacity={0.16} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Stairs({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, 0.3 + i * 0.55, -4 + i * 2]} castShadow>
          <boxGeometry args={[14, 0.55, 2.2]} />
          <meshStandardMaterial color={0x64748b} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Beacon({ position, hot }: { position: [number, number, number]; hot: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime;
      ref.current.position.y = position[1] + Math.sin(t * 2 + position[0]) * 0.12;
      const s = 1 + Math.sin(t * 3 + position[2]) * 0.08;
      ref.current.scale.setScalar(hot ? s * 1.25 : s);
    }
  });
  return (
    <group>
      <mesh position={[position[0], 1.1, position[2]]} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 2.2, 12]} />
        <meshStandardMaterial color={0x0f766e} roughness={0.5} />
      </mesh>
      <mesh ref={ref} position={position}>
        <sphereGeometry args={[0.85, 16, 12]} />
        <meshStandardMaterial color={hot ? 0x22c55e : 0x34d399} emissive={hot ? 0x22c55e : 0x10b981} emissiveIntensity={hot ? 1.4 : 0.7} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * InteriorFloor43D — interior Lantai 4 Gedung Lab FTI UII.
 * Dinding semi-transparan, koridor hijau ramah kursi roda, 5 BLE Beacon menyala,
 * dan blok ruangan yang bisa di-hover & diklik.
 */
export default function InteriorFloor43D({ onSelectRoom, activeRoom }: InteriorProps) {
  const beacons: { pos: [number, number, number]; hot: boolean }[] = useMemo(
    () => [
      { pos: [-24, 2.6, 8], hot: false }, // B1 lift
      { pos: [-18, 2.6, -1], hot: false }, // B2 koridor
      { pos: [0, 2.6, -1], hot: false }, // B3 persimpangan
      { pos: [-11, 2.6, -8], hot: false }, // B4 pintu lab
      { pos: [-11, 2.6, -17], hot: true }, // B5 dalam lab
    ],
    []
  );

  return (
    <group>
      {/* floor base */}
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[66, 1, 46]} />
        <meshStandardMaterial color={0xf1f5f9} roughness={0.95} />
      </mesh>

      {/* corridor (emerald) */}
      <mesh position={[0, 0.3, -1]} receiveShadow>
        <boxGeometry args={[64, 0.6, 14]} />
        <meshStandardMaterial color={COLORS.emerald} roughness={0.7} emissive={COLORS.emerald} emissiveIntensity={0.12} />
      </mesh>

      {/* route line */}
      <mesh position={[-24, 0.64, 3.5]} rotation={[0, 0, 0]} >
        <boxGeometry args={[0.7, 0.14, 9]} />
        <meshBasicMaterial color={0x10b981} toneMapped={false} />
      </mesh>
      <mesh position={[-17.5, 0.64, -1]}>
        <boxGeometry args={[13, 0.14, 0.7]} />
        <meshBasicMaterial color={0x10b981} toneMapped={false} />
      </mesh>
      <mesh position={[-11, 0.64, -4.5]}>
        <boxGeometry args={[0.7, 0.14, 7]} />
        <meshBasicMaterial color={0x10b981} toneMapped={false} />
      </mesh>

      {/* rooms */}
      {ROOM_DEFS.map((def) => (
        <RoomBlock key={def.key} def={def} onSelect={onSelectRoom} active={activeRoom === def.key} />
      ))}

      {/* stairs */}
      <Stairs x={24} z={14} />

      {/* perimeter semi-transparent walls */}
      <mesh position={[0, 1.3, -22]}>
        <boxGeometry args={[66, 2.6, 0.5]} />
        <meshStandardMaterial color={0x94a3b8} transparent opacity={0.16} />
      </mesh>
      <mesh position={[-32, 1.3, 0]}>
        <boxGeometry args={[0.5, 2.6, 46]} />
        <meshStandardMaterial color={0x94a3b8} transparent opacity={0.16} />
      </mesh>
      <mesh position={[32, 1.3, 0]}>
        <boxGeometry args={[0.5, 2.6, 46]} />
        <meshStandardMaterial color={0x94a3b8} transparent opacity={0.16} />
      </mesh>

      {/* beacons */}
      {beacons.map((b, i) => (
        <Beacon key={i} position={b.pos} hot={b.hot} />
      ))}

      {/* billboard labels */}
      <RoomLabelBillboard position={[-26.5, 4.6, -15]} label="Toilet" color={COLORS.teal} size={16} />
      <RoomLabelBillboard position={[-11, 6.6, -15]} label="Lab Robotika" color={COLORS.orange} size={16} onClick={() => onSelectRoom('robotika')} />
      <RoomLabelBillboard position={[6.5, 4.6, -15]} label="04.05 GB" color={COLORS.orange} size={16} onClick={() => onSelectRoom('0405')} />
      <RoomLabelBillboard position={[23, 6.6, -15]} label="04.06 GB" color={COLORS.orange} size={16} onClick={() => onSelectRoom('0406')} />
      <RoomLabelBillboard position={[0, 3.4, -1]} label="Koridor Datar" color={COLORS.emerald} size={15} />
      <RoomLabelBillboard position={[-24, 5.4, 14]} label="Lift Lt. 4" color={COLORS.navy} size={16} />
      <RoomLabelBillboard position={[24, 3.6, 14]} label="Tangga" color={COLORS.stairs} size={16} />
    </group>
  );
}
