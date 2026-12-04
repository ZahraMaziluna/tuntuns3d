/* ============================================================
   TUNTUN — Tur Kampus 3D & Navigasi Inklusif
   Full web app logic (Three.js, Web Bluetooth simulation, TTS)
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const icons = () => window.lucide && window.lucide.createIcons();
  const setIcons = (mount) => window.lucide && window.lucide.createIcons({ nameAttr: 'data-lucide' });

  /* ---------------- STATE ---------------- */
  const state = {
    page: 'beranda',
    highContrast: false,
    tts: true,
    wheelchair: true,
    textSize: 'normal',
    dest: 'robotika',
    room: 'robotika',
    simStep: 1,
    stage: 'exterior',
    btConnected: false,
  };

  /* ---------------- DATA ---------------- */
  const ROOMS = {
    robotika: {
      name: 'Laboratorium Robotika dan Inovasi',
      cat: 'Laboratorium • Sayap Barat • Lt. 4',
      icon: 'bot',
      type: 'lab',
      location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
      head: 'Husein Mubarok, S.T., M.Eng.',
      laboran: 'Bayu Muhammad Aslam, AMd.',
      hours: 'Senin-Jumat, 08.00-16.00 WIB',
      access: 'Jalur datar penuh dari Lift Lt. 4 tanpa tangga, pintu lebar 100 cm.',
      praktikum: ['Fisika 1', 'Fisika 2', 'Robotika', 'Capstone Design'],
      dist: '24 m', time: '±1 menit',
    },
    '0405': {
      name: 'Ruang 04.05 GB',
      cat: 'Ruang Kuliah • Sayap Timur • Lt. 4',
      icon: 'presentation',
      type: 'class',
      location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
      capacity: 50, capacityNote: '25 kursi saat ujian',
      facilities: [
        { icon: 'presentation', label: 'Interactive Flat Panel LG 75"' },
        { icon: 'camera', label: 'Kamera Ultra Wide' },
        { icon: 'armchair', label: 'Meja & Kursi Informa' },
        { icon: 'person-standing', label: 'Ramah Kursi Roda' },
      ],
      dist: '18 m', time: '±1 menit',
    },
    '0406': {
      name: 'Ruang 04.06 GB',
      cat: 'Ruang Kuliah • Sayap Timur • Lt. 4',
      icon: 'presentation',
      type: 'class',
      location: 'Lantai 4 Gedung Lab FTI UII (Gedung Selatan)',
      capacity: 50, capacityNote: '25 kursi saat ujian',
      facilities: [
        { icon: 'presentation', label: 'Interactive Flat Panel LG 75"' },
        { icon: 'camera', label: 'Kamera Ultra Wide' },
        { icon: 'armchair', label: 'Meja & Kursi Informa' },
        { icon: 'person-standing', label: 'Ramah Kursi Roda' },
      ],
      dist: '22 m', time: '±1 menit',
    },
  };

  const DESTS = {
    robotika: {
      name: 'Laboratorium Robotika dan Inovasi', short: 'Lab Robotika', meta: '24 m • estimasi ±1 menit', icon: 'bot', room: 'robotika',
      doorX: 146,
      steps: [
        { x: 64, y: 178, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, hadapkan kursi ke koridor utama.' },
        { x: 110, y: 123, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ±10 meter; permukaan rata tanpa tangga.' },
        { x: 175, y: 123, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Di persimpangan ambil arah ke sayap barat menuju Lab Robotika.' },
        { x: 146, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Laboratorium Robotika dan Inovasi. Pintu lebar 100 cm.' },
      ],
    },
    '0405': {
      name: 'Ruang 04.05 GB', short: 'Ruang 04.05 GB', meta: '18 m • estimasi ±1 menit', icon: 'presentation', room: '0405',
      doorX: 231,
      steps: [
        { x: 64, y: 178, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, hadapkan kursi ke koridor utama (timur).' },
        { x: 110, y: 123, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ke arah timur ±12 meter.' },
        { x: 175, y: 123, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Terus lurus melewati persimpangan barat–timur.' },
        { x: 231, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Ruang 04.05 GB. Tujuan tercapai.' },
      ],
    },
    '0406': {
      name: 'Ruang 04.06 GB', short: 'Ruang 04.06 GB', meta: '22 m • estimasi ±1 menit', icon: 'presentation', room: '0406',
      doorX: 303,
      steps: [
        { x: 64, y: 178, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, hadapkan kursi ke koridor utama (timur).' },
        { x: 110, y: 123, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ke arah timur ±15 meter.' },
        { x: 175, y: 123, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Terus lurus melewati persimpangan barat–timur.' },
        { x: 303, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Ruang 04.06 GB. Tujuan tercapai.' },
      ],
    },
  };

  const TURINFO = {
    lift: { title: 'Lift Utama Lt. 4', sub: 'Penghubung aksesibel', icon: 'arrow-up-down', tile: 'tile-indigo', target: 'navigasi',
      desc: 'Lift aksesibel menghubungkan lantai dasar ke Lt. 4. Dilengkapi tombol braille & suara serta pintu lebar untuk kursi roda.' },
    toilet: { title: 'Toilet Aksesibel', sub: 'Sayap Barat Laut', icon: 'bath', tile: 'tile-teal', target: null,
      desc: 'Toilet ramah disabilitas dengan pegangan tangan, pintu lebar, lantai anti-slip, dan jalur datar dari koridor.' },
    robotika: { title: 'Laboratorium Robotika dan Inovasi', sub: 'Sayap Barat', icon: 'bot', tile: 'tile-orange', target: 'robotika',
      desc: 'Laboratorium riset robotika dengan jalur datar penuh dari lift, pintu lebar 100 cm, dan area praktikum lapang.' },
    '0405': { title: 'Ruang 04.05 GB', sub: 'Sayap Timur', icon: 'presentation', tile: 'tile-orange', target: '0405',
      desc: 'Ruang kuliah 50 kursi dengan Interactive Flat Panel LG 75" dan kamera ultra wide. Akses datar dari koridor.' },
    '0406': { title: 'Ruang 04.06 GB', sub: 'Sayap Timur', icon: 'presentation', tile: 'tile-orange', target: '0406',
      desc: 'Ruang kuliah 50 kursi dengan Interactive Flat Panel LG 75" dan kamera ultra wide. Akses datar dari koridor.' },
    tangga: { title: 'Tangga (Dihindari)', sub: 'Sayap Timur', icon: 'ban', tile: 'tile-orange', target: 'navigasi',
      desc: 'Tangga tidak direkomendasikan untuk pengguna kursi roda. Gunakan lift dan koridor datar untuk rute aman.' },
  };

  /* ---------------- TTS ---------------- */
  let cachedVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = window.speechSynthesis.getVoices();
    if (!vs || !vs.length) return null;
    cachedVoice = vs.find(v => /^id/i.test(v.lang)) || vs.find(v => /indones/i.test(v.name)) || null;
    return cachedVoice;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => pickVoice();
    pickVoice();
  }
  function speak(text, opts = {}) {
    if (!('speechSynthesis' in window)) { toast('Browser tidak mendukung suara TTS', 'volume-x'); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID'; u.rate = opts.rate || 1; u.pitch = 1;
      const v = cachedVoice || pickVoice(); if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function announce(text) { if (state.tts) speak(text); }

  /* ---------------- TOAST ---------------- */
  let toastTimer;
  function toast(msg, iconName = 'check') {
    const el = $('#toast');
    el.innerHTML = `<i data-lucide="${iconName}"></i><span>${msg}</span>`;
    icons(); el.hidden = false;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.hidden = true, 260); }, 2400);
  }

  /* ---------------- NAVIGATION ---------------- */
  function goPage(name, opts = {}) {
    state.page = name;
    $$('.page').forEach(p => p.classList.toggle('active', p.dataset.page === name));
    $$('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.nav === name));
    $$('.mnav-btn').forEach(b => b.classList.toggle('active', b.dataset.nav === name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'tur') { ensureThree(); setTimeout(resizeThree, 60); }
    if (name === 'navigasi') { buildNavMap(); }
    if (!opts.silent) {
      const lines = {
        beranda: 'Beranda Tuntun. Lokasi aktif Universitas Islam Indonesia, Gedung Laboratorium FTI lantai empat.',
        tur: 'Tur Kampus tiga dimensi. Menampilkan tampak luar Gedung F T I U I I.',
        navigasi: 'Navigasi indoor B L E menuju ' + DESTS[state.dest].name + '.',
        info: 'Info ruang ' + ROOMS[state.room].name + '.',
        akses: 'Pengaturan aksesibilitas Tuntun.',
      };
      announce(lines[name] || '');
    }
  }

  /* ---------------- THEME / TOGGLES ---------------- */
  function syncToggles() {
    $$('[data-toggle="highContrast"]').forEach(b => b.setAttribute('aria-checked', String(state.highContrast)));
    $$('[data-toggle="tts"]').forEach(b => b.setAttribute('aria-checked', String(state.tts)));
    $$('[data-toggle="wheelchair"]').forEach(b => b.setAttribute('aria-checked', String(state.wheelchair)));
    const cn = $('#btnContrastNav'); if (cn) cn.setAttribute('aria-pressed', String(state.highContrast));
    const tn = $('#btnTtsNav'); if (tn) tn.setAttribute('aria-pressed', String(state.tts));
  }
  function applyTheme() { document.documentElement.setAttribute('data-theme', state.highContrast ? 'high' : 'light'); syncToggles(); updatePreview(); }
  function applyTextSize() { document.documentElement.setAttribute('data-size', state.textSize === 'large' ? 'large' : 'normal'); }
  function toggleContrast(force) {
    state.highContrast = (typeof force === 'boolean') ? force : !state.highContrast;
    applyTheme();
    toast(state.highContrast ? 'Mode Kontras Tinggi aktif' : 'Mode Kontras Tinggi nonaktif', 'contrast');
  }
  function toggleTts(force) {
    state.tts = (typeof force === 'boolean') ? force : !state.tts;
    syncToggles(); updatePreview();
    if (!state.tts) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    toast(state.tts ? 'Panduan Suara aktif' : 'Panduan Suara nonaktif', 'volume-2');
  }

  function updatePreview() {
    const badges = $('#previewModeBadges'); const txt = $('#previewText');
    if (!badges) return;
    const chip = (on, icon, label) => `<span class="status-badge ${on ? 'sb-on' : 'sb-off'}"><i data-lucide="${icon}"></i>${label}</span>`;
    badges.innerHTML = [
      chip(state.highContrast, 'contrast', state.highContrast ? 'Kontras Tinggi' : 'Standar'),
      chip(state.tts, 'volume-2', state.tts ? 'Suara Aktif' : 'Suara Mati'),
      chip(state.wheelchair, 'person-standing', state.wheelchair ? 'Rute Kursi Roda' : 'Rute Umum'),
      chip(state.textSize === 'large', 'type', state.textSize === 'large' ? 'Teks Besar' : 'Teks Normal'),
    ].join('');
    if (txt) txt.textContent = state.highContrast
      ? '“Mode Kontras Tinggi aktif: latar hitam dan teks kuning memudahkan pembacaan bagi pengguna low-vision.”'
      : '“Selamat datang di Tuntun. Aplikasi siap menuntun Anda menuju Laboratorium Robotika dan Inovasi Lantai 4 dengan rute ramah kursi roda.”';
    icons();
  }

  /* ---------------- DROPDOWNS ---------------- */
  function closeMenus() { $$('.dropdown-menu').forEach(m => m.classList.remove('open')); $$('.dropdown').forEach(d => d.setAttribute('aria-expanded', 'false')); }
  function wireDropdown(btnSel, menuSel) {
    const btn = $(btnSel), menu = $(menuSel); if (!btn || !menu) return;
    btn.addEventListener('click', (e) => { e.stopPropagation(); const open = menu.classList.contains('open'); closeMenus(); if (!open) { menu.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); } });
  }

  /* ---------------- BERANDA ---------------- */
  function initBeranda() {
    wireDropdown('#campusDropdown', '#campusMenu');
    $$('#campusMenu .dd-item').forEach(it => it.addEventListener('click', (e) => {
      e.stopPropagation();
      if (it.hasAttribute('disabled')) { toast(it.querySelector('span').textContent.trim() + ' — segera hadir', 'clock'); return; }
      closeMenus(); toast('Kampus aktif: UII Gedung Lab FTI', 'landmark');
    }));
    const read = $('#btnReadSummary');
    if (read) read.addEventListener('click', () => {
      speak('Ringkasan Beranda. Lokasi aktif Universitas Islam Indonesia, Gedung Laboratorium FTI, Jalan Kaliurang kilometer 14 koma 5, Sleman, Yogyakarta. Buka Senin sampai Jumat, pukul 08.00 sampai 16.00 WIB. Akses kursi roda tersedia. Tersedia dua mode: Tur Kampus tiga dimensi untuk jarak jauh, dan Navigasi Indoor B L E saat Anda di lokasi.');
      toast('Membacakan ringkasan halaman', 'volume-2');
    });
    $$('[data-quick-room]').forEach(b => b.addEventListener('click', () => { selectRoom(b.dataset.quickRoom); goPage('info'); announce('Menampilkan informasi ' + ROOMS[b.dataset.quickRoom].name); }));
  }

  /* ============================================================
     THREE.JS — TUR 3D
     ============================================================ */
  let THREE_OK = !!(window.THREE);
  let renderer, scene, camera, controls, extGroup, intGroup, clock;
  let threeInited = false, hostEl, labelsHost;
  let curLabels = [];       // {el, pos}
  let allLabels = { exterior: [], interior: [] };
  let intPickables = [];
  let animId = null;

  function ensureThree() {
    if (threeInited || !THREE_OK) return;
    hostEl = $('#threeCanvas'); labelsHost = $('#canvasLabels');
    if (!hostEl) return;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { THREE_OK = false; $('#canvasLoading').innerHTML = 'WebGL tidak tersedia di perangkat ini.'; return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.NoToneMapping;
    hostEl.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 4000);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.08;
    controls.minDistance = 18; controls.maxDistance = 260;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.target.set(0, 6, 0);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x9aa7b8, 0.62); scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 0.55); dir.position.set(52, 96, 46); scene.add(dir);
    const dir2 = new THREE.DirectionalLight(0xdfe8f7, 0.22); dir2.position.set(-60, 50, -40); scene.add(dir2);
    scene.add(new THREE.AmbientLight(0xffffff, 0.12));

    extGroup = new THREE.Group();
    intGroup = new THREE.Group();
    scene.add(extGroup); scene.add(intGroup);

    buildExterior();
    buildInterior();

    clock = new THREE.Clock();
    threeInited = true;
    resizeThree();
    showStage('exterior');
    glow();

    window.addEventListener('resize', resizeThree);
    renderer.domElement.addEventListener('click', onCanvasClick);
    const ld = $('#canvasLoading'); if (ld) ld.style.display = 'none';
  }

  function glow() {
    animId = requestAnimationFrame(glow);
    if (controls) controls.update();
    if (renderer && state.page === 'tur') {
      updateLabels();
      renderer.render(scene, camera);
    }
  }
  function resizeThree() {
    if (!renderer || !hostEl) return;
    const w = hostEl.clientWidth || 640, h = hostEl.clientHeight || 420;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  /* ---------- textures ---------- */
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function facadeTexture(cols, rows) {
    const S = 256, c = document.createElement('canvas'); c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f3f6fb'; ctx.fillRect(0, 0, S, S);
    const mx = 16, my = 16, gx = 12, gy = 12;
    const cw = (S - mx * 2 - gx * (cols - 1)) / cols;
    const ch = (S - my * 2 - gy * (rows - 1)) / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = mx + k * (cw + gx), y = my + r * (ch + gy);
      ctx.fillStyle = '#c7dcf7'; roundRect(ctx, x, y, cw, ch, 3); ctx.fill();
      ctx.strokeStyle = '#a3c1e6'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x + 2, y + 2, Math.max(2, cw * 0.28), ch - 4);
    }
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; return tex;
  }
  function signTexture(text) {
    const w = 640, h = 120, c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1E3A8A'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, w, 10); ctx.fillRect(0, h - 10, w, 10);
    ctx.fillStyle = '#FACC15'; ctx.font = '800 40px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2);
    const tex = new THREE.CanvasTexture(c); return tex;
  }
  function flagTexture() {
    const w = 128, h = 84, c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d');
    ctx.fillStyle = '#DC2626'; ctx.fillRect(0, 0, w, h / 2); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, h / 2, w, h / 2);
    return new THREE.CanvasTexture(c);
  }

  /* ---------- exterior ---------- */
  function addBlock(group, o) {
    const g = new THREE.Group();
    const tex = facadeTexture(o.cols, o.rows);
    const wall = new THREE.MeshLambertMaterial({ color: o.wall || 0xffffff, map: tex });
    const plain = new THREE.MeshLambertMaterial({ color: o.wall || 0xf3f6fb });
    const mats = [wall, wall, plain, plain, wall, wall]; // px,nx,py,ny,pz,nz
    const box = new THREE.Mesh(new THREE.BoxGeometry(o.w, o.h, o.d), mats);
    box.position.set(o.x, o.h / 2, o.z); g.add(box);
    // eave slab
    const slab = new THREE.Mesh(new THREE.BoxGeometry(o.w + 2.0, 0.9, o.d + 2.0), new THREE.MeshLambertMaterial({ color: 0x7c4a25 }));
    slab.position.set(o.x, o.h + 0.45, o.z); g.add(slab);
    // hip roof sized to footprint (4-sided cone rotated 45°, scaled per-axis)
    const roofH = o.roofH || 3.2;
    const roofGeo = new THREE.ConeGeometry(1, 1, 4, 1); roofGeo.rotateY(Math.PI / 4);
    const pyr = new THREE.Mesh(roofGeo, new THREE.MeshLambertMaterial({ color: 0x8a4b1f }));
    pyr.scale.set((o.w / 2 * 1.08) / 0.7071, roofH, (o.d / 2 * 1.08) / 0.7071);
    pyr.position.set(o.x, o.h + 0.9 + roofH / 2, o.z); g.add(pyr);
    group.add(g);
  }
  function buildExterior() {
    const floorH = 3.1, H = floorH * 4;
    // ground grass
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(150, 130), new THREE.MeshLambertMaterial({ color: 0x7fb079 }));
    grass.rotation.x = -Math.PI / 2; grass.position.y = 0; extGroup.add(grass);
    // plaza
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(24, 40), new THREE.MeshLambertMaterial({ color: 0xd2dae6 }));
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.02, 20); extGroup.add(plaza);

    // U-shaped: back wing + left + right wings
    addBlock(extGroup, { x: 0, z: -18, w: 60, d: 12, h: H, cols: 10, rows: 4, roofH: 4 });
    addBlock(extGroup, { x: -24, z: 2, w: 12, d: 28, h: H, cols: 3, rows: 4, roofH: 4 });
    addBlock(extGroup, { x: 24, z: 2, w: 12, d: 28, h: H, cols: 3, rows: 4, roofH: 4 });

    // entrance canopy (center front of back wing)
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(20, 0.9, 9), new THREE.MeshLambertMaterial({ color: 0x1E3A8A }));
    canopy.position.set(0, 6.4, -9.5); extGroup.add(canopy);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.7, 9.4), new THREE.MeshLambertMaterial({ color: 0xFACC15 }));
    trim.position.set(0, 5.9, -9.5); extGroup.add(trim);
    // pillars
    [-8.5, 8.5].forEach(px => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6, 1.1), new THREE.MeshLambertMaterial({ color: 0x1E3A8A }));
      pil.position.set(px, 3, -5.6); extGroup.add(pil);
    });
    // sign on canopy front
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(17, 3.2), new THREE.MeshBasicMaterial({ map: signTexture('FAKULTAS TEKNOLOGI INDUSTRI') }));
    sign.position.set(0, 4.2, -4.98); extGroup.add(sign);

    // flag pole + flag at plaza
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 20, 10), new THREE.MeshLambertMaterial({ color: 0xb8c2cf }));
    pole.position.set(0, 10, 15); extGroup.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.6), new THREE.MeshBasicMaterial({ map: flagTexture(), side: THREE.DoubleSide }));
    flag.position.set(3.7, 17.4, 15); extGroup.add(flag);
    // small trees
    [[-46, 30], [46, 30], [-52, -6], [52, -6], [-38, 44], [38, 44]].forEach(([x, z]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 5, 8), new THREE.MeshLambertMaterial({ color: 0x8a5a2b }));
      trunk.position.set(x, 2.5, z); extGroup.add(trunk);
      const leaves = new THREE.Mesh(new THREE.SphereGeometry(4, 14, 12), new THREE.MeshLambertMaterial({ color: 0x4e9a51 }));
      leaves.position.set(x, 7.5, z); extGroup.add(leaves);
    });
    // walkway from plaza to entrance
    const walk = new THREE.Mesh(new THREE.BoxGeometry(9, 0.2, 22), new THREE.MeshLambertMaterial({ color: 0xe8edf3 }));
    walk.position.set(0, 0.08, 8); extGroup.add(walk);

    // camera focus (building + plaza) so framing ignores spread-out trees
    state.extFocus = { x: 0, y: 11, z: -1, r: 48 };
  }

  /* ---------- interior ---------- */
  const IN = {
    toilet:   { x0: -32, x1: -21, z0: -22, z1: -8, c: 0x0F766E, name: 'Toilet Aksesibel', key: null },
    robotika: { x0: -21, x1: -1,  z0: -22, z1: -8, c: 0xD97706, name: 'Lab Robotika', key: 'robotika' },
    '0405':   { x0: -1,  x1: 14,  z0: -22, z1: -8, c: 0xD97706, name: 'Ruang 04.05 GB', key: '0405' },
    '0406':   { x0: 14,  x1: 32,  z0: -22, z1: -8, c: 0xD97706, name: 'Ruang 04.06 GB', key: '0406' },
  };
  function padColor(key) { return key ? 0xD97706 : 0x0F766E; }
  function buildInterior() {
    // floor base
    const base = new THREE.Mesh(new THREE.BoxGeometry(66, 1, 46), new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
    base.position.set(0, -0.5, 0); intGroup.add(base);

    function pad(x0, x1, z0, z1, color, key, tall) {
      const w = x1 - x0, d = z1 - z0, h = tall ? 3 : 0.5;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, h, d - 0.6), new THREE.MeshLambertMaterial({ color }));
      m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
      m.userData.roomKey = key; intGroup.add(m);
      if (key) intPickables.push(m);
      return m;
    }
    // rooms
    pad(-32, -21, -22, -8, 0x0F766E, null, false);
    pad(-21, -1, -22, -8, 0xD97706, 'robotika', false);
    pad(-1, 14, -22, -8, 0xD97706, '0405', false);
    pad(14, 32, -22, -8, 0xD97706, '0406', false);
    // corridor
    pad(-32, 32, -8, 6, 0x059669, null, false);
    // lift (taller enclosed)
    pad(-32, -16, 6, 22, 0x1E3A8A, null, true);
    // stairs (taller)
    const stairBase = pad(16, 32, 6, 22, 0x475569, null, false);
    for (let i = 0; i < 5; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(14, 0.6, 2.6), new THREE.MeshLambertMaterial({ color: 0x64748b }));
      st.position.set(24, 0.3 + i * 0.6, 8 + i * 2.4); intGroup.add(st);
    }

    // perimeter low walls (back + sides) with subtle window look
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xe6ecf3 });
    const bWall = new THREE.Mesh(new THREE.BoxGeometry(66, 2.6, 0.6), wallMat); bWall.position.set(0, 1.3, -22); intGroup.add(bWall);
    const lWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.6, 46), wallMat); lWall.position.set(-32, 1.3, 0); intGroup.add(lWall);
    const rWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.6, 46), wallMat); rWall.position.set(32, 1.3, 0); intGroup.add(rWall);
    // partitions between back rooms
    [-21, -1, 14].forEach(px => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2, 14), wallMat); p.position.set(px, 1, -15); intGroup.add(p); });

    // lift doors accent
    const doors = new THREE.Mesh(new THREE.BoxGeometry(6, 2.6, 0.3), new THREE.MeshLambertMaterial({ color: 0x93c5fd }));
    doors.position.set(-24, 1.3, 21.85); intGroup.add(doors);

    // route (emerald) on floor
    const routeColor = 0x10b981;
    function seg(x1, z1, x2, z2) {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, len), new THREE.MeshBasicMaterial({ color: routeColor }));
      m.position.set((x1 + x2) / 2, 0.62, (z1 + z2) / 2);
      m.rotation.y = Math.atan2(dx, dz); intGroup.add(m);
    }
    seg(-24, 8, -24, -1); seg(-24, -1, -11, -1); seg(-11, -1, -11, -8);

    // beacons B1..B5 small posts
    const bpos = [[-24, 8], [-18, -1], [0, -1], [-11, -8], [-11, -17]];
    bpos.forEach((p, i) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.2, 10), new THREE.MeshLambertMaterial({ color: 0x0f766e }));
      post.position.set(p[0], 1.1, p[1]); intGroup.add(post);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 12), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
      orb.position.set(p[0], 2.5, p[1]); orb.name = 'beacon' + (i + 1); intGroup.add(orb);
    });

    // interior labels
    const L = [
      { pos: [-26.5, 2.6, -15], text: 'Toilet', dot: '#0F766E', room: null },
      { pos: [-11, 4.6, -15], text: 'Lab Robotika', dot: '#D97706', room: 'robotika' },
      { pos: [6.5, 2.6, -15], text: '04.05 GB', dot: '#D97706', room: '0405' },
      { pos: [23, 4.6, -15], text: '04.06 GB', dot: '#D97706', room: '0406' },
      { pos: [0, 2.6, -1], text: 'Koridor Datar', dot: '#059669', room: null },
      { pos: [-24, 4.6, 14], text: 'Lift Lt. 4', dot: '#1E3A8A', room: null },
      { pos: [24, 2.6, 14], text: 'Tangga', dot: '#475569', room: null },
    ];
    allLabels.interior = L.map(l => makeLabel(l.text, l.pos, l.dot, l.room));
    allLabels.exterior = [];
  }

  function makeLabel(text, posArr, dotColor, room) {
    const el = document.createElement('div');
    el.className = 'lbl3d';
    if (room) el.setAttribute('data-room-lbl', room);
    el.innerHTML = `<span class="dot" style="background:${dotColor}"></span>${text}`;
    if (room) el.addEventListener('click', () => openTurDetail(room));
    labelsHost.appendChild(el);
    return { el, pos: new THREE.Vector3(posArr[0], posArr[1], posArr[2]) };
  }

  function setLabels(list) {
    // hide all
    $$('.lbl3d').forEach(e => e.style.display = 'none');
    curLabels = list;
    list.forEach(L => L.el.style.display = 'block');
  }
  function updateLabels() {
    if (!renderer || !curLabels.length) return;
    const w = hostEl.clientWidth, h = hostEl.clientHeight;
    curLabels.forEach(L => {
      const v = L.pos.clone().project(camera);
      if (v.z > 1) { L.el.style.display = 'none'; return; }
      L.el.style.display = 'block';
      L.el.style.left = ((v.x * 0.5 + 0.5) * w) + 'px';
      L.el.style.top = ((-v.y * 0.5 + 0.5) * h) + 'px';
    });
  }

  const CAM = {
    exterior: { pos: [74, 62, 84], target: [0, 8, -4] },
    interior: { pos: [4, 60, 50], target: [0, 0, -2] },
  };
  const CAM_DIR = { exterior: [0.46, 0.36, 0.81], interior: [0.08, 0.86, 0.62] };
  function fitCam(stage) {
    let c, r;
    if (stage === 'exterior' && state.extFocus) {
      const f = state.extFocus;
      c = new THREE.Vector3(f.x, f.y, f.z); r = f.r;
    } else {
      const grp = stage === 'exterior' ? extGroup : intGroup;
      const box = new THREE.Box3().setFromObject(grp);
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      c = sphere.center.clone(); r = sphere.radius || 50;
    }
    controls.target.set(c.x, c.y, c.z);
    let d = CAM_DIR[stage];
    const len = Math.hypot(d[0], d[1], d[2]);
    d = [d[0] / len, d[1] / len, d[2] / len];
    const fov = camera.fov * Math.PI / 180;
    const aspect = camera.aspect || 1;
    const distV = r / Math.tan(fov / 2);
    const hfov = 2 * Math.atan(Math.tan(fov / 2) * aspect);
    const distH = r / Math.tan(hfov / 2);
    const dist = Math.max(distV, distH) * (stage === 'exterior' ? 1.06 : 1.14);
    camera.position.set(c.x + d[0] * dist, c.y + d[1] * dist, c.z + d[2] * dist);
    controls.minDistance = r * 0.5; controls.maxDistance = r * 5;
    controls.update();
  }
  function showStage(stage) {
    state.stage = stage;
    if (!threeInited) return;
    const ext = stage === 'exterior';
    extGroup.visible = ext; intGroup.visible = !ext;
    fitCam(stage);
    setLabels(ext ? allLabels.exterior : allLabels.interior);
    // UI
    const badge = $('#stageBadge');
    badge.innerHTML = ext ? '<i data-lucide="building-2"></i> Tampak Luar Gedung' : '<i data-lucide="layout-grid"></i> Interior Lantai 4';
    const cta = $('#stageCta');
    cta.innerHTML = ext
      ? '<i data-lucide="door-open"></i><span>Masuk ke Dalam Gedung (Lantai 4)</span><i data-lucide="arrow-right"></i>'
      : '<i data-lucide="arrow-left"></i><span>Lihat Tampak Luar Gedung</span>';
    $('#panelExterior').hidden = !ext;
    $('#panelInterior').hidden = ext;
    icons();
    announce(ext ? 'Tampak luar Gedung F T I U I I. Tekan masuk ke dalam gedung untuk melihat interior lantai empat.' : 'Interior Lantai 4. Koridor datar ramah kursi roda di tengah, ruang dan laboratorium di sisi atas, lift dan tangga di sisi bawah.');
  }

  function rotateCam(deg) {
    const off = camera.position.clone().sub(controls.target);
    const a = deg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    const x = off.x * cos - off.z * sin, z = off.x * sin + off.z * cos;
    camera.position.set(controls.target.x + x, camera.position.y, controls.target.z + z);
    controls.update();
  }
  function resetCam() {
    fitCam(state.stage);
  }

  const raycaster = () => new THREE.Raycaster();
  function onCanvasClick(e) {
    if (state.stage !== 'interior' || !intPickables.length) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const p = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const rc = raycaster(); rc.setFromCamera(p, camera);
    const hit = rc.intersectObjects(intPickables, false)[0];
    if (hit && hit.object.userData.roomKey) openTurDetail(hit.object.userData.roomKey);
  }

  function openTurDetail(key) {
    const info = TURINFO[key]; if (!info) return;
    const box = $('#turDetail'); box.hidden = false;
    $('#tdIcon').className = 'tile ' + info.tile;
    $('#tdIcon').innerHTML = `<i data-lucide="${info.icon}"></i>`;
    $('#tdTitle').textContent = info.title;
    $('#tdSub').textContent = info.sub;
    $('#tdDesc').textContent = info.desc;
    const more = $('#tdMore');
    more.dataset.target = info.target || '';
    more.style.display = info.target ? '' : 'none';
    icons();
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    announce(info.title + '. ' + info.desc);
  }

  function initTur() {
    $('#stageCta').addEventListener('click', () => { ensureThree(); showStage(state.stage === 'exterior' ? 'interior' : 'exterior'); });
    $('#rotLeft').addEventListener('click', () => { ensureThree(); rotateCam(-30); });
    $('#rotRight').addEventListener('click', () => { ensureThree(); rotateCam(30); });
    $('#resetCam').addEventListener('click', () => { ensureThree(); resetCam(); });
    $$('#pinGrid [data-pin]').forEach(b => b.addEventListener('click', () => { ensureThree(); if (state.stage !== 'interior') showStage('interior'); openTurDetail(b.dataset.pin); }));
    $('#tdMore').addEventListener('click', () => {
      const t = $('#tdMore').dataset.target;
      if (ROOMS[t]) { selectRoom(t); goPage('info'); }
      else if (t === 'navigasi') { goPage('navigasi'); }
    });
  }

  /* ============================================================
     NAVIGASI BLE (2D map + RSSI + simulation)
     ============================================================ */
  const BEACON_LOC = { B1: 'Lift', B2: 'Koridor', B3: 'Simpang', B4: 'Pintu Lab', B5: 'Dalam Lab' };

  function buildNavMap() {
    const d = DESTS[state.dest];
    const doorX = d.doorX;
    const routeMap = {
      robotika: `M64,190 L64,123 L146,123 L146,92`,
      '0405': `M64,190 L64,123 L231,123 L231,92`,
      '0406': `M64,190 L64,123 L303,123 L303,92`,
    };
    const step = d.steps[state.simStep - 1];
    const beacons = [
      { id: 'B1', x: 92, y: 178 }, { id: 'B2', x: 110, y: 123 }, { id: 'B3', x: 168, y: 123 },
      { id: 'B4', x: doorX, y: 98 }, { id: 'B5', x: doorX, y: 80 },
    ];
    const bevEls = beacons.map(b => `<g class="nm-beacon${step.beacon === b.id ? ' hot' : ''}" data-b="${b.id}"><circle cx="${b.x}" cy="${b.y}" r="7.5"></circle><text x="${b.x}" y="${b.y + 3}" text-anchor="middle">${b.id}</text></g>`).join('');
    const u = step;

    $('#navMap').innerHTML = `
      <!-- outer -->
      <rect x="14" y="14" width="332" height="240" rx="14" fill="none" stroke="#e2e8f0" stroke-width="1.5" opacity="0.7"/>
      <!-- back row -->
      <rect x="24" y="26" width="72" height="66" rx="8" class="nm-teal"></rect>
      <text x="60" y="55" text-anchor="middle" class="nm-teal-label">Toilet</text>
      <text x="60" y="68" text-anchor="middle" class="nm-teal-label">Aksesibel</text>
      <rect x="100" y="26" width="92" height="66" rx="8" class="nm-room-orange"></rect>
      <text x="146" y="50" text-anchor="middle" class="nm-room-label">Lab Robotika</text>
      <text x="146" y="63" text-anchor="middle" class="nm-room-label">dan Inovasi</text>
      <rect x="196" y="26" width="70" height="66" rx="8" class="nm-room-orange"></rect>
      <text x="231" y="50" text-anchor="middle" class="nm-room-label">Ruang</text>
      <text x="231" y="63" text-anchor="middle" class="nm-room-label">04.05 GB</text>
      <rect x="270" y="26" width="66" height="66" rx="8" class="nm-room-orange"></rect>
      <text x="303" y="50" text-anchor="middle" class="nm-room-label">Ruang</text>
      <text x="303" y="63" text-anchor="middle" class="nm-room-label">04.06 GB</text>
      <!-- corridor -->
      <rect x="24" y="100" width="312" height="46" rx="10" class="nm-corridor"></rect>
      <text x="30" y="141" class="nm-corridor-label">Koridor Datar Ramah Kursi Roda</text>
      <!-- front row -->
      <rect x="24" y="156" width="80" height="82" rx="8" class="nm-lift"></rect>
      <text x="60" y="200" text-anchor="middle" class="nm-lift-label">Lift</text>
      <text x="60" y="213" text-anchor="middle" class="nm-lift-label">Lt. 4</text>
      <rect x="256" y="156" width="80" height="82" rx="8" class="nm-stairs"></rect>
      <g transform="translate(296,184)"><circle r="10" fill="#475569" opacity="0.14"></circle><circle r="7" fill="none" stroke="#475569" stroke-width="2"></circle><line x1="-4.5" y1="4.5" x2="4.5" y2="-4.5" stroke="#475569" stroke-width="2"></line></g>
      <text x="296" y="218" text-anchor="middle" class="nm-stairs-label">Tangga (Dihindari)</text>
      <!-- route -->
      <path class="nm-route" d="${routeMap[state.dest]}" fill="none"></path>
      ${bevEls}
      <circle class="nm-user-pulse" cx="${u.x}" cy="${u.y}" r="9"></circle>
      <circle class="nm-user" cx="${u.x}" cy="${u.y}" r="9"></circle>
    `;
  }

  function buildRssiGrid() {
    const grid = $('#rssiGrid');
    grid.innerHTML = ['B1', 'B2', 'B3', 'B4', 'B5'].map(b => `
      <div class="rssi-card" data-rssi="${b}">
        <div class="rssi-top">
          <div class="rssi-name">${b}<small>${BEACON_LOC[b]}</small></div>
          <div class="rssi-val">-70 dBm</div>
        </div>
        <div class="rssi-bars"><span></span><span></span><span></span><span></span></div>
      </div>`).join('');
  }

  function setSimStep(s, opts = {}) {
    const d = DESTS[state.dest];
    state.simStep = Math.min(4, Math.max(1, s));
    const info = d.steps[state.simStep - 1];
    $('#nbKicker').textContent = info.kicker;
    $('#nbInstruction').textContent = info.banner;
    $$('.sim-step').forEach(el => { const n = +el.dataset.step; el.classList.toggle('active', n === state.simStep); el.classList.toggle('done', n < state.simStep); });
    buildNavMap();
    setRssiActive(info.beacon);
    if (!opts.silent) announce(info.banner);
    if (state.simStep === 4) setTimeout(openArrival, 380);
  }

  function setRssiActive(beacon) {
    $$('.rssi-card').forEach(card => {
      const b = card.dataset.rssi, val = card.querySelector('.rssi-val');
      if (b === beacon) { card.classList.add('hot'); val.textContent = '-48 dBm'; }
      else card.classList.remove('hot');
    });
  }

  function setDest(key, opts = {}) {
    if (!DESTS[key]) return;
    state.dest = key; const d = DESTS[key];
    $('#destTitle').textContent = d.name;
    $('#destSub').textContent = d.meta;
    $$('#destMenu .dd-item').forEach(it => it.classList.toggle('active', it.dataset.dest === key));
    const flag = $('#destDropdown .dd-flag'); if (flag) flag.innerHTML = `<i data-lucide="${d.icon}"></i>`;
    state.simStep = 1; icons();
    buildNavMap(); setSimStep(1, { silent: true });
    if (!opts.silent) announce('Tujuan dipilih: ' + d.name + '. ' + d.steps[0].banner);
  }

  function initNavigasi() {
    buildRssiGrid();
    wireDropdown('#destDropdown', '#destMenu');
    $$('#destMenu .dd-item').forEach(it => it.addEventListener('click', (e) => { e.stopPropagation(); closeMenus(); setDest(it.dataset.dest); }));
    $('#nbSpeak').addEventListener('click', () => { speak(DESTS[state.dest].steps[state.simStep - 1].banner); toast('Membacakan instruksi arah', 'volume-2'); });
    $$('.sim-step').forEach(el => el.addEventListener('click', () => setSimStep(+el.dataset.step)));
    $('#btnConnect').addEventListener('click', connectBT);
    setDest('robotika', { silent: true });
  }

  function connectBT() {
    const btn = $('#btnConnect'), st = $('#btStatus'), stt = $('#btStatusText');
    if (state.btConnected) { toast('Web Bluetooth sudah tersambung', 'bluetooth-connected'); return; }
    btn.innerHTML = '<i data-lucide="radar"></i><span>Menghubungkan…</span>'; icons();
    setTimeout(() => {
      state.btConnected = true;
      st.classList.add('on'); stt.textContent = 'Tersambung • 5 beacon aktif';
      btn.innerHTML = '<i data-lucide="bluetooth-connected"></i><span>Web Bluetooth Tersambung</span>'; icons();
      toast('Web Bluetooth tersambung (simulasi) — 5 beacon terdeteksi', 'bluetooth-connected');
      speak('Web Bluetooth tersambung. Lima beacon E S P tiga dua terdeteksi. Navigasi siap digunakan.');
    }, 1000);
  }

  function startRssi() {
    const ranges = { B1: [-52, -48], B2: [-58, -53], B3: [-66, -60], B4: [-72, -66], B5: [-80, -74] };
    setInterval(() => {
      const active = DESTS[state.dest].steps[state.simStep - 1].beacon;
      $$('.rssi-card').forEach(card => {
        const b = card.dataset.rssi, val = card.querySelector('.rssi-val');
        if (b === active) { card.classList.add('hot'); val.textContent = '-48 dBm'; return; }
        card.classList.remove('hot');
        const [lo, hi] = ranges[b];
        val.textContent = Math.round(lo + Math.random() * (hi - lo)) + ' dBm';
      });
    }, 1400);
  }

  /* ---------------- ARRIVAL MODAL ---------------- */
  function openArrival() {
    const d = DESTS[state.dest], room = ROOMS[d.room];
    $('#arrivalSub').textContent = `${room.name} • B4 -48 dBm`;
    $('#arrivalRoomName').textContent = room.name;
    const ic = $('#arrivalIcon'); ic.className = 'tile tile-orange'; ic.innerHTML = `<i data-lucide="${room.icon}"></i>`;
    icons();
    $('#arrivalModal').hidden = false;
    speak('Anda tiba di tujuan. ' + room.name + '. Tekan tombol buka info ruang untuk detail.');
  }
  function closeArrival() { $('#arrivalModal').hidden = true; }
  function initArrival() {
    $('#arrivalClose').addEventListener('click', closeArrival);
    $('#arrivalX').addEventListener('click', closeArrival);
    $('#arrivalModal').addEventListener('click', (e) => { if (e.target.id === 'arrivalModal') closeArrival(); });
    $('#arrivalOpen').addEventListener('click', () => { const d = DESTS[state.dest]; closeArrival(); selectRoom(d.room); goPage('info'); });
  }

  /* ============================================================
     INFO RUANG
     ============================================================ */
  function selectRoom(id) {
    if (!ROOMS[id]) return;
    state.room = id;
    $$('#roomTabs .room-tab').forEach(t => t.classList.toggle('active', t.dataset.room === id));
    renderRoom(id);
  }
  function renderRoom(id) {
    const r = ROOMS[id]; const host = $('#roomContent');
    let main, side;
    if (r.type === 'lab') {
      main = `
        <div class="room-card">
          <div class="room-hero"><span class="room-hero-ic"><i data-lucide="${r.icon}"></i></span>
            <div><div class="room-name">${r.name}</div><div class="room-cat">${r.cat}</div></div></div>
          <div class="room-body">
            <div class="fact"><span class="fact-ic"><i data-lucide="map-pin"></i></span><div><div class="fact-label">Lokasi</div><div class="fact-value">${r.location}</div></div></div>
            <div class="fact"><span class="fact-ic"><i data-lucide="user-round"></i></span><div><div class="fact-label">Kepala Lab</div><div class="fact-value"><strong>${r.head}</strong></div></div></div>
            <div class="fact"><span class="fact-ic"><i data-lucide="user"></i></span><div><div class="fact-label">Laboran</div><div class="fact-value">${r.laboran}</div></div></div>
            <div class="fact"><span class="fact-ic"><i data-lucide="clock"></i></span><div><div class="fact-label">Jam Operasional</div><div class="fact-value">${r.hours}</div></div></div>
            <div class="access-box"><span class="access-box-ic"><i data-lucide="person-standing"></i></span><div><div class="access-box-title">Ramah Kursi Roda</div><div class="access-box-text">${r.access}</div></div></div>
            <div class="prac-wrap"><div class="prac-title">Daftar Praktikum</div><div class="prac-list">${r.praktikum.map(p => `<span class="prac-pill"><i data-lucide="flask-conical"></i>${p}</span>`).join('')}</div></div>
          </div>
        </div>`;
      side = `
        <div class="room-side">
          <div class="side-card"><div class="panel-title"><i data-lucide="route"></i> Ringkasan Akses</div>
            <div class="side-rows">
              <div class="side-row"><i data-lucide="map-pinned"></i><span>Jarak tempuh ${r.dist} • ${r.time} dari Lift Lt. 4</span></div>
              <div class="side-row"><i data-lucide="move-right"></i><span>Jalur koridor datar, bebas tangga</span></div>
              <div class="side-row"><i data-lucide="door-open"></i><span>Pintu lebar 100 cm, ambang rendah</span></div>
              <div class="side-row"><i data-lucide="bath"></i><span>Dekat toilet aksesibel</span></div>
            </div>
          </div>
          <div class="side-card"><div class="panel-title"><i data-lucide="info"></i> Zona</div>
            <div class="side-rows">
              <div class="side-row"><i data-lucide="building-2"></i><span>Gedung Laboratorium FTI UII (Gedung Selatan), Lt. 4</span></div>
              <div class="side-row"><i data-lucide="map-pin"></i><span>Sayap Barat — seberang Lift Lt. 4</span></div>
            </div>
          </div>
        </div>`;
    } else {
      main = `
        <div class="room-card">
          <div class="room-hero"><span class="room-hero-ic"><i data-lucide="${r.icon}"></i></span>
            <div><div class="room-name">${r.name}</div><div class="room-cat">${r.cat}</div></div></div>
          <div class="room-body">
            <div class="fact"><span class="fact-ic"><i data-lucide="map-pin"></i></span><div><div class="fact-label">Lokasi</div><div class="fact-value">${r.location}</div></div></div>
            <div class="fact"><span class="fact-ic"><i data-lucide="users"></i></span><div><div class="fact-label">Kapasitas</div><div class="cap-big"><b>${r.capacity}</b><span>Kursi</span></div><div class="fact-value" style="font-size:12px;color:var(--muted)">${r.capacityNote}</div></div></div>
            <div class="prac-wrap"><div class="prac-title">Fasilitas</div><div class="facility-grid">${r.facilities.map(f => `<div class="fac-item"><i data-lucide="${f.icon}"></i><span>${f.label}</span></div>`).join('')}</div></div>
            <div class="access-box"><span class="access-box-ic"><i data-lucide="person-standing"></i></span><div><div class="access-box-title">Ramah Kursi Roda</div><div class="access-box-text">Akses datar penuh dari Lift Lt. 4 tanpa tangga, dengan area duduk yang lapang.</div></div></div>
          </div>
        </div>`;
      side = `
        <div class="room-side">
          <div class="side-card"><div class="panel-title"><i data-lucide="route"></i> Ringkasan Akses</div>
            <div class="side-rows">
              <div class="side-row"><i data-lucide="map-pinned"></i><span>Jarak tempuh ${r.dist} • ${r.time} dari Lift Lt. 4</span></div>
              <div class="side-row"><i data-lucide="move-right"></i><span>Jalur koridor datar, bebas tangga</span></div>
              <div class="side-row"><i data-lucide="door-open"></i><span>Pintu lebar &amp; ambang rendah</span></div>
              <div class="side-row"><i data-lucide="bath"></i><span>Dekat toilet aksesibel</span></div>
            </div>
          </div>
          <div class="side-card"><div class="panel-title"><i data-lucide="info"></i> Zona</div>
            <div class="side-rows">
              <div class="side-row"><i data-lucide="building-2"></i><span>Gedung Laboratorium FTI UII (Gedung Selatan), Lt. 4</span></div>
              <div class="side-row"><i data-lucide="map-pin"></i><span>Sayap Timur — ujung koridor timur</span></div>
            </div>
          </div>
        </div>`;
    }
    host.innerHTML = main + side;
    icons();
  }
  function initInfo() {
    $$('#roomTabs .room-tab').forEach(t => t.addEventListener('click', () => { selectRoom(t.dataset.room); announce('Menampilkan informasi ' + ROOMS[t.dataset.room].name); }));
    $('#btnNavHere').addEventListener('click', () => {
      const id = state.room; goPage('navigasi', true); setDest(id, { silent: true });
      announce('Menavigasi menuju ' + ROOMS[id].name + '. ' + DESTS[id].steps[0].banner);
      toast('Rute BLE diatur ke ' + ROOMS[id].name, 'navigation');
    });
    renderRoom('robotika');
  }

  /* ============================================================
     AKSESIBILITAS
     ============================================================ */
  function initAkses() {
    $$('[data-toggle]').forEach(btn => btn.addEventListener('click', () => {
      if (btn.dataset.toggle === 'highContrast') toggleContrast();
      else if (btn.dataset.toggle === 'tts') toggleTts();
      else if (btn.dataset.toggle === 'wheelchair') { state.wheelchair = !state.wheelchair; syncToggles(); updatePreview(); toast(state.wheelchair ? 'Prioritas rute kursi roda aktif' : 'Prioritas rute kursi roda nonaktif', 'person-standing'); }
    }));
    $$('#textSizeSeg .seg').forEach(b => b.addEventListener('click', () => {
      state.textSize = b.dataset.size;
      $$('#textSizeSeg .seg').forEach(x => x.classList.toggle('active', x === b));
      applyTextSize(); updatePreview();
      toast(state.textSize === 'large' ? 'Ukuran teks diperbesar' : 'Ukuran teks normal', 'type');
    }));
    const test = $('#btnTestVoice');
    if (test) test.addEventListener('click', () => { speak($('#previewText').textContent.replace(/[“”]/g, '')); toast('Memutar contoh suara panduan', 'volume-2'); });
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    initBeranda();
    initTur();
    initNavigasi();
    initArrival();
    initInfo();
    initAkses();
    startRssi();
    applyTheme(); applyTextSize(); updatePreview();

    // nav bindings (top + mobile + brand + hero CTA)
    $$('[data-nav]').forEach(b => b.addEventListener('click', () => goPage(b.dataset.nav)));
    // navbar quick toggles
    $('#btnContrastNav').addEventListener('click', () => toggleContrast());
    $('#btnTtsNav').addEventListener('click', () => toggleTts());
    // outside click closes dropdowns
    document.addEventListener('click', closeMenus);

    goPage('beranda', { silent: true });
    icons();
    setTimeout(icons, 120);
    setTimeout(() => { if (state.page === 'tur') ensureThree(); }, 200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
