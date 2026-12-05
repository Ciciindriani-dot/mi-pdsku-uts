// src/pages/LoginPage.jsx
// Halaman login: username dan password, lalu kembali ke halaman yang tadi dituju.

import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { describeError } from '../utils/format'

export default function LoginPage() {
  const { user, notice, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  // Sudah login: tidak perlu melihat halaman ini.
  if (user) return <Navigate to={from} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await login(username, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err)
      setSubmitting(false)
    }
  }

  return (
    <section className="login-wrapper">
      <div className="login-card">
        <div className="login-card-header">
          <span className="badge badge-accent">Akses Akun</span>
          <h1>Masuk</h1>
          <p className="muted">Masuk untuk mengelola keranjang belanja dan menulis ulasan produk.</p>
        </div>

        {notice && (
          <div className="alert alert-info">
            <p>{notice}</p>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              value={username}
              autoComplete="username"
              placeholder="Masukkan username..."
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              autoComplete="current-password"
              placeholder="Masukkan password..."
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && (
            <div className="alert alert-error" style={{ margin: 0 }}>
              <p>{describeError(error)}</p>
            </div>
          )}

          <button type="submit" className="btn-accent login-submit" disabled={submitting}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
              <polyline points="10 17 15 12 10 7"></polyline>
              <line x1="15" y1="12" x2="3" y2="12"></line>
            </svg>
            {submitting ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>

        <div className="login-hint">
          <span className="badge">Info Akun</span>
          <p className="muted">Akun contoh: budi, siti, atau admin. Password: rahasia123</p>
        </div>
      </div>
    </section>
  )
}
