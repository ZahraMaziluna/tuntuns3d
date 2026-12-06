// Shared data & types for Tuntun — Denah Asli Lantai 4 Gedung Lab FTI UII (6 pintu, Barat → Timur)

export const COLORS = {
  navy: '#1E3A8A',
  orange: '#D97706',
  emerald: '#059669',
  teal: '#0F766E',
  stairs: '#475569',
};

export const ADDRESS = 'Jl. Kaliurang KM 14,5, Sleman, Yogyakarta • Senin-Jumat 08.00-16.00 WIB';

export const CAMPUS_ACTIVE = 'UII — Gedung Lab FTI (Selatan) Lt. 4';
export const CAMPUS_LIST = [
  { id: 'uii', name: 'UII — Gedung Lab FTI (Selatan) Lt. 4', active: true },
  { id: 'ugm', name: 'Universitas Gadjah Mada', active: false },
  { id: 'itb', name: 'Institut Teknologi Bandung', active: false },
  { id: 'ui', name: 'Universitas Indonesia', active: false },
  { id: 'unair', name: 'Universitas Airlangga', active: false },
];

export const MAPS_URL = 'https://maps.google.com/maps?cid=13660389833160627068';

// ============================================================
// SINGLE SOURCE OF TRUTH — 6 pintu (Barat -> Timur)
// ============================================================
export interface Door {
  n: number;
  id: string;
  label: string;       // label panjang
  short: string;       // label ringkas
  note: string;        // keterangan arah/posisi
  beacon: string;      // kode beacon
  room: string | null; // room key terkait (null = lift/tangga)
  color: string;
}

export const DOORS: Door[] = [
  { n: 1, id: 'fisika2', label: 'Pintu Lab Fisika 2', short: 'Fisika 2', note: 'Barat — paling kiri', beacon: 'B5', room: 'fisika2', color: COLORS.orange },
  { n: 2, id: 'fisika1', label: 'Pintu Lab Fisika 1', short: 'Fisika 1', note: 'Utara — kanan Fisika 2', beacon: 'B4', room: 'fisika1', color: COLORS.orange },
  { n: 3, id: 'robotika1', label: 'Pintu 1 Lab Robotika', short: 'Robotika 1', note: 'Kiri Lift', beacon: 'B2', room: 'robotika', color: COLORS.orange },
  { n: 4, id: 'lift', label: 'Pintu Lift Lt. 4', short: 'Lift', note: 'Tengah — titik awal', beacon: 'B1', room: null, color: COLORS.navy },
  { n: 5, id: 'robotika2', label: 'Pintu 2 Lab Robotika', short: 'Robotika 2', note: 'Kanan Lift', beacon: 'B3', room: 'robotika', color: COLORS.orange },
  { n: 6, id: 'tangga', label: 'Pintu Tangga Timur', short: 'Tangga', note: 'Timur — bebas beacon, dihindari kursi roda', beacon: '—', room: null, color: COLORS.stairs },
];

// Posisi SVG pintu pada denah 2D (viewBox 380 x 260)
export const DOOR_SVG_X: Record<string, number> = {
  fisika2: 54,
  fisika1: 124,
  robotika1: 180,
  lift: 228,
  robotika2: 276,
  tangga: 329,
};
export const CORRIDOR_Y = 123;
export const LIFT_SVG_X = 228;

// ============================================================
// RUANGAN (3 tab Info Ruang)
// ============================================================
export interface RoomInfo {
  id: string;
  name: string;
  short: string;
  cat: string;
  icon: string;
  location: string;
  head?: string;
  laboran?: string;
  hours: string;
  access: string;
  praktikum?: string[];
  doors: string;
  beaconLabel: string;
  dist: string;
  time: string;
}

