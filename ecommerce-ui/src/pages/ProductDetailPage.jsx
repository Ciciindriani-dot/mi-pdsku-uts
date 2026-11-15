// src/pages/ProductDetailPage.jsx
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductDetail } from '../api/aggregate'
import { addToCart } from '../api/cartApi'
import AsyncView from '../components/AsyncView'
import ReviewForm from '../components/ReviewForm'
import StarRating from '../components/StarRating'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatRupiah } from '../utils/format'
import { getProductImage } from '../utils/productImages'

export default function ProductDetailPage({ userId }) {
  const { id } = useParams()
  const { loading, data, error, reload } = useAsync(() => getProductDetail(id), [id])
  const [quantity, setQuantity] = useState('1')
  const [cartMessage, setCartMessage] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleAddToCart() {
    const amount = Math.max(1, Number(quantity) || 1)
    setSubmitting(true)
    try {
      await addToCart(userId, Number(id), amount)
      setCartMessage({ type: 'success', text: 'Produk berhasil masuk ke keranjang!' })
    } catch (err) {
      setCartMessage({ type: 'error', text: describeError(err) })
    } finally {
      setSubmitting(false)
    }
  }

  const imageUrl = data ? getProductImage(data.product) : ''

  return (
    <section>
      <Link to="/" className="back-link">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        Kembali ke daftar produk
      </Link>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="product-detail-layout">
              {/* Left Column: Visual Showcase */}
              <div className="product-detail-visual">
                <div style={{ alignSelf: 'flex-start', marginBottom: '1rem' }}>
                  <span className="badge badge-accent">PRODUK #{id}</span>
                </div>
                {imageUrl ? (
                  <img src={imageUrl} alt={data.product.name} />
                ) : (
                  <div style={{ padding: '4rem', textAlign: 'center', fontWeight: 800 }}>
                    Foto Produk
                  </div>
                )}
              </div>

              {/* Right Column: Information & Actions */}
              <div className="product-detail-info">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="badge badge-stock">Stok Tersedia: {data.product.stock} Unit</span>
                  {data.reviews && (
                    <StarRating
                      average={data.reviews.summary.average_rating}
                      total={data.reviews.summary.total_reviews}
                    />
                  )}
                </div>

                <h1 className="product-detail-title">{data.product.name}</h1>

                <div className="product-detail-price-box">
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase' }}>Harga:</span>
                  <span className="price-val">{formatRupiah(data.product.price)}</span>
                </div>

                <p className="product-detail-desc">{data.product.description}</p>

                <div className="purchase-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>Jumlah Beli:</span>
                      <div className="qty-stepper">
                        <button
                          type="button"
                          aria-label="Kurangi"
                          disabled={Number(quantity) <= 1}
                          onClick={() => setQuantity(String(Math.max(1, (Number(quantity) || 1) - 1)))}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={quantity}
                          aria-label="Jumlah"
                          onChange={(e) => setQuantity(e.target.value)}
                        />
                        <button
                          type="button"
                          aria-label="Tambah"
                          onClick={() => setQuantity(String((Number(quantity) || 1) + 1))}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-add-cart"
                      style={{ marginTop: 'auto' }}
                      onClick={handleAddToCart}
                      disabled={submitting}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                      </svg>
                      {submitting ? 'Memproses...' : 'Masukkan ke Keranjang'}
                    </button>
                  </div>
                </div>

                {cartMessage && (
                  <div className={`alert alert-${cartMessage.type}`}>
                    <p>{cartMessage.text}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Customer Reviews Section */}
            <div className="reviews-section">
              <div className="reviews-header">
                <h2>Ulasan Pelanggan</h2>
                {data.reviews && (
                  <span className="badge badge-accent">
                    {data.reviews.reviews.length} Ulasan
                  </span>
                )}
              </div>

              {data.reviews ? (
                <ul className="reviews">
                  {data.reviews.reviews.map((review) => (
                    <li key={review.id}>
                      <div className="review-top">
                        <div className="user-badge">
                          <span className="user-avatar-circle">{review.user_id}</span>
                          <span>User {review.user_id}</span>
                        </div>
                        <StarRating average={review.rating} total={1} compact />
                      </div>
                      <p>{review.comment || <em className="muted">Tanpa komentar ulasan.</em>}</p>
                      <small>
                        Diposting pada {new Date(review.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </small>
                    </li>
                  ))}
                  {data.reviews.reviews.length === 0 && (
                    <li style={{ textAlign: 'center', padding: '2.5rem', background: '#ffffff' }}>
                      <p style={{ fontWeight: 800, margin: '0 0 0.5rem' }}>Belum ada ulasan untuk produk ini.</p>
                      <span className="muted" style={{ fontWeight: 600 }}>Tulis ulasan pertama Anda di formulir bawah ini!</span>
                    </li>
                  )}
                </ul>
              ) : (
                <div className="alert alert-error">
                  <p>Review tidak dapat dimuat saat ini.</p>
                </div>
              )}

              <ReviewForm productId={Number(id)} userId={userId} onCreated={reload} />
            </div>
          </>
        )}
      </AsyncView>
    </section>
  )
}
