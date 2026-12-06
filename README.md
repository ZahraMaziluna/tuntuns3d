# Tuntun — Tur Kampus 3D & Navigasi Inklusif

Aplikasi web (PWA-ready) untuk **tur kampus 3D interaktif & navigasi indoor ramah disabilitas** berbasis **BLE Beacon**. Universal untuk kampus di Indonesia.

Lokasi uji coba aktif: **Universitas Islam Indonesia — Gedung Laboratorium FTI (Gedung Selatan) Lantai 4**.

## Teknologi
- **React + Vite + TypeScript**
- **Three.js** via **@react-three/fiber** + **@react-three/drei** (`Canvas`, `OrbitControls`, `Html`, `useGLTF`, `ContactShadows`)
- **lucide-react** (ikon)
- **Web Speech API** (`id-ID`) untuk Panduan Suara TTS
- Simulasi **Web Bluetooth** (RSSI 5 unit ESP32 BLE Beacon)

## Struktur komponen 3D (`src/components/three/`)
- `CampusCanvas3D.tsx` — `<Canvas>` utama, pencahayaan realistis (ambient + directional + bayangan lembut), OrbitControls 360°, transisi kamera halus, Suspense, deteksi WebGL otomatis + error boundary.
- `ExteriorBuilding3D.tsx` — memuat **model .glb asli** Gedung FTI UII (`src/assets/models/gedung_fti_uii_eksterior.glb`) via `useGLTF`, dinormalisasi otomatis (skala & posisi) oleh `useGlb.ts`.
- `InteriorFloor43D.tsx` — memuat **model .glb asli** interior Lantai 4 (`src/assets/models/interior_lt4_lab_robotika.glb`); dinding semi-transparan, koridor hijau ramah kursi roda, 5 BLE Beacon menyala, blok ruangan hover + klik. Anchor label & ruang diekstrak otomatis dari nama objek di file `.glb`.
- `RoomLabelBillboard.tsx` — label ruangan via `<Html>` drei (billboard, selalu tegak).
- `WebGLFallback.tsx` — fallback gambar 3D gedung + tombol pilih ruangan bila WebGL tidak didukung (tanpa kotak error kosong).

## Halaman
- **Landing Page** (`/`) — perkenalan, hero 2 kolom, fitur, cara kerja, kampus, footer.
- **Login** — tab peran (Pengunjung/Admin), form email & sandi (simulasi), Daftar Akun, Mode Tamu.
- **Aplikasi**: Beranda, Tur 3D (2 tahap: eksterior → interior), Navigasi BLE, Info Ruang, Aksesibilitas.
- **Mode Kontras Tinggi** (#09090B + #FACC15) & **TTS id-ID** aktif di semua halaman.

## Menjalankan lokal
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
npm run preview  # pratinjau hasil build
```

## Deploy (GitHub Pages via Actions)
Situs dibangun oleh Vite. Workflow `.github/workflows/deploy.yml` otomatis build & deploy ke GitHub Pages pada setiap push ke `main`.

Live: https://zahramaziluna.github.io/tuntuns3d/

> Catatan: pada **Settings → Pages → Source** pilih **GitHub Actions** agar workflow ini yang dipakai.

## Mengganti model 3D (.glb)
Cukup timpa file di `public/models/`:
- `interior_lt4_fti_uii_akurat.glb` — denah asli Lantai 4 (6 pintu Barat→Timur).
- `masjid_ulil_albab_uii.glb` — model Masjid Ulil Albab UII (hero Landing).

Model dimuat via `useGLTF` dari `@react-three/drei`; anchor 6 pintu & 5 beacon diekstrak otomatis dari nama objek (`Pintu_1..6`, `BLE_B1..B5`).

Nama objek ruangan (Toilet, Lab Robotika, Ruang 04.05/04.06, Lift, Tangga, Koridor) dan beacon (BLE_Beacon_B1..B5) dibaca otomatis untuk menempatkan label & interaksi — tidak perlu ubah kode.
