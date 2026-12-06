import React from 'react';
import {
  MapPin, UserRound, User, Clock, Accessibility, FlaskConical, Route, MoveRight,
  DoorOpen, Bath, Building2, Navigation, Info,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { ROOMS, RoomInfo } from '../data';

function RoomDetail({ r }: { r: RoomInfo }) {
  return (
    <div className="room-card">
      <div className="room-hero">
        <span className="room-hero-ic"><FlaskConical size={28} /></span>
        <div><div className="room-name">{r.name}</div><div className="room-cat">{r.cat}</div></div>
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
          <div className="prac-title">Daftar Praktikum</div>
          <div className="prac-list">{r.praktikum?.map((p) => (<span key={p} className="prac-pill"><FlaskConical size={14} />{p}</span>))}</div>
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
          <div className="side-row"><Bath size={15} /><span>Dekat koridor & lift aksesibel</span></div>
        </div>
      </div>
      <div className="side-card">
        <div className="panel-title"><Building2 size={16} /> Zona</div>
        <div className="side-rows">
          <div className="side-row"><Building2 size={15} /><span>Gedung Laboratorium FTI UII (Gedung Selatan), Lt. 4</span></div>
          <div className="side-row"><MapPin size={15} /><span>Denah 6 pintu: Barat (Fisika 2) → Tengah (Robotika &amp; Lift) → Timur (Tangga)</span></div>
        </div>
      </div>
      <button className="btn btn-emerald btn-block btn-lg" onClick={onNavigate}>
        <Navigation size={18} /> Arahkan ke Sini (Navigasi BLE)
      </button>
    </div>
  );
}

export default function InfoPage({ room, setRoom, onNavigate }: { room: string; setRoom: (id: string) => void; onNavigate: () => void }) {
  const { announce } = useApp();
  const r = ROOMS[room];
  const tabs = Object.values(ROOMS);

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1 className="page-title">Info Ruang &amp; Laboratorium</h1>
          <p className="page-sub">Gedung Lab FTI UII • Lantai 4</p>
        </div>
        <span className="pill pill-indigo"><Info size={15} /> Detail</span>
      </div>

      <div className="room-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} className={`room-tab ${room === t.id ? 'active' : ''}`} onClick={() => { setRoom(t.id); announce('Menampilkan informasi ' + t.name); }} role="tab">
            <span className="rt-ic tile-orange"><FlaskConical size={20} /></span>
            <span className="rt-text"><span className="rt-name">{t.name}</span><span className="rt-sub">{t.id === 'robotika' ? '2 Pintu • Kiri & Kanan Lift' : t.cat.split('•')[1]?.trim()}</span></span>
          </button>
        ))}
      </div>

      <div className="room-content">
        <RoomDetail r={r} />
        <SideInfo r={r} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
