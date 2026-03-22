/**
 * AdminPage.jsx — Admin dashboard (private URL, no login wall)
 *
 * Accessible at /admin. No authentication required — keep this URL private.
 * Renders Navbar + ProductForm (add/edit) + ProductList.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import ProductForm from '../components/ProductForm'
import ProductList from '../components/ProductList'

export default function AdminPage() {
  const [editProduct, setEditProduct] = useState(null)

  const handleEdit = (product) => {
    setEditProduct(product)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFormDone = () => setEditProduct(null)

  return (
    <div className="admin-layout">
      <Navbar />

      <div className="admin-content container">
        <header className="admin-header">
          <div className="admin-header__row">
            <div>
              <h1 className="admin-header__title">Product Dashboard</h1>
              <p className="admin-header__sub">
                Add, edit and manage your affiliate product listings
              </p>
            </div>
            <Link to="/" className="btn btn--outline btn--sm">
              ← View Public Page
            </Link>
          </div>

          {editProduct && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              style={{ marginTop: '8px', alignSelf: 'flex-start' }}
              onClick={() => setEditProduct(null)}
            >
              ✕ Cancel edit — Add new instead
            </button>
          )}
        </header>

        <div className="admin-grid">
          <section className="admin-grid__form" aria-label="Product form">
            <ProductForm editProduct={editProduct} onDone={handleFormDone} />
          </section>

          <section className="admin-grid__list" aria-label="Product list">
            <ProductList onEdit={handleEdit} />
          </section>
        </div>
      </div>
    </div>
  )
}
