import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '@/api/client';
import { LoadingState, ErrorState } from '@/components/StatusState';

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function PonselDetailPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getPonselById(id);
      setItem(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Detail Produk</h1>
          <p className="page-subtitle">
            Endpoint: <code>GET /ponsel/{id}</code>
          </p>
        </div>
        <Link to="/ponsel" className="btn">
          &larr; Kembali
        </Link>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDetail} />
      ) : (
        <div className="card">
          <h2>{item.nama}</h2>
          <p className="price" style={{ marginTop: '0.35rem' }}>
            {formatRupiah(item.harga)}
          </p>

          <dl className="detail-list">
            <dt>ID</dt>
            <dd>
              <code>{item._id}</code>
            </dd>
            <dt>Merek</dt>
            <dd>{item.merk}</dd>
            <dt>Stok</dt>
            <dd>{item.stok}</dd>
            <dt>RAM</dt>
            <dd>{item.spesifikasi?.ram || '-'}</dd>
            <dt>Penyimpanan</dt>
            <dd>{item.spesifikasi?.penyimpanan || '-'}</dd>
            <dt>Warna</dt>
            <dd>{item.spesifikasi?.warna || '-'}</dd>
            <dt>Dibuat Pada</dt>
            <dd>{item.createdAt ? new Date(item.createdAt).toLocaleString('id-ID') : '-'}</dd>
          </dl>
        </div>
      )}
    </div>
  );
}
