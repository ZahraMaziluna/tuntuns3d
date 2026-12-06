import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { getPageTitle, parseCurrentUrl, pushRouteUrl, restoreRedirectedUrl } from './routing';

export type Route = 'landing' | 'login' | 'app';
export type Page = 'beranda' | 'tur' | 'navigasi' | 'info' | 'akses';
export type TextSize = 'normal' | 'large';

export interface User {
  email: string;
  role: 'pengunjung' | 'admin';
  guest?: boolean;
  name?: string;
}

const GUEST_USER: User = {
  email: 'tamu@tuntun.web.id',
  role: 'pengunjung',
  guest: true,
  name: 'Tamu',
};

interface AppCtx {
  tts: boolean;
  toggleTts: () => void;
  wheelchair: boolean;
  toggleWheelchair: () => void;
  textSize: TextSize;
  setTextSize: (s: TextSize) => void;
  speak: (text: string) => void;
  announce: (text: string) => void;
  user: User | null;
  login: (u: User) => void;
  guest: () => void;
  logout: () => void;
  route: Route;
  setRoute: (r: Route, opts?: { hash?: string }) => void;
  page: Page;
  goPage: (p: Page) => void;
  room: string;
  setRoom: (id: string) => void;
  dest: string;
  setDest: (k: string) => void;
  openRoom: (id: string) => void;
  navToDest: (k: string) => void;
  toast: (msg: string) => void;
}

const Ctx = createContext<AppCtx | null>(null);
export const useApp = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp must be used within AppProvider');
  return c;
};

// ---- TTS engine ----
let cachedVoice: SpeechSynthesisVoice | null = null;
function pickVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const vs = window.speechSynthesis.getVoices();
  if (!vs || !vs.length) return null;
  cachedVoice = vs.find((v) => /^id/i.test(v.lang)) || vs.find((v) => /indones/i.test(v.name)) || null;
  return cachedVoice;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => pickVoice();
  pickVoice();
}

// Restore redirected SPA path (?p=...) once before reading initial state
restoreRedirectedUrl();

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = parseCurrentUrl();

  const [tts, setTts] = useState(true);
  const [wheelchair, setWheelchair] = useState(true);
  const [textSize, setTextSizeState] = useState<TextSize>('normal');
  const [user, setUser] = useState<User | null>(() => (initial.route === 'app' ? GUEST_USER : null));
  const [route, setRouteState] = useState<Route>(initial.route);
  const [page, setPageState] = useState<Page>(initial.page);
  const [room, setRoomState] = useState<string>(initial.room || 'robotika');
  const [dest, setDestState] = useState<string>(initial.dest || 'robotika1');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  // Tuntun terkunci pada tampilan terang (light mode) yang bersih & konsisten.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-size', textSize === 'large' ? 'large' : 'normal');
  }, [textSize]);

  // Sync browser document title
  useEffect(() => {
    document.title = getPageTitle(route, page);
  }, [route, page]);

  // Listen to browser Back/Forward buttons
  useEffect(() => {
    const onPop = () => {
      const next = parseCurrentUrl();
      setRouteState(next.route);
      setPageState(next.page);
      if (next.room) setRoomState(next.room);
      if (next.dest) setDestState(next.dest);
      if (next.route === 'app') {
        setUser((prev) => prev || GUEST_USER);
      }
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = 1;
      u.pitch = 1;
      const v = cachedVoice || pickVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch {
      /* ignore */
    }
  }, []);

  const announce = useCallback(
    (text: string) => {
      if (tts) speak(text);
    },
    [tts, speak]
  );

  const toggleTts = useCallback(() => {
    setTts((v) => {
      if (v) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
      return !v;
    });
  }, []);
  const toggleWheelchair = useCallback(() => setWheelchair((v) => !v), []);
  const setTextSize = useCallback((s: TextSize) => setTextSizeState(s), []);

  const setRoute = useCallback(
    (r: Route, opts?: { hash?: string }) => {
      setRouteState(r);
      pushRouteUrl(r, page, { hash: opts?.hash });
      if (opts?.hash) {
        window.setTimeout(() => {
          document.getElementById(opts.hash!.replace(/^#/, ''))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else {
        window.scrollTo({ top: 0 });
      }
    },
    [page]
  );

  const login = useCallback((u: User) => {
    setUser(u);
    setRouteState('app');
    setPageState('beranda');
    pushRouteUrl('app', 'beranda');
    window.scrollTo({ top: 0 });
  }, []);

  const guest = useCallback(() => {
    setUser(GUEST_USER);
    setRouteState('app');
    setPageState('beranda');
    pushRouteUrl('app', 'beranda');
    window.scrollTo({ top: 0 });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setRouteState('landing');
    pushRouteUrl('landing', 'beranda');
    window.scrollTo({ top: 0 });
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }, []);

  const goPage = useCallback(
    (p: Page) => {
      setRouteState('app');
      setPageState(p);
      setUser((prev) => prev || GUEST_USER);
      pushRouteUrl('app', p, {
        room: p === 'info' ? room : undefined,
        dest: p === 'navigasi' ? dest : undefined,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [room, dest]
  );

  const setRoom = useCallback(
    (id: string) => {
      setRoomState(id);
      if (route === 'app' && page === 'info') {
        pushRouteUrl('app', 'info', { room: id, replace: true });
      }
    },
    [route, page]
  );

  const setDest = useCallback(
    (k: string) => {
      setDestState(k);
      if (route === 'app' && page === 'navigasi') {
        pushRouteUrl('app', 'navigasi', { dest: k, replace: true });
      }
    },
    [route, page]
  );

  const openRoom = useCallback((id: string) => {
    setRoomState(id);
    setRouteState('app');
    setPageState('info');
    setUser((prev) => prev || GUEST_USER);
    pushRouteUrl('app', 'info', { room: id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navToDest = useCallback((k: string) => {
    setDestState(k);
    setRouteState('app');
    setPageState('navigasi');
    setUser((prev) => prev || GUEST_USER);
    pushRouteUrl('app', 'navigasi', { dest: k });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const value: AppCtx = {
    tts,
    toggleTts,
    wheelchair,
    toggleWheelchair,
    textSize,
    setTextSize,
    speak,
    announce,
    user,
    login,
    guest,
    logout,
    route,
    setRoute,
    page,
    goPage,
    room,
    setRoom,
    dest,
    setDest,
    openRoom,
    navToDest,
    toast,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className={`tt-toast ${toastMsg ? 'show' : ''}`} aria-live="polite">
        {toastMsg}
      </div>
    </Ctx.Provider>
  );
};
