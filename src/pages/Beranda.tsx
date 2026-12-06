import React, { useEffect, useRef, useState } from 'react';
import {
  GraduationCap, Landmark, Building2, ChevronDown, MapPin, ExternalLink,
  Accessibility, Boxes, Navigation, Volume2, Bot, FlaskConical, Users,
  ChevronRight, Layers,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { CAMPUS_LIST, MAPS_URL, ROOMS, ADDRESS } from '../data';
import buildingImg from '../assets/building-3d.png';

export default function Beranda({ onQuickRoom }: { onQuickRoom: (id: string) => void }) {
  const { goPage, speak, announce, toast } = useApp();
  const [campusOpen, setCampusOpen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const previewImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (previewImgRef.current?.complete) {
      setImgLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!campusOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCampusOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCampusOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [campusOpen]);

  const readSummary = () => {
    speak('Ringkasan Beranda. Lokasi aktif Universitas Islam Indonesia, Gedung Laboratorium F T I, Jalan Kaliurang kilometer 14 koma 5, Sleman, Yogyakarta. Buka Senin sampai Jumat, pukul 08.00 sampai 16.00 W I B. Akses kursi roda tersedia. Tersedia dua mode: Tur Kampus tiga dimensi untuk jarak jauh, dan Navigasi Indoor B L E saat Anda di lokasi.');
  };

  const quicks = [
    { id: 'robotika', title: ROOMS.robotika.name, meta: ['2 Pintu • Kiri & Kanan Lift', 'Lab besar • Lt. 4 Tengah'], Icon: Bot },
    { id: 'fisika1', title: ROOMS.fisika1.name, meta: ['Utara', 'Sisi koridor • Pintu 2'], Icon: FlaskConical },
    { id: 'fisika2', title: ROOMS.fisika2.name, meta: ['Barat', 'Paling kiri • Pintu 1'], Icon: FlaskConical },
  ];

  return (
    <div className="wrap">
      <div className="hero2">
        <div className="hero2-left">
          <div className="field">
            <label className="field-label"><GraduationCap size={15} /> Kampus &amp; Gedung</label>
            <div className={`dropdown-wrap ${campusOpen ? 'is-open' : ''}`} ref={dropdownRef}>
              <button className="dropdown" onClick={() => setCampusOpen((v) => !v)} aria-expanded={campusOpen} type="button">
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
                <div className="dropdown-menu dropdown-solid open" role="listbox">
                  {CAMPUS_LIST.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`dd-item ${c.active ? 'active' : ''}`}
                      disabled={!c.active}
                      onClick={() => {
                        if (!c.active) { toast(c.name + ' — segera hadir'); return; }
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
          <p className="hero-sub">Tur kampus imersif &amp; navigasi indoor ramah disabilitas berbasis 5 unit ESP32 BLE Beacon. 6 titik pintu Lantai 4 FTI UII siap dijelajahi.</p>

          <div className="loc-card">
            <div className="loc-head">
              <span className="tile tile-indigo"><MapPin size={20} /></span>
              <div>
                <div className="loc-title">Gedung Laboratorium FTI (Gedung Selatan)</div>
                <div className="loc-sub">Universitas Islam Indonesia • Lantai 4</div>
              </div>
            </div>
            <div className="loc-rows">
              <div className="loc-row"><MapPin size={16} /><span>{ADDRESS}</span></div>
            </div>
            <div className="loc-foot">
              <span className="badge badge-emerald"><Accessibility size={15} /> Akses Kursi Roda Tersedia</span>
              <a className="btn btn-ghost btn-sm" href={MAPS_URL} target="_blank" rel="noopener noreferrer">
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
          <div className="preview-card preview-card-hero">
            <div className="preview-visual preview-visual-skeleton-wrap">
              {!imgLoaded && (
                <div className="visual-skeleton" aria-hidden="true">
                  <div className="skeleton-shimmer" />
                  <span className="skeleton-label"><Layers size={15} /> Memuat pratinjau 3D Gedung FTI…</span>
                </div>
              )}
              <img
                ref={previewImgRef}
                src={buildingImg}
                alt="Gedung FTI UII Lantai 4"
                className={imgLoaded ? 'is-loaded' : 'is-loading'}
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgLoaded(true)}
              />
              <span className="visual-badge"><Layers size={14} /> Gedung FTI UII · Lt. 4</span>
            </div>
            <div className="preview-body">
              <div className="preview-title">Gedung Lab FTI UII — Lantai 4</div>
              <div className="preview-sub">6 pintu • 5 BLE Beacon • Lab Robotika, Fisika 1 &amp; Fisika 2</div>
              <button className="btn btn-dark btn-block" onClick={readSummary}><Volume2 size={17} /> Bacakan Ringkasan Halaman</button>
            </div>
          </div>
        </div>
      </div>

      <div className="section-head">
        <h2 className="section-title">Jelajah Cepat Lantai 4</h2>
        <span className="section-chip">Barat • Tengah • Timur</span>
      </div>
      <div className="quick-grid">
        {quicks.map((q) => (
          <button key={q.id} className="quick-card micro-card" onClick={() => { onQuickRoom(q.id); announce('Menampilkan informasi ' + ROOMS[q.id].name); }}>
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
        <div className="step-card micro-card"><span className="step-num">1</span><div><div className="step-title">Pilih Kampus</div><div className="step-sub">Tentukan kampus &amp; gedung dari daftar.</div></div></div>
        <span className="step-arrow"><ChevronRight size={20} /></span>
        <div className="step-card micro-card"><span className="step-num">2</span><div><div className="step-title">Jelajah 3D / Navigasi BLE</div><div className="step-sub">Lihat denah 3D atau ikuti rute 5 beacon.</div></div></div>
        <span className="step-arrow"><ChevronRight size={20} /></span>
        <div className="step-card micro-card"><span className="step-num">3</span><div><div className="step-title">Info Ruang Otomatis</div><div className="step-sub">Detail muncul saat tiba di pintu tujuan.</div></div></div>
      </div>
    </div>
  );
}
