import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/api/client';

const SUBMISSIONS_KEY = 'paw2_form_submissions';

const loadSubmissions = () => {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const createInitialForm = (user) => ({
  nama: '',
  merk: '',
  harga: '',
  stok: '',
  spesifikasi: {
    ram: '',
    penyimpanan: '',
    warna: '',
  },
  alamat: {
    jalan: user?.alamat?.jalan || '',
    kota: user?.alamat?.kota || '',
    provinsi: user?.alamat?.provinsi || '',
    kodePos: user?.alamat?.kodePos || '',
  },
});

export default function FormDataPage() {
  const { user, isAdmin } = useAuth();
  const [form, setForm] = useState(() => createInitialForm(user));
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissions, setSubmissions] = useState(loadSubmissions);
  const [merekList, setMerekList] = useState([]);

  useEffect(() => {
    api
      .getMerek()
      .then((data) => setMerekList(Array.isArray(data) ? data : []))
      .catch(() => setMerekList([]));
  }, []);

  const handleRootChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleNestedChange = (group, field, value) => {
    setForm((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [field]: value,
      },
    }));
    const key = `${group}.${field}`;
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const next = {};

    if (!form.nama.trim() || form.nama.trim().length < 3) {
      next.nama = 'Nama produk wajib diisi (min. 3 karakter).';
    }
    if (!form.merk.trim()) {
      next.merk = 'Merek wajib diisi.';
    }
    if (form.harga === '' || Number(form.harga) <= 0) {
      next.harga = 'Harga harus lebih dari 0.';
    }
    if (form.stok === '' || Number(form.stok) < 0 || !Number.isInteger(Number(form.stok))) {
      next.stok = 'Stok harus berupa bilangan bulat >= 0.';
    }

    // Validasi state bersarang: spesifikasi.*
    if (!form.spesifikasi.ram.trim()) {
      next['spesifikasi.ram'] = 'RAM wajib diisi.';
    }
    if (!form.spesifikasi.penyimpanan.trim()) {
      next['spesifikasi.penyimpanan'] = 'Penyimpanan wajib diisi.';
    }
    if (!form.spesifikasi.warna.trim()) {
      next['spesifikasi.warna'] = 'Warna wajib diisi.';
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
      next['alamat.kodePos'] = 'Kode pos harus 5 digit angka.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice(null);
    if (!validate()) return;

    setSubmitting(true);
    let savedToApi = false;

    try {
      if (isAdmin) {
        await api.createPonsel({
          nama: form.nama.trim(),
          merk: form.merk.trim(),
          harga: Number(form.harga),
          stok: Number(form.stok),
          spesifikasi: {
            ram: form.spesifikasi.ram.trim(),
            penyimpanan: form.spesifikasi.penyimpanan.trim(),
            warna: form.spesifikasi.warna.trim(),
          },
        });
        savedToApi = true;
      }

      const record = {
        id: `sub-${Date.now()}`,
        oleh: user.namaLengkap,
        role: user.role,
        nama: form.nama.trim(),
        merk: form.merk.trim(),
        harga: Number(form.harga),
        stok: Number(form.stok),
        spesifikasi: { ...form.spesifikasi },
        alamat: { ...form.alamat },
        savedToApi,
        createdAt: new Date().toISOString(),
      };

      const nextList = [record, ...submissions];
      setSubmissions(nextList);
      localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(nextList));

      setNotice({
        type: 'success',
        text: savedToApi
          ? 'Data berhasil disimpan ke MongoDB (API /ponsel) dan riwayat form!'
          : 'Data pengajuan berhasil disimpan oleh User (untuk simpan langsung ke API /ponsel, login sebagai Admin).',
      });
      setForm(createInitialForm(user));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Form Data (State Bersarang)</h1>
          <p className="page-subtitle">
            Login sebagai <strong>{user.namaLengkap}</strong> ({user.role.toUpperCase()}). Contoh state bersarang:{' '}
            <code>spesifikasi.ram</code> &amp; <code>alamat.kota</code>.
          </p>
        </div>
      </div>

      {notice && <div className={`alert ${notice.type}`}>{notice.text}</div>}

      <div className="split-layout">
        <div className="card">
          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <h3 className="section-label">Informasi Produk</h3>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="fd-nama">Nama Produk</label>
                <input
                  id="fd-nama"
                  className={`input${errors.nama ? ' input-error' : ''}`}
                  value={form.nama}
                  onChange={(e) => handleRootChange('nama', e.target.value)}
                  placeholder="Contoh: Galaxy A55 5G"
                />
                {errors.nama && <span className="field-error">{errors.nama}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="fd-merk">Merek</label>
                <select
                  id="fd-merk"
                  className={`select${errors.merk ? ' input-error' : ''}`}
                  value={form.merk}
                  onChange={(e) => handleRootChange('merk', e.target.value)}
                >
                  <option value="">-- Pilih Merek --</option>
                  {merekList.map((m) => (
                    <option key={m._id} value={m.nama}>
                      {m.nama}
                    </option>
                  ))}
                </select>
                {errors.merk && <span className="field-error">{errors.merk}</span>}
                {merekList.length === 0 && (
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    Belum ada merek. Tambahkan dulu di menu <Link to="/merek">Merek</Link>.
                  </span>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="fd-harga">Harga (Rp)</label>
                <input
                  id="fd-harga"
                  type="text"
                  inputMode="numeric"
                  className={`input${errors.harga ? ' input-error' : ''}`}
                  placeholder="Contoh: 150000"
                  value={form.harga}
                  onChange={(e) => handleRootChange('harga', e.target.value.replace(/\D/g, ''))}
                />
                {errors.harga && <span className="field-error">{errors.harga}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="fd-stok">Stok</label>
                <input
                  id="fd-stok"
                  type="number"
                  min="0"
                  className={`input${errors.stok ? ' input-error' : ''}`}
                  value={form.stok}
                  onChange={(e) => handleRootChange('stok', e.target.value)}
                />
                {errors.stok && <span className="field-error">{errors.stok}</span>}
              </div>
            </div>

            <h3 className="section-label" style={{ marginTop: '0.5rem' }}>
              Spesifikasi (State Bersarang)
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="fd-ram">RAM (<code>spesifikasi.ram</code>)</label>
                <input
                  id="fd-ram"
                  className={`input${errors['spesifikasi.ram'] ? ' input-error' : ''}`}
                  value={form.spesifikasi.ram}
                  onChange={(e) => handleNestedChange('spesifikasi', 'ram', e.target.value)}
                  placeholder="Contoh: 8 GB"
                />
                {errors['spesifikasi.ram'] && (
                  <span className="field-error">{errors['spesifikasi.ram']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="fd-storage">Penyimpanan (<code>spesifikasi.penyimpanan</code>)</label>
                <input
                  id="fd-storage"
                  className={`input${errors['spesifikasi.penyimpanan'] ? ' input-error' : ''}`}
                  value={form.spesifikasi.penyimpanan}
                  onChange={(e) => handleNestedChange('spesifikasi', 'penyimpanan', e.target.value)}
                  placeholder="Contoh: 256 GB"
                />
                {errors['spesifikasi.penyimpanan'] && (
                  <span className="field-error">{errors['spesifikasi.penyimpanan']}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="fd-warna">Warna (<code>spesifikasi.warna</code>)</label>
              <input
                id="fd-warna"
                className={`input${errors['spesifikasi.warna'] ? ' input-error' : ''}`}
                value={form.spesifikasi.warna}
                onChange={(e) => handleNestedChange('spesifikasi', 'warna', e.target.value)}
                placeholder="Contoh: Awesome Navy"
              />
              {errors['spesifikasi.warna'] && (
                <span className="field-error">{errors['spesifikasi.warna']}</span>
              )}
            </div>

            <h3 className="section-label" style={{ marginTop: '0.5rem' }}>
              Alamat Pengiriman (State Bersarang)
            </h3>

            <div className="form-group">
              <label htmlFor="fd-jalan">Jalan (<code>alamat.jalan</code>)</label>
              <input
                id="fd-jalan"
                className={`input${errors['alamat.jalan'] ? ' input-error' : ''}`}
                value={form.alamat.jalan}
                onChange={(e) => handleNestedChange('alamat', 'jalan', e.target.value)}
              />
              {errors['alamat.jalan'] && (
                <span className="field-error">{errors['alamat.jalan']}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="fd-kota">Kota (<code>alamat.kota</code>)</label>
                <input
                  id="fd-kota"
                  className={`input${errors['alamat.kota'] ? ' input-error' : ''}`}
                  value={form.alamat.kota}
                  onChange={(e) => handleNestedChange('alamat', 'kota', e.target.value)}
                />
                {errors['alamat.kota'] && (
                  <span className="field-error">{errors['alamat.kota']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="fd-prov">Provinsi (<code>alamat.provinsi</code>)</label>
                <input
                  id="fd-prov"
                  className={`input${errors['alamat.provinsi'] ? ' input-error' : ''}`}
                  value={form.alamat.provinsi}
                  onChange={(e) => handleNestedChange('alamat', 'provinsi', e.target.value)}
                />
                {errors['alamat.provinsi'] && (
                  <span className="field-error">{errors['alamat.provinsi']}</span>
                )}
              </div>
            </div>

            <div className="form-group" style={{ maxWidth: '220px' }}>
              <label htmlFor="fd-kodepos">Kode Pos (<code>alamat.kodePos</code>)</label>
              <input
                id="fd-kodepos"
                className={`input${errors['alamat.kodePos'] ? ' input-error' : ''}`}
                maxLength={5}
                value={form.alamat.kodePos}
                onChange={(e) => handleNestedChange('alamat', 'kodePos', e.target.value)}
              />
              {errors['alamat.kodePos'] && (
                <span className="field-error">{errors['alamat.kodePos']}</span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Menyimpan...' : isAdmin ? 'Simpan ke API & Riwayat' : 'Kirim Pengajuan'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setForm(createInitialForm(user));
                  setErrors({});
                }}
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        <div className="card preview-card">
          <h3>Preview State Bersarang (Live)</h3>
          <p className="card-meta" style={{ marginBottom: '0.6rem' }}>
            Objek state JavaScript yang dikirim saat submit:
          </p>
          <pre className="json-preview">{JSON.stringify(form, null, 2)}</pre>
        </div>
      </div>

      {submissions.length > 0 && (
        <div style={{ marginTop: '1.75rem' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Riwayat Input Form Data</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Merek</th>
                  <th>RAM / Memori</th>
                  <th>Alamat Kota</th>
                  <th>Oleh</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.nama}</strong>
                    </td>
                    <td>{s.merk}</td>
                    <td>
                      {s.spesifikasi?.ram || '-'} / {s.spesifikasi?.penyimpanan || '-'}
                    </td>
                    <td>
                      {s.alamat?.kota}, {s.alamat?.provinsi} ({s.alamat?.kodePos})
                    </td>
                    <td>
                      {s.oleh} <span className="badge">{s.role}</span>
                    </td>
                    <td>
                      <span className={`badge ${s.savedToApi ? 'success' : 'warn'}`}>
                        {s.savedToApi ? 'Tersimpan ke MongoDB' : 'Pengajuan User'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
