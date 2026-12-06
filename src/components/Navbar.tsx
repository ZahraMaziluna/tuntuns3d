import React, { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Compass, Home, Boxes, Navigation, Info, Accessibility, Volume2, VolumeX,
  LogOut, LogIn, Bluetooth, Menu, X, MapPin,
} from 'lucide-react';
import { useApp, Page } from '../AppContext';

const PAGES: { key: Page; label: string; short: string; Icon: LucideIcon }[] = [
  { key: 'beranda', label: 'Beranda', short: 'Beranda', Icon: Home },
  { key: 'tur', label: 'Tur 3D', short: 'Tur 3D', Icon: Boxes },
  { key: 'navigasi', label: 'Navigasi BLE', short: 'Navigasi', Icon: Navigation },
  { key: 'info', label: 'Info Ruang', short: 'Info Ruang', Icon: Info },
  { key: 'akses', label: 'Aksesibilitas', short: 'Akses', Icon: Accessibility },
];

export function AppNavbar() {
  const { page, goPage, tts, toggleTts, logout, user } = useApp();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawer]);

  const go = (p: Page) => { goPage(p); setDrawer(false); };

  return (
    <>
      <header className="navbar app-navbar">
        <div className="nav-inner">
          <button className="brand" onClick={() => go('beranda')} aria-label="Tuntun — Beranda">
            <span className="brand-logo"><Compass size={23} /></span>
            <span className="brand-text">
              <span className="brand-name">Tuntun</span>
              <span className="brand-tag">Tur Kampus 3D &amp; Navigasi Inklusif</span>
            </span>
          </button>

          <nav className="nav-menu app-menu" aria-label="Navigasi utama">
            {PAGES.map(({ key, label, Icon }) => (
              <button key={key} className={`nav-link ${page === key ? 'active' : ''}`} onClick={() => go(key)}>
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="nav-actions">
            <button className="icon-btn tts-btn" onClick={toggleTts} aria-pressed={tts} title="Panduan Suara TTS" aria-label="Panduan Suara TTS">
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
            <button className="hamburger" onClick={() => setDrawer(true)} aria-label="Buka menu">
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {drawer && (
        <div className="drawer-overlay" onClick={() => setDrawer(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Menu navigasi">
            <div className="drawer-head">
              <span className="brand-logo"><Compass size={22} /></span>
              <span className="drawer-title">Tuntun</span>
              <button className="drawer-close" onClick={() => setDrawer(false)} aria-label="Tutup menu"><X size={20} /></button>
            </div>
            <nav className="drawer-nav">
              {PAGES.map(({ key, label, Icon }) => (
                <button key={key} className={`drawer-link ${page === key ? 'active' : ''}`} onClick={() => go(key)}>
                  <Icon size={19} />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
            <div className="drawer-foot">
              <button className="drawer-tts" onClick={toggleTts}>
                {tts ? <Volume2 size={18} /> : <VolumeX size={18} />}
                <span>Panduan Suara {tts ? 'Aktif' : 'Mati'}</span>
              </button>
              <button className="drawer-logout" onClick={() => { setDrawer(false); logout(); }}>
                <LogOut size={18} /> Keluar
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export function MobileNav() {
  const { page, goPage } = useApp();
  return (
    <nav className="mobile-nav" aria-label="Navigasi mobile">
      {PAGES.map(({ key, short, Icon }) => (
        <button key={key} className={`mnav-btn ${page === key ? 'active' : ''}`} onClick={() => goPage(key)}>
          <Icon size={21} />
          <span>{short}</span>
        </button>
      ))}
    </nav>
  );
}

export function LandingNavbar({ onMasuk, onMulai }: { onMasuk: () => void; onMulai: () => void }) {
  const { tts, toggleTts } = useApp();
  const [drawer, setDrawer] = useState(false);
  const go = (id: string) => {
    setDrawer(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawer]);

  return (
    <>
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
            <button className="nav-link" onClick={() => go('zona')}>Zona Aktif</button>
          </nav>
          <div className="nav-actions">
            <button className="icon-btn tts-btn" onClick={toggleTts} aria-pressed={tts} title="Panduan Suara TTS" aria-label="Panduan Suara TTS">
              {tts ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <button className="btn btn-ghost btn-sm nav-login" onClick={onMasuk}>
              <LogIn size={16} /><span>Masuk</span>
            </button>
            <button className="btn btn-primary btn-sm nav-start" onClick={onMulai}>
              <span>Mulai Jelajah</span>
            </button>
            <button className="hamburger" onClick={() => setDrawer(true)} aria-label="Buka menu">
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {drawer && (
        <div className="drawer-overlay" onClick={() => setDrawer(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Menu">
            <div className="drawer-head">
              <span className="brand-logo"><Compass size={22} /></span>
              <span className="drawer-title">Tuntun</span>
              <button className="drawer-close" onClick={() => setDrawer(false)} aria-label="Tutup menu"><X size={20} /></button>
            </div>
            <nav className="drawer-nav">
              <button className="drawer-link" onClick={() => go('fitur')}><Boxes size={19} /><span>Fitur</span></button>
              <button className="drawer-link" onClick={() => go('cara-kerja')}><Navigation size={19} /><span>Cara Kerja</span></button>
              <button className="drawer-link" onClick={() => go('zona')}><MapPin size={19} /><span>Zona Aktif</span></button>
            </nav>
            <div className="drawer-foot">
              <button className="drawer-tts" onClick={toggleTts}>
                {tts ? <Volume2 size={18} /> : <VolumeX size={18} />}
                <span>Panduan Suara {tts ? 'Aktif' : 'Mati'}</span>
              </button>
              <button className="btn btn-primary btn-block" onClick={() => { setDrawer(false); onMulai(); }}>Mulai Jelajah</button>
              <button className="btn btn-outline btn-block" onClick={() => { setDrawer(false); onMasuk(); }}>Masuk</button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
