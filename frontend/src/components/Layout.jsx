import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const APP_TITLE = import.meta.env.VITE_APP_TITLE || 'PAW2 - Toko Ponsel & Merek';

export default function Layout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand">
            {APP_TITLE}
          </Link>
          <nav className="nav-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Beranda
            </NavLink>
            <NavLink to="/ponsel" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Produk
            </NavLink>
            <NavLink to="/merek" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Merek
            </NavLink>
            {isAdmin && (
              <NavLink to="/form-data" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Form Data
              </NavLink>
            )}
          </nav>

          <div className="nav-auth">
            {isAuthenticated ? (
              <>
                <span className="user-pill">
                  {user.namaLengkap}{' '}
                  <span className={`badge ${user.role === 'admin' ? 'warn' : 'success'}`}>
                    {user.role.toUpperCase()}
                  </span>
                </span>
                <button type="button" className="btn btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-sm btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>

      <footer className="footer">
        Frontend Vite + React Router &bull; Terhubung ke API Backend Express &amp; MongoDB
      </footer>
    </div>
  );
}
