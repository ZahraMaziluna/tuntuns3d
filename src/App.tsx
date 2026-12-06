import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import { AppProvider, useApp } from './AppContext';
import { AppNavbar, MobileNav, LandingNavbar } from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Beranda from './pages/Beranda';
import TurPage from './pages/TurPage';
import NavigasiPage from './pages/NavigasiPage';
import InfoPage from './pages/InfoPage';
import AksesPage from './pages/AksesPage';

const ROOM_TO_DEST: Record<string, string> = { robotika: 'robotika1', fisika1: 'fisika1', fisika2: 'fisika2' };

function LandingFooter({ onMasuk }: { onMasuk: () => void }) {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  return (
    <footer className="tt-footer">
      <div className="wrap tt-footer-inner">
        <div className="tt-footer-brand">
          <span className="brand-logo"><Compass size={20} /></span>
          <span className="tt-footer-name">Tuntun</span>
        </div>
        <nav className="tt-footer-links">
          <button onClick={() => go('fitur')}>Fitur</button>
          <button onClick={() => go('cara-kerja')}>Cara Kerja</button>
          <button onClick={onMasuk}>Masuk</button>
          <span className="tt-footer-copy">© 2026 Tuntun</span>
        </nav>
      </div>
    </footer>
  );
}

function Root() {
  const { route, setRoute, page, goPage, guest } = useApp();
  const [dest, setDest] = useState('robotika1');
  const [room, setRoom] = useState('robotika');

  const openRoom = (id: string) => { setRoom(id); goPage('info'); };
  const navToDest = (destKey: string) => { setDest(destKey); goPage('navigasi'); };

  if (route === 'landing') {
    return (
      <>
        <LandingNavbar onMasuk={() => setRoute('login')} onMulai={() => setRoute('login')} />
        <main>
          <LandingPage onMasuk={() => setRoute('login')} onGuest={guest} />
          <LandingFooter onMasuk={() => setRoute('login')} />
        </main>
      </>
    );
  }

  if (route === 'login') {
    return <LoginPage onBack={() => setRoute('landing')} />;
  }

  return (
    <>
      <AppNavbar />
      <main className="main">
        {page === 'beranda' && <Beranda onQuickRoom={openRoom} />}
        {page === 'tur' && <TurPage onOpenRoom={openRoom} onNavigate={navToDest} />}
        {page === 'navigasi' && <NavigasiPage dest={dest} setDest={setDest} onOpenRoom={openRoom} />}
        {page === 'info' && <InfoPage room={room} setRoom={setRoom} onNavigate={() => navToDest(ROOM_TO_DEST[room] || 'robotika1')} />}
        {page === 'akses' && <AksesPage />}
      </main>
      <MobileNav />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Root />
    </AppProvider>
  );
}
