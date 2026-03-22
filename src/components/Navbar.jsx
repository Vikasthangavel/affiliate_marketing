/**
 * Navbar.jsx — Admin navigation bar (no auth)
 */
import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar__brand">
        <span className="navbar__title">Affiliate Admin</span>
      </div>
      <div className="navbar__right">
        <Link to="/" className="btn btn--ghost btn--sm">
          Public Site
        </Link>
      </div>
    </nav>
  )
}
