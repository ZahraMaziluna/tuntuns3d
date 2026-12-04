import React from 'react';
import {
  Accessibility, Contrast, Volume2, PersonStanding, Type, Eye, Sparkles, Check,
} from 'lucide-react';
import { useApp } from '../AppContext';

function Switch({ on }: { on: boolean }) {
  return <span className={`switch ${on ? 'on' : ''}`} role="switch" aria-checked={on}><span className="knob" /></span>;
}

export default function AksesPage() {
  const {
    highContrast, toggleContrast, tts, toggleTts, wheelchair, toggleWheelchair,
    textSize, setTextSize, speak, toast,
  } = useApp();

  const badges = [
    { on: highContrast, label: highContrast ? 'Kontras Tinggi' : 'Standar', Icon: Contrast },
    { on: tts, label: tts ? 'Suara Aktif' : 'Suara Mati', Icon: Volume2 },
    { on: wheelchair, label: wheelchair ? 'Rute Kursi Roda' : 'Rute Umum', Icon: PersonStanding },
    { on: textSize === 'large', label: textSize === 'large' ? 'Teks Besar' : 'Teks Normal', Icon: Type },
  ];

  return (
    <div className="wrap wrap-narrow">
      <div className="page-head">
        <div>
          <h1 className="page-title">Pengaturan Aksesibilitas</h1>
          <p className="page-sub">Sesuaikan tampilan &amp; suara agar nyaman untuk semua pengguna.</p>
        </div>
        <span className="pill pill-indigo"><Accessibility size={15} /> Inklusif</span>
      </div>

      <div className="stack">
        <button className="toggle-card" onClick={toggleContrast}>
          <span className="tile tile-indigo"><Contrast size={20} /></span>
          <div className="toggle-text"><div className="toggle-title">Mode Kontras Tinggi</div><div className="toggle-sub">Latar hitam, teks &amp; ikon kuning untuk low-vision</div></div>
          <Switch on={highContrast} />
        </button>
        <button className="toggle-card" onClick={toggleTts}>
          <span className="tile tile-emerald"><Volume2 size={20} /></span>
          <div className="toggle-text"><div className="toggle-title">Panduan Suara TTS</div><div className="toggle-sub">Instruksi dibacakan otomatis (Web Speech API id-ID)</div></div>
          <Switch on={tts} />
        </button>
        <button className="toggle-card" onClick={toggleWheelchair}>
          <span className="tile tile-emerald"><PersonStanding size={20} /></span>
          <div className="toggle-text"><div className="toggle-title">Prioritas Rute Kursi Roda</div><div className="toggle-sub">Hanya jalur datar tanpa tangga</div></div>
          <Switch on={wheelchair} />
        </button>
        <div className="toggle-card">
          <span className="tile tile-indigo"><Type size={20} /></span>
          <div className="toggle-text"><div className="toggle-title">Ukuran Teks</div><div className="toggle-sub">Perbesar teks untuk keterbacaan</div></div>
          <div className="segmented">
            <button className={`seg ${textSize === 'normal' ? 'active' : ''}`} onClick={() => { setTextSize('normal'); toast('Ukuran teks normal'); }}>Normal</button>
            <button className={`seg ${textSize === 'large' ? 'active' : ''}`} onClick={() => { setTextSize('large'); toast('Ukuran teks diperbesar'); }}>Besar</button>
          </div>
        </div>
      </div>

      <div className="panel-card preview-card">
        <div className="preview-head">
          <span className="tile tile-indigo"><Eye size={20} /></span>
          <div className="preview-headtext">
            <div className="card-title">Pratinjau Langsung Tampilan &amp; Tes Suara TTS</div>
            <div className="status-badges">
              {badges.map((b) => (
                <span key={b.label} className={`status-badge ${b.on ? 'sb-on' : 'sb-off'}`}><b.Icon size={12} /> {b.label}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="preview-box">
          <span className="preview-chip"><Sparkles size={12} /> Contoh teks &amp; suara aktif</span>
          <p className="preview-text">
            {highContrast
              ? '“Mode Kontras Tinggi aktif: latar hitam dan teks kuning memudahkan pembacaan bagi pengguna low-vision.”'
              : '“Selamat datang di Tuntun. Aplikasi siap menuntun Anda menuju Laboratorium Robotika dan Inovasi Lantai 4 dengan rute ramah kursi roda.”'}
          </p>
        </div>
        <button
          className="btn btn-outline btn-block"
          onClick={() => {
            speak(
              highContrast
                ? 'Mode Kontras Tinggi aktif: latar hitam dan teks kuning memudahkan pembacaan bagi pengguna low vision.'
                : 'Selamat datang di Tuntun. Aplikasi siap menuntun Anda menuju Laboratorium Robotika dan Inovasi Lantai 4 dengan rute ramah kursi roda.'
            );
            toast('Memutar contoh suara panduan');
          }}
        >
          <Volume2 size={17} /> Tes Suara Panduan
        </button>
      </div>
    </div>
  );
}
