/**
 * ProductForm.jsx — Add / Edit product form
 *
 * Image is stored as a URL (no Cloudinary upload).
 * Paste any publicly accessible image URL into the Image URL field.
 * On submit, writes the product document to Firestore `products` collection.
 *
 * Props:
 *  editProduct   (optional) — existing product object for edit mode
 *  onDone        (optional) — callback fired after successful save
 */

import { useState, useEffect } from 'react'
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import Spinner from './Spinner'

const INITIAL_FORM = {
  name:          '',
  description:   '',
  price:         '',
  affiliateLink: '',
  image:         '',   // public image URL
}

export default function ProductForm({ editProduct = null, onDone = () => {} }) {
  const [form,    setForm]    = useState(INITIAL_FORM)
  const [saving,  setSaving]  = useState(false)
  const [success, setSuccess] = useState(false)
  const [error,   setError]   = useState('')
  const [imgError, setImgError] = useState(false)  // track broken preview

  // Populate form when entering edit mode
  useEffect(() => {
    if (editProduct) {
      setForm({
        name:          editProduct.name          || '',
        description:   editProduct.description   || '',
        price:         String(editProduct.price) || '',
        affiliateLink: editProduct.affiliateLink || '',
        image:         editProduct.image         || '',
      })
    } else {
      setForm(INITIAL_FORM)
    }
    setImgError(false)
  }, [editProduct])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setError('')
    setSuccess(false)
    if (name === 'image') setImgError(false)
  }

  const validate = () => {
    if (!form.name.trim())          return 'Product name is required.'
    if (!form.description.trim())   return 'Description is required.'
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) < 0)
                                    return 'A valid price is required.'
    if (!form.affiliateLink.trim()) return 'Affiliate link is required.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    const validationError = validate()
    if (validationError) { setError(validationError); return }

    setSaving(true)
    try {
      const payload = {
        name:          form.name.trim(),
        description:   form.description.trim(),
        price:         Number(form.price),
        affiliateLink: form.affiliateLink.trim(),
        image:         form.image.trim(),   // plain URL
        updatedAt:     serverTimestamp(),
      }

      if (editProduct?.id) {
        await updateDoc(doc(db, 'products', editProduct.id), payload)
      } else {
        await addDoc(collection(db, 'products'), {
          ...payload,
          clicks: 0,
          createdAt: serverTimestamp(),
        })
      }

      setSuccess(true)
      if (!editProduct) setForm(INITIAL_FORM)
      onDone()
    } catch (err) {
      console.error('Firestore error:', err)
      setError('Failed to save product. Check your Firebase config.')
    } finally {
      setSaving(false)
    }
  }

  const isEdit = Boolean(editProduct)

  return (
    <div className="card product-form-card">
      <h2 className="card__title">
        {isEdit ? 'Edit Product' : 'Add New Product'}
      </h2>

      <form onSubmit={handleSubmit} className="product-form" noValidate>

        {/* ── Image URL ────────────────────────────────────────────────── */}
        <div className="form-group">
          <label htmlFor="product-image" className="form-label">
            Image URL <span className="form-label-hint">(paste a public image link)</span>
          </label>
          <input
            id="product-image"
            type="url"
            name="image"
            value={form.image}
            onChange={handleChange}
            className="form-input"
            placeholder="https://example.com/product-photo.jpg"
            disabled={saving}
          />
          {/* Live preview */}
          {form.image && !imgError && (
            <div className="img-preview-wrap">
              <img
                src={form.image}
                alt="Product preview"
                className="img-preview"
                onError={() => setImgError(true)}
              />
            </div>
          )}
          {form.image && imgError && (
            <p className="form-hint" style={{ color: 'var(--color-danger)' }}>
              Could not load image — check the URL.
            </p>
          )}
        </div>

        {/* ── Other fields ─────────────────────────────────────────────── */}
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="product-name" className="form-label">
              Product Name <span className="required">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. Sony WH-1000XM5"
              required
              disabled={saving}
            />
          </div>

          <div className="form-group">
            <label htmlFor="product-price" className="form-label">
              Price (INR) <span className="required">*</span>
            </label>
            <input
              id="product-price"
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. 299.99"
              min="0"
              step="0.01"
              required
              disabled={saving}
            />
          </div>

          <div className="form-group form-group--full">
            <label htmlFor="product-link" className="form-label">
              Affiliate Link <span className="required">*</span>
            </label>
            <input
              id="product-link"
              type="url"
              name="affiliateLink"
              value={form.affiliateLink}
              onChange={handleChange}
              className="form-input"
              placeholder="https://amzn.to/..."
              required
              disabled={saving}
            />
          </div>

          <div className="form-group form-group--full">
            <label htmlFor="product-desc" className="form-label">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="product-desc"
              name="description"
              value={form.description}
              onChange={handleChange}
              className="form-input form-textarea"
              placeholder="Write a compelling product description…"
              rows={4}
              required
              disabled={saving}
            />
          </div>
        </div>

        {error   && <p className="form-error"  role="alert">{error}</p>}
        {success && <p className="form-success" role="status">Product {isEdit ? 'updated' : 'added'} successfully.</p>}

        <button
          type="submit"
          id="product-submit-btn"
          className="btn btn--primary btn--full"
          disabled={saving}
        >
          {saving
            ? <><Spinner size="18px" color="#fff" />&nbsp;Saving…</>
            : isEdit ? 'Save Changes' : 'Add Product'
          }
        </button>
      </form>
    </div>
  )
}
