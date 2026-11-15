// src/pages/ProductListPage.jsx
import { getProductsWithRating } from '../api/aggregate'
import AsyncView from '../components/AsyncView'
import ProductCard from '../components/ProductCard'
import { useAsync } from '../hooks/useAsync'

export default function ProductListPage() {
  const { loading, data, error, reload } = useAsync(getProductsWithRating)

  return (
    <section>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h1>Katalog Produk</h1>
            <p>Peralatan komputer & gaming terbaik dengan harga transparan dan ulasan komunitas.</p>
          </div>
          {data && (
            <span className="badge badge-accent" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem' }}>
              {data.length} Produk Siap Kirim
            </span>
          )}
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
