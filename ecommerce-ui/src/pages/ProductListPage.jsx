// src/pages/ProductListPage.jsx
import { Link } from 'react-router-dom'
import { getProductsWithRating } from '../api/aggregate'
import { useAuth } from '../auth/AuthContext'
import AsyncView from '../components/AsyncView'
import ProductCard from '../components/ProductCard'
import { useAsync } from '../hooks/useAsync'

export default function ProductListPage() {
  const { user } = useAuth()
  const { loading, data, error, reload } = useAsync(getProductsWithRating)

  return (
    <section>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h1>Katalog Produk</h1>
            <p>Peralatan komputer & gaming terbaik dengan harga transparan dan ulasan komunitas.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {data && (
              <span className="badge badge-accent" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem' }}>
                {data.length} Produk Siap Kirim
              </span>
            )}
            {user?.role === 'admin' && (
              <Link to="/products/new">
                <button type="button" className="btn-accent" style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  Tambah Produk
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <div className="grid">
            {data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </AsyncView>
    </section>
  )
}
