// Firebase v9 modular SDK initialisation
// All credentials are pulled from Vite env vars so the source file stays clean.

import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

// Initialise the Firebase app (singleton — safe to import from anywhere)
const app  = initializeApp(firebaseConfig)

/** Firestore database instance */
export const db   = getFirestore(app)

/** Firebase Auth instance */
export const auth = getAuth(app)

export default app
