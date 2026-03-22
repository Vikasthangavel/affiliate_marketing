/**
 * Spinner.jsx — Reusable animated loading spinner
 *
 * Props:
 *  size   - CSS size value, default '24px'
 *  color  - CSS color value, default 'currentColor'
 */
export default function Spinner({ size = '24px', color = 'currentColor' }) {
  return (
    <span
      className="spinner"
      style={{ '--spinner-size': size, '--spinner-color': color }}
      aria-label="Loading"
      role="status"
    />
  )
}
