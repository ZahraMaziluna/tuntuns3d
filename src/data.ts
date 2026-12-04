// Shared data & types for Tuntun

export const COLORS = {
  navy: '#1E3A8A',
  orange: '#D97706',
  emerald: '#059669',
  teal: '#0F766E',
  stairs: '#475569',
};

export const CAMPUS_ACTIVE = 'UII — Gedung Lab FTI (Selatan) Lt. 4';
export const CAMPUS_LIST = [
  { id: 'uii', name: 'UII — Gedung Lab FTI (Selatan) Lt. 4', active: true },
  { id: 'ugm', name: 'Universitas Gadjah Mada', active: false },
  { id: 'itb', name: 'Institut Teknologi Bandung', active: false },
  { id: 'ui', name: 'Universitas Indonesia', active: false },
  { id: 'unair', name: 'Universitas Airlangga', active: false },
];

export const MAPS_URL = 'https://maps.google.com/maps?cid=13660389833160627068';

export interface RoomInfo {
  id: string;
  name: string;
  short: string;
  cat: string;
  icon: string;
  type: 'lab' | 'class';
  location: string;
  head?: string;
  laboran?: string;
  hours?: string;
  access: string;
  praktikum?: string[];
  capacity?: number;
  capacityNote?: string;
  facilities?: { icon: string; label: string }[];
  dist: string;
  time: string;
}

export const ROOMS: Record<string, RoomInfo> = {
  robotika: {
    id: 'robotika',
    name: 'Laboratorium Robotika dan Inovasi',
    short: 'Lab Robotika',
    cat: 'Laboratorium • Sayap Barat • Lt. 4',
    icon: 'bot',
    type: 'lab',
    location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
    head: 'Husein Mubarok, S.T., M.Eng.',
    laboran: 'Bayu Muhammad Aslam, AMd.',
    hours: 'Senin-Jumat, 08.00-16.00 WIB',
    access: 'Jalur datar penuh dari Lift Lt. 4 tanpa tangga, pintu lebar 100 cm.',
    praktikum: ['Fisika 1', 'Fisika 2', 'Robotika', 'Capstone Design'],
    dist: '24 m',
    time: '±1 menit',
  },
  '0405': {
    id: '0405',
    name: 'Ruang 04.05 (Gedung Baru)',
    short: 'Ruang 04.05',
    cat: 'Ruang Kuliah • Sayap Timur • Lt. 4',
    icon: 'presentation',
    type: 'class',
    location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
    capacity: 50,
    capacityNote: '25 kursi saat ujian',
    access: 'Akses datar penuh dari Lift Lt. 4 tanpa tangga, dengan area duduk yang lapang.',
    facilities: [
      { icon: 'presentation', label: 'Interactive Flat Panel LG 75"' },
      { icon: 'camera', label: 'Kamera Ultra Wide' },
      { icon: 'armchair', label: 'Meja & Kursi Informa' },
      { icon: 'person-standing', label: 'Ramah Kursi Roda' },
    ],
    dist: '18 m',
    time: '±1 menit',
  },
  '0406': {
    id: '0406',
    name: 'Ruang 04.06 (Gedung Baru)',
    short: 'Ruang 04.06',
    cat: 'Ruang Kuliah • Sayap Timur • Lt. 4',
    icon: 'presentation',
    type: 'class',
    location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
    capacity: 50,
    capacityNote: '25 kursi saat ujian',
    access: 'Akses datar penuh dari Lift Lt. 4 tanpa tangga, dengan area duduk yang lapang.',
    facilities: [
      { icon: 'presentation', label: 'Interactive Flat Panel LG 75"' },
      { icon: 'camera', label: 'Kamera Ultra Wide' },
      { icon: 'armchair', label: 'Meja & Kursi Informa' },
      { icon: 'person-standing', label: 'Ramah Kursi Roda' },
    ],
    dist: '22 m',
    time: '±1 menit',
  },
};

export interface DestStep {
  x: number;
  y: number;
  label: string;
  beacon: string;
  kicker: string;
  banner: string;
}
export interface Dest {
  key: string;
  name: string;
  short: string;
  meta: string;
  icon: string;
  room: string;
  doorX: number;
  steps: DestStep[];
}

