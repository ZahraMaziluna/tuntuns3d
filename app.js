/* ============================================================
   TUNTUN — application logic
   ============================================================ */
(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const icons = () => window.lucide && window.lucide.createIcons();

  /* ---------------- STATE ---------------- */
  const state = {
    tab: 'akses',
    highContrast: false,
    tts: true,
    wheelchair: true,
    room: 'robotika',
    dest: 'robotika',
    simStep: 1,
    isoRot: -8,
    isoZoom: 1,
  };

  /* ---------------- DATA ---------------- */
  const ROOMS = {
    robotika: {
      name: 'Laboratorium Robotika dan Inovasi',
      cat: 'Laboratorium • Sayap Barat • Lt. 4',
      icon: 'bot',
      hero: 'rh-orange',
      type: 'lab',
      location: 'Lantai 4 Gedung Laboratorium FTI UII (Gedung Selatan)',
      head: 'Husein Mubarok, S.T., M.Eng.',
      laboran: 'Bayu Muhammad Aslam, AMd.',
      hours: 'Senin-Jumat, 08.00-16.00 WIB',
      access: 'Ramah Kursi Roda — Akses datar penuh dari Lift Lt. 4 tanpa tangga, pintu lebar 100 cm.',
      praktikum: ['Fisika 1', 'Fisika 2', 'Robotika', 'Capstone Design'],
    },
    '0405': {
      name: 'Ruang 04.05 GB',
      cat: 'Ruang Kuliah • Sayap Timur • Lt. 4',
      icon: 'presentation',
      hero: 'rh-orange',
      type: 'class',
      location: 'Lantai 4 Gedung Laboratorium FTI UII (Gedung Selatan)',
      capacity: 50,
      capacityNote: '25 kursi saat ujian',
      facilities: [
        { icon: 'presentation', label: 'Interactive Flat Panel LG 75"' },
        { icon: 'camera', label: 'Kamera Ultra Wide' },
        { icon: 'armchair', label: 'Meja & Kursi Informa' },
        { icon: 'person-standing', label: 'Akses Kursi Roda' },
      ],
    },
    '0406': {
      name: 'Ruang 04.06 GB',
      cat: 'Ruang Kuliah • Sayap Timur • Lt. 4',
      icon: 'presentation',
      hero: 'rh-orange',
      type: 'class',
      location: 'Lantai 4 Gedung Laboratorium FTI UII (Gedung Selatan)',
      capacity: 50,
      capacityNote: '25 kursi saat ujian',
      facilities: [
        { icon: 'presentation', label: 'Interactive Flat Panel LG 75"' },
        { icon: 'camera', label: 'Kamera Ultra Wide' },
        { icon: 'armchair', label: 'Meja & Kursi Informa' },
        { icon: 'person-standing', label: 'Akses Kursi Roda' },
      ],
    },
  };

  const DESTS = {
    robotika: {
      name: 'Laboratorium Robotika dan Inovasi',
      short: 'Laboratorium Robotika dan Inovasi',
      meta: '24 m • estimasi ±1 menit',
      icon: 'bot',
      room: 'robotika',
      route: 'M61,175 L61,130 L70,130 L70,92',
      b4: { x: 70, y: 92 },
      steps: [
        { x: 61, y: 175, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, lalu hadap ke arah koridor utama.' },
        { x: 61, y: 130, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ±10 meter; permukaan rata tanpa tangga.' },
        { x: 70, y: 130, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Di persimpangan ambil arah kiri menuju sayap barat, lalu lurus.' },
        { x: 70, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Laboratorium Robotika dan Inovasi. Pintu lebar 100 cm.' },
      ],
    },
    '0405': {
      name: 'Ruang 04.05 GB',
      short: 'Ruang 04.05 GB',
      meta: '18 m • estimasi ±1 menit',
      icon: 'presentation',
      room: '0405',
      route: 'M61,175 L61,130 L265,130 L265,92',
      b4: { x: 265, y: 92 },
      steps: [
        { x: 61, y: 175, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, lalu hadap ke koridor utama (timur).' },
        { x: 61, y: 130, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ke arah timur sejauh ±12 meter.' },
        { x: 165, y: 130, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Terus lurus melewati persimpangan barat–timur.' },
        { x: 265, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Ruang 04.05 GB. Selamat, tujuan tercapai.' },
      ],
    },
    '0406': {
      name: 'Ruang 04.06 GB',
      short: 'Ruang 04.06 GB',
      meta: '22 m • estimasi ±1 menit',
      icon: 'presentation',
      room: '0406',
      route: 'M61,175 L61,130 L285,130 L285,92',
      b4: { x: 285, y: 92 },
      steps: [
        { x: 61, y: 175, label: 'Lift Lt. 4', beacon: 'B1', kicker: 'Titik 1 • Lift Lt. 4', banner: 'Keluar dari lift Lt. 4, lalu hadap ke koridor utama (timur).' },
        { x: 61, y: 130, label: 'Koridor Utama', beacon: 'B2', kicker: 'Titik 2 • Koridor Utama', banner: 'Telusuri koridor datar ke arah timur sejauh ±15 meter.' },
        { x: 165, y: 130, label: 'Persimpangan', beacon: 'B3', kicker: 'Titik 3 • Persimpangan', banner: 'Terus lurus melewati persimpangan barat–timur.' },
        { x: 285, y: 92, label: 'Pintu Tujuan', beacon: 'B4', kicker: 'Titik 4 • Pintu Tujuan', banner: 'Anda tiba di pintu Ruang 04.06 GB. Selamat, tujuan tercapai.' },
      ],
    },
  };

  const SHEET = {
    lift: { title: 'Lift Utama Lt. 4', sub: 'Penghubung aksesibel', icon: 'arrow-up-down', tile: 'tile-indigo',
      desc: 'Lift aksesibel menghubungkan lantai dasar ke Lt. 4. Dilengkapi tombol braille & suara serta pintu lebar untuk kursi roda.',
      facts: ['Akses Kursi Roda', 'Braille & Suara', 'Kapasitas 8 orang'], target: 'navigasi' },
    robotika: { title: 'Laboratorium Robotika dan Inovasi', sub: 'Sayap Barat • Lt. 4', icon: 'bot', tile: 'tile-orange',
      desc: 'Laboratorium riset robotika dengan jalur datar penuh dari lift, pintu lebar 100 cm, dan area praktikum yang lapang.',
      facts: ['Pintu 100 cm', '4 Praktikum', 'Ramah Kursi Roda'], target: 'robotika' },
    '0405': { title: 'Ruang 04.05 GB', sub: 'Sayap Timur • Lt. 4', icon: 'presentation', tile: 'tile-orange',
      desc: 'Ruang kuliah modern berkapasitas 50 kursi dengan Interactive Flat Panel LG 75" dan kamera ultra wide.',
      facts: ['50 Kursi', 'IFP LG 75"', 'Akses Kursi Roda'], target: '0405' },
    '0406': { title: 'Ruang 04.06 GB', sub: 'Sayap Timur • Lt. 4', icon: 'presentation', tile: 'tile-orange',
      desc: 'Ruang kuliah modern berkapasitas 50 kursi dengan Interactive Flat Panel LG 75" dan kamera ultra wide.',
      facts: ['50 Kursi', 'IFP LG 75"', 'Akses Kursi Roda'], target: '0406' },
    toilet: { title: 'Toilet Aksesibel', sub: 'Sayap Selatan • Lt. 4', icon: 'bath', tile: 'tile-teal',
      desc: 'Toilet ramah disabilitas dengan pegangan tangan, pintu lebar, dan lantai anti-slip. Dekat dari koridor utama.',
      facts: ['Pintu Lebar', 'Pegangan Tangan', 'Anti-Slip'], target: null },
    tangga: { title: 'Tangga (Dihindari)', sub: 'Sayap Timur • Lt. 4', icon: 'ban', tile: 'tile-orange',
      desc: 'Tangga tidak direkomendasikan untuk pengguna kursi roda. Gunakan lift & jalur ramp hijau untuk rute yang aman.',
      facts: ['Bukan Rute Kursi Roda'], target: 'navigasi' },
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
    if (!('speechSynthesis' in window)) { toast('Browser tidak mendukung suara TTS'); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = opts.rate || 1;
      u.pitch = 1;
      const v = cachedVoice || pickVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }
  function announce(text) { if (state.tts) speak(text); }

  /* ---------------- TOAST ---------------- */
  let toastTimer;
  function toast(msg, iconName = 'check') {
    const el = $('#toast');
    el.innerHTML = `<i data-lucide="${iconName}"></i><span>${msg}</span>`;
    icons();
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => { el.hidden = true; }, 260);
    }, 2200);
  }

  /* ---------------- TAB NAV ---------------- */
  function goTab(tab, silent) {
    state.tab = tab;
    $$('.screen').forEach(s => s.classList.toggle('active', s.dataset.screen === tab));
    $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    const c = $('#content');
    c.scrollTop = 0;
    if (tab === 'navigasi' && !silent) {
      const d = DESTS[state.dest];
      announce('Navigasi menuju ' + d.name + '. ' + d.steps[state.simStep - 1].banner);
    }
    if (tab === 'beranda' && !silent) {
      announce('Beranda Tuntun. Lokasi aktif: Universitas Islam Indonesia, Gedung Laboratorium FTI lantai 4.');
    }
  }

  /* ---------------- THEME ---------------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.highContrast ? 'high' : 'light');
    const sw = $('[data-toggle="highContrast"]');
    if (sw) sw.setAttribute('aria-checked', String(state.highContrast));
    updatePreview();
  }
  function updatePreview() {
    const badges = $('#previewModeBadges');
    const txt = $('#previewText');
    if (!badges || !txt) return;
    const chip = (on, icon, label) =>
      `<span class="status-badge ${on ? 'sb-on' : 'sb-off'}"><i data-lucide="${icon}"></i>${label}</span>`;
    badges.innerHTML = [
      chip(state.highContrast, 'contrast', state.highContrast ? 'Kontras Tinggi' : 'Standar'),
      chip(state.tts, 'volume-2', state.tts ? 'Suara Aktif' : 'Suara Mati'),
      chip(state.wheelchair, 'person-standing', state.wheelchair ? 'Rute Kursi Roda' : 'Rute Umum'),
    ].join('');
    txt.textContent = state.highContrast
      ? '“Mode Kontras Tinggi aktif: latar hitam dan teks kuning memudahkan pembacaan bagi pengguna low-vision.”'
      : '“Selamat datang di Tuntun. Aplikasi siap menuntun Anda menuju Laboratorium Robotika dan Inovasi Lt. 4 dengan rute ramah kursi roda.”';
    icons();
  }

  /* ---------------- AKSES ---------------- */
  function initAkses() {
    $$('[data-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggle;
        const on = btn.getAttribute('aria-checked') === 'true';
        btn.setAttribute('aria-checked', String(!on));
        state[key] = !on;
        if (key === 'highContrast') {
          applyTheme();
          toast(!on ? 'Mode Kontras Tinggi aktif' : 'Mode Kontras Tinggi nonaktif', 'contrast');
        } else if (key === 'tts') {
          updatePreview();
          toast(!on ? 'Panduan Suara aktif' : 'Panduan Suara nonaktif', 'volume-2');
          if (!on) { try { window.speechSynthesis.cancel(); } catch (e) {} }
        } else if (key === 'wheelchair') {
          updatePreview();
          toast(!on ? 'Prioritas rute kursi roda aktif' : 'Prioritas rute kursi roda nonaktif', 'person-standing');
        }
      });
    });

    $('#btnTestVoice').addEventListener('click', () => {
      const t = $('#previewText').textContent.replace(/[“”]/g, '');
      speak(t);
      toast('Memutar contoh suara panduan', 'volume-2');
    });

    $('#ctaBeranda').addEventListener('click', () => {
      goTab('beranda');
      announce('Selamat datang di Beranda Tuntun. Pilih gedung, lalu mulai tur 3D atau navigasi.');
    });
  }

  /* ---------------- BERANDA ---------------- */
  function closeMenus() {
    $$('.dropdown-menu').forEach(m => m.classList.remove('open'));
    $$('.dropdown').forEach(d => d.setAttribute('aria-expanded', 'false'));
  }
  function initBeranda() {
    const dd = $('#campusDropdown');
    const menu = $('#campusMenu');
    dd.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menu.classList.contains('open');
      closeMenus();
      if (!open) { menu.classList.add('open'); dd.setAttribute('aria-expanded', 'true'); }
    });
    $$('#campusMenu .dd-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        if (item.hasAttribute('disabled')) {
          const name = item.querySelector('span').textContent.trim();
          toast(name + ' — segera hadir', 'clock');
          return;
        }
        closeMenus();
        toast('Kampus aktif: UII Gedung Lab FTI', 'landmark');
      });
    });

    $$('[data-go]').forEach(b => b.addEventListener('click', () => goTab(b.dataset.go)));

    $('#btnReadSummary').addEventListener('click', () => {
      speak('Ringkasan Beranda. Lokasi aktif Universitas Islam Indonesia, Gedung Laboratorium FTI, Jalan Kaliurang kilometer 14,5, Sleman, Yogyakarta. Buka Senin sampai Jumat, pukul 08.00 sampai 16.00. Akses kursi roda tersedia. Tersedia dua mode: Tur Kampus 3D untuk jarak jauh, dan Navigasi Indoor BLE saat Anda di lokasi.');
      toast('Membacakan ringkasan halaman', 'volume-2');
    });

    $$('[data-quick-room]').forEach(b => {
      b.addEventListener('click', () => {
        selectRoom(b.dataset.quickRoom);
        goTab('info');
        announce('Menampilkan informasi ' + ROOMS[b.dataset.quickRoom].name);
      });
    });
  }

  /* ---------------- TUR 3D (isometric) ---------------- */
  const ISO_BOXES = [
    { id: 'corridor', label: 'Koridor Datar', x: 30, y: 85, w: 360, d: 50, h: 6, c: 'corridor', click: false },
    { id: 'lift', label: 'Lift', x: 30, y: 30, w: 60, d: 55, h: 16, c: 'lift' },
    { id: 'robotika', label: 'Lab Robotika', x: 105, y: 15, w: 140, d: 70, h: 16, c: 'room' },
    { id: '0405', label: '04.05', x: 260, y: 30, w: 70, d: 55, h: 16, c: 'room' },
    { id: '0406', label: '04.06', x: 345, y: 30, w: 60, d: 55, h: 16, c: 'room' },
    { id: 'toilet', label: 'Toilet', x: 30, y: 135, w: 80, d: 55, h: 16, c: 'teal' },
    { id: 'tangga', label: 'Tangga', x: 330, y: 135, w: 75, d: 55, h: 16, c: 'stairs' },
  ];
  const ISO_COLORS = {
    corridor: { top: '#34d399', l: '#047857', r: '#059669' },
    lift: { top: '#3b82f6', l: '#1E3A8A', r: '#1e40af' },
    room: { top: '#f59e0b', l: '#B45309', r: '#D97706' },
    teal: { top: '#14b8a6', l: '#115E59', r: '#0F766E' },
    stairs: { top: '#94a3b8', l: '#334155', r: '#475569' },
  };
  const ISO_A = Math.PI / 6;
  function proj(x, y, z) {
    return [ (x - y) * Math.cos(ISO_A), (x + y) * Math.sin(ISO_A) - z ];
  }
  function poly(points, fill, cls) {
    const pts = points.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
    return `<polygon points="${pts}" fill="${fill}" class="${cls || ''}"></polygon>`;
  }
  function buildIso() {
    const rot = $('#isoRotate');
    if (!rot) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const track = (p) => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); };

    // floor slab bounds
    const fx0 = 10, fy0 = 0, fx1 = 415, fy1 = 205;
    [proj(fx0, fy0, 0), proj(fx1, fy0, 0), proj(fx1, fy1, 0), proj(fx0, fy1, 0)].forEach(track);

    const sorted = [...ISO_BOXES].sort((a, b) => (a.x + a.y) - (b.x + b.y));
    sorted.forEach(bx => {
      for (const z of [0, bx.h]) {
        [proj(bx.x, bx.y, z), proj(bx.x + bx.w, bx.y, z), proj(bx.x + bx.w, bx.y + bx.d, z), proj(bx.x, bx.y + bx.d, z)].forEach(track);
      }
    });

    state.isoBounds = { minX, maxX, minY, maxY };
    const cw = maxX - minX;

    let svg = '';
    // floor plate
    const floorPts = [proj(fx0, fy0, -1), proj(fx1, fy0, -1), proj(fx1, fy1, -1), proj(fx0, fy1, -1)];
    svg += poly(floorPts, '#dfe8f4', 'iso-floorplate');

    const labels = [];
    sorted.forEach(bx => {
      const c = ISO_COLORS[bx.c];
      const top = [proj(bx.x, bx.y, bx.h), proj(bx.x + bx.w, bx.y, bx.h), proj(bx.x + bx.w, bx.y + bx.d, bx.h), proj(bx.x, bx.y + bx.d, bx.h)];
      const front = [proj(bx.x, bx.y + bx.d, bx.h), proj(bx.x + bx.w, bx.y + bx.d, bx.h), proj(bx.x + bx.w, bx.y + bx.d, 0), proj(bx.x, bx.y + bx.d, 0)];
      const right = [proj(bx.x + bx.w, bx.y, bx.h), proj(bx.x + bx.w, bx.y + bx.d, bx.h), proj(bx.x + bx.w, bx.y + bx.d, 0), proj(bx.x + bx.w, bx.y, 0)];
      const clickable = bx.click !== false;
      const g = `<g class="iso-room${clickable ? '' : ' iso-static'}"${clickable ? ` data-iso="${bx.id}"` : ''}>
        ${poly(front, c.l)}
        ${poly(right, c.r)}
        ${poly(top, c.top, 'iso-top')}
      </g>`;
      svg += g;
      // centroid of top face
      const cx = top.reduce((s, p) => s + p[0], 0) / 4;
      const cy = top.reduce((s, p) => s + p[1], 0) / 4;
      labels.push({ x: cx, y: cy + 3, text: bx.label, dark: bx.c === 'stairs' || bx.c === 'corridor' });
    });

    const fs = Math.max(10, cw / 26);
    labels.forEach(l => {
      const fill = l.dark ? '#0f172a' : '#ffffff';
      const stroke = l.dark ? 'rgba(255,255,255,.5)' : 'rgba(15,23,42,.25)';
      svg += `<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="800" fill="${fill}" style="paint-order:stroke;stroke:${stroke};stroke-width:2.4px;pointer-events:none;font-family:'Plus Jakarta Sans',sans-serif">${l.text}</text>`;
    });

    rot.innerHTML = `<svg id="isoSvg" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block"><g id="isoG">${svg}</g></svg>`;
    applyIsoTransform();

    $$('[data-iso]').forEach(el => {
      el.addEventListener('click', () => openSheet(el.dataset.iso));
    });
  }
  function applyIsoTransform() {
    const g = $('#isoG');
    const svg = $('#isoSvg');
    if (!g || !svg || !state.isoBounds) return;
    const b = state.isoBounds;
    const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
    const rad = Math.hypot((b.maxX - b.minX) / 2, (b.maxY - b.minY) / 2);
    const vw = (rad * 2 + 24) / state.isoZoom;
    const vh = vw * 0.82;
    svg.setAttribute('viewBox', `${(cx - vw / 2).toFixed(1)} ${(cy - vh / 2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
    g.setAttribute('transform', `rotate(${state.isoRot} ${cx.toFixed(1)} ${cy.toFixed(1)})`);
  }
  function initTur() {
    buildIso();
    $('#isoRotL').addEventListener('click', () => { state.isoRot -= 45; applyIsoTransform(); });
    $('#isoRotR').addEventListener('click', () => { state.isoRot += 45; applyIsoTransform(); });
    $('#isoZoomIn').addEventListener('click', () => { state.isoZoom = Math.min(1.7, state.isoZoom + 0.15); applyIsoTransform(); });
    $('#isoZoomOut').addEventListener('click', () => { state.isoZoom = Math.max(0.65, state.isoZoom - 0.15); applyIsoTransform(); });

    $$('[data-pin]').forEach(b => b.addEventListener('click', () => openSheet(b.dataset.pin)));
  }

  /* ---------------- SHEET ---------------- */
  function openSheet(id) {
    const info = SHEET[id];
    if (!info) return;
    const sheet = $('#roomSheet');
    $('#sheetIcon').className = 'tile ' + info.tile;
    $('#sheetIcon').innerHTML = `<i data-lucide="${info.icon}"></i>`;
    $('#sheetTitle').textContent = info.title;
    $('#sheetSub').textContent = info.sub;
    $('#sheetDesc').textContent = info.desc;
    $('#sheetFacts').innerHTML = info.facts.map(f => `<span class="sheet-fact"><i data-lucide="check"></i>${f}</span>`).join('');
    const detailBtn = $('#sheetDetail');
    if (info.target === null) {
      detailBtn.style.display = 'none';
    } else {
      detailBtn.style.display = '';
      detailBtn.dataset.target = info.target;
    }
    icons();
    $('#overlay').hidden = false;
    sheet.hidden = false;
    requestAnimationFrame(() => sheet.classList.add('open'));
    // highlight block in iso
    $$('[data-iso]').forEach(g => g.classList.toggle('active', g.dataset.iso === id));
  }
  function closeSheet() {
    const sheet = $('#roomSheet');
    sheet.classList.remove('open');
    setTimeout(() => { sheet.hidden = true; }, 320);
    $('#overlay').hidden = true;
    $$('[data-iso]').forEach(g => g.classList.remove('active'));
  }
  function initSheet() {
    $('#sheetClose').addEventListener('click', closeSheet);
    $('#overlay').addEventListener('click', closeSheet);
    $('#sheetDetail').addEventListener('click', () => {
      const target = $('#sheetDetail').dataset.target;
      closeSheet();
      if (target === 'navigasi') { goTab('navigasi'); return; }
      if (ROOMS[target]) {
        selectRoom(target);
        goTab('info');
        announce('Menampilkan informasi ' + ROOMS[target].name);
      }
    });
  }

  /* ---------------- NAVIGASI ---------------- */
  function buildNavMap() {
    const d = DESTS[state.dest];
    const svg = $('#navMap');
    const steps = d.steps;
    const beacons = [
      { id: 'B1', x: 61, y: 150 },
      { id: 'B2', x: 140, y: 130 },
      { id: 'B3', x: 175, y: 130 },
      { id: 'B4', x: d.b4.x, y: d.b4.y },
    ];
    const beaconEls = beacons.map(b => {
      const hot = steps[state.simStep - 1].beacon === b.id ? ' hot' : '';
      return `<g class="nm-beacon${hot}" data-b="${b.id}"><circle cx="${b.x}" cy="${b.y}" r="8"></circle><text x="${b.x}" y="${b.y + 3}" text-anchor="middle">${b.id}</text></g>`;
    }).join('');

    const u = steps[state.simStep - 1];
    svg.innerHTML = `
      <rect x="20" y="110" width="300" height="40" rx="10" class="nm-corridor"></rect>
      <text x="30" y="104" class="nm-corridor-label">Koridor Datar Lt. 4</text>
      <rect x="20" y="26" width="100" height="66" rx="8" class="nm-room nm-room-blue"></rect>
      <text x="70" y="54" text-anchor="middle" class="nm-room-label">Lab</text>
      <text x="70" y="68" text-anchor="middle" class="nm-room-label">Robotika</text>
      <rect x="210" y="26" width="110" height="66" rx="8" class="nm-room nm-room-orange"></rect>
      <text x="265" y="54" text-anchor="middle" class="nm-room-label">Ruang</text>
      <text x="265" y="68" text-anchor="middle" class="nm-room-label">04.05 / 04.06</text>
      <rect x="26" y="168" width="70" height="54" rx="8" class="nm-lift"></rect>
      <text x="61" y="192" text-anchor="middle" class="nm-lift-label">Lift</text>
      <text x="61" y="206" text-anchor="middle" class="nm-lift-label">Lt. 4</text>
      <rect x="240" y="168" width="80" height="54" rx="8" class="nm-stairs"></rect>
      <g class="nm-stairs-ic" transform="translate(280,186)">
        <circle r="10" fill="#475569" opacity="0.14"></circle>
        <circle r="7" fill="none" stroke="#475569" stroke-width="2"></circle>
        <line x1="-4.5" y1="4.5" x2="4.5" y2="-4.5" stroke="#475569" stroke-width="2"></line>
      </g>
      <text x="280" y="212" text-anchor="middle" class="nm-stairs-label">Tangga (Dihindari)</text>
      <path id="navRoute" class="nm-route" d="${d.route}" fill="none"></path>
      ${beaconEls}
      <circle id="userPulse" class="nm-user-pulse" cx="${u.x}" cy="${u.y}" r="9"></circle>
      <circle id="userDot" class="nm-user" cx="${u.x}" cy="${u.y}" r="9"></circle>
    `;
  }

  function moveDot(animate) {
    const d = DESTS[state.dest];
    const u = d.steps[state.simStep - 1];
    const dot = $('#userDot');
    const pulse = $('#userPulse');
    if (dot) { dot.setAttribute('cx', u.x); dot.setAttribute('cy', u.y); }
    if (pulse) { pulse.setAttribute('cx', u.x); pulse.setAttribute('cy', u.y); }
    $$('.nm-beacon').forEach(g => g.classList.toggle('hot', g.dataset.b === u.beacon));
  }

  function setSimStep(step, opts = {}) {
    const d = DESTS[state.dest];
    state.simStep = step;
    const info = d.steps[step - 1];
    // update banner
    $('#nbKicker').textContent = info.kicker;
    $('#nbInstruction').textContent = info.banner;
    // update steps UI
    $$('.sim-step').forEach(el => {
      const n = Number(el.dataset.step);
      el.classList.toggle('active', n === step);
      el.classList.toggle('done', n < step);
    });
    // move dot + beacons
    const dot = $('#userDot');
    if (dot) {
      const u = info;
      dot.style.transition = 'cx .6s ease, cy .6s ease';
      dot.setAttribute('cx', u.x); dot.setAttribute('cy', u.y);
      const pulse = $('#userPulse');
      if (pulse) { pulse.setAttribute('cx', u.x); pulse.setAttribute('cy', u.y); }
    }
    $$('.nm-beacon').forEach(g => g.classList.toggle('hot', g.dataset.b === info.beacon));
    // RSSI: force active beacon -48
    setRssiActive(info.beacon);
    // speak
    if (!opts.silent) announce(info.banner);
    // arrival
    if (step === 4) {
      setTimeout(() => openArrival(), 350);
    }
  }

  function setRssiActive(beacon) {
    $$('.rssi-card').forEach(card => {
      const b = card.dataset.rssi;
      const valEl = card.querySelector('.rssi-val');
      if (b === beacon) {
        card.classList.add('hot');
        valEl.textContent = '-48';
        valEl.className = 'rssi-val';
      } else {
        card.classList.remove('hot');
      }
    });
  }

  function setDest(dest, opts = {}) {
    if (!DESTS[dest]) return;
    state.dest = dest;
    const d = DESTS[dest];
    $('#destTitle').textContent = d.name;
    $('#destSub').textContent = d.meta;
    $$('#destMenu .dd-item').forEach(it => it.classList.toggle('active', it.dataset.dest === dest));
    state.simStep = 1;
    buildNavMap();
    setSimStep(1, { silent: true });
    if (!opts.silent) {
      announce('Tujuan dipilih: ' + d.name + '. ' + d.steps[0].banner);
    }
  }

  function initNavigasi() {
    const dd = $('#destDropdown');
    const menu = $('#destMenu');
    dd.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menu.classList.contains('open');
      closeMenus();
      if (!open) { menu.classList.add('open'); dd.setAttribute('aria-expanded', 'true'); }
    });
    $$('#destMenu .dd-item').forEach(it => {
      it.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMenus();
        setDest(it.dataset.dest);
      });
    });

    $('#nbSpeak').addEventListener('click', () => {
      speak(DESTS[state.dest].steps[state.simStep - 1].banner);
      toast('Membacakan instruksi arah', 'volume-2');
    });

    $$('.sim-step').forEach(el => {
      el.addEventListener('click', () => setSimStep(Number(el.dataset.step)));
    });

    // initial build
    setDest('robotika', { silent: true });
  }

  /* live RSSI simulation */
  function startRssi() {
    const ranges = { B1: [-52, -48], B2: [-58, -53], B3: [-66, -60], B4: [-72, -66], B5: [-80, -74] };
    setInterval(() => {
      const activeBeacon = DESTS[state.dest].steps[state.simStep - 1].beacon;
      $$('.rssi-card').forEach(card => {
        const b = card.dataset.rssi;
        const valEl = card.querySelector('.rssi-val');
        if (b === activeBeacon) {
          card.classList.add('hot');
          valEl.textContent = '-48';
          valEl.className = 'rssi-val';
          return;
        }
        card.classList.remove('hot');
        const [lo, hi] = ranges[b];
        const v = Math.round(lo + Math.random() * (hi - lo));
        valEl.textContent = v;
        valEl.className = 'rssi-val' + (v <= -70 ? ' weak' : v <= -60 ? ' mid' : '');
      });
    }, 1300);
  }

  /* ---------------- ARRIVAL MODAL ---------------- */
  function openArrival() {
    const d = DESTS[state.dest];
    const room = ROOMS[d.room];
    $('#arrivalSub').textContent = `${d.short} • B4 terdeteksi -48 dBm`;
    $('#arrivalRoomName').textContent = room.name;
    const roomIcon = $('#arrivalRoom .tile');
    roomIcon.className = 'tile tile-orange';
    roomIcon.innerHTML = `<i data-lucide="${room.icon}"></i>`;
    icons();
    $('#arrivalModal').hidden = false;
    speak('Anda tiba di tujuan. ' + room.name + '. Tekan tombol buka informasi ruangan untuk detail.');
  }
  function closeArrival() { $('#arrivalModal').hidden = true; }
  function initArrival() {
    $('#arrivalClose').addEventListener('click', closeArrival);
    $('#arrivalModal').addEventListener('click', (e) => { if (e.target.id === 'arrivalModal') closeArrival(); });
    $('#arrivalOpen').addEventListener('click', () => {
      const d = DESTS[state.dest];
      closeArrival();
      selectRoom(d.room);
      goTab('info');
      announce('Informasi ruangan ' + ROOMS[d.room].name);
    });
  }

  /* ---------------- INFO LAB ---------------- */
  function selectRoom(id) {
    if (!ROOMS[id]) return;
    state.room = id;
    $$('#roomChips .chip').forEach(c => c.classList.toggle('active', c.dataset.room === id));
    renderRoom(id);
  }

  function renderRoom(id) {
    const r = ROOMS[id];
    const host = $('#roomContent');
    let html = '';
    if (r.type === 'lab') {
      html = `
      <div class="card room-card">
        <div class="room-hero">
          <span class="room-hero-ic ${r.hero}"><i data-lucide="${r.icon}"></i></span>
          <div>
            <div class="room-name">${r.name}</div>
            <div class="room-cat">${r.cat}</div>
          </div>
        </div>
        <div class="room-body">
          <div class="fact">
            <span class="fact-ic"><i data-lucide="map-pin"></i></span>
            <div><div class="fact-label">Lokasi</div><div class="fact-value">${r.location}</div></div>
          </div>
          <div class="fact">
            <span class="fact-ic"><i data-lucide="user-round"></i></span>
            <div><div class="fact-label">Kepala Lab</div><div class="fact-value"><strong>${r.head}</strong></div></div>
          </div>
          <div class="fact">
            <span class="fact-ic"><i data-lucide="user"></i></span>
            <div><div class="fact-label">Laboran</div><div class="fact-value">${r.laboran}</div></div>
          </div>
          <div class="fact">
            <span class="fact-ic"><i data-lucide="clock"></i></span>
            <div><div class="fact-label">Jam Operasional</div><div class="fact-value">${r.hours}</div></div>
          </div>
          <div class="access-box">
            <span class="access-box-ic"><i data-lucide="person-standing"></i></span>
            <div>
              <div class="access-box-title">Ramah Kursi Roda</div>
              <div class="access-box-text">${r.access.replace('Ramah Kursi Roda — ', '')}</div>
            </div>
          </div>
          <div class="prac-wrap">
            <div class="prac-title">Daftar Praktikum</div>
            <div class="prac-list">
              ${r.praktikum.map(p => `<span class="prac-pill"><i data-lucide="flask-conical"></i>${p}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    } else {
      html = `
      <div class="card room-card">
        <div class="room-hero">
          <span class="room-hero-ic ${r.hero}"><i data-lucide="${r.icon}"></i></span>
          <div>
            <div class="room-name">${r.name}</div>
            <div class="room-cat">${r.cat}</div>
          </div>
        </div>
        <div class="room-body">
          <div class="fact">
            <span class="fact-ic"><i data-lucide="map-pin"></i></span>
            <div><div class="fact-label">Lokasi</div><div class="fact-value">${r.location}</div></div>
          </div>
          <div class="fact">
            <span class="fact-ic"><i data-lucide="users"></i></span>
            <div>
              <div class="fact-label">Kapasitas</div>
              <div class="cap-big"><b>${r.capacity}</b><span>Kursi</span></div>
              <div class="fact-value" style="font-size:11.5px;color:var(--muted)">${r.capacityNote}</div>
            </div>
          </div>
          <div class="prac-wrap">
            <div class="prac-title">Fasilitas</div>
            <div class="facility-grid">
              ${r.facilities.map(f => `<div class="fac-item"><i data-lucide="${f.icon}"></i><span>${f.label}</span></div>`).join('')}
            </div>
          </div>
          <div class="access-box">
            <span class="access-box-ic"><i data-lucide="person-standing"></i></span>
            <div>
              <div class="access-box-title">Ramah Kursi Roda</div>
              <div class="access-box-text">Akses datar penuh dari Lift Lt. 4 tanpa tangga, dilengkapi area duduk yang lapang.</div>
            </div>
          </div>
          <div class="aq-card">
            <div class="aq-title">Ringkasan Akses dari Lift Lt. 4</div>
            <div class="aq-rows">
              <div class="aq-row"><i data-lucide="map-pin"></i><span>Jarak tempuh ±${id === '0405' ? '18' : '22'} m • estimasi ±1 menit</span></div>
              <div class="aq-row"><i data-lucide="move-right"></i><span>Jalur koridor datar, bebas tangga</span></div>
              <div class="aq-row"><i data-lucide="door-open"></i><span>Pintu lebar &amp; ambang rendah</span></div>
              <div class="aq-row"><i data-lucide="bath"></i><span>Dekat toilet aksesibel sayap selatan</span></div>
            </div>
          </div>
        </div>
      </div>`;
    }
    host.innerHTML = html;
    icons();
  }

  function initInfo() {
    $$('#roomChips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        selectRoom(chip.dataset.room);
        announce('Menampilkan informasi ' + ROOMS[chip.dataset.room].name);
      });
    });
    $('#btnNavHere').addEventListener('click', () => {
      const roomId = state.room;
      const destKey = roomId; // dest keys match room ids
      goTab('navigasi', true);
      setDest(destKey, { silent: true });
      announce('Menavigasi menuju ' + ROOMS[roomId].name + '. ' + DESTS[destKey].steps[0].banner);
      toast('Rute BLE diatur ke ' + ROOMS[roomId].name, 'navigation');
    });
    renderRoom('robotika');
  }

  /* ---------------- INIT ---------------- */
  function init() {
    initAkses();
    initBeranda();
    initTur();
    initSheet();
    initNavigasi();
    initArrival();
    initInfo();
    startRssi();

    // bottom nav
    $$('.nav-btn').forEach(b => b.addEventListener('click', () => goTab(b.dataset.tab)));

    // close dropdowns on outside click
    document.addEventListener('click', closeMenus);

    // start on Akses (onboarding)
    goTab('akses', true);
    icons();
    updatePreview();
    setTimeout(icons, 120);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
