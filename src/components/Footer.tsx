import React from 'react';
import { Compass } from 'lucide-react';
import { useApp } from '../AppContext';

interface FooterProps {
  mode: 'landing' | 'app';
  onMasuk?: () => void;
}

export default function Footer({ mode, onMasuk }: FooterProps) {
  const { setRoute, goPage, page } = useApp();

  const scrollSection = (id: string) => {
    if (mode === 'landing') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setRoute('landing', { hash: `#${id}` });
    }
  };

  return (
    <footer className={`tt-footer ${mode === 'app' ? 'tt-footer-app' : ''}`}>
      <div className="wrap tt-footer-inner">
        <div className="tt-footer-brand">
          <span className="brand-logo"><Compass size={20} /></span>
          <div>
            <span className="tt-footer-name">Tuntun</span>
            <span className="tt-footer-sub">Tur Kampus 3D &amp; Navigasi BLE Inklusif • FTI UII</span>
          </div>
        </div>

        <nav className="tt-footer-links" aria-label="Footer navigasi">
          {mode === 'landing' ? (
            <>
              <button type="button" onClick={() => scrollSection('fitur')}>Fitur</button>
              <button type="button" onClick={() => scrollSection('cara-kerja')}>Cara Kerja</button>
              <button type="button" onClick={() => scrollSection('zona')}>Zona Aktif</button>
              <button type="button" onClick={onMasuk}>Masuk</button>
            </>
          ) : (
            <>
              <button type="button" className={page === 'beranda' ? 'active' : ''} onClick={() => goPage('beranda')}>Beranda</button>
              <button type="button" className={page === 'tur' ? 'active' : ''} onClick={() => goPage('tur')}>Tur 3D</button>
              <button type="button" className={page === 'navigasi' ? 'active' : ''} onClick={() => goPage('navigasi')}>Navigasi BLE</button>
              <button type="button" className={page === 'info' ? 'active' : ''} onClick={() => goPage('info')}>Info Ruang</button>
              <button type="button" className={page === 'akses' ? 'active' : ''} onClick={() => goPage('akses')}>Aksesibilitas</button>
              <button type="button" onClick={() => scrollSection('zona')}>Zona Aktif</button>
            </>
          )}
          <span className="tt-footer-copy">© 2026 Tuntun</span>
        </nav>
      </div>
    </footer>
  );
}
