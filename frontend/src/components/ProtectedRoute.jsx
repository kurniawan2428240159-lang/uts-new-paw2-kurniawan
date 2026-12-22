import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { LoadingState } from '@/components/StatusState';

export default function ProtectedRoute({ children, roles }) {
  const { user, isAuthenticated, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return <LoadingState message="Memverifikasi sesi login..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="state-box error">
        <p style={{ fontWeight: 700, marginBottom: '0.4rem' }}>Akses Ditolak</p>
        <p>Halaman ini hanya dapat diakses oleh role: {roles.join(', ')}.</p>
      </div>
    );
  }

  return children;
}
