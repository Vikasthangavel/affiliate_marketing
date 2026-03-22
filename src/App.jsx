/**
 * App.jsx — Root component with React Router v6 routes
 *
 * Routes:
 *  /              → ProductsPage       (public listing)
 *  /product/:id   → ProductDetailPage  (public single product — shareable)
 *  /admin         → AdminPage          (private URL, no login wall)
 *  *              → redirect to /
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public product listing */}
        <Route path="/" element={<ProductsPage />} />

        {/* Public single-product detail — this is the shareable link */}
        <Route path="/product/:id" element={<ProductDetailPage />} />

        {/* Admin dashboard — private URL, no auth wall */}
        <Route path="/admin" element={<AdminPage />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
