// src/pages/CartPage.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCartDetail } from '../api/aggregate'
import { clearCart, removeCartItem, updateCartItem } from '../api/cartApi'
import { useAuth } from '../auth/AuthContext'
import AsyncView from '../components/AsyncView'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatRupiah } from '../utils/format'
import { getProductImage } from '../utils/productImages'

export default function CartPage() {
  const { user } = useAuth()
  const userId = user.id // halaman ini hanya bisa dibuka setelah login (lihat RequireAuth)
  const { loading, data, error, reload } = useAsync(() => getCartDetail(userId), [userId])
  const [actionError, setActionError] = useState(null)

  async function run(action) {
    setActionError(null)
    try {
      await action()
      reload()
    } catch (err) {
      setActionError(err)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h1>Keranjang Belanja</h1>
            <p>Periksa daftar pesanan Anda sebelum melanjutkan ke pembayaran.</p>
          </div>
          <span className="badge badge-accent" style={{ padding: '0.45rem 0.85rem' }}>
            {user.name} (ID: {userId})
          </span>
        </div>
      </div>

      {actionError && (
        <div className="alert alert-error">
          <p>{describeError(actionError)}</p>
        </div>
      )}

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && data.items.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🛒</div>
            <h3>Keranjang Anda Kosong</h3>
            <p>Belum ada produk yang ditambahkan ke keranjang belanja Anda.</p>
            <Link to="/">
              <button type="button" className="btn-accent" style={{ padding: '0.8rem 1.75rem', fontSize: '0.95rem' }}>
                Mulai Belanja Sekarang →
              </button>
            </Link>
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="cart-card">
            <table>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Harga Satuan</th>
                  <th style={{ textAlign: 'center' }}>Jumlah</th>
                  <th>Subtotal</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => {
                  const img = item.product ? getProductImage(item.product) : ''
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="cart-item-preview">
                          {img && <img src={img} alt={item.product?.name} className="cart-item-img" />}
                          <div>
                            {item.product ? (
                              <div style={{ fontWeight: 800 }}>{item.product.name}</div>
                            ) : (
                              <em className="muted">Produk tidak tersedia</em>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>
                        {item.product ? formatRupiah(item.product.price) : '-'}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div className="qty-stepper" style={{ display: 'inline-flex' }}>
                          <button
                            type="button"
                            aria-label="Kurangi"
                            disabled={item.quantity <= 1}
                            onClick={() => run(() => updateCartItem(item.id, item.quantity - 1))}
                          >
                            −
                          </button>
                          <span className="qty" style={{ lineHeight: '2.5rem' }}>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Tambah"
                            onClick={() => run(() => updateCartItem(item.id, item.quantity + 1))}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td style={{ fontWeight: 900, fontSize: '1.05rem' }}>
                        {item.product
                          ? formatRupiah(Number(item.product.price) * item.quantity)
                          : '-'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn-danger"
                          style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
                          onClick={() => run(() => removeCartItem(item.id))}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                          Hapus
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <div className="cart-summary">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => run(() => clearCart(userId))}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18"></path>
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                </svg>
                Kosongkan Keranjang
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <p className="total">
                  Total Belanja: <strong>{formatRupiah(data.totalPrice)}</strong>
                </p>
              </div>
            </div>
          </div>
        )}
      </AsyncView>
    </section>
  )
}
