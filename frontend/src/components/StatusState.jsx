export function LoadingState({ message = 'Memuat data dari API...' }) {
  return <div className="state-box">{message}</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box error">
      <p style={{ fontWeight: 600, marginBottom: '0.4rem' }}>Terjadi Kesalahan</p>
      <p style={{ marginBottom: onRetry ? '1rem' : 0 }}>{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Coba Lagi
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = 'Belum ada data tersedia.' }) {
  return <div className="state-box">{message}</div>;
}
