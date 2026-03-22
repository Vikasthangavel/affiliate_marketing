/**
 * useAuth.js — Firebase auth observer hook
 *
 * Returns { user, loading } and keeps them in sync with Firebase Auth state.
 * Components that need auth status import this hook instead of calling
 * onAuthStateChanged themselves.
 */

import { useState, useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase/config'

export function useAuth() {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Subscribe to Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })

    // Cleanup subscription on unmount
    return () => unsubscribe()
  }, [])

  return { user, loading }
}
