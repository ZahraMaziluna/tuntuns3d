import React from 'react';
import {
  Compass, Home, Boxes, Navigation, Info, Accessibility, Contrast, Volume2, VolumeX,
  LogOut, LogIn, Bluetooth,
} from 'lucide-react';
import { useApp, Page } from '../AppContext';

const PAGES: { key: Page; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { key: 'beranda', label: 'Beranda', Icon: Home },
  { key: 'tur', label: 'Tur 3D', Icon: Boxes },
  { key: 'navigasi', label: 'Navigasi BLE', Icon: Navigation },
  { key: 'info', label: 'Info Ruang', Icon: Info },
  { key: 'akses', label: 'Aksesibilitas', Icon: Accessibility },
];

export function AppNavbar() {
  const { page, goPage, highContrast, toggleContrast, tts, toggleTts, logout, user } = useApp();
  return (
    <header className="navbar app-navbar">
      <div className="nav-inner">
        <button className="brand" onClick={() => goPage('beranda')} aria-label="Tuntun — Beranda">
          <span className="brand-logo"><Compass size={23} /></span>
          <span className="brand-text">
            <span className="brand-name">Tuntun</span>
            <span className="brand-tag">Tur Kampus 3D &amp; Navigasi Inklusif</span>
          </span>
        </button>

        <nav className="nav-menu" aria-label="Navigasi utama">
          {PAGES.map(({ key, label, Icon }) => (
            <button key={key} className={`nav-link ${page === key ? 'active' : ''}`} onClick={() => goPage(key)}>
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          <button className="icon-btn" onClick={toggleContrast} aria-pressed={highContrast} title="Mode Kontras Tinggi" aria-label="Mode Kontras Tinggi">
            <Contrast size={19} />
          </button>
          <button className="icon-btn" onClick={toggleTts} aria-pressed={tts} title="Panduan Suara TTS" aria-label="Panduan Suara TTS">
            {tts ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <span className="ble-badge" title="5 unit ESP32 BLE Beacon terdeteksi">
            <span className="ble-dot" />
            <Bluetooth size={15} />
            <span>5 BLE Aktif</span>
          </span>
          <button className="logout-btn" onClick={logout} title={user ? `Keluar (${user.email})` : 'Keluar'}>
            <LogOut size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileNav() {
  const { page, goPage } = useApp();
  return (
    <nav className="mobile-nav" aria-label="Navigasi mobile">
      {PAGES.map(({ key, label, Icon }) => (
        <button key={key} className={`mnav-btn ${page === key ? 'active' : ''}`} onClick={() => goPage(key)}>
          <Icon size={21} />
          <span>{key === 'navigasi' ? 'Navigasi' : key === 'akses' ? 'Akses' : label}</span>
        </button>
      ))}
    </nav>
  );
}

export function LandingNavbar({ onMasuk, onMulai }: { onMasuk: () => void; onMulai: () => void }) {
  const { highContrast, toggleContrast, tts, toggleTts } = useApp();
  const go = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <header className="navbar landing-navbar">
      <div className="nav-inner">
        <button className="brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Tuntun">
          <span className="brand-logo"><Compass size={23} /></span>
          <span className="brand-text">
            <span className="brand-name">Tuntun</span>
            <span className="brand-tag">Tur Kampus 3D &amp; Navigasi Inklusif</span>
          </span>
        </button>
        <nav className="nav-menu landing-menu" aria-label="Menu landing">
          <button className="nav-link" onClick={() => go('fitur')}>Fitur</button>
          <button className="nav-link" onClick={() => go('cara-kerja')}>Cara Kerja</button>
          <button className="nav-link" onClick={() => go('kampus')}>Kampus</button>
        </nav>
        <div className="nav-actions">
          <button className="icon-btn" onClick={toggleContrast} aria-pressed={highContrast} title="Mode Kontras Tinggi" aria-label="Mode Kontras Tinggi">
            <Contrast size={19} />
          </button>
          <button className="icon-btn" onClick={toggleTts} aria-pressed={tts} title="Panduan Suara TTS" aria-label="Panduan Suara TTS">
            {tts ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <button className="btn btn-ghost btn-sm nav-login" onClick={onMasuk}>
            <LogIn size={16} /><span>Masuk</span>
          </button>
          <button className="btn btn-primary btn-sm nav-start" onClick={onMulai}>
            <span>Mulai Jelajah</span>
          </button>
        </div>
      </div>
    </header>
  );
}
