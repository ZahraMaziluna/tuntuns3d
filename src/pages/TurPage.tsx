import React, { useRef, useState } from 'react';
import {
  Boxes, RotateCcw, RotateCw, RefreshCw, Hand, LayoutGrid, ArrowRight, DoorOpen,
  ChevronRight, Navigation, ZoomIn, ZoomOut, Volume2, Layers, Ban,
} from 'lucide-react';
import CampusCanvas3D, { CanvasApi } from '../components/three/CampusCanvas3D';
import { useApp } from '../AppContext';
import { DOORS, DOORINFO, DOOR_SVG_X, CORRIDOR_Y } from '../data';
import Icon from '../components/Icon';

function Floor2DInteractive({
  activeDoor,
  onSelectDoor,
}: {
  activeDoor: string | null;
  onSelectDoor: (id: string) => void;
}) {
  const beacons = [
    { id: 'B5', x: DOOR_SVG_X.fisika2 },
    { id: 'B4', x: DOOR_SVG_X.fisika1 },
    { id: 'B2', x: DOOR_SVG_X.robotika1 },
    { id: 'B1', x: DOOR_SVG_X.lift },
    { id: 'B3', x: DOOR_SVG_X.robotika2 },
  ];

  return (
    <div className="tur-2d-stage">
      <svg className="navmap navmap-wide tur-2d-svg" viewBox="0 0 380 260" role="img" aria-label="Denah 2D Interaktif Lantai 4 (6 pintu)">
        <rect x="10" y="10" width="360" height="240" rx="14" fill="#ffffff" stroke="#CBD5E1" strokeWidth="1.5" />

        {/* Ruang belakang Barat -> Timur */}
        <g onClick={() => onSelectDoor('fisika2')} style={{ cursor: 'pointer' }}>
          <rect
            x="20"
            y="22"
            width="68"
            height="76"
            rx="8"
            className={`nm-room-orange ${activeDoor === 'fisika2' ? 'is-selected' : ''}`}
          />
          <text x="54" y="52" textAnchor="middle" className="nm-room-label">Lab</text>
          <text x="54" y="65" textAnchor="middle" className="nm-room-label">Fisika 2</text>
        </g>

        <g onClick={() => onSelectDoor('fisika1')} style={{ cursor: 'pointer' }}>
          <rect
            x="92"
            y="22"
            width="64"
            height="76"
            rx="8"
            className={`nm-room-orange ${activeDoor === 'fisika1' ? 'is-selected' : ''}`}
          />
          <text x="124" y="52" textAnchor="middle" className="nm-room-label">Lab</text>
          <text x="124" y="65" textAnchor="middle" className="nm-room-label">Fisika 1</text>
        </g>

        <g onClick={() => onSelectDoor('robotika1')} style={{ cursor: 'pointer' }}>
          <rect
            x="160"
            y="22"
            width="136"
            height="76"
            rx="8"
            className={`nm-room-orange ${activeDoor === 'robotika1' || activeDoor === 'robotika2' ? 'is-selected' : ''}`}
          />
          <text x="228" y="50" textAnchor="middle" className="nm-room-label" fontSize="9.5">Lab Robotika &amp; Inovasi</text>
          <text x="228" y="64" textAnchor="middle" className="nm-room-label" fontSize="8">(2 Pintu • Kiri &amp; Kanan Lift)</text>
        </g>

        {/* Koridor Datar */}
        <rect x="20" y="106" width="340" height="48" rx="10" className="nm-corridor" />
        <text x="190" y="145" textAnchor="middle" className="nm-corridor-label">
          Koridor Datar Ramah Kursi Roda
        </text>

        {/* Lift Lt. 4 */}
        <g onClick={() => onSelectDoor('lift')} style={{ cursor: 'pointer' }}>
          <rect
            x="198"
            y="174"
            width="60"
            height="64"
            rx="8"
            className={`nm-lift ${activeDoor === 'lift' ? 'is-selected' : ''}`}
          />
          <text x="228" y="203" textAnchor="middle" className="nm-lift-label">Lift</text>
          <text x="228" y="216" textAnchor="middle" className="nm-lift-label">Lt. 4</text>
        </g>

        {/* Tangga Timur (Dihindari) */}
        <g onClick={() => onSelectDoor('tangga')} style={{ cursor: 'pointer' }}>
          <rect
            x="298"
            y="174"
            width="62"
            height="64"
            rx="8"
            className={`nm-stairs ${activeDoor === 'tangga' ? 'is-selected' : ''}`}
          />
          <text x="329" y="202" textAnchor="middle" className="nm-stairs-label">Tangga Timur</text>
          <text x="329" y="214" textAnchor="middle" className="nm-stairs-label">(Dihindari)</text>
          <text x="329" y="226" textAnchor="middle" className="nm-stairs-label" fontSize="7">Bebas Beacon</text>
        </g>

        {/* 5 Beacon */}
        {beacons.map((b) => (
          <g key={b.id} className="nm-beacon hot">
            <circle cx={b.x} cy={CORRIDOR_Y} r="7.5" />
            <text x={b.x} y={CORRIDOR_Y + 2.7} textAnchor="middle">{b.id}</text>
          </g>
        ))}

        {/* 6 Pintu interaktif */}
        {DOORS.map((d) => {
          const x = DOOR_SVG_X[d.id];
          const isNorth = d.n <= 3 || d.n === 5;
          const doorY = isNorth ? 97 : 151;
          const badgeY = isNorth ? 87 : 167;
          const isSel = activeDoor === d.id;
          return (
            <g key={d.id} onClick={() => onSelectDoor(d.id)} style={{ cursor: 'pointer' }}>
              <rect
                x={x - 10}
                y={doorY}
                width="20"
                height="8"
                rx="2.5"
                fill={isSel ? '#059669' : d.color}
                stroke={isSel ? '#0F172A' : '#ffffff'}
                strokeWidth={isSel ? 1.8 : 1}
              />
              <rect
                x={x - 11}
                y={badgeY - 8}
                width="22"
                height="11"
                rx="4"
                fill={isSel ? '#1E3A8A' : '#ffffff'}
                stroke={isSel ? '#1E3A8A' : '#CBD5E1'}
                strokeWidth="1"
              />
              <text
                x={x}
                y={badgeY + 0.5}
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="800"
                fill={isSel ? '#ffffff' : '#0F172A'}
              >
                P{d.n}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function TurPage({ onOpenRoom, onNavigate }: { onOpenRoom: (id: string) => void; onNavigate: (destKey: string) => void }) {
  const { announce, speak } = useApp();
  const [door, setDoor] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const apiRef = useRef<CanvasApi | null>(null);
  const anchorsRef = useRef<Record<string, [number, number, number]>>({});
  const info = door ? DOORINFO[door] : null;
  const activeDoorObj = door ? DOORS.find((d) => d.id === door) : null;

  const selectDoor = (id: string) => {
    setDoor(id);
    const t = DOORINFO[id];
    if (t) announce(t.title + '. ' + t.desc);
    const pos = anchorsRef.current[id];
    if (pos && viewMode === '3d') {
      apiRef.current?.focus(pos);
    }
  };

  const listenActiveDoor = () => {
    if (info && activeDoorObj) {
      speak(`Pintu ${activeDoorObj.n}: ${info.title}. ${info.desc}`);
    } else {
      speak('Tur 3D Lantai 4 Gedung Lab F T I U I I. Terdapat 6 titik pintu dari Barat ke Timur dengan 5 unit E S P 32 B L E Beacon. Area Tangga Timur ditandai bebas beacon dan dihindari untuk kursi roda. Pilih salah satu pintu untuk fokus kamera.');
    }
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1 className="page-title">Tur 3D Lantai 4</h1>
          <p className="page-sub">Gedung Lab FTI UII — interior denah asli 6 pintu (Barat → Timur)</p>
        </div>
        <div className="tur-head-actions">
          <div className="view-toggle" role="group" aria-label="Pilih tampilan 2D atau 3D">
            <button
              type="button"
              className={`vt-btn ${viewMode === '3d' ? 'active' : ''}`}
              onClick={() => setViewMode('3d')}
            >
              <Boxes size={15} /> Tampilan 3D
            </button>
            <button
              type="button"
              className={`vt-btn ${viewMode === '2d' ? 'active' : ''}`}
              onClick={() => setViewMode('2d')}
            >
              <Layers size={15} /> Tampilan 2D
            </button>
          </div>
        </div>
      </div>

      <div className="tur-grid">
        <div className="canvas-card">
          <div className="three-wrap">
            {viewMode === '3d' ? (
              <CampusCanvas3D
                activeDoor={door}
                onSelectDoor={selectDoor}
                onAnchorsReady={(m) => { anchorsRef.current = m; }}
                apiRef={apiRef}
              />
            ) : (
              <Floor2DInteractive activeDoor={door} onSelectDoor={selectDoor} />
            )}
            <div className="canvas-topbar">
              <span className="stage-badge">
                <LayoutGrid size={15} />
                {viewMode === '3d' ? 'Interior 3D Lantai 4 · 6 Pintu' : 'Denah 2D Interaktif · 6 Pintu'}
              </span>
            </div>
          </div>

          {viewMode === '3d' && (
            <div className="tur-controls tur-controls-5">
              <button type="button" className="ctrl-btn" onClick={() => apiRef.current?.rotate(-30)}>
                <RotateCcw size={18} /><span>Putar Kiri</span>
              </button>
              <button type="button" className="ctrl-btn" onClick={() => apiRef.current?.rotate(30)}>
                <RotateCw size={18} /><span>Putar Kanan</span>
              </button>
              <button type="button" className="ctrl-btn" onClick={() => apiRef.current?.zoom(0.76)}>
                <ZoomIn size={18} /><span>Zoom +</span>
              </button>
              <button type="button" className="ctrl-btn" onClick={() => apiRef.current?.zoom(1.3)}>
                <ZoomOut size={18} /><span>Zoom -</span>
              </button>
              <button type="button" className="ctrl-btn" onClick={() => apiRef.current?.reset()}>
                <RefreshCw size={18} /><span>Reset Kamera</span>
              </button>
            </div>
          )}

          {/* Mini-bar status pintu aktif + tombol cepat Dengarkan Info (TTS) */}
          <div className="tur-minibar">
            <div className="tur-minibar-status">
              <span
                className="tur-minibar-dot"
                style={{ background: activeDoorObj ? activeDoorObj.color : '#64748B' }}
              />
              {activeDoorObj && info ? (
                <div className="tur-minibar-text">
                  <strong>P{activeDoorObj.n} · {info.title}</strong>
                  <span>
                    {activeDoorObj.beacon !== '—' ? `Beacon ${activeDoorObj.beacon}` : 'Bebas Beacon • Dihindari Kursi Roda'}
                  </span>
                </div>
              ) : (
                <div className="tur-minibar-text">
                  <strong>Belum ada pintu dipilih</strong>
                  <span>Klik pintu pada kanvas {viewMode.toUpperCase()} atau Daftar 6 Pintu di kanan</span>
                </div>
              )}
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={listenActiveDoor}>
              <Volume2 size={16} /> Dengarkan Info (TTS)
            </button>
          </div>

          <p className="hint-text" style={{ padding: '0 16px 14px' }}>
            <Hand size={14} />{' '}
            {viewMode === '3d'
              ? 'Drag kiri untuk putar 360° • Klik kanan / 2-jari untuk geser • Scroll untuk zoom • Klik pintu'
              : 'Klik kotak ruang atau badge P1–P6 pada denah 2D untuk memilih pintu'}
          </p>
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
            <div className="panel-title"><LayoutGrid size={16} /> Keterangan Warna Denah</div>
            <div className="legend">
              <span className="legend-item"><span className="sw sw-blue" /> Lift Lt. 4 (Titik Awal)</span>
              <span className="legend-item"><span className="sw sw-orange" /> Pintu &amp; Lab</span>
              <span className="legend-item"><span className="sw sw-green" /> Koridor Kursi Roda &amp; Beacon</span>
              <span className="legend-item"><span className="sw sw-stairs" /> Tangga Timur (Dihindari)</span>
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
                {door === 'tangga' ? (
                  <span className="tangga-warn"><Ban size={15} /> Dihindari pada rute kursi roda</span>
                ) : (
                  <button
                    className="btn btn-emerald btn-sm"
                    onClick={() => {
                      const dest =
                        door === 'robotika2'
                          ? 'robotika2'
                          : door === 'robotika1'
                          ? 'robotika1'
                          : door === 'fisika1'
                          ? 'fisika1'
                          : door === 'fisika2'
                          ? 'fisika2'
                          : 'robotika1';
                      onNavigate(dest);
                    }}
                  >
                    <Navigation size={16} /> Navigasi ke Sini
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
