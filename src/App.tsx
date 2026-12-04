import React, { useState } from 'react';
import { AppProvider, useApp } from './AppContext';
import { AppNavbar, MobileNav, LandingNavbar } from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Beranda from './pages/Beranda';
import TurPage from './pages/TurPage';
import NavigasiPage from './pages/NavigasiPage';
import InfoPage from './pages/InfoPage';
import AksesPage from './pages/AksesPage';

function Root() {
  const { route, setRoute, page, goPage, guest } = useApp();
  const [dest, setDest] = useState('robotika');
  const [room, setRoom] = useState('robotika');

  const openRoom = (id: string) => {
    setRoom(id);
    goPage('info');
  };

  if (route === 'landing') {
    return (
      <>
        <LandingNavbar onMasuk={() => setRoute('login')} onMulai={() => setRoute('login')} />
        <main>
          <LandingPage onMasuk={() => setRoute('login')} onGuest={guest} />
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
        {page === 'tur' && <TurPage onOpenRoom={openRoom} />}
        {page === 'navigasi' && <NavigasiPage dest={dest} setDest={setDest} onOpenRoom={openRoom} />}
        {page === 'info' && (
          <InfoPage
            room={room}
            setRoom={setRoom}
            onNavigate={() => {
              setDest(room);
              goPage('navigasi');
            }}
          />
        )}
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
