/**
 * ProductsPage.jsx — Public-facing product listing
 *
 * No authentication required.
 * Reads the `products` Firestore collection in real time and displays
 * affiliate product cards. Anyone with the URL can view this page.
 */

import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '../firebase/config'
import Spinner from '../components/Spinner'

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error(err)
        setError('Could not load products.')
        setLoading(false)
      }
    )
    return () => unsubscribe()
  }, [])

  return (
    <div className="public-page">
      {/* ── Decorative blobs ─────────────────────────────────── */}
      <div className="blob blob--1" aria-hidden="true" />
      <div className="blob blob--2" aria-hidden="true" />

      {/* ── Header ───────────────────────────────────────────── */}
      <header className="public-header">
        <div className="container">
          <h1 className="public-header__title">
            Top product deals often <span className="text-unseen">UNSEEN</span>
          </h1>
          <p className="public-header__sub">
            Hand-picked products with the best prices — click any card to shop.
          </p>
        </div>
      </header>

      {/* ── Content ──────────────────────────────────────────── */}
      <main className="container public-content" role="main">
        {loading && (
          <div className="list-state">
            <Spinner size="42px" />
            <p>Loading products…</p>
          </div>
        )}

        {error && (
          <p className="form-error" role="alert">⚠️ {error}</p>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="list-state">
            <span className="list-state__icon">📦</span>
            <p>No products available yet. Check back soon!</p>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className="public-grid">
            {products.map((product) => (
              <a
                key={product.id}
                href={product.affiliateLink}
                target="_blank"
                rel="noopener noreferrer"
                className="pub-card"
                aria-label={`View ${product.name}`}
              >
                {/* Image */}
                <div className="pub-card__img-wrap">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="pub-card__img"
                      loading="lazy"
                      onError={(e) => { e.currentTarget.style.display = 'none' }}
                    />
                  ) : (
                    <div className="pub-card__img-placeholder">No Image</div>
                  )}
                </div>

                {/* Body */}
                <div className="pub-card__body">
                  <h2 className="pub-card__name">{product.name}</h2>
                  <p className="pub-card__desc">{product.description}</p>
                  <div className="pub-card__footer">
                    <span className="pub-card__price">₹{Number(product.price).toFixed(2)}</span>
                    <span className="pub-card__cta">VIEW DEAL →</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
