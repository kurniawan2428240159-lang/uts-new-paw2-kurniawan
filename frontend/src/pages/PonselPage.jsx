import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/api/client';
import { LoadingState, ErrorState, EmptyState } from '@/components/StatusState';

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const emptyForm = {
  nama: '',
  merk: '',
  ram: '',
  penyimpanan: '',
  warna: '',
  harga: '',
  stok: '',
};

export default function PonselPage() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [merekList, setMerekList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [search, setSearch] = useState('');
  const [merkFilter, setMerkFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const [buyItem, setBuyItem] = useState(null);
  const [buyQty, setBuyQty] = useState(1);
  const [buying, setBuying] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ponselData, merekData] = await Promise.all([api.getPonsel(), api.getMerek()]);
      setItems(Array.isArray(ponselData) ? ponselData : []);
      setMerekList(Array.isArray(merekData) ? merekData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const merkOptions = useMemo(() => {
    const names = new Set([
      ...merekList.map((m) => m.nama).filter(Boolean),
      ...items.map((i) => i.merk).filter(Boolean),
    ]);
    return Array.from(names).sort();
  }, [merekList, items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchMerk = !merkFilter || item.merk === merkFilter;
      const matchSearch =
        !q ||
        item.nama?.toLowerCase().includes(q) ||
        item.merk?.toLowerCase().includes(q) ||
        item.spesifikasi?.ram?.toLowerCase().includes(q) ||
        item.spesifikasi?.warna?.toLowerCase().includes(q);
      return matchMerk && matchSearch;
    });
  }, [items, search, merkFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setNotice(null);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setForm({
      nama: item.nama || '',
      merk: item.merk || '',
      ram: item.spesifikasi?.ram || '',
      penyimpanan: item.spesifikasi?.penyimpanan || '',
      warna: item.spesifikasi?.warna || '',
      harga: item.harga ?? '',
      stok: item.stok ?? '',
    });
    setNotice(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);

    const payload = {
      nama: form.nama.trim(),
      merk: form.merk.trim(),
      spesifikasi: {
        ram: form.ram.trim(),
        penyimpanan: form.penyimpanan.trim(),
        warna: form.warna.trim(),
      },
      harga: Number(form.harga),
      stok: Number(form.stok),
    };

    try {
      if (editingId) {
        await api.updatePonsel(editingId, payload);
        setNotice({ type: 'success', text: 'Produk berhasil diperbarui.' });
      } else {
        await api.createPonsel(payload);
        setNotice({ type: 'success', text: 'Produk baru berhasil ditambahkan.' });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus produk "${item.nama}"?`)) return;
    setNotice(null);
    try {
      await api.deletePonsel(item._id);
      setNotice({ type: 'success', text: `Produk "${item.nama}" berhasil dihapus.` });
      await loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const openBuyModal = (item) => {
    setBuyItem(item);
    setBuyQty(1);
    setNotice(null);
  };

  const handleBuySubmit = async (e) => {
    e.preventDefault();
    if (!buyItem) return;
    setBuying(true);
    setNotice(null);
    try {
      const res = await api.buyPonsel(buyItem._id, Number(buyQty));
      setNotice({
        type: 'success',
        text: `${res.message} — Total: ${formatRupiah(res.totalHarga)}.`,
      });
      setBuyItem(null);
      await loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBuying(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daftar Produk</h1>
          <p className="page-subtitle">
            Kelola data produk dari API <code>/ponsel</code> ({filteredItems.length} item)
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn" onClick={loadData}>
            Muat Ulang
          </button>
          {isAdmin && (
            <button type="button" className="btn btn-primary" onClick={openCreateModal}>
              + Tambah Produk
            </button>
          )}
        </div>
      </div>

      {notice && <div className={`alert ${notice.type}`}>{notice.text}</div>}

      <div className="toolbar">
        <input
          type="search"
          className="input search-input"
          placeholder="Cari nama ponsel, merek, RAM, atau warna..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select"
          value={merkFilter}
          onChange={(e) => setMerkFilter(e.target.value)}
        >
          <option value="">Semua Merek</option>
          {merkOptions.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : filteredItems.length === 0 ? (
        <EmptyState message="Tidak ada produk yang cocok dengan pencarian." />
      ) : (
        <div className="card-grid">
          {filteredItems.map((item) => (
            <article key={item._id} className="card card-hover product-card">
              <div className="product-card-visual">
                <span className="badge brand-pill">{item.merk}</span>
                <span
                  className={`badge ${
                    item.stok > 10 ? 'success' : item.stok > 0 ? 'warn' : 'danger'
                  }`}
                >
                  {item.stok > 0 ? `Stok ${item.stok}` : 'Habis'}
                </span>
              </div>
              <div className="product-card-body">
                <h3 className="product-card-title">{item.nama}</h3>
                <div className="spec-chips">
                  <span className="spec-chip">{item.spesifikasi?.ram || '-'} RAM</span>
                  <span className="spec-chip">{item.spesifikasi?.penyimpanan || '-'}</span>
                  <span className="spec-chip">{item.spesifikasi?.warna || '-'}</span>
                </div>
                <div className="card-footer">
                  <div>
                    <span className="price-label">Harga</span>
                    <span className="price">{formatRupiah(item.harga)}</span>
                  </div>
                  <div className="card-actions">
                    <Link to={`/ponsel/${item._id}`} className="btn btn-sm">
                      Detail
                    </Link>
                    {isAdmin ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => openEditModal(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(item)}
                        >
                          Hapus
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        disabled={item.stok <= 0}
                        onClick={() => openBuyModal(item)}
                      >
                        {item.stok > 0 ? 'Beli' : 'Stok Habis'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Produk' : 'Tambah Produk'}</h2>
              <button type="button" className="btn btn-sm" onClick={() => setModalOpen(false)}>
                Tutup
              </button>
            </div>

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-group">
                <label htmlFor="nama">Nama Produk</label>
                <input
                  id="nama"
                  className="input"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="merk">Merek</label>
                <select
                  id="merk"
                  className="select"
                  required
                  value={form.merk}
                  onChange={(e) => setForm({ ...form, merk: e.target.value })}
                >
                  <option value="">-- Pilih Merek --</option>
                  {merkOptions.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                {merekList.length === 0 && (
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    Belum ada merek di database. Tambahkan terlebih dahulu di menu{' '}
                    <Link to="/merek">Merek</Link>.
                  </span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="harga">Harga (Rp)</label>
                  <input
                    id="harga"
                    type="text"
                    inputMode="numeric"
                    className="input"
                    required
                    placeholder="Contoh: 150000"
                    value={form.harga}
                    onChange={(e) =>
                      setForm({ ...form, harga: e.target.value.replace(/\D/g, '') })
                    }
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="stok">Stok</label>
                  <input
                    id="stok"
                    type="number"
                    min="0"
                    className="input"
                    required
                    value={form.stok}
                    onChange={(e) => setForm({ ...form, stok: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ram">RAM</label>
                  <input
                    id="ram"
                    className="input"
                    placeholder="Contoh: 8 GB"
                    value={form.ram}
                    onChange={(e) => setForm({ ...form, ram: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="penyimpanan">Penyimpanan</label>
                  <input
                    id="penyimpanan"
                    className="input"
                    placeholder="Contoh: 256 GB"
                    value={form.penyimpanan}
                    onChange={(e) => setForm({ ...form, penyimpanan: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="warna">Warna</label>
                <input
                  id="warna"
                  className="input"
                  placeholder="Contoh: Titanium Gray"
                  value={form.warna}
                  onChange={(e) => setForm({ ...form, warna: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setModalOpen(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {buyItem && (
        <div className="modal-backdrop" onClick={() => setBuyItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Beli Produk</h2>
              <button type="button" className="btn btn-sm" onClick={() => setBuyItem(null)}>
                Tutup
              </button>
            </div>

            <form onSubmit={handleBuySubmit} className="form-grid">
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>{buyItem.nama}</h3>
                <p className="card-meta" style={{ marginBottom: 0 }}>
                  Merek: <strong>{buyItem.merk}</strong> &bull; Harga satuan:{' '}
                  <strong>{formatRupiah(buyItem.harga)}</strong> &bull; Stok tersedia:{' '}
                  <strong>{buyItem.stok}</strong>
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="buy-qty">Jumlah Beli</label>
                <input
                  id="buy-qty"
                  type="number"
                  min="1"
                  max={buyItem.stok}
                  className="input"
                  required
                  value={buyQty}
                  onChange={(e) => setBuyQty(e.target.value)}
                />
              </div>

              <div className="card" style={{ background: '#f8fafc', padding: '0.9rem' }}>
                <span style={{ color: '#64748b', fontSize: '0.88rem' }}>Total Pembayaran</span>
                <div className="price" style={{ fontSize: '1.35rem' }}>
                  {formatRupiah(buyItem.harga * (Number(buyQty) || 0))}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setBuyItem(null)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={buying}>
                  {buying ? 'Memproses...' : 'Konfirmasi Beli'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
