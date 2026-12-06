import React from 'react';
import { Html } from '@react-three/drei';

interface Props {
  position: [number, number, number];
  label: string;
  color: string;
  onClick?: () => void;
  small?: boolean;
  active?: boolean;
}

/**
 * RoomLabelBillboard — label nama ruangan/pintu memakai <Html> dari @react-three/drei.
 * Html selalu menghadap kamera (billboard) sehingga teks tetap tegak, tajam,
 * dan tidak terpotong saat kamera diputar / di-zoom.
 */
export default function RoomLabelBillboard({ position, label, color, onClick, small = false, active = false }: Props) {
  return (
    <Html position={position} center zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
      <button
        className={`r3f-label ${small ? 'r3f-label-sm' : ''} ${active ? 'r3f-label-active' : ''}`}
        onClick={onClick}
        style={{ pointerEvents: 'auto', borderColor: color }}
        type="button"
      >
        <span className="r3f-dot" style={{ background: color }} />
        {label}
      </button>
    </Html>
  );
}
