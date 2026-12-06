import React, { useEffect, useRef, useState } from 'react';
import {
  Navigation, Bluetooth, ChevronDown, Radio, Footprints, Volume2, Ban, MapPin,
  BluetoothConnected, X, MapPinned, Info, Accessibility,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { DESTS, ROOMS, BEACON_LOC, DOOR_SVG_X, CORRIDOR_Y, LIFT_SVG_X } from '../data';
import Icon from '../components/Icon';

const BEACON_X: Record<string, number> = { B1: 205, B2: 158, B3: 253, B4: 100, B5: 52 };

function NavMap({ destKey, simStep }: { destKey: string; simStep: number }) {
  const d = DESTS[destKey];
  const step = d.steps[simStep - 1];
  const beacons = Object.entries(BEACON_X).map(([id, x]) => ({ id, x }));
  return (
    <svg className="navmap navmap-wide" viewBox="0 0 360 250" role="img" aria-label="Denah 2D Lantai 4 (6 pintu)">
      <rect x="12" y="12" width="336" height="226" rx="14" fill="none" stroke="var(--border)" strokeWidth="1.5" opacity="0.6" />

      {/* ruangan baris belakang (Barat -> Timur) */}
      <rect x="22" y="24" width="70" height="76" rx="8" className="nm-room-orange" />
      <text x="57" y="52" textAnchor="middle" className="nm-room-label">Lab</text>
      <text x="57" y="65" textAnchor="middle" className="nm-room-label">Fisika 2</text>
      <rect x="96" y="24" width="52" height="76" rx="8" className="nm-room-orange" />
      <text x="122" y="52" textAnchor="middle" className="nm-room-label">Lab</text>
      <text x="122" y="65" textAnchor="middle" className="nm-room-label">Fisika 1</text>
      <rect x="152" y="24" width="108" height="76" rx="8" className="nm-room-orange" />
      <text x="206" y="56" textAnchor="middle" className="nm-room-label">Lab Robotika &amp; Inovasi</text>
      <text x="206" y="69" textAnchor="middle" className="nm-room-label">(2 Pintu)</text>

      {/* koridor */}
      <rect x="22" y="108" width="316" height="34" rx="9" className="nm-corridor" />
      <text x="30" y="118" className="nm-corridor-label">Koridor Datar Ramah Kursi Roda</text>

      {/* Lift (tengah) */}
      <rect x="178" y="152" width="54" height="70" rx="8" className="nm-lift" />
      <text x="205" y="184" textAnchor="middle" className="nm-lift-label">Lift</text>
      <text x="205" y="197" textAnchor="middle" className="nm-lift-label">Lt. 4</text>

      {/* Tangga (timur) */}
      <rect x="272" y="152" width="66" height="70" rx="8" className="nm-stairs" />
      <g transform="translate(305,178)">
        <circle r="10" fill="#475569" opacity="0.14" />
        <circle r="7" fill="none" stroke="#475569" strokeWidth="2" />
        <line x1="-4.5" y1="4.5" x2="4.5" y2="-4.5" stroke="#475569" strokeWidth="2" />
      </g>
      <text x="305" y="206" textAnchor="middle" className="nm-stairs-label">Tangga</text>
      <text x="305" y="217" textAnchor="middle" className="nm-stairs-label">(Dihindari)</text>

      {/* pintu (6) di sepanjang koridor */}
      {Object.entries(DOOR_SVG_X).map(([id, x], i) => (
        <g key={id}>
          <rect x={x - 9} y={140} width="18" height="7" rx="2" className="nm-door" />
          <text x={x} y={158} textAnchor="middle" className="nm-door-label">P{i + 1}</text>
        </g>
      ))}

      {/* rute */}
      <path className="nm-route" d={`M${LIFT_SVG_X},${CORRIDOR_Y} L${d.doorX},${CORRIDOR_Y} L${d.doorX},${CORRIDOR_Y - 22}`} fill="none" />

      {/* beacon */}
      {beacons.map((b) => (
        <g key={b.id} className={`nm-beacon ${step.beacon === b.id ? 'hot' : ''}`}>
          <circle cx={b.x} cy={CORRIDOR_Y} r="7" />
          <text x={b.x} y={CORRIDOR_Y + 2.6} textAnchor="middle">{b.id}</text>
        </g>
      ))}

      {/* user */}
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

  const d = DESTS[dest];
  const step = d.steps[simStep - 1];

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
    setDest(k); setDestOpen(false); setSimStep(1); arrivedRef.current = false;
    announce('Tujuan dipilih: ' + DESTS[k].name + '. ' + DESTS[k].steps[0].banner);
  };

  const goStep = (n: number) => {
    setSimStep(n);
    announce(d.steps[n - 1].banner);
    if (n === 4 && !arrivedRef.current) {
      arrivedRef.current = true;
      setTimeout(() => {
        setArrival(true);
        speak('Anda tiba di tujuan. ' + ROOMS[d.room].name + '. Tekan tombol buka info ruang untuk detail.');
      }, 360);
    }
  };

  const connect = () => {
    if (bt) { toast('Web Bluetooth sudah tersambung'); return; }
    setTimeout(() => {
      setBt(true);
      toast('Web Bluetooth tersambung (simulasi) — 5 beacon terdeteksi');
      speak('Web Bluetooth tersambung. Lima beacon E S P tiga dua terdeteksi. Navigasi siap digunakan.');
    }, 1000);
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1 className="page-title">Navigasi Indoor BLE</h1>
          <p className="page-sub">Rute ramah kursi roda • Lantai 4 • 6 pintu (Barat → Timur)</p>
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
            <NavMap destKey={dest} simStep={simStep} />
            <div className="map-legend">
              <span className="ml-item"><span className="ml-dot green" /> Rute bebas tangga</span>
              <span className="ml-item"><span className="ml-dot blue" /> Posisi Anda</span>
              <span className="ml-item"><Ban size={14} className="ml-ban" /> Tangga (Dihindari)</span>
            </div>
          </div>
        </div>

        <div className="nav-right">
          <div className="panel-card">
            <div className="field">
              <label className="field-label"><MapPinned size={15} /> Pilih Tujuan di Lt. 4</label>
              <div className="dropdown-wrap">
                <button className="dropdown" onClick={() => setDestOpen((v) => !v)} aria-expanded={destOpen}>
                  <span className="dd-main">
                    <span className="dd-flag"><Icon name={d.icon} size={18} /></span>
                    <span className="dd-labels"><span className="dd-title">{d.name}</span><span className="dd-sub">{d.meta}</span></span>
                  </span>
                  <ChevronDown size={19} className="dd-chev" style={{ transform: destOpen ? 'rotate(180deg)' : undefined }} />
                </button>
                {destOpen && (
                  <div className="dropdown-menu open" role="listbox">
                    {Object.values(DESTS).map((dd) => (
                      <button key={dd.key} className={`dd-item ${dd.key === dest ? 'active' : ''}`} onClick={() => chooseDest(dd.key)}>
                        <span><Icon name={dd.icon} size={16} /> {dd.name}</span>
                        <span className="dd-badge">{dd.meta.replace('estimasi ', '')}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button className="btn btn-emerald btn-block" onClick={connect}>
              {bt ? <><BluetoothConnected size={18} /> Web Bluetooth Tersambung</> : <><Bluetooth size={18} /> Hubungkan Web Bluetooth (Simulasi)</>}
            </button>
            <div className={`bt-status ${bt ? 'on' : ''}`}><span className="bt-dot" /> <span>{bt ? 'Tersambung • 5 beacon aktif' : 'Belum terhubung'}</span></div>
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
                  <button className={`sim-step ${simStep === n ? 'active' : ''} ${simStep > n ? 'done' : ''}`} onClick={() => goStep(n)}>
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
          <div className="arrival-card">
            <button className="modal-x" onClick={() => setArrival(false)} aria-label="Tutup"><X size={17} /></button>
            <div className="arrival-ic"><MapPinned size={33} /></div>
            <div className="arrival-title">Anda Tiba!</div>
            <p className="arrival-sub">{ROOMS[d.room].name} • {d.beacon} -48 dBm</p>
            <div className="arrival-room">
              <span className="tile tile-orange"><Info size={20} /></span>
              <div><div className="card-title">{ROOMS[d.room].name}</div><div className="card-sub">Lantai 4 • Gedung Lab FTI UII</div></div>
            </div>
            <button className="btn btn-emerald btn-block" onClick={() => { setArrival(false); onOpenRoom(d.room); }}>
              <Info size={18} /> Buka Info Ruang
            </button>
            <button className="btn btn-ghost btn-block" onClick={() => setArrival(false)}>Nanti saja</button>
          </div>
        </div>
      )}
    </div>
  );
}
