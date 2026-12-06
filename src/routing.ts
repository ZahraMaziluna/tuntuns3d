import type { Page, Route } from './AppContext';

export interface RouteState {
  route: Route;
  page: Page;
  room?: string;
  dest?: string;
}

const PAGE_PATHS: Record<Page, string> = {
  beranda: '/beranda',
  tur: '/tur-3d',
  navigasi: '/navigasi',
  info: '/info-ruang',
  akses: '/aksesibilitas',
};

const PATH_TO_STATE: Record<string, { route: Route; page: Page }> = {
  '/': { route: 'landing', page: 'beranda' },
  '/login': { route: 'login', page: 'beranda' },
  '/beranda': { route: 'app', page: 'beranda' },
  '/tur-3d': { route: 'app', page: 'tur' },
  '/tur': { route: 'app', page: 'tur' },
  '/navigasi': { route: 'app', page: 'navigasi' },
  '/info-ruang': { route: 'app', page: 'info' },
  '/aksesibilitas': { route: 'app', page: 'akses' },
};

const VALID_ROOMS = new Set(['robotika', 'fisika1', 'fisika2']);
const VALID_DESTS = new Set(['robotika1', 'robotika2', 'fisika1', 'fisika2']);

export function getBasePrefix(): string {
  if (typeof window === 'undefined') return '';
  const p = window.location.pathname;
  if (p === '/tuntuns3d' || p.startsWith('/tuntuns3d/')) return '/tuntuns3d';
  return '';
}

/** Restore redirected 404.html SPA URL (?p=...) cleanly before initial render. */
export function restoreRedirectedUrl(): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const p = params.get('p');
  if (!p) return;
  const q = params.get('q');
  const base = getBasePrefix();
  const normalized = p.startsWith('/') ? p : `/${p}`;
  const cleanUrl = `${base}${normalized}${q ? `?${q}` : ''}${window.location.hash || ''}`;
  window.history.replaceState(null, '', cleanUrl);
}

export function routeToPath(route: Route, page: Page): string {
  if (route === 'landing') return '/';
  if (route === 'login') return '/login';
  return PAGE_PATHS[page] || '/beranda';
}

export function parseCurrentUrl(): RouteState {
  if (typeof window === 'undefined') return { route: 'landing', page: 'beranda' };
  const base = getBasePrefix();
  let path = window.location.pathname;
  if (base && path.startsWith(base)) path = path.slice(base.length) || '/';
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);

  const matched = PATH_TO_STATE[path] || { route: 'landing', page: 'beranda' };
  const params = new URLSearchParams(window.location.search);
  const roomParam = params.get('ruang') || undefined;
  const destParam = params.get('tujuan') || undefined;

  return {
    route: matched.route,
    page: matched.page,
    room: roomParam && VALID_ROOMS.has(roomParam) ? roomParam : undefined,
    dest: destParam && VALID_DESTS.has(destParam) ? destParam : undefined,
  };
}

export function pushRouteUrl(
  route: Route,
  page: Page,
  opts?: { room?: string; dest?: string; replace?: boolean; hash?: string }
): void {
  if (typeof window === 'undefined') return;
  const base = getBasePrefix();
  const path = routeToPath(route, page);
  const params = new URLSearchParams();
  if (route === 'app' && page === 'info' && opts?.room && VALID_ROOMS.has(opts.room)) {
    params.set('ruang', opts.room);
  }
  if (route === 'app' && page === 'navigasi' && opts?.dest && VALID_DESTS.has(opts.dest)) {
    params.set('tujuan', opts.dest);
  }
  const qs = params.toString();
  const hash = opts?.hash ? (opts.hash.startsWith('#') ? opts.hash : `#${opts.hash}`) : '';
  const target = `${base}${path}${qs ? `?${qs}` : ''}${hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (target === current) return;
  if (opts?.replace) {
    window.history.replaceState(null, '', target);
  } else {
    window.history.pushState(null, '', target);
  }
}

export function getPageTitle(route: Route, page: Page): string {
  if (route === 'landing') return 'Tuntun — Tur Kampus 3D & Navigasi Inklusif';
  if (route === 'login') return 'Masuk — Tuntun';
  switch (page) {
    case 'beranda':
      return 'Beranda — Tuntun';
    case 'tur':
      return 'Tur 3D Lantai 4 — Tuntun';
    case 'navigasi':
      return 'Navigasi Indoor BLE — Tuntun';
    case 'info':
      return 'Info Ruang & Laboratorium — Tuntun';
    case 'akses':
      return 'Pengaturan Aksesibilitas — Tuntun';
    default:
      return 'Tuntun — Tur Kampus 3D & Navigasi Inklusif';
  }
}
