import React, { useState } from 'react';
import {
  GraduationCap, Landmark, Building2, ChevronDown, MapPin, Clock, ExternalLink,
  Accessibility, Boxes, Navigation, Volume2, Bot, Presentation, Users, FlaskConical,
  ChevronRight, Sparkles, Layers,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { CAMPUS_LIST, MAPS_URL, ROOMS } from '../data';
import buildingImg from '../assets/building-3d.png';

export default function Beranda({ onQuickRoom }: { onQuickRoom: (id: string) => void }) {
  const { goPage, speak, announce, toast } = useApp();
  const [campusOpen, setCampusOpen] = useState(false);

  const readSummary = () => {
    speak(
      'Ringkasan Beranda. Lokasi aktif Universitas Islam Indonesia, Gedung Laboratorium F T I, Jalan Kaliurang kilometer 14 koma 5, Sleman, Yogyakarta. Buka Senin sampai Jumat, pukul 08.00 sampai 16.00 W I B. Akses kursi roda tersedia. Tersedia dua mode: Tur Kampus tiga dimensi untuk jarak jauh, dan Navigasi Indoor B L E saat Anda di lokasi.'
    );
  };

  const quicks = [
    { id: 'robotika', title: ROOMS.robotika.name, meta: ['Lt. 4 Barat', 'Praktikum Robotika & IoT'], Icon: Bot },
    { id: '0405', title: ROOMS['0405'].name, meta: ['Lt. 4 Timur', '50 Kursi • IFP LG 75"'], Icon: Presentation },
    { id: '0406', title: ROOMS['0406'].name, meta: ['Lt. 4 Timur', '50 Kursi • IFP LG 75"'], Icon: Presentation },
  ];

  return (
    <div className="wrap">
      <div className="hero2">
        <div className="hero2-left">
          <div className="field">
            <label className="field-label"><GraduationCap size={15} /> Kampus &amp; Gedung</label>
            <div className="dropdown-wrap">
              <button className="dropdown" onClick={() => setCampusOpen((v) => !v)} aria-expanded={campusOpen}>
                <span className="dd-main">
                  <span className="dd-flag"><Landmark size={19} /></span>
                  <span className="dd-labels">
                    <span className="dd-title">UII — Gedung Lab FTI (Selatan) Lt. 4</span>
                    <span className="dd-sub">Universitas Islam Indonesia • Aktif</span>
                  </span>
                </span>
                <ChevronDown size={19} className="dd-chev" style={{ transform: campusOpen ? 'rotate(180deg)' : undefined }} />
              </button>
              {campusOpen && (
                <div className="dropdown-menu open" role="listbox">
                  {CAMPUS_LIST.map((c) => (
                    <button
                      key={c.id}
                      className={`dd-item ${c.active ? 'active' : ''}`}
                      disabled={!c.active}
                      onClick={() => {
                        if (!c.active) {
                          toast(c.name + ' — segera hadir');
                          return;
                        }
                        setCampusOpen(false);
                        toast('Kampus aktif: UII Gedung Lab FTI');
                      }}
                    >
                      <span>{c.active ? <Landmark size={15} /> : <Building2 size={15} />} {c.name}</span>
                      <span className={c.active ? 'dd-badge' : 'dd-soon'}>{c.active ? 'Aktif' : 'Segera Hadir'}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <h1 className="hero-title">Jelajahi Kampus dalam 3D, Temukan Ruang dengan Percaya Diri.</h1>
          <p className="hero-sub">Tur kampus imersif &amp; navigasi indoor ramah disabilitas berbasis BLE Beacon. Universal untuk semua kampus di Indonesia.</p>

          <div className="loc-card">
            <div className="loc-head">
              <span className="tile tile-indigo"><MapPin size={20} /></span>
              <div>
                <div className="loc-title">Gedung Laboratorium FTI (Gedung Selatan)</div>
                <div className="loc-sub">Universitas Islam Indonesia • Lantai 4</div>
              </div>
            </div>
            <div className="loc-rows">
              <div className="loc-row"><MapPin size={16} /><span>Jl. Kaliurang KM 14,5, Sleman, Yogyakarta</span></div>
              <div className="loc-row"><Clock size={16} /><span>Senin-Jumat 08.00-16.00 WIB</span></div>
            </div>
            <div className="loc-foot">
              <span className="badge badge-emerald"><Accessibility size={15} /> Akses Kursi Roda Tersedia</span>
              <a className="btn btn-ghost btn-sm" href={MAPS_URL} target="_blank" rel="noopener">
                <ExternalLink size={15} /> Buka Google Maps
              </a>
            </div>
          </div>

          <div className="hero-cta">
            <button className="btn btn-primary btn-lg" onClick={() => goPage('tur')}><Boxes size={18} /> Mulai Tur 3D</button>
            <button className="btn btn-emerald btn-lg" onClick={() => goPage('navigasi')}><Navigation size={18} /> Buka Navigasi BLE</button>
          </div>
        </div>

        <div className="hero2-right">
          <div className="preview-card">
            <div className="preview-visual">
              <img src={buildingImg} alt="Model 3D Gedung FTI UII" />
              <span className="visual-badge"><Layers size={14} /> Gedung FTI UII · 3D</span>
            </div>
            <div className="preview-body">
              <div className="preview-title">Gedung FTI UII — Sayap Selatan</div>
              <div className="preview-sub">Bangunan huruf U • 4 lantai • Zona Lab Robotika Lt. 4</div>
              <button className="btn btn-dark btn-block" onClick={readSummary}><Volume2 size={17} /> Bacakan Ringkasan Halaman</button>
            </div>
          </div>
        </div>
      </div>

      <div className="section-head">
        <h2 className="section-title">Jelajah Cepat Lantai 4</h2>
        <span className="section-chip">Barat &amp; Timur</span>
      </div>
      <div className="quick-grid">
        {quicks.map((q) => (
          <button key={q.id} className="quick-card" onClick={() => { onQuickRoom(q.id); announce('Menampilkan informasi ' + ROOMS[q.id].name); }}>
            <span className="quick-ic tile-orange"><q.Icon size={22} /></span>
            <div className="quick-body">
              <div className="quick-title">{q.title}</div>
              {q.meta.map((m, i) => (
                <div key={i} className="quick-meta">{i === 0 ? <MapPin size={14} /> : <Users size={14} />} {m}</div>
              ))}
            </div>
            <span className="quick-go"><ChevronRight size={18} /></span>
          </button>
        ))}
      </div>

      <div className="section-head"><h2 className="section-title">Cara Kerja Tuntun</h2></div>
      <div className="steps-row">
        <div className="step-card"><span className="step-num">1</span><div><div className="step-title">Pilih Kampus</div><div className="step-sub">Tentukan kampus &amp; gedung dari daftar.</div></div></div>
        <span className="step-arrow"><ChevronRight size={20} /></span>
        <div className="step-card"><span className="step-num">2</span><div><div className="step-title">Jelajah 3D / Navigasi BLE</div><div className="step-sub">Lihat denah 3D atau ikuti rute beacon.</div></div></div>
        <span className="step-arrow"><ChevronRight size={20} /></span>
        <div className="step-card"><span className="step-num">3</span><div><div className="step-title">Info Ruang Otomatis</div><div className="step-sub">Detail muncul saat tiba di pintu.</div></div></div>
      </div>
    </div>
  );
}
