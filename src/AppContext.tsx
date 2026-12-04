import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';

export type Route = 'landing' | 'login' | 'app';
export type Page = 'beranda' | 'tur' | 'navigasi' | 'info' | 'akses';
export type TextSize = 'normal' | 'large';

export interface User {
  email: string;
  role: 'pengunjung' | 'admin';
  guest?: boolean;
  name?: string;
}

interface AppCtx {
  theme: 'light' | 'high';
  highContrast: boolean;
  toggleContrast: () => void;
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
  setRoute: (r: Route) => void;
  page: Page;
  goPage: (p: Page) => void;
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
  if (!('speechSynthesis' in window)) return null;
  const vs = window.speechSynthesis.getVoices();
  if (!vs || !vs.length) return null;
  cachedVoice = vs.find((v) => /^id/i.test(v.lang)) || vs.find((v) => /indones/i.test(v.name)) || null;
  return cachedVoice;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => pickVoice();
  pickVoice();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [highContrast, setHighContrast] = useState(false);
  const [tts, setTts] = useState(true);
  const [wheelchair, setWheelchair] = useState(true);
  const [textSize, setTextSizeState] = useState<TextSize>('normal');
  const [user, setUser] = useState<User | null>(null);
  const [route, setRoute] = useState<Route>('landing');
  const [page, setPage] = useState<Page>('beranda');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', highContrast ? 'high' : 'light');
  }, [highContrast]);
  useEffect(() => {
    document.documentElement.setAttribute('data-size', textSize === 'large' ? 'large' : 'normal');
  }, [textSize]);

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = 1;
      u.pitch = 1;
      const v = cachedVoice || pickVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) {
      /* ignore */
    }
  }, []);

  const announce = useCallback(
    (text: string) => {
      if (tts) speak(text);
    },
    [tts, speak]
  );

  const toggleContrast = useCallback(() => {
    setHighContrast((v) => !v);
  }, []);
  const toggleTts = useCallback(() => {
    setTts((v) => {
      if (v) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {}
      }
      return !v;
    });
  }, []);
  const toggleWheelchair = useCallback(() => setWheelchair((v) => !v), []);
  const setTextSize = useCallback((s: TextSize) => setTextSizeState(s), []);

  const login = useCallback((u: User) => {
    setUser(u);
    setRoute('app');
    setPage('beranda');
    window.scrollTo({ top: 0 });
  }, []);
  const guest = useCallback(() => {
    setUser({ email: 'tamu@tuntun.web.id', role: 'pengunjung', guest: true, name: 'Tamu' });
    setRoute('app');
    setPage('beranda');
    window.scrollTo({ top: 0 });
  }, []);
  const logout = useCallback(() => {
    setUser(null);
    setRoute('landing');
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }, []);

  const goPage = useCallback((p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const value: AppCtx = {
    theme: highContrast ? 'high' : 'light',
    highContrast,
    toggleContrast,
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
