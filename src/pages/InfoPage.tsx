import React, { useEffect, useState } from 'react';
import {
  MapPin, UserRound, User, Clock, Accessibility, FlaskConical, Route, MoveRight,
  DoorOpen, Bath, Building2, Navigation, Info, Volume2, Wrench, Calendar,
  ArrowUpDown, Ban, CheckCircle2,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { FLOOR4_FACILITIES, PRAKTIKUM_INFO, ROOMS, RoomInfo } from '../data';

function RoomVisualPreview({ room }: { room: RoomInfo }) {
  const isRob = room.id === 'robotika';
  const isF1 = room.id === 'fisika1';

  return (
    <div className="room-visual-banner">
      <svg viewBox="0 0 420 138" className="room-visual-svg" role="img" aria-label={`Ilustrasi tata letak ${room.name}`}>
        <defs>
          <linearGradient id={`rvGrad-${room.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isRob ? '#EEF3FF' : '#FFF7ED'} />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="408" height="126" rx="12" fill={`url(#rvGrad-${room.id})`} stroke="#CBD5E1" strokeWidth="1.2" />

        {/* Floor grid */}
        <line x1="20" y1="98" x2="400" y2="98" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 3" />

        {/* Interior equipment illustration */}
        {isRob ? (
          <>
            {/* Meja kerja robotika & arena */}
            <rect x="34" y="24" width="102" height="52" rx="7" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.4" />
            <circle cx="64" cy="50" r="11" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.4" />
            <path d="M64 50 L82 38 L94 45" stroke="#D97706" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <rect x="156" y="24" width="108" height="52" rx="7" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.4" />
            <text x="210" y="48" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E3A8A">Arena Robot &amp; IoT</text>
            <text x="210" y="62" textAnchor="middle" fontSize="8" fontWeight="600" fill="#64748B">Workstation Praktikum</text>
            <rect x="284" y="24" width="102" height="52" rx="7" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.4" />
            <rect x="298" y="37" width="32" height="24" rx="4" fill="#ECFDF5" stroke="#059669" strokeWidth="1.2" />
            <text x="358" y="53" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0F172A">3D Print</text>
            {/* 2 Doors */}
            <rect x="90" y="94" width="38" height="8" rx="3" fill="#D97706" />
            <text x="109" y="88" textAnchor="middle" fontSize="8" fontWeight="800" fill="#B45309">Pintu 1 (B2)</text>
            <rect x="292" y="94" width="38" height="8" rx="3" fill="#D97706" />
            <text x="311" y="88" textAnchor="middle" fontSize="8" fontWeight="800" fill="#B45309">Pintu 2 (B3)</text>
          </>
        ) : isF1 ? (
          <>
            <rect x="38" y="26" width="104" height="48" rx="7" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.4" />
            <line x1="54" y1="54" x2="124" y2="54" stroke="#1E3A8A" strokeWidth="2.2" />
            <circle cx="88" cy="44" r="6" fill="#D97706" />
            <text x="90" y="67" textAnchor="middle" fontSize="8" fontWeight="700" fill="#64748B">Air Track Mekanika</text>
            <rect x="160" y="26" width="100" height="48" rx="7" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.4" />
            <text x="210" y="48" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E3A8A">Meja Kalibrasi</text>
            <text x="210" y="61" textAnchor="middle" fontSize="8" fontWeight="600" fill="#64748B">Termodinamika</text>
            <rect x="278" y="26" width="104" height="48" rx="7" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.4" />
            <text x="330" y="53" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0F172A">Stasiun Asisten</text>
            <rect x="190" y="94" width="42" height="8" rx="3" fill="#D97706" />
            <text x="211" y="88" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#B45309">Pintu Lab Fisika 1 (B4)</text>
          </>
        ) : (
          <>
            <rect x="38" y="26" width="104" height="48" rx="7" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.4" />
            <path d="M54 50 Q70 36 86 50 T118 50" stroke="#059669" strokeWidth="2" fill="none" />
            <text x="90" y="67" textAnchor="middle" fontSize="8" fontWeight="700" fill="#64748B">Osiloskop &amp; Sinyal</text>
            <rect x="160" y="26" width="100" height="48" rx="7" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.4" />
            <text x="210" y="48" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E3A8A">Bangku Optik</text>
            <text x="210" y="61" textAnchor="middle" fontSize="8" fontWeight="600" fill="#64748B">Listrik &amp; Magnet</text>
            <rect x="278" y="26" width="104" height="48" rx="7" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.4" />
            <text x="330" y="53" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0F172A">Peralatan Terapan</text>
            <rect x="190" y="94" width="42" height="8" rx="3" fill="#D97706" />
            <text x="211" y="88" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#B45309">Pintu Lab Fisika 2 (B5)</text>
          </>
        )}

        {/* Corridor strip */}
        <rect x="20" y="104" width="380" height="20" rx="6" fill="#ECFDF5" stroke="#059669" strokeWidth="1" strokeDasharray="3 2" />
        <text x="210" y="117" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#047857">
          Koridor Datar Ramah Kursi Roda • {room.beaconLabel}
        </text>
      </svg>
    </div>
  );
}

function RoomDetail({ r }: { r: RoomInfo }) {
  const { speak, toast } = useApp();
  const [selectedPrac, setSelectedPrac] = useState<string>(r.praktikum?.[0] || '');

  useEffect(() => {
    setSelectedPrac(r.praktikum?.[0] || '');
  }, [r.id, r.praktikum]);

  const readRoomTts = () => {
    const prakText = r.praktikum?.length ? `Daftar praktikum meliputi: ${r.praktikum.join(', ')}.` : '';
    speak(
      `${r.name}. Berlokasi di ${r.location}. Kepala laboratorium: ${r.head}. Laboran: ${r.laboran}. Jam operasional: ${r.hours}. Akses pintu: ${r.doors}. ${r.access} ${prakText}`
    );
    toast(`Membacakan info ${r.name}`);
  };

  const pracDetail = selectedPrac ? PRAKTIKUM_INFO[selectedPrac] : null;

  return (
    <div className="room-card">
      <RoomVisualPreview room={r} />

      <div className="room-hero">
        <span className="room-hero-ic"><FlaskConical size={28} /></span>
        <div className="room-hero-meta">
          <div className="room-name">{r.name}</div>
          <div className="room-cat">{r.cat}</div>
        </div>
        <button type="button" className="btn btn-primary btn-sm room-tts-btn" onClick={readRoomTts}>
          <Volume2 size={16} /> Bacakan Info Ruang (TTS)
        </button>
      </div>

      <div className="room-body">
        <div className="fact"><span className="fact-ic"><MapPin size={17} /></span><div><div className="fact-label">Lokasi</div><div className="fact-value">{r.location}</div></div></div>
        <div className="fact"><span className="fact-ic"><UserRound size={17} /></span><div><div className="fact-label">Kepala Lab</div><div className="fact-value"><strong>{r.head}</strong></div></div></div>
        <div className="fact"><span className="fact-ic"><User size={17} /></span><div><div className="fact-label">Laboran</div><div className="fact-value">{r.laboran}</div></div></div>
        <div className="fact"><span className="fact-ic"><Clock size={17} /></span><div><div className="fact-label">Jam Operasional</div><div className="fact-value">{r.hours}</div></div></div>
        <div className="fact"><span className="fact-ic"><DoorOpen size={17} /></span><div><div className="fact-label">Akses Pintu</div><div className="fact-value">{r.doors}</div></div></div>

        <div className="access-box">
          <span className="access-box-ic"><Accessibility size={20} /></span>
          <div><div className="access-box-title">Ramah Kursi Roda</div><div className="access-box-text">{r.access}</div></div>
        </div>

        <div className="prac-wrap">
          <div className="prac-title">Daftar Praktikum (Klik badge untuk melihat detail &amp; alat)</div>
          <div className="prac-list" role="tablist" aria-label="Daftar praktikum">
            {r.praktikum?.map((p) => {
              const active = selectedPrac === p;
              return (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`prac-pill prac-pill-btn ${active ? 'active' : ''}`}
                  onClick={() => setSelectedPrac(p)}
                >
                  <FlaskConical size={14} /> {p}
                </button>
              );
            })}
          </div>

          {pracDetail && (
            <div className="prac-detail-card" aria-live="polite">
              <div className="prac-detail-head">
                <strong>{pracDetail.name}</strong>
                <span className="prac-schedule"><Calendar size={13} /> {pracDetail.schedule}</span>
              </div>
              <p className="prac-detail-summary">{pracDetail.summary}</p>
              <div className="prac-tools">
                <span className="prac-tools-label"><Wrench size={13} /> Alat Utama:</span>
                <div className="prac-tools-chips">
                  {pracDetail.tools.map((tool) => (
                    <span key={tool} className="prac-tool-chip">{tool}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SideInfo({ r, onNavigate }: { r: RoomInfo; onNavigate: () => void }) {
  return (
    <div className="room-side">
      <div className="side-card">
        <div className="panel-title"><Route size={16} /> Ringkasan Akses</div>
        <div className="side-rows">
          <div className="side-row"><MapPin size={15} /><span>Jarak tempuh {r.dist} • {r.time} dari Lift Lt. 4</span></div>
          <div className="side-row"><MoveRight size={15} /><span>Jalur koridor datar, bebas tangga</span></div>
          <div className="side-row"><DoorOpen size={15} /><span>{r.doors}</span></div>
          <div className="side-row"><Bath size={15} /><span>Dekat koridor &amp; lift aksesibel</span></div>
        </div>
      </div>
      <div className="side-card">
        <div className="panel-title"><Building2 size={16} /> Zona</div>
        <div className="side-rows">
          <div className="side-row"><Building2 size={15} /><span>Gedung Laboratorium FTI UII (Gedung Selatan), Lt. 4</span></div>
          <div className="side-row"><MapPin size={15} /><span>6 titik pintu dengan 5 BLE Beacon (Tangga Timur bebas beacon &amp; dihindari kursi roda)</span></div>
        </div>
      </div>
      <button type="button" className="btn btn-emerald btn-block btn-lg" onClick={onNavigate}>
        <Navigation size={18} /> Arahkan ke Sini (Navigasi BLE)
      </button>
    </div>
  );
}

export default function InfoPage({ room, setRoom, onNavigate }: { room: string; setRoom: (id: string) => void; onNavigate: () => void }) {
  const { announce, speak } = useApp();
  const [activeFac, setActiveFac] = useState<'lift' | 'tangga'>('lift');
  const r = ROOMS[room] || ROOMS.robotika;
  const tabs = Object.values(ROOMS);

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1 className="page-title">Info Ruang &amp; Laboratorium</h1>
          <p className="page-sub">Gedung Lab FTI UII • Lantai 4 • 6 Titik Pintu &amp; 5 BLE Beacon</p>
        </div>
        <span className="pill pill-indigo"><Info size={15} /> Detail Ruang</span>
      </div>

      <div className="room-tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`room-tab ${r.id === t.id ? 'active' : ''}`}
            onClick={() => {
              setRoom(t.id);
              announce('Menampilkan informasi ' + t.name);
            }}
            role="tab"
            aria-selected={r.id === t.id}
          >
            <span className="rt-ic tile-orange"><FlaskConical size={20} /></span>
            <span className="rt-text">
              <span className="rt-name">{t.name}</span>
              <span className="rt-sub">{t.id === 'robotika' ? '2 Pintu • Kiri & Kanan Lift' : t.cat.split('•')[1]?.trim()}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="room-content">
        <RoomDetail r={r} />
        <SideInfo r={r} onNavigate={onNavigate} />
      </div>

      {/* Tab / Kartu Ringkas Aksesibilitas Lift Lt. 4 & Tangga Timur (Dihindari) */}
      <div className="section-head">
        <h2 className="section-title">Aksesibilitas Jalur: Lift Lt. 4 &amp; Tangga Timur</h2>
        <span className="section-chip">Titik Awal vs Area Dihindari</span>
      </div>

      <div className="facility-tabs" role="tablist" aria-label="Fasilitas aksesibilitas lantai 4">
        {FLOOR4_FACILITIES.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={activeFac === f.id}
            className={`facility-tab ${activeFac === f.id ? 'active' : ''} ${f.accessible ? 'is-ok' : 'is-avoid'}`}
            onClick={() => setActiveFac(f.id as 'lift' | 'tangga')}
          >
            {f.accessible ? <ArrowUpDown size={16} /> : <Ban size={16} />}
            <span>{f.title}</span>
          </button>
        ))}
      </div>

      <div className="facility-access-grid">
        {FLOOR4_FACILITIES.map((f) => (
          <div
            key={f.id}
            className={`facility-card ${f.accessible ? 'is-ok' : 'is-avoid'} ${activeFac === f.id ? 'is-focused' : ''}`}
          >
            <div className="fc-head">
              <span className={`fc-ic ${f.accessible ? 'ok' : 'avoid'}`}>
                {f.accessible ? <ArrowUpDown size={20} /> : <Ban size={20} />}
              </span>
              <div className="fc-title-wrap">
                <div className="fc-title">{f.title}</div>
                <span className={`fc-badge ${f.accessible ? 'ok' : 'avoid'}`}>
                  {f.accessible ? <CheckCircle2 size={12} /> : <Ban size={12} />} {f.badge}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => speak(`${f.title}. ${f.position}. ${f.summary} ${f.guidance}`)}
              >
                <Volume2 size={15} /> TTS
              </button>
            </div>
            <div className="fc-meta">
              <span><strong>Posisi:</strong> {f.position}</span>
              <span><strong>Beacon:</strong> {f.beacon}</span>
            </div>
            <p className="fc-desc">{f.summary}</p>
            <p className="fc-guide"><strong>Panduan Arah:</strong> {f.guidance}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
