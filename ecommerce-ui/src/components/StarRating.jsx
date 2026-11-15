// src/components/StarRating.jsx
// Menampilkan rata-rata rating dalam bentuk bintang.
export default function StarRating({ average, total, compact = false }) {
  if (!total) return <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 700 }}>Belum ada ulasan</span>

  const filled = Math.round(average)

  return (
    <span className="stars" title={`${average} dari 5`}>
      <span style={{ letterSpacing: '0.05em' }}>
        {'★'.repeat(filled)}
        <span style={{ color: '#d4d4d8' }}>{'☆'.repeat(5 - filled)}</span>
      </span>
      {!compact && (
        <span className="muted">
          {Number(average).toFixed(1)} <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>({total} ulasan)</span>
        </span>
      )}
    </span>
  )
}
