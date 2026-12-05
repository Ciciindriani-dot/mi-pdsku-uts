// src/components/ReviewForm.jsx
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { createReview } from '../api/reviewApi'
import { useAuth } from '../auth/AuthContext'
import { describeError } from '../utils/format'

export default function ReviewForm({ productId, onCreated }) {
  const { user } = useAuth()
  const location = useLocation()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await createReview({ productId, userId: user.id, rating, comment })
      setComment('')
      onCreated()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  // Review hanya bisa ditulis oleh user yang sudah login.
  if (!user) {
    return (
      <div className="review-login-prompt">
        <p style={{ margin: 0, fontWeight: 700 }}>
          <Link to="/login" state={{ from: location.pathname }} className="inline-login-link">
            Masuk
          </Link>{' '}
          untuk menulis review.
        </p>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1.1rem' }}>
          Tulis review sebagai {user.name}
        </h3>
        <span className="badge badge-accent">User ID: {user.id}</span>
      </div>

      <label>
        Rating Produk
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {'★'.repeat(n)} ({n} dari 5 bintang)
            </option>
          ))}
        </select>
      </label>

      <label>
        Komentar & Pengalaman
        <textarea
          rows="3"
          maxLength="1000"
          placeholder="Ceritakan kepuasan dan performa produk ini kepada pengguna lain..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>

      {error && (
        <div className="alert alert-error">
          <p>{describeError(error)}</p>
        </div>
      )}

      <button type="submit" className="btn-accent" disabled={submitting} style={{ alignSelf: 'flex-start', padding: '0.75rem 1.5rem' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>
        {submitting ? 'Mengirim...' : 'Kirim Ulasan Sekarang'}
      </button>
    </form>
  )
}
