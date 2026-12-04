import React, { useRef, useState } from 'react';
import {
  Boxes, RotateCcw, RotateCw, RefreshCw, Hand, Building2, LayoutGrid, DoorOpen,
  ArrowRight, ArrowLeft, Landmark, Layers, Flag, ArrowUpDown, Bath, Bot, Presentation, Ban,
  ChevronRight,
} from 'lucide-react';
import CampusCanvas3D, { Stage, CanvasApi } from '../components/three/CampusCanvas3D';
import { useApp } from '../AppContext';
import { TURINFO, COLORS, ROOMS } from '../data';
import Icon from '../components/Icon';

const PINS: { key: string; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { key: 'lift', label: 'Lift Lt. 4', Icon: ArrowUpDown },
  { key: 'toilet', label: 'Toilet Aksesibel', Icon: Bath },
  { key: 'robotika', label: 'Lab Robotika', Icon: Bot },
  { key: '0405', label: 'Ruang 04.05 (Gedung Baru)', Icon: Presentation },
  { key: '0406', label: 'Ruang 04.06 (Gedung Baru)', Icon: Presentation },
  { key: 'tangga', label: 'Tangga', Icon: Ban },
];

export default function TurPage({ onOpenRoom }: { onOpenRoom: (id: string) => void }) {
  const { announce, goPage } = useApp();
  const [stage, setStage] = useState<Stage>('exterior');
  const [detail, setDetail] = useState<string | null>(null);
  const apiRef = useRef<CanvasApi | null>(null);

  const info = detail ? TURINFO[detail] : null;

  const switchStage = (s: Stage) => {
    setStage(s);
    setDetail(null);
    announce(
      s === 'exterior'
        ? 'Tampak luar Gedung F T I U I I. Tekan masuk ke dalam gedung untuk melihat interior lantai empat.'
        : 'Interior Lantai 4. Koridor datar ramah kursi roda di tengah, ruang dan laboratorium di sisi atas, lift dan tangga di sisi bawah.'
    );
  };

  const selectRoom = (id: string) => {
    const t = TURINFO[id];
    setDetail(id);
    if (t) announce(t.title + '. ' + t.desc);
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1 className="page-title">Tur Kampus 3D</h1>
          <p className="page-sub">Gedung FTI UII — dari tampak luar hingga interior Lantai 4</p>
        </div>
        <span className="pill pill-indigo"><Boxes size={15} /> Three.js · WebGL</span>
      </div>

      <div className="tur-grid">
        <div className="canvas-card">
          <div className="three-wrap">
            <CampusCanvas3D stage={stage} onSelectRoom={selectRoom} activeRoom={detail} apiRef={apiRef} />
            <div className="canvas-topbar">
              <span className="stage-badge">
                {stage === 'exterior' ? <><Building2 size={15} /> Tampak Luar Gedung</> : <><LayoutGrid size={15} /> Interior Lantai 4</>}
              </span>
            </div>
            {stage === 'exterior' ? (
              <button className="stage-cta" onClick={() => switchStage('interior')}>
                <DoorOpen size={19} /><span>Masuk ke Dalam Gedung (Lantai 4)</span><ArrowRight size={19} />
              </button>
            ) : (
              <button className="stage-cta ghost" onClick={() => switchStage('exterior')}>
                <ArrowLeft size={19} /><span>Kembali ke Tampak Luar</span>
              </button>
            )}
          </div>
        </div>

        <aside className="tur-panel">
          <div className="panel-card">
            <div className="panel-title"><RotateCw size={16} /> Kontrol Kamera</div>
            <div className="ctrl-row">
              <button className="ctrl-btn" onClick={() => apiRef.current?.rotate(-30)}><RotateCcw size={19} /><span>Putar Kiri</span></button>
              <button className="ctrl-btn" onClick={() => apiRef.current?.rotate(30)}><RotateCw size={19} /><span>Putar Kanan</span></button>
              <button className="ctrl-btn" onClick={() => apiRef.current?.reset()}><RefreshCw size={19} /><span>Reset</span></button>
            </div>
            <p className="hint-text"><Hand size={14} /> Drag untuk memutar • Scroll / cubit untuk zoom</p>
          </div>

          {stage === 'exterior' ? (
            <div className="panel-card">
              <div className="panel-title"><Landmark size={16} /> Eksterior Gedung FTI</div>
              <p className="panel-text">Bangunan berbentuk huruf <b>U</b> dengan tiga sayap 4 lantai beratap limasan cokelat, kanopi pintu masuk kuning–biru tua, dan tiang bendera Merah Putih di plaza tengah.</p>
              <div className="chip-row">
                <span className="mini-chip"><Layers size={13} /> 4 Lantai</span>
                <span className="mini-chip"><Building2 size={13} /> 3 Sayap</span>
                <span className="mini-chip"><Flag size={13} /> Plaza &amp; Bendera</span>
              </div>
            </div>
          ) : (
            <div className="panel-card">
              <div className="panel-title"><LayoutGrid size={16} /> Interior Lantai 4</div>
              <div className="legend">
                <span className="legend-item"><span className="sw sw-blue" /> Lift &amp; Utama</span>
                <span className="legend-item"><span className="sw sw-orange" /> Ruang / Lab</span>
                <span className="legend-item"><span className="sw sw-green" /> Jalur Kursi Roda</span>
                <span className="legend-item"><span className="sw sw-teal" /> Toilet Aksesibel</span>
                <span className="legend-item"><span className="sw sw-stairs" /> Tangga (Dihindari)</span>
              </div>
              <div className="panel-subtitle">Pin Cepat</div>
              <div className="pin-grid">
                {PINS.map(({ key, label, Icon: PIcon }) => (
                  <button key={key} className={`pin-btn ${detail === key ? 'active' : ''}`} onClick={() => selectRoom(key)}>
                    <PIcon size={15} /> {label}
                  </button>
                ))}
              </div>
              {info && (
                <div className="tur-detail">
                  <div className="td-head">
                    <span className="tile" style={{ background: 'rgba(217,119,6,0.12)', color: info.color }}><Icon name={info.icon} size={20} /></span>
                    <div><div className="td-title">{info.title}</div><div className="td-sub">{info.sub}</div></div>
                  </div>
                  <p className="td-desc">{info.desc}</p>
                  {info.target && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        if (ROOMS[info.target as string]) { onOpenRoom(info.target as string); }
                        else { goPage('navigasi'); }
                      }}
                    >
                      <ArrowRight size={16} /> Lihat Info Ruang
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
