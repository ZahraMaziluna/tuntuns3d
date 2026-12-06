import React, { useEffect, useRef, useState } from 'react';
import {
  Navigation, Bluetooth, ChevronDown, Radio, Footprints, Volume2, Ban,
  BluetoothConnected, X, MapPinned, Info,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { DESTS, ROOMS, BEACON_LOC, DOOR_SVG_X, CORRIDOR_Y, LIFT_SVG_X, DOORS } from '../data';
import Icon from '../components/Icon';

const BEACON_X: Record<string, number> = {
  B5: DOOR_SVG_X.fisika2,
  B4: DOOR_SVG_X.fisika1,
  B2: DOOR_SVG_X.robotika1,
  B1: DOOR_SVG_X.lift,
  B3: DOOR_SVG_X.robotika2,
};

function NavMap({ destKey, simStep }: { destKey: string; simStep: number }) {
  const d = DESTS[destKey];
  const step = d.steps[simStep - 1];
  const beacons = Object.entries(BEACON_X).map(([id, x]) => ({ id, x }));

  return (
    <svg className="navmap navmap-wide" viewBox="0 0 380 260" role="img" aria-label="Denah 2D Lantai 4 (6 pintu Barat hingga Timur)">
      <rect x="10" y="10" width="360" height="240" rx="14" fill="none" stroke="var(--border)" strokeWidth="1.5" opacity="0.65" />

      {/* Ruangan baris belakang (Barat -> Timur) */}
      <rect x="20" y="22" width="68" height="76" rx="8" className="nm-room-orange" />
      <text x="54" y="47" textAnchor="middle" className="nm-room-label">Lab</text>
      <text x="54" y="60" textAnchor="middle" className="nm-room-label">Fisika 2</text>

      <rect x="92" y="22" width="64" height="76" rx="8" className="nm-room-orange" />
      <text x="124" y="47" textAnchor="middle" className="nm-room-label">Lab</text>
      <text x="124" y="60" textAnchor="middle" className="nm-room-label">Fisika 1</text>

      <rect x="160" y="22" width="136" height="76" rx="8" className="nm-room-orange" />
      <text x="228" y="48" textAnchor="middle" className="nm-room-label" fontSize="9.5">Lab Robotika &amp; Inovasi</text>
      <text x="228" y="62" textAnchor="middle" className="nm-room-label" fontSize="8.5">(2 Pintu)</text>

      {/* Koridor datar ramah kursi roda */}
      <rect x="20" y="106" width="340" height="48" rx="10" className="nm-corridor" />
      <text x="190" y="145" textAnchor="middle" className="nm-corridor-label">
        Koridor Datar Ramah Kursi Roda
      </text>

      {/* Lift Lt. 4 (tengah) */}
      <rect x="198" y="174" width="60" height="64" rx="8" className="nm-lift" />
      <text x="228" y="203" textAnchor="middle" className="nm-lift-label">Lift</text>
      <text x="228" y="216" textAnchor="middle" className="nm-lift-label">Lt. 4</text>

      {/* Tangga Timur (dihindari kursi roda, bebas beacon) */}
      <rect x="298" y="174" width="62" height="64" rx="8" className="nm-stairs" />
      <g transform="translate(329,196)">
        <circle r="9.5" fill="#475569" opacity="0.14" />
        <circle r="6.5" fill="none" stroke="#475569" strokeWidth="2" />
        <line x1="-4" y1="4" x2="4" y2="-4" stroke="#475569" strokeWidth="2" />
      </g>
      <text x="329" y="218" textAnchor="middle" className="nm-stairs-label">Tangga Timur</text>
      <text x="329" y="229" textAnchor="middle" className="nm-stairs-label">(Dihindari)</text>

      {/* 6 Pintu (P1-P6) dengan badge label bersih tanpa menimpa garis */}
      {DOORS.map((door) => {
        const x = DOOR_SVG_X[door.id];
        const isNorth = door.n <= 3 || door.n === 5;
        const doorY = isNorth ? 97 : 151;
        const labelY = isNorth ? 86 : 167;
        return (
          <g key={door.id}>
            <rect x={x - 9} y={doorY} width="18" height="7" rx="2" className="nm-door" />
            <rect x={x - 10} y={labelY - 8} width="20" height="11" rx="3.5" fill="#ffffff" stroke="#CBD5E1" strokeWidth="0.9" />
            <text x={x} y={labelY + 0.5} textAnchor="middle" className="nm-door-label">P{door.n}</text>
          </g>
        );
      })}

      {/* Rute hijau putus-putus rapi di tengah koridor (y = CORRIDOR_Y = 123), naik ke pintu tujuan */}
      <path
        className="nm-route"
        d={`M${LIFT_SVG_X},${CORRIDOR_Y} L${d.doorX},${CORRIDOR_Y} L${d.doorX},100`}
        fill="none"
      />

      {/* 5 Unit BLE Beacon (Tangga Timur bebas beacon) */}
      {beacons.map((b) => (
        <g key={b.id} className={`nm-beacon ${step.beacon === b.id ? 'hot' : ''}`}>
          <circle cx={b.x} cy={CORRIDOR_Y} r="7.5" />
          <text x={b.x} y={CORRIDOR_Y + 2.7} textAnchor="middle">{b.id}</text>
        </g>
      ))}

      {/* Posisi pengguna */}
      <circle className="nm-user-pulse" cx={step.x} cy={step.y} r="9" />
      <circle className="nm-user" cx={step.x} cy={step.y} r="9" />
    </svg>
  );
}

export default function NavigasiPage({ dest, setDest, onOpenRoom }: { dest: string; setDest: (k: string) => void; onOpenRoom: (id: string) => void }) {
  const { announce, speak, toast } = useApp();
  const [destOpen, setDestOpen] = useState(false);
  const [simStep, setSimStep] = useState(1);
  const [bt, setBt] = useState(false);
  const [arrival, setArrival] = useState(false);
  const [rssi, setRssi] = useState<Record<string, number>>({ B1: -50, B2: -58, B3: -60, B4: -66, B5: -72 });
  const arrivedRef = useRef(false);
  const destDropdownRef = useRef<HTMLDivElement>(null);

  const d = DESTS[dest] || DESTS.robotika1;
  const step = d.steps[simStep - 1];

  useEffect(() => {
    setSimStep(1);
    arrivedRef.current = false;
  }, [dest]);

  useEffect(() => {
    if (!destOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (destDropdownRef.current && !destDropdownRef.current.contains(e.target as Node)) {
        setDestOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDestOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [destOpen]);

  useEffect(() => {
    const ranges: Record<string, [number, number]> = { B1: [-52, -48], B2: [-58, -53], B3: [-60, -55], B4: [-66, -60], B5: [-72, -66] };
    const id = setInterval(() => {
      setRssi((prev) => {
        const next = { ...prev };
        (['B1', 'B2', 'B3', 'B4', 'B5'] as const).forEach((b) => {
          if (b === step.beacon) { next[b] = -48; return; }
          const [lo, hi] = ranges[b];
          next[b] = Math.round(lo + Math.random() * (hi - lo));
        });
        return next;
      });
    }, 1400);
    return () => clearInterval(id);
  }, [step.beacon]);

  const chooseDest = (k: string) => {
    setDest(k);
    setDestOpen(false);
    setSimStep(1);
    setArrival(false);
    arrivedRef.current = false;
    announce('Tujuan dipilih: ' + DESTS[k].name + '. ' + DESTS[k].steps[0].banner);
  };

  const goStep = (n: number) => {
    setSimStep(n);
    announce(d.steps[n - 1].banner);
    if (n === 4) {
      arrivedRef.current = true;
      setTimeout(() => {
        setArrival(true);
        speak('Anda tiba di tujuan. ' + ROOMS[d.room].name + '. Tekan tombol buka info ruang untuk detail.');
      }, 280);
    }
  };

  const connect = () => {
    if (bt) {
      toast('Sudah terhubung (5 Beacon Aktif)');
      return;
    }
    setBt(true);
    toast('Terhubung (5 Beacon Aktif) — RSSI BLE siap memandu');
    speak('Web Bluetooth terhubung. Lima beacon E S P tiga dua aktif. Navigasi siap digunakan.');
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1 className="page-title">Navigasi Indoor BLE</h1>
          <p className="page-sub">Rute ramah kursi roda • Lantai 4 • 6 pintu dengan 5 unit BLE Beacon</p>
        </div>
        <span className="pill pill-emerald"><Bluetooth size={15} /> Web Bluetooth</span>
      </div>

      <div className="nav-grid">
        <div className="nav-left">
          <div className="nav-banner">
            <span className="nb-ic"><Navigation size={23} /></span>
            <div className="nb-text">
              <div className="nb-kicker">{step.kicker}</div>
              <div className="nb-instruction">{step.banner}</div>
            </div>
            <button className="nb-speak" onClick={() => { speak(step.banner); toast('Membacakan instruksi arah'); }} aria-label="Bacakan instruksi"><Volume2 size={19} /></button>
          </div>
          <div className="map-card">
            <NavMap destKey={d.key} simStep={simStep} />
            <div className="map-legend">
              <span className="ml-item"><span className="ml-dot green" /> Rute bebas tangga</span>
              <span className="ml-item"><span className="ml-dot blue" /> Posisi Anda</span>
              <span className="ml-item"><Ban size={14} className="ml-ban" /> Tangga Timur (Bebas Beacon &amp; Dihindari)</span>
            </div>
          </div>
        </div>

        <div className="nav-right">
          <div className="panel-card">
            <div className="field">
              <label className="field-label"><MapPinned size={15} /> Pilih Tujuan di Lt. 4</label>
              <div className={`dropdown-wrap ${destOpen ? 'is-open' : ''}`} ref={destDropdownRef}>
                <button className="dropdown" onClick={() => setDestOpen((v) => !v)} aria-expanded={destOpen} type="button">
                  <span className="dd-main">
                    <span className="dd-flag"><Icon name={d.icon} size={18} /></span>
                    <span className="dd-labels"><span className="dd-title">{d.name}</span><span className="dd-sub">{d.meta}</span></span>
                  </span>
                  <ChevronDown size={19} className="dd-chev" style={{ transform: destOpen ? 'rotate(180deg)' : undefined }} />
                </button>
                {destOpen && (
                  <div className="dropdown-menu dropdown-solid open" role="listbox">
                    {Object.values(DESTS).map((dd) => (
                      <button key={dd.key} type="button" className={`dd-item ${dd.key === d.key ? 'active' : ''}`} onClick={() => chooseDest(dd.key)}>
                        <span><Icon name={dd.icon} size={16} /> {dd.name}</span>
                        <span className="dd-badge">{dd.meta.replace('estimasi ', '')}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button type="button" className="btn btn-emerald btn-block" onClick={connect}>
              {bt ? <><BluetoothConnected size={18} /> Terhubung (5 Beacon Aktif)</> : <><Bluetooth size={18} /> Hubungkan Web Bluetooth (Simulasi)</>}
            </button>
            <div className={`bt-status ${bt ? 'on' : ''}`}>
              <span className="bt-dot" />
              <span>{bt ? 'Terhubung (5 Beacon Aktif)' : 'Belum terhubung'}</span>
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-title"><Radio size={16} /> Sinyal BLE Live (ESP32)</div>
            <div className="rssi-grid">
              {(['B1', 'B2', 'B3', 'B4', 'B5'] as const).map((b) => {
                const v = b === step.beacon ? -48 : rssi[b];
                const hot = b === step.beacon;
                return (
                  <div key={b} className={`rssi-card ${hot ? 'hot' : ''}`}>
                    <div className="rssi-top">
                      <div className="rssi-name">{b}<small>{BEACON_LOC[b]}</small></div>
                      <div className="rssi-val">{v} dBm</div>
                    </div>
                    <div className="rssi-bars"><span /><span /><span /><span /></div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-title"><Footprints size={16} /> Simulasi Berjalan (4 Titik)</div>
            <div className="sim-steps">
              {[1, 2, 3, 4].map((n, i) => (
                <React.Fragment key={n}>
                  <button type="button" className={`sim-step ${simStep === n ? 'active' : ''} ${simStep > n ? 'done' : ''}`} onClick={() => goStep(n)}>
                    <span className="sim-dot">{n}</span>
                    <span className="sim-label">{d.steps[n - 1].label}</span>
                  </button>
                  {i < 3 && <span className="sim-line" />}
                </React.Fragment>
              ))}
            </div>
            <p className="panel-text small">Ketuk “Pintu Tujuan” (beacon {d.beacon} = -48 dBm) untuk memicu deteksi kedatangan otomatis.</p>
          </div>
        </div>
      </div>

      {arrival && (
        <div className="modal" onClick={(e) => { if (e.target === e.currentTarget) setArrival(false); }}>
          <div className="arrival-card" role="dialog" aria-modal="true" aria-labelledby="arrival-heading">
            <button type="button" className="modal-x" onClick={() => setArrival(false)} aria-label="Tutup"><X size={17} /></button>
            <div className="arrival-ic"><MapPinned size={33} /></div>
            <h2 className="arrival-title" id="arrival-heading">Anda Tiba!</h2>
            <p className="arrival-sub">{ROOMS[d.room].name} • {d.beacon} -48 dBm</p>
            <div className="arrival-room">
              <span className="tile tile-orange"><Info size={20} /></span>
              <div><div className="card-title">{ROOMS[d.room].name}</div><div className="card-sub">Lantai 4 • Gedung Lab FTI UII</div></div>
            </div>
            <button
              type="button"
              className="btn btn-emerald btn-block"
              onClick={() => {
                const targetRoom = d.room;
                setArrival(false);
                onOpenRoom(targetRoom);
              }}
            >
              <Info size={18} /> Buka Info Ruang
            </button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => setArrival(false)}>Nanti saja</button>
          </div>
        </div>
      )}
    </div>
  );
}
