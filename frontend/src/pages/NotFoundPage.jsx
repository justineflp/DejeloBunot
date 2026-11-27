import { Link } from 'react-router-dom'
import Snowfall from '../components/Snowfall.jsx'

export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 text-center relative"
      style={{ background: 'radial-gradient(ellipse at top, #2d1b1b 0%, #1a0a0a 70%)' }}
    >
      <Snowfall count={15} />

      <h1 className="font-heading text-7xl sm:text-9xl mb-2" style={{ color: '#c0392b' }}>404</h1>
      <h2 className="font-heading text-3xl sm:text-4xl mb-3" style={{ color: '#f39c12' }}>
        Page Not Found
      </h2>
      <p className="text-foreground/60 max-w-sm text-sm mb-8">
        The page you requested does not exist or may have been moved.
      </p>

      <Link
        to="/"
        className="px-8 py-3.5 rounded-2xl font-heading text-2xl font-bold transition-transform hover:scale-[1.02] active:scale-95"
        style={{ background: 'linear-gradient(135deg, #c0392b, #96281b)', boxShadow: '0 4px 20px rgba(192,57,43,0.45)' }}
      >
        Return to Home
      </Link>
    </div>
  )
}
