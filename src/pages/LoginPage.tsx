import React, { useState } from 'react';
import {
  Compass, Mail, Lock, User, ShieldCheck, ArrowRight, UserRound, GraduationCap,
  Eye, EyeOff, ArrowLeft, LogIn,
} from 'lucide-react';
import { useApp } from '../AppContext';

interface Props {
  onBack: () => void;
}

type Role = 'pengunjung' | 'admin';
type Mode = 'masuk' | 'daftar';

export default function LoginPage({ onBack }: Props) {
  const { login, guest, toast } = useApp();
  const [role, setRole] = useState<Role>('pengunjung');
  const [mode, setMode] = useState<Mode>('masuk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast('Lengkapi email dan kata sandi');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login({
        email,
        role,
        name: name || email.split('@')[0],
      });
    }, 550);
  };

  return (
    <div className="login-page">
      <button className="login-back" onClick={onBack}>
        <ArrowLeft size={18} /> Kembali ke Beranda
      </button>

      <div className="login-card">
        <div className="login-brand">
          <span className="brand-logo"><Compass size={24} /></span>
          <div>
            <div className="login-brand-name">Tuntun</div>
            <div className="login-brand-tag">Tur Kampus 3D &amp; Navigasi Inklusif</div>
          </div>
        </div>

        <h1 className="login-title">{mode === 'masuk' ? 'Masuk ke Tuntun' : 'Daftar Akun Tuntun'}</h1>
        <p className="login-sub">
          {mode === 'masuk'
            ? 'Masuk untuk menyimpan preferensi aksesibilitas & riwayat perjalanan.'
            : 'Buat akun untuk pengalaman tur kampus yang dipersonalisasi.'}
        </p>

        {/* role tabs */}
        <div className="role-tabs">
          <button className={`role-tab ${role === 'pengunjung' ? 'active' : ''}`} onClick={() => setRole('pengunjung')} type="button">
            <UserRound size={17} /> Pengunjung / Mahasiswa
          </button>
          <button className={`role-tab ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')} type="button">
            <GraduationCap size={17} /> Admin Kampus
          </button>
        </div>

        <form onSubmit={submit} className="login-form">
          {mode === 'daftar' && (
            <label className="login-field">
              <span className="lf-label"><User size={14} /> Nama Lengkap</span>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Anda" autoComplete="name" />
            </label>
          )}
          <label className="login-field">
            <span className="lf-label"><Mail size={14} /> Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@kampus.ac.id" autoComplete="email" />
          </label>
          <label className="login-field">
            <span className="lf-label"><Lock size={14} /> Kata Sandi</span>
            <div className="lf-pw">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'}
              />
              <button type="button" className="lf-eye" onClick={() => setShowPw((v) => !v)} aria-label="Tampilkan kata sandi">
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          <button className="btn btn-primary btn-block btn-lg login-submit" type="submit" disabled={loading}>
            {loading ? 'Memproses…' : (<>{mode === 'masuk' ? 'Masuk' : 'Daftar & Masuk'} <ArrowRight size={18} /></>)}
          </button>
        </form>

        <div className="login-switch">
          {mode === 'masuk' ? (
            <>Belum punya akun? <button type="button" onClick={() => setMode('daftar')}>Daftar Akun</button></>
          ) : (
            <>Sudah punya akun? <button type="button" onClick={() => setMode('masuk')}>Masuk</button></>
          )}
        </div>

        <div className="login-divider"><span>atau</span></div>

        <button className="btn btn-outline btn-block login-guest" type="button" onClick={guest}>
          <LogIn size={17} /> Lanjut Tanpa Login (Mode Tamu)
        </button>

        <div className="login-secure">
          <ShieldCheck size={14} /> Simulasi login — data tidak dikirim ke server.
        </div>
      </div>

      <div className="login-side">
        <div className="login-side-card">
          <div className="lsc-badge"><ShieldCheck size={15} /> Aksesibel untuk semua</div>
          <h3 className="lsc-title">Ramah kursi roda, low-vision, &amp; pengguna baru.</h3>
          <ul className="lsc-list">
            <li><Compass size={16} /> Mode Kontras Tinggi hitam–kuning</li>
            <li><Compass size={16} /> Panduan suara Bahasa Indonesia</li>
            <li><Compass size={16} /> Rute datar tanpa tangga</li>
            <li><Compass size={16} /> Info ruang muncul otomatis</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
