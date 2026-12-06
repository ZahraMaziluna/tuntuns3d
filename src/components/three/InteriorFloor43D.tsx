import React, { useEffect } from 'react';
import * as THREE from 'three';
import RoomLabelBillboard from './RoomLabelBillboard';
import { useInteriorGlb } from './useGlb';
import { DOORS } from '../../data';
import interiorUrl from '../../assets/models/interior_lt4_fti_uii_akurat.glb?url';

export interface InteriorProps {
  activeDoor?: string | null;
  onSelectDoor: (doorId: string) => void;
  onAnchorsReady?: (map: Record<string, [number, number, number]>) => void;
}

const URL = interiorUrl;

/**
 * InteriorFloor43D — denah asli Lantai 4 Gedung Lab FTI UII (6 pintu Barat→Timur).
 * Model: /models/interior_lt4_fti_uii_akurat.glb via useGLTF.
 * 6 pintu dapat diklik; 5 BLE Beacon menyala; label billboard <Html>.
 */
export default function InteriorFloor43D({ activeDoor, onSelectDoor, onAnchorsReady }: InteriorProps) {
  const { obj, scale, offset, doorAnchors, roomAnchors } = useInteriorGlb(URL, 96);

  // laporkan posisi pintu (dunia) untuk fokus kamera
  useEffect(() => {
    if (!onAnchorsReady) return;
    const map: Record<string, [number, number, number]> = {};
    doorAnchors.forEach((a) => { if (a.doorId) map[a.doorId] = a.pos; });
    onAnchorsReady(map);
  }, [doorAnchors, onAnchorsReady]);

  const handleDoorClick = (e: { stopPropagation: () => void; object: THREE.Object3D }) => {
    const doorId = e.object.userData.doorId as string | undefined;
    if (doorId) {
      e.stopPropagation();
      onSelectDoor(doorId);
    }
  };

  return (
    <group>
      <primitive object={obj} scale={scale} position={[offset.x, offset.y, offset.z]} onClick={handleDoorClick} />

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

      {/* label pintu (kecil, bisa diklik) */}
      {doorAnchors.map((a) => {
        const isActive = activeDoor && a.doorId === activeDoor;
        return (
          <RoomLabelBillboard
            key={a.key}
            position={a.pos}
            label={a.label}
            color={a.color}
            small
            active={!!isActive}
            onClick={a.doorId ? () => onSelectDoor(a.doorId as string) : undefined}
          />
        );
      })}
    </group>
  );
}

// daftar pintu dipakai untuk validasi id
export const DOOR_IDS = DOORS.map((d) => d.id);
