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
        <div className="card-header-row">
          <h3 className="card-title">
            <Link to={`/products/${id}`}>{name}</Link>
          </h3>
          <span className="badge badge-stock">{stock} unit</span>
        </div>

        <div className="card-price-row">
          <span className="price-tag">{formatRupiah(price)}</span>
        </div>

        <div className="card-footer">
          <div className="card-rating-slot">
            {rating ? (
              <StarRating average={rating.average_rating} total={rating.total_reviews} />
            ) : (
              <span className="rating-empty">Belum ada ulasan</span>
            )}
          </div>
          <Link to={`/products/${id}`} className="card-detail-link">
            <button type="button" className="btn-card-detail">
              Lihat Detail →
            </button>
          </Link>
        </div>
      </div>
    </article>
  )
}
