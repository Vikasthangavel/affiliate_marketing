/**
 * LoginPage.jsx — Firebase Email/Password authentication
 *
 * Redirects to /admin on successful login.
 * Displays error messages for invalid credentials, email not found, etc.
 */

import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase/config'
import Spinner from '../components/Spinner'

/** Friendly map for Firebase auth error codes */
const AUTH_ERRORS = {
  'auth/user-not-found':      'No account found with this email address.',
  'auth/wrong-password':      'Incorrect password. Please try again.',
  'auth/invalid-email':       'Please enter a valid email address.',
  'auth/too-many-requests':   'Too many failed attempts. Please try again later.',
  'auth/invalid-credential':  'Invalid email or password.',
}

export default function LoginPage() {
  const [email,   setEmail]   = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password)  {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
      navigate('/admin', { replace: true })
    } catch (err) {
      const friendly = AUTH_ERRORS[err.code] || 'Login failed. Please try again.'
      setError(friendly)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      {/* Background decorative blobs */}
      <div className="blob blob--1" aria-hidden="true" />
      <div className="blob blob--2" aria-hidden="true" />

      <main className="login-box" role="main">
        {/* Logo / brand */}
        <div className="login-brand">
          <span className="login-brand__icon">⚡</span>
          <h1 className="login-brand__name">Affiliate Admin</h1>
          <p className="login-brand__sub">Sign in to manage your products</p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="login-form" noValidate>

          <div className="form-group">
            <label htmlFor="login-email" className="form-label">Email</label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError('') }}
              className="form-input"
              placeholder="admin@example.com"
              autoComplete="email"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }}
              className="form-input"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              disabled={loading}
            />
          </div>

          {error && <p className="form-error" role="alert">⚠️ {error}</p>}

          <button
            type="submit"
            id="login-submit-btn"
            className="btn btn--primary btn--full"
            disabled={loading}
          >
            {loading
              ? <><Spinner size="18px" color="#fff" />&nbsp;Signing in…</>
              : 'Sign In →'
            }
          </button>
        </form>
      </main>
    </div>
  )
}