export const ROOMS: Record<string, RoomInfo> = {
  robotika: {
    id: 'robotika',
    name: 'Lab Robotika dan Inovasi',
    short: 'Robotika',
    cat: 'Laboratorium • Tengah • 2 Pintu (Kiri & Kanan Lift)',
    icon: 'bot',
    location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
    head: 'Husein Mubarok, S.T., M.Eng.',
    laboran: 'Bayu Muhammad Aslam, AMd.',
    hours: 'Senin-Jumat, 08.00-16.00 WIB',
    access: 'Akses datar penuh dari Lift Lt. 4 tanpa tangga. Ruang besar dengan 2 pintu mengapit Lift (Pintu 1 kiri & Pintu 2 kanan).',
    praktikum: ['Fisika 1', 'Fisika 2', 'Robotika', 'Capstone Design'],
    doors: 'Pintu 1 (Kiri Lift • B2) & Pintu 2 (Kanan Lift • B3)',
    beaconLabel: 'Beacon B2 & B3',
    dist: '±6 m',
    time: '±1 menit',
  },
  fisika1: {
    id: 'fisika1',
    name: 'Lab Fisika 1',
    short: 'Fisika 1',
    cat: 'Laboratorium • Utara • Sisi Koridor',
    icon: 'flask-conical',
    location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
    head: 'Laboratorium Fisika Dasar FTI UII',
    laboran: 'Teknisi Laboratorium FTI',
    hours: 'Senin-Jumat, 08.00-16.00 WIB',
    access: 'Akses datar dari koridor utama via Pintu Lab Fisika 1 (Beacon B4), bebas tangga dari Lift Lt. 4.',
    praktikum: ['Fisika 1', 'Fisika Dasar'],
    doors: 'Pintu Lab Fisika 1 (Utara • B4)',
    beaconLabel: 'Beacon B4',
    dist: '±12 m',
    time: '±2 menit',
  },
  fisika2: {
    id: 'fisika2',
    name: 'Lab Fisika 2',
    short: 'Fisika 2',
    cat: 'Laboratorium • Barat • Paling Kiri',
    icon: 'flask-conical',
    location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
    head: 'Laboratorium Fisika Dasar FTI UII',
    laboran: 'Teknisi Laboratorium FTI',
    hours: 'Senin-Jumat, 08.00-16.00 WIB',
    access: 'Akses datar dari koridor utama via Pintu Lab Fisika 2 (Beacon B5), bebas tangga dari Lift Lt. 4.',
    praktikum: ['Fisika 2', 'Fisika Terapan'],
    doors: 'Pintu Lab Fisika 2 (Barat • B5)',
    beaconLabel: 'Beacon B5',
    dist: '±16 m',
    time: '±2 menit',
  },
};

export interface PraktikumDetail {
  name: string;
  summary: string;
  tools: string[];
  schedule: string;
}

