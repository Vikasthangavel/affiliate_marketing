/**
 * ProductList.jsx — Real-time product listing with edit, delete & copy link
 *
 * "Copy Link" copies `window.location.origin + /product/:id` to clipboard.
 * That URL points to the product detail page on YOUR domain — not the affiliate link.
 */

import { useEffect, useState } from 'react'
import { collection, onSnapshot, deleteDoc, doc, orderBy, query } from 'firebase/firestore'
import { db } from '../firebase/config'
import Spinner from './Spinner'

export default function ProductList({ onEdit = () => {} }) {
  const [products,  setProducts]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [deleting,  setDeleting]  = useState(null)   // id being deleted
  const [copied,    setCopied]    = useState(null)   // id whose link was just copied
  const [error,     setError]     = useState('')

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setProducts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error('Firestore snapshot error:', err)
        setError('Failed to load products. Check your Firebase config.')
        setLoading(false)
      }
    )
    return () => unsubscribe()
  }, [])

  /** Build and copy the product detail URL on OUR domain */
  const handleCopyLink = async (productId) => {
    const productUrl = `${window.location.origin}/product/${productId}`
    try {
      await navigator.clipboard.writeText(productUrl)
      setCopied(productId)
      // Reset "Copied!" badge after 2 seconds
      setTimeout(() => {
        setCopied((prev) => (prev === productId ? null : prev))
      }, 2000)
    } catch {
      // Fallback for browsers that block clipboard access
      prompt('Copy this product link:', productUrl)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product? This action cannot be undone.')) return
    setDeleting(id)
    try {
      await deleteDoc(doc(db, 'products', id))
    } catch (err) {
      console.error('Delete error:', err)
      setError('Failed to delete product.')
    } finally {
      setDeleting(null)
    }
  }

  /* ── Render states ──────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="list-state">
        <Spinner size="36px" />
        <p>Loading products…</p>
      </div>
    )
  }

  if (error) return <p className="form-error" role="alert">{error}</p>

  if (products.length === 0) {
    return (
      <div className="list-state">
        <p>No products yet. Add your first product above!</p>
      </div>
    )
  }

  return (
    <div className="product-list">
      <h2 className="section-title">Products ({products.length})</h2>
      <div className="product-grid">
        {products.map((product) => (
          <article key={product.id} className="product-card">

            {/* Image */}
            {product.image && (
              <div className="product-card__img-wrap">
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-card__img"
                  loading="lazy"
                  onError={(e) => { e.currentTarget.style.display = 'none' }}
                />
              </div>
            )}

            {/* Info */}
            <div className="product-card__body">
              <h3 className="product-card__name">{product.name}</h3>
              <p className="product-card__desc">{product.description}</p>

              <div className="product-card__meta">
                <span className="product-card__price">₹{Number(product.price).toFixed(2)}</span>
                <span className="product-card__clicks" title="Total clicks">
                  {product.clicks || 0} Clicks
                </span>
              </div>
            </div>

            {/* Copy-link row — shows the domain URL */}
            <div className="product-card__link-row">
              <code className="product-card__url-preview" title="Your shareable product URL">
                /product/{product.id}
              </code>
              <button
                type="button"
                className={`btn btn--sm ${copied === product.id ? 'btn--success' : 'btn--ghost'}`}
                onClick={() => handleCopyLink(product.id)}
                aria-label={`Copy product link for ${product.name}`}
              >
                {copied === product.id ? 'Copied!' : 'Copy Link'}
              </button>
            </div>

            {/* Edit / Delete actions */}
            <div className="product-card__actions">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => onEdit(product)}
                aria-label={`Edit ${product.name}`}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => handleDelete(product.id)}
                disabled={deleting === product.id}
                aria-label={`Delete ${product.name}`}
              >
                {deleting === product.id
                  ? <><Spinner size="14px" color="#fff" /> Deleting…</>
                  : 'Delete'
                }
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
