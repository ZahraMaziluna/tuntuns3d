import React from 'react';
import { Building2, ChevronRight, Layers, MapPin } from 'lucide-react';
import buildingImg from '../../assets/building-3d.png';
import { ROOMS, COLORS } from '../../data';

interface Props {
  onSelectRoom?: (roomId: string) => void;
  compact?: boolean;
}

/**
 * WebGLFallback — tampil otomatis jika perangkat/browser tidak mendukung WebGL.
 * Menampilkan gambar 3D gedung FTI UII + tombol interaktif pilihan ruangan.
 * TIDAK pernah menampilkan kotak error kosong.
 */
export default function WebGLFallback({ onSelectRoom, compact = false }: Props) {
  const rooms = [
    { id: 'robotika', name: 'Laboratorium Robotika dan Inovasi', color: COLORS.orange },
    { id: '0405', name: 'Ruang 04.05 (Gedung Baru)', color: COLORS.orange },
    { id: '0406', name: 'Ruang 04.06 (Gedung Baru)', color: COLORS.orange },
  ];
  return (
    <div className={`webgl-fallback ${compact ? 'compact' : ''}`}>
      <div className="wgl-visual">
        <img src={buildingImg} alt="Model 3D Gedung FTI UII" />
        <span className="wgl-badge">
          <Layers size={14} /> Tampilan 3D Gedung FTI
        </span>
      </div>
      <div className="wgl-body">
        <div className="wgl-head">
          <Building2 size={18} />
          <div>
            <div className="wgl-title">Gedung Laboratorium FTI UII</div>
            <div className="wgl-sub">Mode tampilan 2D — pilih ruangan untuk melihat detail</div>
          </div>
        </div>
        <div className="wgl-rooms">
          {rooms.map((r) => (
            <button key={r.id} className="wgl-room" onClick={() => onSelectRoom && onSelectRoom(r.id)} type="button">
              <span className="wgl-room-dot" style={{ background: r.color }} />
              <span className="wgl-room-name">{r.name}</span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Deteksi dukungan WebGL secara aman. */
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
