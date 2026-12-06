import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import RoomLabelBillboard from './RoomLabelBillboard';
import { useInteriorGlb } from './useGlb';
import { DOORS } from '../../data';
import interiorUrl from '../../assets/models/interior_lt4_fti_uii_akurat.glb?url';

export interface InteriorProps {
  activeDoor?: string | null;
  onSelectDoor: (doorId: string) => void;
  onAnchorsReady?: (map: Record<string, [number, number, number]>) => void;
  onReady?: () => void;
}

const URL = interiorUrl;

function DoorHighlightRing({ position, color }: { position: [number, number, number]; color: string }) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ringRef.current) return;
    const s = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.14;
    ringRef.current.scale.set(s, s, 1);
  });
  return (
    <mesh ref={ringRef} position={[position[0], 0.35, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[2.2, 3.0, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
}

/**
 * InteriorFloor43D — denah asli Lantai 4 Gedung Lab FTI UII (6 pintu Barat→Timur).
 * Model: /models/interior_lt4_fti_uii_akurat.glb via useGLTF.
 * 6 pintu dapat diklik & menyala saat aktif; 5 BLE Beacon menyala; label billboard <Html>.
 */
export default function InteriorFloor43D({ activeDoor, onSelectDoor, onAnchorsReady, onReady }: InteriorProps) {
  const { obj, scale, offset, doorAnchors, roomAnchors, doorMeshes } = useInteriorGlb(URL, 96);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  // Laporkan posisi pintu (dunia) untuk fokus kamera
  useEffect(() => {
    if (!onAnchorsReady) return;
    const map: Record<string, [number, number, number]> = {};
    doorAnchors.forEach((a) => {
      if (a.doorId) map[a.doorId] = a.pos;
    });
    onAnchorsReady(map);
  }, [doorAnchors, onAnchorsReady]);

  // Nyalakan highlight emissive pada mesh pintu yang dipilih
  useEffect(() => {
    Object.entries(doorMeshes).forEach(([id, mesh]) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat) return;
      if (activeDoor === id) {
        const tint = id === 'lift' ? '#2563eb' : id === 'tangga' ? '#64748b' : '#f59e0b';
        mat.emissive = new THREE.Color(tint);
        mat.emissiveIntensity = 0.75;
      } else {
        mat.emissive = new THREE.Color('#000000');
        mat.emissiveIntensity = 0;
      }
      mat.needsUpdate = true;
    });
  }, [activeDoor, doorMeshes]);

  const handleDoorClick = (e: { stopPropagation: () => void; object: THREE.Object3D }) => {
    const doorId = e.object.userData.doorId as string | undefined;
    if (doorId) {
      e.stopPropagation();
      onSelectDoor(doorId);
    }
  };

  const activeAnchor = activeDoor ? doorAnchors.find((a) => a.doorId === activeDoor) : null;

  return (
    <group>
      <primitive object={obj} scale={scale} position={[offset.x, offset.y, offset.z]} onClick={handleDoorClick} />

      {activeAnchor && <DoorHighlightRing position={activeAnchor.pos} color={activeAnchor.color} />}

      {/* label ruangan */}
      {roomAnchors.map((a) => (
        <RoomLabelBillboard
          key={a.key}
          position={a.pos}
          label={a.label}
          color={a.color}
          onClick={a.doorId ? () => onSelectDoor(a.doorId as string) : undefined}
        />
      ))}

      {/* label 6 pintu (bisa diklik) */}
      {doorAnchors.map((a) => {
        const isActive = Boolean(activeDoor && a.doorId === activeDoor);
        return (
          <RoomLabelBillboard
            key={a.key}
            position={a.pos}
            label={a.label}
            color={a.color}
            small
            active={isActive}
            onClick={a.doorId ? () => onSelectDoor(a.doorId as string) : undefined}
          />
        );
      })}
    </group>
  );
}

// daftar pintu dipakai untuk validasi id
export const DOOR_IDS = DOORS.map((d) => d.id);