export const PRAKTIKUM_INFO: Record<string, PraktikumDetail> = {
  'Fisika 1': {
    name: 'Praktikum Fisika 1 (Mekanika & Termodinamika)',
    summary: 'Pengukuran dasar, kinematika, dinamika benda tegar, dan getaran harmonik untuk mahasiswa teknik semester awal.',
    tools: ['Jangka sorong digital', 'Air track & sensor gerak', 'Pendulum & stopwatch presisi', 'Kalorimeter'],
    schedule: 'Senin–Kamis • Sesi Pagi & Siang',
  },
  'Fisika 2': {
    name: 'Praktikum Fisika 2 (Listrik, Magnet & Optik)',
    summary: 'Eksperimen hukum Ohm, rangkaian RC/RLC, medan magnet, dan pembiasan/difraksi gelombang cahaya.',
    tools: ['Osiloskop digital 2-kanal', 'Power supply DC teregulasi', 'Multimeter presisi', 'Bangku optik & laser'],
    schedule: 'Selasa–Jumat • Sesi Pagi & Siang',
  },
  Robotika: {
    name: 'Praktikum Robotika & Sistem Tertanam',
    summary: 'Perancangan robot bergerak, kendali PID, pembacaan sensor ultrasonik/IMU, serta integrasi mikrokontroler BLE/IoT.',
    tools: ['ESP32 & Arduino DevKit', 'Lengan robotik 6-DOF', 'Sensor LiDAR / ultrasonik', 'Driver motor & modul BLE'],
    schedule: 'Rabu–Jumat • Lab Robotika & Inovasi',
  },
  'Capstone Design': {
    name: 'Capstone Design (Proyek Inovasi Multidisiplin)',
    summary: 'Pengembangan prototipe rekayasa mahasiswa tingkat akhir — termasuk riset sistem kampus cerdas, otomasi, dan teknologi bantu disabilitas.',
    tools: ['3D Printer PLA', 'Soldering station & logic analyzer', 'Workstation CAD/Simulasi', 'Kit prototipe IoT'],
    schedule: 'Fleksibel (Reservasi Mahasiswa)',
  },
  'Fisika Dasar': {
    name: 'Praktikum Fisika Dasar',
    summary: 'Pengenalan metode pengukuran eksperimental, analisis ralat, dan hukum dasar mekanika fluida.',
    tools: ['Neraca analitik', 'Tabung viskositas', 'Sensor gaya & dinamometer'],
    schedule: 'Senin–Rabu • Lab Fisika 1',
  },
  'Fisika Terapan': {
    name: 'Praktikum Fisika Terapan',
    summary: 'Penerapan prinsip elektromagnetisme, interferometri, dan instrumentasi sensor pada rekayasa industri.',
    tools: ['Generator fungsi', 'Bridge Wheatstone', 'Spektrometer sederhana'],
    schedule: 'Kamis–Jumat • Lab Fisika 2',
  },
};

export interface AccessFacility {
  id: string;
  title: string;
  badge: string;
  accessible: boolean;
  beacon: string;
  position: string;
  summary: string;
  guidance: string;
}

export const FLOOR4_FACILITIES: AccessFacility[] = [
  {
    id: 'lift',
    title: 'Lift Lt. 4 (Akses Utama)',
    badge: 'Direkomendasikan • Beacon B1',
    accessible: true,
    beacon: 'B1 (-48 dBm di depan pintu lift)',
    position: 'Pintu 4 • Tengah koridor (titik awal rute)',
    summary: 'Akses vertikal ramah kursi roda dan penyandang disabilitas. Terhubung langsung dengan koridor datar menuju seluruh laboratorium tanpa undakan.',
    guidance: 'Keluar dari Lift Lt. 4, hadapkan kursi roda ke koridor hijau datar: belok kiri (Barat) untuk Pintu 1 Lab Robotika, Lab Fisika 1, dan Lab Fisika 2; belok kanan (Timur) untuk Pintu 2 Lab Robotika.',
  },
  {
    id: 'tangga',
    title: 'Tangga Timur (Dihindari)',
    badge: 'Bebas Beacon • Dihindari Kursi Roda',
    accessible: false,
    beacon: '— (Area bebas BLE Beacon)',
    position: 'Pintu 6 • Sayap paling Timur koridor',
    summary: 'Akses tangga konvensional di sisi timur gedung. Sengaja ditandai bebas BLE Beacon dan otomatis dilewati/dihindari oleh algoritma rute kursi roda Tuntun.',
    guidance: 'Jika Anda menggunakan kursi roda atau mengaktifkan Prioritas Rute Kursi Roda, sistem Tuntun mengarahkan seluruh perjalanan dari/menuju Lift Lt. 4 dan memberi peringatan bila mendekati sayap timur.',
  },
];

// ============================================================
// TUJUAN NAVIGASI (4 pintu tujuan)
// ============================================================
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
  beacon: string;
  doorX: number;
  steps: DestStep[];
}

