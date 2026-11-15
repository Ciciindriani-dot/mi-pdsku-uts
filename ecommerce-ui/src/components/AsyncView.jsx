// src/components/AsyncView.jsx
export default function AsyncView({ loading, error, onRetry, children }) {
  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner"></div>
        <p style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.9rem' }}>
          Memuat data...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <p>{error.message}</p>
        </div>
        <button type="button" onClick={onRetry} className="btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
          Coba lagi
        </button>
      </div>
    )
  }

  return children
}
