import React, { Suspense, useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Boxes, Navigation, Volume2, MapPin, ArrowRight, Play, Building2, Sparkles,
  GraduationCap, ChevronRight, Radio, Cpu, BatteryCharging, PlugZap, Box, Landmark,
  Construction, Compass, Bluetooth, CheckCircle2,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { ADDRESS, BLE_PARTS, BlePartId, DOORS } from '../data';
import Masjid3D from '../components/three/Masjid3D';
import BeaconExploded3D from '../components/three/BeaconExploded3D';
import { hasWebGL } from '../components/three/WebGLFallback';
import gerbangImg from '../assets/gerbang-uii.jpg';

const PART_ICON: Record<string, LucideIcon> = {
  cpu: Cpu,
  'battery-charging': BatteryCharging,
  'plug-zap': PlugZap,
  box: Box,
};

interface Props {
  onMasuk: () => void;
  onGuest: () => void;
}

export default function LandingPage({ onMasuk, onGuest }: Props) {
  const { speak, tts } = useApp();
  const heroRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [webgl] = useState(() => hasWebGL());
  const [activePart, setActivePart] = useState<BlePartId>('esp32');

  useEffect(() => {
    const onScroll = () => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      progressRef.current = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentPart = BLE_PARTS.find((p) => p.id === activePart) || BLE_PARTS[0];

  const readIntro = () => {
    speak(
      'Selamat datang di Tuntun. Kenali kampus dari rumah, bernavigasi aman di dalam gedung. Tuntun menghadirkan tur kampus tiga dimensi, navigasi indoor berbasis E S P 32 B L E Beacon, serta panduan suara Bahasa Indonesia yang dirancang universal untuk seluruh area gedung dan berbagai kampus di Indonesia. Saat ini zona uji coba aktif berada di Lab F T I U I I Lantai 4 dengan enam titik pintu terpetakan oleh lima unit B L E Beacon.'
    );
  };

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="landing">
      {/* ====== HERO ====== */}
      <section className="landing-hero" ref={heroRef}>
        <div className="wrap hero2">
          <div className="hero2-left">
            <span className="landing-badge"><Sparkles size={15} /> Platform Tur Kampus 3D &amp; Navigasi Inklusif</span>
            <h1 className="landing-title">Kenali Kampus dari Rumah, Bernavigasi Aman di Dalam Gedung.</h1>
            <p className="landing-sub">
              Tuntun memadukan <b>tur kampus 3D (WebGL)</b>, <b>navigasi indoor berbasis ESP32 BLE Beacon</b>,
              dan <b>panduan suara TTS Bahasa Indonesia</b> — dirancang universal untuk berbagai gedung dan
              kampus di Indonesia, langsung di browser tanpa memasang aplikasi.
            </p>
            <div className="landing-cta">
              <button className="btn btn-primary btn-lg" onClick={() => go('zona')}>
                <span>Jelajahi Zona Kampus</span><ArrowRight size={18} />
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
            <div className="landing-visual-card">
              <div className="landing-visual landing-visual-masjid">
                {webgl ? (
                  <Suspense fallback={<img src={gerbangImg} alt="Gerbang UII & Masjid Ulil Albab" />}>
                    <Masjid3D scrollProgressRef={progressRef} />
                  </Suspense>
                ) : (
                  <img src={gerbangImg} alt="Gerbang UII & Masjid Ulil Albab" />
                )}
                <span className="landing-visual-badge"><Landmark size={14} /> Kampus UII</span>
              </div>
              <div className="landing-visual-caption-bar">
                <div className="lvc-title">Gerbang &amp; Masjid Ulil Albab UII</div>
                <div className="lvc-sub">Drag putar 360° • Klik kanan untuk geser • Scroll / tombol untuk zoom</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== BEDAH TEKNOLOGI BLE & FITUR ====== */}
      <section className="landing-section alt" id="fitur">
        <div className="wrap">
          <div className="landing-section-head">
            <span className="eyebrow">Bedah Teknologi ESP32 BLE Beacon</span>
            <h2 className="landing-h2">5 Unit Beacon, 6 Titik Pintu Terpetakan Akurat</h2>
            <p className="landing-lead">
              6 titik pintu terpetakan dengan 5 unit ESP32 BLE Beacon (area Tangga Timur ditandai bebas beacon &amp; dihindari untuk kursi roda). Klik atau arahkan kursor pada 4 hotspot komponen di bawah ini.
            </p>
          </div>

          <div className="ble-tech-grid">
            <div className="ble-canvas-card">
              {webgl ? (
                <BeaconExploded3D activePart={activePart} onSelectPart={setActivePart} />
              ) : (
                <div className="ble-canvas-fallback">
                  <div className="ble-fallback-ring">
                    <Cpu size={44} />
                  </div>
                  <span>Skema Interaktif ESP32 BLE Beacon</span>
                  <div className="ble-fallback-pills">
                    {BLE_PARTS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`ble-part-label ${activePart === p.id ? 'active' : ''}`}
                        onClick={() => setActivePart(p.id)}
                      >
                        {p.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <span className="ble-canvas-hint">Klik hotspot komponen • Drag putar 360° • Klik kanan geser</span>
            </div>

            <div className="ble-interactive-col">
              <div className="ble-parts" role="tablist" aria-label="Komponen ESP32 BLE Beacon">
                {BLE_PARTS.map((p) => {
                  const PI = PART_ICON[p.icon] || Cpu;
                  const active = activePart === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`ble-part-card ble-hotspot-btn ${active ? 'active' : ''}`}
                      onClick={() => setActivePart(p.id)}
                      onMouseEnter={() => setActivePart(p.id)}
                    >
                      <span className="ble-part-ic"><PI size={20} /></span>
                      <div className="ble-part-body">
                        <div className="ble-part-top">
                          <span className="ble-part-title">{p.title}</span>
                          <span className="ble-part-badge">{p.badge}</span>
                        </div>
                        <div className="ble-part-desc">{p.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="ble-detail-box" aria-live="polite">
                <div className="ble-detail-head">
                  <div>
                    <span className="ble-detail-kicker">Fungsi Komponen Terpilih</span>
                    <h3 className="ble-detail-title">{currentPart.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => speak(`${currentPart.title}. ${currentPart.detail}`)}
                  >
                    <Volume2 size={15} /> Bacakan
                  </button>
                </div>
                <p className="ble-detail-text">{currentPart.detail}</p>
                <div className="ble-detail-spec"><CheckCircle2 size={14} /> {currentPart.specs}</div>
              </div>
            </div>
          </div>

          <div className="feature-grid feature-grid-3">
            <div className="feature-card micro-card">
              <span className="feature-ic" style={{ background: 'var(--navy-soft)', color: 'var(--navy)' }}><Boxes size={24} /></span>
              <h3 className="feature-title">Tur Kampus 3D</h3>
              <p className="feature-text">Jelajahi interior Lantai 4 secara imersif lewat WebGL Three.js — 6 pintu Barat hingga Timur dapat diklik &amp; difokuskan.</p>
            </div>
            <div className="feature-card micro-card">
              <span className="feature-ic" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}><Navigation size={24} /></span>
              <h3 className="feature-title">Navigasi BLE Beacon</h3>
              <p className="feature-text">5 unit ESP32 BLE Beacon memandu rute indoor bebas tangga &amp; menghindari Tangga Timur bagi pengguna kursi roda.</p>
            </div>
            <div className="feature-card micro-card">
              <span className="feature-ic" style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}><Volume2 size={24} /></span>
              <h3 className="feature-title">Panduan Suara TTS</h3>
              <p className="feature-text">Instruksi belok, status beacon, dan info ruang dibacakan otomatis dalam Bahasa Indonesia lewat Web Speech API.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ====== CARA KERJA (3 LANGKAH) ====== */}
      <section className="landing-section" id="cara-kerja">
        <div className="wrap">
          <div className="landing-section-head">
            <span className="eyebrow">Alur Penggunaan</span>
            <h2 className="landing-h2">3 Langkah Cara Kerja Tuntun</h2>
            <p className="landing-lead">Satu aplikasi web lintas perangkat untuk tur jarak jauh dari rumah maupun navigasi indoor langsung di berbagai gedung kampus.</p>
          </div>
          <div className="how-grid">
            <div className="how-step micro-card">
              <span className="how-num">01</span>
              <span className="how-ic"><Compass size={24} /></span>
              <h3 className="how-title">Pilih Kampus &amp; Zona</h3>
              <p className="how-text">Buka Tur 3D untuk mengenal tata letak ruang dari rumah, atau aktifkan Navigasi BLE saat tiba di gedung kampus tujuan.</p>
            </div>
            <span className="how-arrow" aria-hidden="true"><ChevronRight size={24} /></span>
            <div className="how-step micro-card">
              <span className="how-num">02</span>
              <span className="how-ic" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}><Bluetooth size={24} /></span>
              <h3 className="how-title">Baca Sinyal BLE Beacon</h3>
              <p className="how-text">Web Bluetooth membaca RSSI dari simpul ESP32 BLE di sepanjang koridor datar sambil menghindari area tangga.</p>
            </div>
            <span className="how-arrow" aria-hidden="true"><ChevronRight size={24} /></span>
            <div className="how-step micro-card">
              <span className="how-num">03</span>
              <span className="how-ic" style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}><Volume2 size={24} /></span>
              <h3 className="how-title">Tiba &amp; Info Ruang Otomatis</h3>
              <p className="how-text">Saat tiba di depan pintu tujuan (-48 dBm), panduan suara TTS menyapa Anda dan kartu Info Ruang langsung terbuka.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ====== ZONA INTERAKTIF ====== */}
      <section className="landing-section alt" id="zona">
        <div className="wrap">
          <div className="landing-section-head">
            <span className="eyebrow">Zona Interaktif</span>
            <h2 className="landing-h2">Zona yang siap dijelajahi</h2>
            <p className="landing-lead">
              Prototipe aktif di Lab FTI UII Lantai 4 (6 titik pintu terpetakan dengan 5 unit ESP32 BLE Beacon — area Tangga Timur ditandai bebas beacon &amp; dihindari untuk kursi roda), siap diperluas ke gedung &amp; kampus lain.
            </p>
          </div>
          <div className="zona-active-card">
            <span className="zona-pill"><Radio size={14} /> Aktif Sekarang • Prototipe PKM-KC</span>
            <div className="zona-active-body">
              <span className="zona-ic"><Building2 size={28} /></span>
              <div>
                <div className="zona-title">Lab FTI UII — Lantai 4</div>
                <div className="zona-sub">Lab Robotika &amp; Inovasi (2 Pintu) • Lab Fisika 1 • Lab Fisika 2 • Lift Lt. 4 • Tangga Timur</div>
                <div className="zona-loc"><MapPin size={14} /> {ADDRESS}</div>
                <div className="zona-door-chips">
                  {DOORS.map((d) => (
                    <span key={d.id} className="zona-door-chip">
                      P{d.n} {d.short} {d.beacon !== '—' ? `(${d.beacon})` : '(Bebas Beacon)'}
                    </span>
                  ))}
                </div>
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
