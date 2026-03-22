/**
 * ProductDetailPage.jsx — Affiliate Link Redirect with Click Tracking
 *
 * Route: /product/:id
 * Fetches the product from Firestore, increments the click counter,
 * and instantly redirects the user to the stored affiliate link.
 */

import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore'
import { db } from '../firebase/config'
import Spinner from '../components/Spinner'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!id) {
      navigate('/', { replace: true })
      return
    }

    const fetchAndRedirect = async () => {
      try {
        const ref = doc(db, 'products', id)
        const snap = await getDoc(ref)
        
        if (snap.exists()) {
          const data = snap.data()
          if (data.affiliateLink) {
            // Fire-and-forget: increment clicks in Firestore
            updateDoc(ref, { clicks: increment(1) }).catch(console.error)
            
            // Instant redirect
            window.location.replace(data.affiliateLink)
          } else {
            setError('No affiliate link found.')
          }
        } else {
          setError('Product not found.')
        }
      } catch (err) {
        console.error('Redirect error:', err)
        setError('Could not redirect. Please try again.')
      }
    }

    fetchAndRedirect()
  }, [id, navigate])

  if (error) {
    return (
      <div className="list-state" style={{ minHeight: '100vh' }}>
        <p className="form-error">{error}</p>
        <button className="btn btn--primary" onClick={() => navigate('/', { replace: true })}>
          ← Back to Site
        </button>
      </div>
    )
  }

  return (
    <div className="list-state" style={{ minHeight: '100vh' }}>
      <Spinner size="42px" color="var(--color-primary)" />
      <p style={{ marginTop: '16px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
        Taking you to the product…
      </p>
    </div>
  )
}
