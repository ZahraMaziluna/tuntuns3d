# Tuntun — Tur 3D & Navigasi Inklusif

Prototipe antarmuka aplikasi mobile (statis, HTML/CSS/JS) untuk platform tur kampus 3D & navigasi indoor BLE yang inklusif.

Lokasi uji coba: **Universitas Islam Indonesia — Gedung Laboratorium FTI (Gedung Selatan) Lantai 4**.

## Menjalankan secara lokal

Buka `index.html` langsung di browser, atau jalankan server statis:

```bash
python -m http.server 8777
```

Lalu buka http://localhost:8777

## Deploy (GitHub Pages)

Repositori ini berupa situs statis dengan `index.html` di root, sehingga bisa langsung dipublikasikan lewat **GitHub Pages**:

1. Buka **Settings → Pages** pada repositori.
2. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
3. Pilih branch **main** dan folder **/ (root)**, lalu **Save**.
4. Situs akan tersedia di `https://zahramaziluna.github.io/tuntuns3d/`.

## Fitur

- 5 halaman: Akses, Beranda, Tur 3D, Navigasi, Info Lab.
- Mode Kontras Tinggi & Panduan Suara (Web Speech API `id-ID`).
- Denah 3D isometrik interaktif (SVG) dengan kontrol putar & zoom.
- Navigasi indoor BLE dengan RSSI live, simulasi 4 titik, dan deteksi kedatangan otomatis.
- Ikon sepenuhnya dari [Lucide](https://lucide.dev).

## Struktur

```
index.html         # kerangka aplikasi
styles.css         # desain & tema
app.js             # logika interaksi
vendor/lucide.js   # pustaka ikon Lucide (lokal)
```
