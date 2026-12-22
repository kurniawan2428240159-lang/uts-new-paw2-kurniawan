import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { LoadingState, ErrorState } from '@/components/StatusState';

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function HomePage() {
  const { user, isAdmin } = useAuth();
  const [ponsel, setPonsel] = useState([]);
  const [merekCount, setMerekCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const [ponselData, merekData] = await Promise.all([api.getPonsel(), api.getMerek()]);
      setPonsel(Array.isArray(ponselData) ? ponselData : []);
      setMerekCount(Array.isArray(merekData) ? merekData.length : 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const totalStok = ponsel.reduce((sum, p) => sum + (Number(p.stok) || 0), 0);
  const featured = ponsel.slice(0, 3);

  return (
    <div>
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-eyebrow">
            {isAdmin ? 'Mode Administrator' : 'Mode Pembeli'} &bull; Toko Ponsel
          </span>
          <h1 className="hero-title">
            Halo, {user?.namaLengkap || 'Pengguna'}
          </h1>
          <p className="hero-subtitle">
            {isAdmin
              ? 'Kelola katalog smartphone, stok, dan daftar merek langsung dari satu dashboard yang terhubung ke MongoDB.'
              : 'Jelajahi koleksi smartphone terbaru, lihat spesifikasi lengkap, dan lakukan pembelian langsung dengan stok real-time.'}
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/ponsel" className="btn btn-hero-primary">
            {isAdmin ? 'Kelola Ponsel' : 'Belanja Ponsel'} &rarr;
          </Link>
          <Link to="/merek" className="btn btn-hero-ghost">
            Lihat Merek
          </Link>
        </div>
      </section>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={loadSummary} />
      ) : (
        <>
          <div className="stats-row">
            <div className="card stat-card card-hover">
              <div className="stat-top">
                <span className="badge">Katalog</span>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>GET /ponsel</span>
              </div>
              <p className="stat-value">{ponsel.length}</p>
              <p className="card-meta" style={{ marginBottom: 0 }}>
                Model ponsel tersedia di toko
              </p>
            </div>

            <div className="card stat-card card-hover">
              <div className="stat-top">
                <span className="badge success">Brand</span>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>GET /merekponsel</span>
              </div>
              <p className="stat-value">{merekCount}</p>
              <p className="card-meta" style={{ marginBottom: 0 }}>
                Merek resmi terdaftar
              </p>
            </div>

            <div className="card stat-card card-hover">
              <div className="stat-top">
                <span className="badge warn">Inventori</span>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Real-time</span>
              </div>
              <p className="stat-value">{totalStok}</p>
              <p className="card-meta" style={{ marginBottom: 0 }}>
                Total unit siap kirim
              </p>
            </div>
          </div>

          {featured.length > 0 && (
            <section>
              <div className="section-heading">
                <h2>Ponsel Pilihan</h2>
                <Link to="/ponsel" className="btn btn-sm">
                  Lihat Semua &rarr;
                </Link>
              </div>
              <div className="card-grid">
                {featured.map((item) => (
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
                        <Link to={`/ponsel/${item._id}`} className="btn btn-sm btn-primary">
                          Detail
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
