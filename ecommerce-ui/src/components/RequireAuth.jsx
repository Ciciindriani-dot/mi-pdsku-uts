// src/components/RequireAuth.jsx
// Penjaga halaman: yang belum login diarahkan ke halaman login.

import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function RequireAuth({ children, role }) {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) {
    return (
      <div className="loading-box">
        <div className="spinner"></div>
        <p style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.9rem' }}>
          Memuat...
        </p>
      </div>
    )
  }

  // state.from menyimpan halaman yang tadi dituju, supaya setelah login kita kembali ke sana.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  if (role && user.role !== role) {
    return (
      <section className="empty-state" style={{ maxWidth: '540px', margin: '2.5rem auto' }}>
        <span className="badge" style={{ background: 'var(--accent-coral-light)', marginBottom: '1rem' }}>
          403 · Akses Ditolak
        </span>
        <h3>Khusus Admin</h3>
        <p>Hanya akun admin yang dapat mengakses halaman ini.</p>
        <Link to="/">
          <button type="button" className="btn-accent">
            Kembali ke Katalog →
          </button>
        </Link>
      </section>
    )
  }

  return children
}
