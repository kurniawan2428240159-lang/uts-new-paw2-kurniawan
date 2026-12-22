import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/api/client';
import { LoadingState, ErrorState, EmptyState } from '@/components/StatusState';

export default function MerekPage() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);

  const [nama, setNama] = useState('');
  const [negaraAsal, setNegaraAsal] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editItem, setEditItem] = useState(null);
  const [editNama, setEditNama] = useState('');
  const [editNegaraAsal, setEditNegaraAsal] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getMerek();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      await api.createMerek({
        nama: nama.trim(),
        negaraAsal: negaraAsal.trim(),
      });
      setNama('');
      setNegaraAsal('');
      setNotice({ type: 'success', text: 'Merek baru berhasil ditambahkan.' });
      await loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (item) => {
    setEditItem(item);
    setEditNama(item.nama || '');
    setEditNegaraAsal(item.negaraAsal || '');
    setNotice(null);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editItem) return;
    setSavingEdit(true);
    setNotice(null);
    try {
      await api.updateMerek(editItem._id, {
        nama: editNama.trim(),
        negaraAsal: editNegaraAsal.trim(),
      });
      setEditItem(null);
      setNotice({ type: 'success', text: 'Data merek berhasil diperbarui.' });
      await loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daftar Merek</h1>
          <p className="page-subtitle">
            Data dari API <code>/merekponsel</code> ({items.length} merek)
          </p>
        </div>
        <button type="button" className="btn" onClick={loadData}>
          Muat Ulang
        </button>
      </div>

      {notice && <div className={`alert ${notice.type}`}>{notice.text}</div>}

      {isAdmin ? (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h3 style={{ marginBottom: '0.8rem' }}>Tambah Merek Baru</h3>
          <form onSubmit={handleSubmit} className="inline-form">
            <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
              <label htmlFor="merek-nama">Nama Merek</label>
              <input
                id="merek-nama"
                className="input"
                required
                placeholder="Contoh: Realme"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
              <label htmlFor="merek-negara">Negara Asal</label>
              <input
                id="merek-negara"
                className="input"
                placeholder="Contoh: Indonesia"
                value={negaraAsal}
                onChange={(e) => setNegaraAsal(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Menyimpan...' : '+ Tambah Merek'}
            </button>
          </form>
        </div>
      ) : (
        <div className="alert" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569' }}>
          Mode <strong>User</strong>: Anda hanya dapat melihat daftar merek. Penambahan merek khusus <strong>Admin</strong>.
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : items.length === 0 ? (
        <EmptyState message="Belum ada data merek di database." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Merek</th>
                <th>Negara Asal</th>
                <th>Dibuat Pada</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item._id}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{item.nama}</strong>
                  </td>
                  <td>{item.negaraAsal || '-'}</td>
                  <td>{item.createdAt ? new Date(item.createdAt).toLocaleString('id-ID') : '-'}</td>
                  {isAdmin && (
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => openEditModal(item)}
                      >
                        Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editItem && (
        <div className="modal-backdrop" onClick={() => setEditItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Merek</h2>
              <button type="button" className="btn btn-sm" onClick={() => setEditItem(null)}>
                Tutup
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="form-grid">
              <div className="form-group">
                <label htmlFor="edit-merek-nama">Nama Merek</label>
                <input
                  id="edit-merek-nama"
                  className="input"
                  required
                  value={editNama}
                  onChange={(e) => setEditNama(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-merek-negara">Negara Asal</label>
                <input
                  id="edit-merek-negara"
                  className="input"
                  value={editNegaraAsal}
                  onChange={(e) => setEditNegaraAsal(e.target.value)}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setEditItem(null)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingEdit}>
                  {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
