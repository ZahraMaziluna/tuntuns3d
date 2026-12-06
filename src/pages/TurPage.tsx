import React, { useRef, useState } from 'react';
import {
  Boxes, RotateCcw, RotateCw, RefreshCw, Hand, LayoutGrid, ArrowRight, DoorOpen,
  ChevronRight, Navigation, ArrowUpDown, Ban,
} from 'lucide-react';
import CampusCanvas3D, { CanvasApi } from '../components/three/CampusCanvas3D';
import { useApp } from '../AppContext';
import { DOORS, DOORINFO, ROOMS } from '../data';
import Icon from '../components/Icon';

export default function TurPage({ onOpenRoom, onNavigate }: { onOpenRoom: (id: string) => void; onNavigate: (destKey: string) => void }) {
  const { announce } = useApp();
  const [door, setDoor] = useState<string | null>(null);
  const apiRef = useRef<CanvasApi | null>(null);
  const anchorsRef = useRef<Record<string, [number, number, number]>>({});
  const info = door ? DOORINFO[door] : null;

  const selectDoor = (id: string) => {
    setDoor(id);
    const t = DOORINFO[id];
    if (t) announce(t.title + '. ' + t.desc);
    const pos = anchorsRef.current[id];
    if (pos) apiRef.current?.focus(pos);
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1 className="page-title">Tur 3D Lantai 4</h1>
          <p className="page-sub">Gedung Lab FTI UII — denah asli 6 pintu (Barat → Timur)</p>
        </div>
        <span className="pill pill-indigo"><Boxes size={15} /> Three.js · WebGL</span>
      </div>

      <div className="tur-grid">
        <div className="canvas-card">
          <div className="three-wrap">
            <CampusCanvas3D
              activeDoor={door}
              onSelectDoor={selectDoor}
              onAnchorsReady={(m) => { anchorsRef.current = m; }}
              apiRef={apiRef}
            />
            <div className="canvas-topbar">
              <span className="stage-badge"><LayoutGrid size={15} /> Interior Lantai 4 · 6 Pintu</span>
            </div>
          </div>
          <div className="tur-controls">
            <button className="ctrl-btn" onClick={() => apiRef.current?.rotate(-30)}><RotateCcw size={19} /><span>Putar Kiri</span></button>
            <button className="ctrl-btn" onClick={() => apiRef.current?.rotate(30)}><RotateCw size={19} /><span>Putar Kanan</span></button>
            <button className="ctrl-btn" onClick={() => apiRef.current?.reset()}><RefreshCw size={19} /><span>Reset</span></button>
            <button className="ctrl-btn" onClick={() => apiRef.current?.focus([0, 2, 0])}><Boxes size={19} /><span>Zoom Out</span></button>
          </div>
          <p className="hint-text" style={{ padding: '0 16px 14px' }}><Hand size={14} /> Drag untuk memutar • Scroll / cubit untuk zoom • Klik pintu</p>
        </div>

        <aside className="tur-panel">
          <div className="panel-card">
            <div className="panel-title"><DoorOpen size={16} /> Daftar 6 Pintu</div>
            <div className="door-list">
              {DOORS.map((d) => (
                <button key={d.id} className={`door-item ${door === d.id ? 'active' : ''}`} onClick={() => selectDoor(d.id)}>
                  <span className="door-num" style={{ background: d.color }}>{d.n}</span>
                  <span className="door-body">
                    <span className="door-name">{d.label}</span>
                    <span className="door-note">{d.note}{d.beacon !== '—' ? ` • ${d.beacon}` : ''}</span>
                  </span>
                  <ChevronRight size={16} className="door-arrow" />
                </button>
              ))}
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-title"><LayoutGrid size={16} /> Legenda</div>
            <div className="legend">
              <span className="legend-item"><span className="sw sw-blue" /> Lift</span>
              <span className="legend-item"><span className="sw sw-orange" /> Ruang / Lab</span>
              <span className="legend-item"><span className="sw sw-green" /> Koridor Kursi Roda</span>
              <span className="legend-item"><span className="sw sw-stairs" /> Tangga (Dihindari)</span>
            </div>
          </div>

          {info && (
            <div className="panel-card tur-detail">
              <div className="td-head">
                <span className="tile" style={{ background: 'rgba(217,119,6,0.12)', color: info.color }}><Icon name={info.icon} size={20} /></span>
                <div><div className="td-title">{info.title}</div><div className="td-sub">{info.sub}</div></div>
              </div>
              <p className="td-desc">{info.desc}</p>
              <div className="td-actions">
                {info.target && (
                  <button className="btn btn-primary btn-sm" onClick={() => onOpenRoom(info.target as string)}>
                    <ArrowRight size={16} /> Buka Info Ruang
                  </button>
                )}
                <button className="btn btn-emerald btn-sm" onClick={() => {
                  const dest = door === 'robotika2' ? 'robotika2' : door === 'robotika1' ? 'robotika1' : door === 'fisika1' ? 'fisika1' : door === 'fisika2' ? 'fisika2' : 'robotika1';
                  onNavigate(dest);
                }}>
                  <Navigation size={16} /> Navigasi ke Sini
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
