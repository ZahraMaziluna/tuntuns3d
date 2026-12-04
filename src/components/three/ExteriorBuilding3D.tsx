import React from 'react';
import RoomLabelBillboard from './RoomLabelBillboard';
import { useNormalizedGlb } from './useGlb';
import extUrl from '../../assets/models/gedung_fti_uii_eksterior.glb?url';

/**
 * ExteriorBuilding3D — model 3D Gedung FTI UII (bentuk U) dari file .glb Blender.
 * File: src/assets/models/gedung_fti_uii_eksterior.glb
 * Ganti file tersebut untuk memperbarui model tanpa mengubah kode.
 */
export default function ExteriorBuilding3D() {
  const { obj, scale, offset } = useNormalizedGlb(extUrl, 104);
  return (
    <group>
      <primitive object={obj} scale={scale} position={[offset.x, offset.y, offset.z]} />
      <RoomLabelBillboard position={[0, 20, 0]} label="Gedung FTI UII" color="#1E3A8A" />
    </group>
  );
}

import { useGLTF } from '@react-three/drei';
useGLTF.preload(extUrl);
