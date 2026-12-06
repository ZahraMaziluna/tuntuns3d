import React from 'react';
import { Building2, Layers } from 'lucide-react';
import { ROOMS } from '../../data';
import buildingImg from '../../assets/building-3d.png';

interface Props {
  onSelectDoor: (doorId: string) => void;
  compact?: boolean;
}

/**
 * WebGLFallback — tampil otomatis jika perangkat/browser tidak mendukung WebGL.
 * Menampilkan pratinjau visual gedung + pilihan ringkas tanpa menduplikasi daftar 6 pintu panel kanan.
 */
export default function WebGLFallback({ onSelectDoor, compact = false }: Props) {
  return (
    <div className={`webgl-fallback ${compact ? 'compact' : ''}`}>
      <div className="wgl-visual">
        <img src={buildingImg} alt="Gedung FTI UII — Lantai 4" />
        <span className="wgl-badge"><Layers size={14} /> Mode Visual Fallback · Lantai 4</span>
      </div>
      <div className="wgl-body">
        <div className="wgl-head">
          <Building2 size={18} />
          <div>
            <div className="wgl-title">Gedung Lab FTI UII — Lantai 4</div>
            <div className="wgl-sub">Perangkat tanpa WebGL dapat menggunakan Tampilan 2D atau Daftar 6 Pintu di panel kanan.</div>
          </div>
        </div>
        <div className="wgl-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onSelectDoor('lift')}>
            Fokus ke Lift Lt. 4
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onSelectDoor('robotika1')}>
            Fokus Lab Robotika
          </button>
        </div>
        <div className="wgl-note">Laboratorium: {Object.values(ROOMS).map((r) => r.short).join(' • ')}</div>
      </div>
    </div>
  );
}

export function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    return !!gl;
  } catch {
    return false;
  }
}