function corridorSteps(doorX: number, doorBeacon: string, doorName: string): DestStep[] {
  const midX = (LIFT_SVG_X + doorX) / 2;
  return [
    { x: LIFT_SVG_X, y: CORRIDOR_Y, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Mulai dari Lift Lt. 4. Hadapkan kursi ke koridor datar ramah kursi roda.' },
    { x: midX, y: CORRIDOR_Y, label: 'Koridor Datar', beacon: 'B1', kicker: 'Titik 2 • Koridor Datar', banner: `Telusuri koridor datar menuju ${doorName}. Permukaan rata, bebas tangga.` },
    { x: doorX, y: CORRIDOR_Y, label: 'Depan Pintu', beacon: doorBeacon, kicker: 'Titik 3 • Depan Pintu', banner: `Anda hampir tiba di ${doorName}. Beacon ${doorBeacon} terdeteksi semakin kuat.` },
    { x: doorX, y: 100, label: 'Pintu Tujuan', beacon: doorBeacon, kicker: 'Titik 4 • Pintu Tujuan', banner: `Anda tiba di ${doorName}. Selamat, tujuan tercapai.` },
  ];
}

export const DESTS: Record<string, Dest> = {
  robotika1: {
    key: 'robotika1', name: 'Pintu 1 Lab Robotika (Kiri Lift)', short: 'Robotika 1', meta: '±6 m • estimasi ±1 menit', icon: 'bot', room: 'robotika', beacon: 'B2', doorX: DOOR_SVG_X.robotika1,
    steps: corridorSteps(DOOR_SVG_X.robotika1, 'B2', 'Pintu 1 Lab Robotika (Kiri Lift)'),
  },
  robotika2: {
    key: 'robotika2', name: 'Pintu 2 Lab Robotika (Kanan Lift)', short: 'Robotika 2', meta: '±6 m • estimasi ±1 menit', icon: 'bot', room: 'robotika', beacon: 'B3', doorX: DOOR_SVG_X.robotika2,
    steps: corridorSteps(DOOR_SVG_X.robotika2, 'B3', 'Pintu 2 Lab Robotika (Kanan Lift)'),
  },
  fisika1: {
    key: 'fisika1', name: 'Lab Fisika 1 (Utara)', short: 'Fisika 1', meta: '±12 m • estimasi ±2 menit', icon: 'flask-conical', room: 'fisika1', beacon: 'B4', doorX: DOOR_SVG_X.fisika1,
    steps: corridorSteps(DOOR_SVG_X.fisika1, 'B4', 'Lab Fisika 1 (Utara)'),
  },
  fisika2: {
    key: 'fisika2', name: 'Lab Fisika 2 (Barat)', short: 'Fisika 2', meta: '±16 m • estimasi ±2 menit', icon: 'flask-conical', room: 'fisika2', beacon: 'B5', doorX: DOOR_SVG_X.fisika2,
    steps: corridorSteps(DOOR_SVG_X.fisika2, 'B5', 'Lab Fisika 2 (Barat)'),
  },
};

export const BEACON_LOC: Record<string, string> = {
  B1: 'Lift Lt. 4',
  B2: 'Pintu 1 Robotika',
  B3: 'Pintu 2 Robotika',
  B4: 'Fisika 1',
  B5: 'Fisika 2',
};

// Info ringkas untuk panel Tur 3D (per pintu)
export interface DoorInfo {
  title: string;
  sub: string;
  icon: string;
  color: string;
  target: string | null;
  desc: string;
}
export const DOORINFO: Record<string, DoorInfo> = {
  fisika2: { title: 'Pintu Lab Fisika 2', sub: 'Barat — paling kiri', icon: 'flask-conical', color: COLORS.orange, target: 'fisika2', desc: 'Pintu masuk Lab Fisika 2 di sisi barat. Akses datar dari koridor (Beacon B5).' },
  fisika1: { title: 'Pintu Lab Fisika 1', sub: 'Utara — kanan Fisika 2', icon: 'flask-conical', color: COLORS.orange, target: 'fisika1', desc: 'Pintu masuk Lab Fisika 1 (Beacon B4). Akses datar dari koridor, bebas tangga.' },
  robotika1: { title: 'Pintu 1 Lab Robotika', sub: 'Kiri Lift', icon: 'bot', color: COLORS.orange, target: 'robotika', desc: 'Pintu 1 Lab Robotika dan Inovasi, di kiri Lift (Beacon B2).' },
  lift: { title: 'Pintu Lift Lt. 4', sub: 'Tengah — titik awal', icon: 'arrow-up-down', color: COLORS.navy, target: null, desc: 'Pintu Lift Lt. 4, tepat di tengah depan koridor. Titik awal navigasi (Beacon B1).' },
  robotika2: { title: 'Pintu 2 Lab Robotika', sub: 'Kanan Lift', icon: 'bot', color: COLORS.orange, target: 'robotika', desc: 'Pintu 2 Lab Robotika dan Inovasi, di kanan Lift (Beacon B3).' },
  tangga: { title: 'Pintu Tangga Timur', sub: 'Timur — bebas beacon, dihindari kursi roda', icon: 'ban', color: COLORS.stairs, target: null, desc: 'Pintu & railing hijau area Tangga di sayap timur. Area ini bebas beacon dan otomatis dihindari pada rute kursi roda.' },
};

export type BlePartId = 'esp32' | 'baterai' | 'tp4056' | 'casing';

export interface TechSpec {
  id: BlePartId;
  icon: string;
  title: string;
  badge: string;
  desc: string;
  detail: string;
  specs: string;
}

export const BLE_PARTS: TechSpec[] = [
  {
    id: 'esp32',
    icon: 'cpu',
    title: 'ESP32 DevKit',
    badge: 'Pemancar BLE',
    desc: 'Mikrokontroler Wi-Fi + BLE yang memancarkan paket sinyal beacon (UUID, Major, Minor) secara berkala.',
    detail: 'Bertugas menyiarkan sinyal Bluetooth Low Energy hemat daya pada 5 titik koridor Lantai 4. Kekuatan sinyal (RSSI) dibaca oleh Web Bluetooth API lalu disaring (RSSI smoothing) untuk mendeteksi zona pintu secara akurat tanpa NFC atau QR.',
    specs: 'BLE 4.2/5 • RSSI Smoothing • 5 Unit (B1–B5)',
  },
  {
    id: 'baterai',
    icon: 'battery-charging',
    title: 'Baterai 18650',
    badge: 'Catu Daya Mandiri',
    desc: 'Baterai Li-Ion isi ulang 3,7 V berkapasitas tinggi untuk operasi portabel tanpa kabel PLN.',
    detail: 'Membuat setiap unit BLE Beacon dapat dipasang langsung di dinding dekat pintu laboratorium atau lift tanpa memerlukan stopkontak dinding maupun penarikan kabel tambahan.',
    specs: 'Li-Ion 3,7 V • Holder Terpasang • Operasi Portabel',
  },
  {
    id: 'tp4056',
    icon: 'plug-zap',
    title: 'Modul TP4056',
    badge: 'Charger & Proteksi',
    desc: 'Modul pengisi daya USB Type-C lengkap dengan proteksi overcharge dan over-discharge.',
    detail: 'Mengatur siklus pengisian daya baterai 18650 dengan aman serta melindungi sel baterai dari korsleting maupun penurunan tegangan berlebih selama pemantauan koridor berlangsung.',
    specs: 'Input Type-C 5 V • Proteksi BMS • LED Indikator',
  },
  {
    id: 'casing',
    icon: 'box',
    title: 'Casing 3D',
    badge: 'Pelindung Dinding',
    desc: 'Casing hasil cetak 3D (PLA) lengkap dengan pelat dudukan dinding dan penutup depan.',
    detail: 'Melindungi rangkaian ESP32, baterai, dan TP4056 dari debu serta benturan ringan di koridor kampus, sekaligus memudahkan pemasangan rapi pada tinggi dinding 2,35 meter.',
    specs: 'Filamen PLA • Wall Mount • Penutup Sekrup',
  },
];
