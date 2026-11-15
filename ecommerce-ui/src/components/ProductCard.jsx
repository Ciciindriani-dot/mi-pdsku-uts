// src/components/ProductCard.jsx
import { Link } from 'react-router-dom'
import { formatRupiah } from '../utils/format'
import { getProductImage } from '../utils/productImages'
import StarRating from './StarRating'

export default function ProductCard({ product }) {
  const { id, name, price, stock, rating } = product
  const imageUrl = getProductImage(product)

  return (
    <article className="card">
      <Link to={`/products/${id}`} className="card-image-wrap">
        {imageUrl ? (
          <img src={imageUrl} alt={name} loading="lazy" />
        ) : (
          <span className="muted">Gambar Produk</span>
        )}
      </Link>

      <div className="card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <h3 className="card-title">
            <Link to={`/products/${id}`}>{name}</Link>
          </h3>
          <span className="badge badge-stock">{stock} unit</span>
        </div>

        <div className="card-price-row">
          <span className="price-tag">{formatRupiah(price)}</span>
        </div>

        <div className="card-footer">
          <div>
            {rating ? (
              <StarRating average={rating.average_rating} total={rating.total_reviews} />
            ) : (
              <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 700 }}>Rating tidak tersedia</span>
            )}
          </div>
          <Link to={`/products/${id}`}>
            <button type="button" style={{ padding: '0.4rem 0.85rem', fontSize: '0.75rem' }}>
              Lihat Detail →
            </button>
          </Link>
        </div>
      </div>
    </article>
  )
}
