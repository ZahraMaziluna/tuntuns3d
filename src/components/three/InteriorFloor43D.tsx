import React, { useMemo, useState } from 'react';
import * as THREE from 'three';
import RoomLabelBillboard from './RoomLabelBillboard';
import { useNormalizedGlb } from './useGlb';
import intUrl from '../../assets/models/interior_lt4_lab_robotika.glb?url';

export interface InteriorProps {
  onSelectRoom: (roomId: string) => void;
  activeRoom?: string | null;
}

/**
 * InteriorFloor43D — interior Lantai 4 Gedung Lab FTI UII dari file .glb Blender.
 * File: src/assets/models/interior_lt4_lab_robotika.glb
 * - dinding semi-transparan, koridor hijau ramah kursi roda, 5 BLE Beacon menyala
 * - blok ruangan bisa di-hover & diklik (Lab Robotika, Ruang 04.05, Ruang 04.06)
 * - label nama ruangan memakai billboard <Html> agar tetap tegak & tajam
 */
export default function InteriorFloor43D({ onSelectRoom, activeRoom }: InteriorProps) {
  const { obj, scale, offset, anchors } = useNormalizedGlb(intUrl, 80, true);
  const [hover, setHover] = useState<string | null>(null);

  const labelAnchors = useMemo(() => anchors, [anchors]);

  const handleOver = (e: { stopPropagation: () => void; object: THREE.Object3D }) => {
    e.stopPropagation();
    const key = e.object.userData.roomKey as string | undefined;
    if (key) {
      setHover(key);
      document.body.style.cursor = 'pointer';
    }
  };
  const handleOut = () => {
    setHover(null);
    document.body.style.cursor = 'auto';
  };
  const handleClick = (e: { stopPropagation: () => void; object: THREE.Object3D }) => {
    const key = e.object.userData.roomKey as string | undefined;
    if (key) {
      e.stopPropagation();
      onSelectRoom(key);
    }
  };

  return (
    <group>
      <primitive
        object={obj}
        scale={scale}
        position={[offset.x, offset.y, offset.z]}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      />
      {labelAnchors.map((a) => (
        <RoomLabelBillboard
          key={a.key}
          position={a.pos}
          label={a.label}
          color={a.color}
          onClick={a.selectable ? () => onSelectRoom(a.key) : undefined}
        />
      ))}
    </group>
  );
}

import { useGLTF as _useGLTF } from '@react-three/drei';
_useGLTF.preload(intUrl);
