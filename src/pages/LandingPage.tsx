import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  Boxes, Navigation, Volume2, MapPin, Clock, Accessibility, ArrowRight, Play,
  Building2, Sparkles, Compass, ShieldCheck, GraduationCap, ChevronRight, Radio,
  Cpu, BatteryCharging, PlugZap, Box, Landmark, Construction,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { MAPS_URL, ADDRESS, BLE_PARTS } from '../data';
import Masjid3D from '../components/three/Masjid3D';
import BeaconExploded3D from '../components/three/BeaconExploded3D';
import { hasWebGL } from '../components/three/WebGLFallback';
import gerbangImg from '../assets/gerbang-uii.jpg';

const PART_ICON: Record<string, React.ComponentType<{ size?: number }>> = {
  cpu: Cpu, 'battery-charging': BatteryCharging, 'plug-zap': PlugZap, box: Box,
};

interface Props {
  onMasuk: () => void;
  onGuest: () => void;
}

export default function LandingPage({ onMasuk, onGuest }: Props) {
  const { speak, tts } = useApp();
  const heroRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [webgl] = useState(() => hasWebGL());

  useEffect(() => {
    const onScroll = () => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      const p = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
      setProgress(p);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const readIntro = () => {
    speak('Selamat datang di Tuntun. Kenali kampus dari rumah, bernavigasi aman di dalam gedung. Tuntun menghadirkan tur kampus tiga dimensi, navigasi indoor berbasis B L E Beacon, dan panduan suara Bahasa Indonesia, langsung dari browser tanpa perlu memasang aplikasi.');
  };

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="landing">
      {/* ====== HERO ====== */}
      <section className="landing-hero" ref={heroRef}>
        <div className="wrap hero2">
          <div className="hero2-left">
            <span className="landing-badge"><Sparkles size={15} /> Tur Kampus 3D &amp; Navigasi Inklusif</span>
            <h1 className="landing-title">Kenali Kampus dari Rumah, Bernavigasi Aman di Dalam Gedung.</h1>
            <p className="landing-sub">
              Tuntun menghadirkan <b>tur kampus 3D (WebGL)</b>, <b>navigasi indoor berbasis BLE Beacon</b>,
              dan <b>panduan suara TTS Bahasa Indonesia</b> — langsung di browser, tanpa memasang aplikasi.
            </p>
            <div className="landing-cta">
              <button className="btn btn-primary btn-lg" onClick={() => go('zona')}>
                <span>Jelajahi Lab FTI Lt. 4</span><ArrowRight size={18} />
              </button>
              <button className="btn btn-outline btn-lg" onClick={onMasuk}>
                <Play size={17} /><span>Masuk / Mode Tamu</span>
              </button>
            </div>
            <button className="landing-read" onClick={readIntro}>
              <Volume2 size={16} /> Bacakan perkenalan {tts ? '' : '(suara nonaktif)'}
            </button>
          </div>

          <div className="hero2-right">
            <div className="landing-visual landing-visual-masjid">
              {webgl ? (
                <Suspense fallback={<div className="visual-loading">Memuat model 3D…</div>}>
                  <Masjid3D scrollProgress={progress} />
                </Suspense>
              ) : (
                <img src={gerbangImg} alt="Gerbang Kampus UII" />
              )}
              <span className="landing-visual-badge"><Landmark size={14} /> Masjid Ulil Albab UII</span>
              <div className="landing-visual-caption">
                <div className="lvc-title">Masjid Ulil Albab UII</div>
                <div className="lvc-sub">Ikon kampus — putar mengikuti scroll</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== FITUR / BEDAH TEKNOLOGI BLE ====== */}
      <section className="landing-section alt" id="fitur">
        <div className="wrap">
          <div className="landing-section-head">
            <span className="eyebrow">Bedah Teknologi</span>
            <h2 className="landing-h2">Di balik navigasi: BLE Beacon ESP32</h2>
            <p className="landing-lead">5 unit ESP32 BLE Beacon dipasang di titik strategis untuk mendeteksi posisi & memicu info ruang otomatis.</p>
          </div>
          <div className="ble-tech-grid">
            <div className="ble-canvas-card">
              {webgl ? <BeaconExploded3D /> : <div className="ble-canvas-fallback"><Cpu size={48} /><span>ESP32 BLE Beacon</span></div>}
            </div>
            <div className="ble-parts">
              {BLE_PARTS.map((p) => {
                const PI = PART_ICON[p.icon] || Cpu;
                return (
                  <div key={p.title} className="ble-part-card">
                    <span className="ble-part-ic"><PI size={20} /></span>
                    <div>
                      <div className="ble-part-title">{p.title}</div>
                      <div className="ble-part-desc">{p.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="feature-grid feature-grid-3">
            <div className="feature-card">
              <span className="feature-ic" style={{ background: 'var(--navy-soft)', color: 'var(--navy)' }}><Boxes size={24} /></span>
              <h3 className="feature-title">Tur Kampus 3D</h3>
              <p className="feature-text">Jelajahi interior Lantai 4 secara imersif lewat WebGL Three.js — 6 pintu bisa diklik.</p>
            </div>
            <div className="feature-card">
              <span className="feature-ic" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}><Navigation size={24} /></span>
              <h3 className="feature-title">Navigasi BLE Beacon</h3>
              <p className="feature-text">Rute indoor ramah kursi roda. Deteksi tiba otomatis tanpa NFC/QR.</p>
            </div>
            <div className="feature-card">
              <span className="feature-ic" style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}><Volume2 size={24} /></span>
              <h3 className="feature-title">Panduan Suara TTS</h3>
              <p className="feature-text">Instruksi arah dibacakan otomatis dalam Bahasa Indonesia.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ====== ZONA INTERAKTIF ====== */}
      <section className="landing-section" id="zona">
        <div className="wrap">
          <div className="landing-section-head">
            <span className="eyebrow">Zona Interaktif</span>
            <h2 className="landing-h2">Zona yang siap dijelajahi</h2>
            <p className="landing-lead">UII FTI Lantai 4 aktif sekarang. Zona lain segera hadir.</p>
          </div>
          <div className="zona-active-card">
            <span className="zona-pill"><Radio size={14} /> Aktif Sekarang</span>
            <div className="zona-active-body">
              <span className="zona-ic"><Building2 size={28} /></span>
              <div>
                <div className="zona-title">Gedung Laboratorium FTI UII — Lantai 4</div>
                <div className="zona-sub">Lab Robotika &amp; Inovasi • Lab Fisika 1 • Lab Fisika 2</div>
                <div className="zona-loc"><MapPin size={14} /> {ADDRESS}</div>
              </div>
            </div>
            <div className="zona-actions">
              <button className="btn btn-primary" onClick={onGuest}><Boxes size={17} /> Jelajahi Sekarang</button>
            </div>
          </div>
          <div className="zona-grid">
            {[
              { name: 'Masjid Ulil Albab', Icon: Landmark },
              { name: 'Gedung KH. Mas Mansur', Icon: Building2 },
              { name: 'Kampus Lain', Icon: GraduationCap },
            ].map((z) => (
              <div key={z.name} className="zona-soon">
                <span className="zona-soon-ic"><z.Icon size={22} /></span>
                <div>
                  <div className="zona-soon-name">{z.name}</div>
                  <div className="zona-soon-tag"><Construction size={12} /> Segera Hadir</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== CTA BAND ====== */}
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
    </div>
  );
}
