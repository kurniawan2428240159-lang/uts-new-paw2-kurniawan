import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const initialState = {
  namaLengkap: '',
  email: '',
  noHp: '',
  role: 'user',
  password: '',
  konfirmasiPassword: '',
  alamat: {
    jalan: '',
    kota: '',
    provinsi: '',
    kodePos: '',
  },
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleAlamatChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      alamat: {
        ...prev.alamat,
        [field]: value,
      },
    }));
    const key = `alamat.${field}`;
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const next = {};

    if (!form.namaLengkap.trim() || form.namaLengkap.trim().length < 3) {
      next.namaLengkap = 'Nama lengkap wajib diisi (min. 3 karakter).';
    }
    if (!form.email.trim()) {
      next.email = 'Email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Format email tidak valid.';
    }
    if (!/^\d{10,14}$/.test(form.noHp.trim())) {
      next.noHp = 'No. HP harus berupa 10–14 digit angka.';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password minimal 6 karakter.';
    }
    if (form.konfirmasiPassword !== form.password) {
      next.konfirmasiPassword = 'Konfirmasi password tidak cocok.';
    }

    // Validasi state bersarang: alamat.*
    if (!form.alamat.jalan.trim() || form.alamat.jalan.trim().length < 5) {
      next['alamat.jalan'] = 'Alamat jalan wajib diisi (min. 5 karakter).';
    }
    if (!form.alamat.kota.trim()) {
      next['alamat.kota'] = 'Kota wajib diisi.';
    }
    if (!form.alamat.provinsi.trim()) {
      next['alamat.provinsi'] = 'Provinsi wajib diisi.';
    }
    if (!/^\d{5}$/.test(form.alamat.kodePos.trim())) {
      next['alamat.kodePos'] = 'Kode pos harus terdiri dari 5 digit angka.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice(null);
    if (!validate()) return;

    const result = await register(form);
    if (!result.ok) {
      setNotice({ type: 'error', text: result.message });
      return;
    }

    setNotice({
      type: 'success',
      text: `Registrasi berhasil untuk ${result.user.namaLengkap} (${result.user.role}). Mengalihkan ke halaman login...`,
    });
    setTimeout(() => navigate('/login'), 1200);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Form Register</h1>
          <p className="page-subtitle">
            Registrasi akun baru dengan validasi sisi klien dan state bersarang (<code>alamat.kota</code>, dll).
          </p>
        </div>
        <Link to="/login" className="btn">
          Sudah punya akun? Login
        </Link>
      </div>

      {notice && <div className={`alert ${notice.type}`}>{notice.text}</div>}

      <div className="split-layout">
        <div className="card">
          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <h3 className="section-label">Data Akun</h3>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-nama">Nama Lengkap</label>
                <input
                  id="reg-nama"
                  className={`input${errors.namaLengkap ? ' input-error' : ''}`}
                  value={form.namaLengkap}
                  onChange={(e) => handleChange('namaLengkap', e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                />
                {errors.namaLengkap && <span className="field-error">{errors.namaLengkap}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-role">Peran Akun (Role)</label>
                <select
                  id="reg-role"
                  className="select"
                  value={form.role}
                  onChange={(e) => handleChange('role', e.target.value)}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-email">Email</label>
                <input
                  id="reg-email"
                  type="email"
                  className={`input${errors.email ? ' input-error' : ''}`}
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="budi@email.com"
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-hp">No. HP</label>
                <input
                  id="reg-hp"
                  className={`input${errors.noHp ? ' input-error' : ''}`}
                  value={form.noHp}
                  onChange={(e) => handleChange('noHp', e.target.value)}
                  placeholder="081234567890"
                />
                {errors.noHp && <span className="field-error">{errors.noHp}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-pass">Password</label>
                <input
                  id="reg-pass"
                  type="password"
                  className={`input${errors.password ? ' input-error' : ''}`}
                  value={form.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="Minimal 6 karakter"
                />
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-pass2">Konfirmasi Password</label>
                <input
                  id="reg-pass2"
                  type="password"
                  className={`input${errors.konfirmasiPassword ? ' input-error' : ''}`}
                  value={form.konfirmasiPassword}
                  onChange={(e) => handleChange('konfirmasiPassword', e.target.value)}
                  placeholder="Ulangi password"
                />
                {errors.konfirmasiPassword && (
                  <span className="field-error">{errors.konfirmasiPassword}</span>
                )}
              </div>
            </div>

            <h3 className="section-label" style={{ marginTop: '0.5rem' }}>
              Alamat (State Bersarang)
            </h3>

            <div className="form-group">
              <label htmlFor="reg-jalan">Jalan / Alamat Lengkap (<code>alamat.jalan</code>)</label>
              <input
                id="reg-jalan"
                className={`input${errors['alamat.jalan'] ? ' input-error' : ''}`}
                value={form.alamat.jalan}
                onChange={(e) => handleAlamatChange('jalan', e.target.value)}
                placeholder="Jl. Sudirman No. 123"
              />
              {errors['alamat.jalan'] && (
                <span className="field-error">{errors['alamat.jalan']}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-kota">Kota (<code>alamat.kota</code>)</label>
                <input
                  id="reg-kota"
                  className={`input${errors['alamat.kota'] ? ' input-error' : ''}`}
                  value={form.alamat.kota}
                  onChange={(e) => handleAlamatChange('kota', e.target.value)}
                  placeholder="Palembang"
                />
                {errors['alamat.kota'] && (
                  <span className="field-error">{errors['alamat.kota']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reg-provinsi">Provinsi (<code>alamat.provinsi</code>)</label>
                <input
                  id="reg-provinsi"
                  className={`input${errors['alamat.provinsi'] ? ' input-error' : ''}`}
                  value={form.alamat.provinsi}
                  onChange={(e) => handleAlamatChange('provinsi', e.target.value)}
                  placeholder="Sumatera Selatan"
                />
                {errors['alamat.provinsi'] && (
                  <span className="field-error">{errors['alamat.provinsi']}</span>
                )}
              </div>
            </div>

            <div className="form-group" style={{ maxWidth: '220px' }}>
              <label htmlFor="reg-kodepos">Kode Pos (<code>alamat.kodePos</code>)</label>
              <input
                id="reg-kodepos"
                className={`input${errors['alamat.kodePos'] ? ' input-error' : ''}`}
                value={form.alamat.kodePos}
                onChange={(e) => handleAlamatChange('kodePos', e.target.value)}
                placeholder="30121"
                maxLength={5}
              />
              {errors['alamat.kodePos'] && (
                <span className="field-error">{errors['alamat.kodePos']}</span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary">
                Daftar Akun
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setForm(initialState);
                  setErrors({});
                  setNotice(null);
                }}
              >
                Reset Form
              </button>
            </div>
          </form>
        </div>

        <div className="card preview-card">
          <h3>Preview State Bersarang</h3>
          <p className="card-meta" style={{ marginBottom: '0.6rem' }}>
            Perubahan input pada <code>alamat.*</code> langsung terpantau di sini:
          </p>
          <pre className="json-preview">
            {JSON.stringify(
              {
                ...form,
                password: form.password ? '••••••' : '',
                konfirmasiPassword: form.konfirmasiPassword ? '••••••' : '',
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </div>
  );
}
