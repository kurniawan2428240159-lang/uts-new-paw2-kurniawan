import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [roleTab, setRoleTab] = useState('user');
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.email.trim()) {
      next.email = 'Email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Format email tidak valid.';
    }

    if (!form.password) {
      next.password = 'Password wajib diisi.';
    } else if (form.password.length < 6) {
      next.password = 'Password minimal 6 karakter.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    setSubmitError('');
  };

  const fillDemo = (role) => {
    setRoleTab(role);
    setErrors({});
    setSubmitError('');
    if (role === 'admin') {
      setForm({ email: 'admin@paw2.id', password: 'admin123' });
    } else {
      setForm({ email: 'user@paw2.id', password: 'user123' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const result = await login(form.email, form.password, roleTab);
      if (!result.ok) {
        setSubmitError(result.message);
        return;
      }

      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>
          Login {roleTab === 'admin' ? 'Admin' : 'User'}
        </h1>
        <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
          Masuk sesuai peran akun untuk mengakses fitur aplikasi.
        </p>

        <div className="role-tabs">
          <button
            type="button"
            className={`role-tab${roleTab === 'user' ? ' active' : ''}`}
            onClick={() => {
              setRoleTab('user');
              setSubmitError('');
            }}
          >
            Login User
          </button>
          <button
            type="button"
            className={`role-tab${roleTab === 'admin' ? ' active' : ''}`}
            onClick={() => {
              setRoleTab('admin');
              setSubmitError('');
            }}
          >
            Login Admin
          </button>
        </div>

        {submitError && <div className="alert error">{submitError}</div>}

        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className={`input${errors.email ? ' input-error' : ''}`}
              placeholder={roleTab === 'admin' ? 'admin@paw2.id' : 'user@paw2.id'}
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className={`input${errors.password ? ' input-error' : ''}`}
              placeholder="Minimal 6 karakter"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Memproses...' : `Masuk sebagai ${roleTab === 'admin' ? 'Admin' : 'User'}`}
          </button>
        </form>

        <div className="demo-box">
          <p className="demo-title">Akun Demo (klik untuk isi otomatis):</p>
          <div className="demo-actions">
            <button type="button" className="btn btn-sm" onClick={() => fillDemo('admin')}>
              Admin: admin@paw2.id / admin123
            </button>
            <button type="button" className="btn btn-sm" onClick={() => fillDemo('user')}>
              User: user@paw2.id / user123
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: '#64748b' }}>
          Belum punya akun? <Link to="/register">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}
