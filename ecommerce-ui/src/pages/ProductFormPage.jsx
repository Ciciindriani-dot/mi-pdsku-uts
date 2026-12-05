// src/pages/ProductFormPage.jsx
// Halaman khusus admin untuk menambah atau mengubah produk.

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createProduct, getProduct, updateProduct } from '../api/productApi'
import AsyncView from '../components/AsyncView'
import { useAsync } from '../hooks/useAsync'
import { describeError } from '../utils/format'
import { getProductImage } from '../utils/productImages'

const MAX_IMAGE_BYTES = 2 * 1024 * 1024

function ProductForm({ product, isEdit }) {
  const navigate = useNavigate()

  const [name, setName] = useState(product?.name ?? '')
  const [price, setPrice] = useState(product?.price !== undefined ? String(product.price) : '')
  const [stock, setStock] = useState(product?.stock !== undefined ? String(product.stock) : '0')
  const [description, setDescription] = useState(product?.description ?? '')
  const [imageBase64, setImageBase64] = useState('')
  const [previewUrl, setPreviewUrl] = useState(product ? getProductImage(product) : '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > MAX_IMAGE_BYTES) {
      setError({ message: 'Ukuran gambar maksimal 2 MB' })
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '')
      setImageBase64(dataUrl)
      setPreviewUrl(dataUrl)
      setError(null)
    }
    reader.readAsDataURL(file)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)

    if (!isEdit && !imageBase64) {
      setError({ message: 'Gambar produk wajib dipilih' })
      return
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      stock: Number(stock),
      ...(imageBase64 ? { image: imageBase64 } : {}),
    }

    setSubmitting(true)
    try {
      if (isEdit) {
        await updateProduct(product.id, payload)
        navigate(`/products/${product.id}`)
      } else {
        const created = await createProduct(payload)
        navigate(`/products/${created.id}`)
      }
    } catch (err) {
      setError(err)
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-form-card">
      <div className="login-card-header">
        <span className="badge badge-accent">Panel Admin</span>
        <h1>{isEdit ? 'Ubah Produk' : 'Tambah Produk Baru'}</h1>
        <p className="muted">
          {isEdit
            ? 'Perbarui informasi produk. Kosongkan pilihan gambar jika tidak ingin mengganti foto.'
            : 'Tambahkan produk baru ke katalog toko. Pemeriksaan izin admin dilakukan di API Gateway.'}
        </p>
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        <label>
          Nama Produk
          <input
            value={name}
            placeholder="Contoh: Mousepad Gaming XL"
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>

        <div className="admin-form-row">
          <label>
            Harga (Rp)
            <input
              type="number"
              min="1"
              step="1"
              value={price}
              placeholder="150000"
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </label>

          <label>
            Stok (Unit)
            <input
              type="number"
              min="0"
              step="1"
              value={stock}
              placeholder="10"
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </label>
        </div>

        <label>
          Deskripsi Produk
          <textarea
            rows="4"
            value={description}
            placeholder="Jelaskan spesifikasi dan keunggulan produk..."
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <label>
          {isEdit ? 'Ganti Gambar Produk (Opsional, maks. 2 MB)' : 'Gambar Produk (Wajib, maks. 2 MB)'}
          <input type="file" accept="image/*" onChange={handleImageChange} />
        </label>

        {previewUrl && (
          <div className="admin-image-preview">
            <img src={previewUrl} alt="Preview produk" />
          </div>
        )}

        {error && (
          <div className="alert alert-error" style={{ margin: 0 }}>
            <p>{describeError(error)}</p>
          </div>
        )}

        <div className="admin-form-actions">
          <button type="submit" className="btn-accent" disabled={submitting}>
            {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Produk'}
          </button>
          <Link to={isEdit ? `/products/${product.id}` : '/'}>
            <button type="button" className="btn-secondary">
              Batal
            </button>
          </Link>
        </div>
      </form>
    </div>
  )
}

export default function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { loading, data, error, reload } = useAsync(
    () => (isEdit ? getProduct(id) : Promise.resolve(null)),
    [id, isEdit],
  )

  return (
    <section>
      <Link to={isEdit ? `/products/${id}` : '/'} className="back-link">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        {isEdit ? 'Kembali ke detail produk' : 'Kembali ke katalog'}
      </Link>

      {isEdit ? (
        <AsyncView loading={loading} error={error} onRetry={reload}>
          {data && <ProductForm key={data.id} product={data} isEdit />}
        </AsyncView>
      ) : (
        <ProductForm key="new" product={null} isEdit={false} />
      )}
    </section>
  )
}
