import React from 'react';
import {
  Boxes, Navigation, Volume2, MapPin, Clock, Accessibility, ArrowRight, Play,
  Building2, Sparkles, Compass, ShieldCheck, GraduationCap, ChevronRight, MapPinned,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { CAMPUS_LIST, MAPS_URL } from '../data';
import buildingImg from '../assets/building-3d.png';

interface Props {
  onMasuk: () => void;
  onGuest: () => void;
}

export default function LandingPage({ onMasuk, onGuest }: Props) {
  const { speak, announce, tts } = useApp();

  const readIntro = () => {
    speak(
      'Selamat datang di Tuntun. Kenali kampus dari rumah, bernavigasi aman di dalam gedung. Tuntun menghadirkan tur kampus tiga dimensi, navigasi indoor berbasis B L E Beacon, dan panduan suara Bahasa Indonesia, langsung dari browser tanpa perlu memasang aplikasi.'
    );
  };

  return (
    <div className="landing">
      {/* HERO */}
      <section className="landing-hero">
        <div className="wrap hero2">
          <div className="hero2-left">
            <span className="landing-badge">
              <Sparkles size={15} /> Tur Kampus 3D &amp; Navigasi Inklusif
            </span>
            <h1 className="landing-title">
              Kenali Kampus dari Rumah, Bernavigasi Aman di Dalam Gedung.
            </h1>
            <p className="landing-sub">
              Tuntun menghadirkan <b>tur kampus 3D (WebGL)</b>, <b>navigasi indoor berbasis BLE Beacon</b>,
              dan <b>panduan suara TTS Bahasa Indonesia</b> — langsung di browser, tanpa perlu memasang aplikasi.
            </p>
            <div className="landing-cta">
              <button className="btn btn-primary btn-lg" onClick={onMasuk}>
                <span>Masuk &amp; Mulai Tur</span><ArrowRight size={18} />
              </button>
              <button className="btn btn-outline btn-lg" onClick={onGuest}>
                <Play size={17} /><span>Coba Mode Tamu</span>
              </button>
            </div>
            <button className="landing-read" onClick={readIntro}>
              <Volume2 size={16} /> Bacakan perkenalan {tts ? '' : '(suara nonaktif)'}
            </button>
          </div>

          <div className="hero2-right">
            <div className="landing-visual">
              <img src={buildingImg} alt="Model 3D Gedung FTI UII" />
              <span className="landing-visual-badge">
                <MapPin size={14} /> Lokasi Uji Coba Aktif: FTI UII
              </span>
              <div className="landing-visual-caption">
                <div className="lvc-title">Gedung Laboratorium FTI UII</div>
                <div className="lvc-sub">Gedung Selatan • Zona Lab Robotika Lt. 4</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FITUR */}
      <section className="landing-section" id="fitur">
        <div className="wrap">
          <div className="landing-section-head">
            <span className="eyebrow">Keunggulan</span>
            <h2 className="landing-h2">Satu platform untuk menjelajah &amp; bernavigasi</h2>
            <p className="landing-lead">Dirancang inklusif untuk semua — calon mahasiswa, orang tua, hingga pengguna kursi roda.</p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <span className="feature-ic" style={{ background: 'var(--navy-soft)', color: 'var(--navy)' }}><Boxes size={26} /></span>
              <h3 className="feature-title">Tur Kampus 3D</h3>
              <p className="feature-text">Jelajahi gedung secara imersif lewat WebGL Three.js — dari tampak luar hingga interior Lantai 4, bisa diputar 360° dan di-zoom.</p>
            </div>
            <div className="feature-card">
              <span className="feature-ic" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}><Navigation size={26} /></span>
              <h3 className="feature-title">Navigasi BLE Beacon</h3>
              <p className="feature-text">Rute indoor ramah kursi roda dari sinyal 5 unit ESP32 BLE Beacon. Deteksi tiba di depan pintu terjadi otomatis — tanpa NFC/QR.</p>
            </div>
            <div className="feature-card">
              <span className="feature-ic" style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}><Volume2 size={26} /></span>
              <h3 className="feature-title">Panduan Suara TTS</h3>
              <p className="feature-text">Instruksi arah dibacakan otomatis dalam Bahasa Indonesia (Web Speech API) — ramah pengguna low-vision.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CARA KERJA */}
      <section className="landing-section alt" id="cara-kerja">
        <div className="wrap">
          <div className="landing-section-head">
            <span className="eyebrow">Cara Kerja</span>
            <h2 className="landing-h2">3 Langkah Mudah</h2>
          </div>
          <div className="how-grid">
            <div className="how-step">
              <span className="how-num">1</span>
              <div className="how-ic"><GraduationCap size={24} /></div>
              <h3 className="how-title">Pilih Kampus</h3>
              <p className="how-text">Tentukan kampus &amp; gedung dari daftar. UII FTI tersedia kini, kampus lain segera hadir.</p>
            </div>
            <ChevronRight size={26} className="how-arrow" />
            <div className="how-step">
              <span className="how-num">2</span>
              <div className="how-ic"><Boxes size={24} /></div>
              <h3 className="how-title">Jelajah 3D / Navigasi</h3>
              <p className="how-text">Lihat denah 3D interaktif atau ikuti rute BLE Beacon yang ramah kursi roda.</p>
            </div>
            <ChevronRight size={26} className="how-arrow" />
            <div className="how-step">
              <span className="how-num">3</span>
              <div className="how-ic"><MapPinned size={24} /></div>
              <h3 className="how-title">Info Ruang Otomatis</h3>
              <p className="how-text">Saat tiba di pintu ruangan, detail &amp; fasilitas ruang muncul otomatis.</p>
            </div>
          </div>
        </div>
      </section>

      {/* KAMPUS */}
      <section className="landing-section" id="kampus">
        <div className="wrap">
          <div className="landing-section-head">
            <span className="eyebrow">Jangkauan</span>
            <h2 className="landing-h2">Universal untuk semua kampus Indonesia</h2>
            <p className="landing-lead">Lokasi uji coba aktif saat ini: Universitas Islam Indonesia — Gedung Laboratorium FTI (Gedung Selatan) Lantai 4.</p>
          </div>
          <div className="campus-grid">
            {CAMPUS_LIST.map((c) => (
              <div key={c.id} className={`campus-card ${c.active ? 'active' : ''}`}>
                <span className="campus-ic"><Building2 size={22} /></span>
                <div className="campus-info">
                  <div className="campus-name">{c.name}</div>
                  <div className="campus-sub">{c.active ? 'Aktif • Siap dijelajahi' : 'Segera Hadir'}</div>
                </div>
                <span className={`campus-pill ${c.active ? 'on' : 'soon'}`}>{c.active ? 'Aktif' : 'Segera'}</span>
              </div>
            ))}
          </div>
          <div className="campus-loc">
            <div className="campus-loc-row"><MapPin size={16} /> Jl. Kaliurang KM 14,5, Sleman, Yogyakarta</div>
            <div className="campus-loc-row"><Clock size={16} /> Senin-Jumat 08.00-16.00 WIB</div>
            <div className="campus-loc-row"><Accessibility size={16} /> Akses Kursi Roda Tersedia</div>
            <a className="btn btn-ghost btn-sm" href={MAPS_URL} target="_blank" rel="noopener">
              <MapPin size={15} /> Buka Google Maps
            </a>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="landing-ctaband">
        <div className="wrap landing-ctaband-inner">
          <div>
            <h2 className="ctaband-title">Siap menjelajah kampus?</h2>
            <p className="ctaband-sub">Mulai tur 3D &amp; navigasi inklusif sekarang — tanpa instal aplikasi.</p>
          </div>
          <div className="ctaband-actions">
            <button className="btn btn-primary btn-lg" onClick={onMasuk}>Masuk &amp; Mulai Tur</button>
            <button className="btn btn-outline btn-lg" onClick={onGuest}>Coba Mode Tamu</button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="wrap footer-inner">
          <div className="footer-brand">
            <span className="brand-logo"><Compass size={22} /></span>
            <div>
              <div className="footer-name">Tuntun</div>
              <div className="footer-tag">Tur Kampus 3D &amp; Navigasi Inklusif</div>
            </div>
          </div>
          <div className="footer-note">
            <ShieldCheck size={15} /> WebGL 3D • BLE Beacon • Web Speech TTS — tanpa instal aplikasi
          </div>
          <div className="footer-copy">© {new Date().getFullYear()} Tuntun • PKM-KC • UII FTI</div>
        </div>
      </footer>
    </div>
  );
}
