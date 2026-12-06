import React from 'react';
import { Building2, ChevronRight, Layers } from 'lucide-react';
import { DOORS, ROOMS } from '../../data';
import buildingImg from '../../assets/building-3d.png';

interface Props {
  onSelectDoor: (doorId: string) => void;
  compact?: boolean;
}

/**
 * WebGLFallback — tampil otomatis jika perangkat/browser tidak mendukung WebGL.
 * Menampilkan gambar 3D gedung + tombol interaktif pilihan pintu (6 pintu).
 * TIDAK pernah menampilkan kotak error kosong.
 */
export default function WebGLFallback({ onSelectDoor, compact = false }: Props) {
  return (
    <div className={`webgl-fallback ${compact ? 'compact' : ''}`}>
      <div className="wgl-visual">
        <img src={buildingImg} alt="Gedung FTI UII — Lantai 4" />
        <span className="wgl-badge"><Layers size={14} /> Tampilan 2D · Lantai 4</span>
      </div>
      <div className="wgl-body">
        <div className="wgl-head">
          <Building2 size={18} />
          <div>
            <div className="wgl-title">Gedung Lab FTI UII — Lantai 4</div>
            <div className="wgl-sub">Pilih pintu untuk melihat detail</div>
          </div>
        </div>
        <div className="wgl-rooms">
          {DOORS.map((d) => (
            <button key={d.id} className="wgl-room" onClick={() => onSelectDoor(d.id)} type="button">
              <span className="wgl-room-dot" style={{ background: d.color }} />
              <span className="wgl-room-name">{d.n}. {d.label} <em style={{ opacity: 0.6, fontStyle: 'normal' }}>· {d.note}</em></span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
        <div className="wgl-note">Ruangan: {Object.values(ROOMS).map((r) => r.short).join(' • ')}</div>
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
  } catch (e) {
    return false;
  }
}
