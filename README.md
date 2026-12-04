# Tuntun — Tur Kampus 3D & Navigasi Inklusif

Aplikasi web responsif (dapat dipasang sebagai PWA) untuk **tur kampus 3D interaktif & navigasi indoor ramah disabilitas** berbasis **BLE Beacon**. Universal untuk berbagai kampus di Indonesia.

Lokasi uji coba aktif: **Universitas Islam Indonesia — Gedung Laboratorium FTI (Gedung Selatan) Lantai 4**.

## Teknologi
- HTML + CSS + JavaScript (tanpa build step), ikon **Lucide**, font Plus Jakarta Sans.
- **Three.js** (WebGL) + OrbitControls untuk kanvas 3D eksterior & interior.
- **Web Speech API** (`id-ID`) untuk Panduan Suara TTS.
- Simulasi **Web Bluetooth** (pembacaan RSSI 5 unit ESP32 BLE Beacon).

## Menjalankan lokal
Buka `index.html` langsung, atau jalankan server statis:

```bash
python -m http.server 8777
```

Lalu buka http://localhost:8777

## Deploy (GitHub Pages)
Situs statis dengan `index.html` di root — siap dipublikasikan lewat **Settings → Pages → Deploy from a branch → main / (root)**.

Situs live: https://zahramaziluna.github.io/tuntuns3d/

## Fitur
- **5 halaman**: Beranda, Tur 3D, Navigasi BLE, Info Ruang, Aksesibilitas.
- **Tur 3D 2 tahap**: eksterior gedung U FTI → interior Lantai 4 (Three.js, label billboard, kontrol putar & zoom, klik ruangan).
- **Navigasi BLE**: peta 2D sinkron dengan interior 3D, 5 kartu RSSI live (dBm), simulasi 4 titik, deteksi kedatangan otomatis (Titik 4 / B4 = -48 dBm).
- **Mode Kontras Tinggi** (hitam #09090B / kuning #FACC15) menyeluruh + pengatur ukuran teks.
- Warna kategori konsisten: Lift #1E3A8A, Ruang/Lab #D97706, Koridor #059669, Toilet #0F766E, Tangga #475569.

## Struktur
```
index.html            kerangka aplikasi
styles.css            desain & tema (light + high-contrast)
app.js                logika: Three.js, BLE, TTS, navigasi
vendor/lucide.js      ikon Lucide (lokal)
vendor/three.min.js   Three.js r128 (lokal)
vendor/OrbitControls.js
```
