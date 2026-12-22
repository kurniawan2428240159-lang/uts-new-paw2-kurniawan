import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="state-box">
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: '#0f172a' }}>404</h1>
      <p style={{ marginBottom: '1.25rem' }}>Halaman yang Anda cari tidak ditemukan.</p>
      <Link to="/" className="btn btn-primary">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
