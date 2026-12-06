import React from 'react';
import { AppProvider, useApp } from './AppContext';
import { AppNavbar, MobileNav, LandingNavbar } from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Beranda from './pages/Beranda';
import TurPage from './pages/TurPage';
import NavigasiPage from './pages/NavigasiPage';
import InfoPage from './pages/InfoPage';
import AksesPage from './pages/AksesPage';

const ROOM_TO_DEST: Record<string, string> = {
  robotika: 'robotika1',
  fisika1: 'fisika1',
  fisika2: 'fisika2',
};

function Root() {
  const { route, setRoute, page, guest, room, setRoom, dest, setDest, openRoom, navToDest } = useApp();

  if (route === 'landing') {
    return (
      <>
        <LandingNavbar onMasuk={() => setRoute('login')} onMulai={() => setRoute('login')} />
        <main>
          <LandingPage onMasuk={() => setRoute('login')} onGuest={guest} />
          <Footer mode="landing" onMasuk={() => setRoute('login')} />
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
        {page === 'info' && (
          <InfoPage
            room={room}
            setRoom={setRoom}
            onNavigate={() => navToDest(ROOM_TO_DEST[room] || 'robotika1')}
          />
        )}
        {page === 'akses' && <AksesPage />}
      </main>
      <Footer mode="app" />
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