export const DESTS: Record<string, Dest> = {
  robotika: {
    key: 'robotika',
    name: 'Laboratorium Robotika dan Inovasi',
    short: 'Lab Robotika',
    meta: '24 m • estimasi ±1 menit',
    icon: 'bot',
    room: 'robotika',
    doorX: 146,
    steps: [
      { x: 64, y: 178, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, hadapkan kursi ke koridor utama.' },
      { x: 110, y: 123, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ±10 meter; permukaan rata tanpa tangga.' },
      { x: 175, y: 123, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Di persimpangan ambil arah ke sayap barat menuju Lab Robotika.' },
      { x: 146, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Laboratorium Robotika dan Inovasi. Pintu lebar 100 cm.' },
    ],
  },
  '0405': {
    key: '0405',
    name: 'Ruang 04.05 (Gedung Baru)',
    short: 'Ruang 04.05',
    meta: '18 m • estimasi ±1 menit',
    icon: 'presentation',
    room: '0405',
    doorX: 231,
    steps: [
      { x: 64, y: 178, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, hadapkan kursi ke koridor utama (timur).' },
      { x: 110, y: 123, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ke arah timur ±12 meter.' },
      { x: 175, y: 123, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Terus lurus melewati persimpangan barat–timur.' },
      { x: 231, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Ruang 04.05 (Gedung Baru). Tujuan tercapai.' },
    ],
  },
  '0406': {
    key: '0406',
    name: 'Ruang 04.06 (Gedung Baru)',
    short: 'Ruang 04.06',
    meta: '22 m • estimasi ±1 menit',
    icon: 'presentation',
    room: '0406',
    doorX: 303,
    steps: [
      { x: 64, y: 178, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, hadapkan kursi ke koridor utama (timur).' },
      { x: 110, y: 123, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ke arah timur ±15 meter.' },
      { x: 175, y: 123, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Terus lurus melewati persimpangan barat–timur.' },
      { x: 303, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Ruang 04.06 (Gedung Baru). Tujuan tercapai.' },
    ],
  },
};

export const BEACON_LOC: Record<string, string> = {
  B1: 'Lift',
  B2: 'Koridor',
  B3: 'Simpang',
  B4: 'Pintu Lab',
  B5: 'Dalam Lab',
};

export interface TurInfo {
  title: string;
  sub: string;
  icon: string;
  color: string;
  target: string | null;
  desc: string;
}
export const TURINFO: Record<string, TurInfo> = {
  lift: { title: 'Lift Utama Lt. 4', sub: 'Penghubung aksesibel', icon: 'arrow-up-down', color: COLORS.navy, target: 'navigasi', desc: 'Lift aksesibel menghubungkan lantai dasar ke Lt. 4. Dilengkapi tombol braille & suara serta pintu lebar untuk kursi roda.' },
  toilet: { title: 'Toilet Aksesibel', sub: 'Sayap Barat Laut', icon: 'bath', color: COLORS.teal, target: null, desc: 'Toilet ramah disabilitas dengan pegangan tangan, pintu lebar, lantai anti-slip, dan jalur datar dari koridor.' },
  robotika: { title: 'Laboratorium Robotika dan Inovasi', sub: 'Sayap Barat', icon: 'bot', color: COLORS.orange, target: 'robotika', desc: 'Laboratorium riset robotika dengan jalur datar penuh dari lift, pintu lebar 100 cm, dan area praktikum lapang.' },
  '0405': { title: 'Ruang 04.05 (Gedung Baru)', sub: 'Sayap Timur', icon: 'presentation', color: COLORS.orange, target: '0405', desc: 'Ruang kuliah 50 kursi dengan Interactive Flat Panel LG 75" dan kamera ultra wide. Akses datar dari koridor.' },
  '0406': { title: 'Ruang 04.06 (Gedung Baru)', sub: 'Sayap Timur', icon: 'presentation', color: COLORS.orange, target: '0406', desc: 'Ruang kuliah 50 kursi dengan Interactive Flat Panel LG 75" dan kamera ultra wide. Akses datar dari koridor.' },
  tangga: { title: 'Tangga (Dihindari)', sub: 'Sayap Timur', icon: 'ban', color: COLORS.stairs, target: 'navigasi', desc: 'Tangga tidak direkomendasikan untuk pengguna kursi roda. Gunakan lift dan koridor datar untuk rute aman.' },
};
