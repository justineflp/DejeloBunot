import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Snowfall from '../components/Snowfall.jsx'
import Card from '../components/Card.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import { getEvent } from '../api/api.js'
import { EVENT_ID } from '../api/constants.js'

export default function HomePage() {
  const [event, setEvent]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    getEvent(EVENT_ID)
      .then(r => setEvent(r.data))
      .catch(() => setError('Could not load event details.'))
      .finally(() => setLoading(false))
  }, [])

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-PH', { year:'numeric', month:'long', day:'numeric' }) : '—'

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative px-4 py-12"
      style={{ background: 'radial-gradient(ellipse at top, #2d1b1b 0%, #1a0a0a 70%)' }}>
      <Snowfall count={35} />

      {/* Stars banner */}
      <div className="text-accent text-2xl tracking-[0.5em] mb-4" aria-hidden>✦ ✦ ✦ ✦ ✦</div>

      {/* Title */}
      <h1 className="font-heading text-5xl sm:text-7xl text-center leading-tight mb-2"
        style={{ color: '#f39c12', textShadow: '0 0 30px rgba(243,156,18,0.5)' }}>
        🎄 Dejelo Christmas Party
      </h1>
      <h2 className="font-heading text-4xl sm:text-6xl text-center leading-tight mb-6"
        style={{ color: '#c0392b', textShadow: '0 0 20px rgba(192,57,43,0.6)' }}>
        Bunot 🎁
      </h2>

      {/* Event info */}
      <Card className="w-full max-w-sm mb-10 text-center">
        {loading && <LoadingSpinner label="Loading event…" />}
        {error   && <p className="text-primary text-sm">{error}</p>}
        {event && (
          <>
            <p className="text-foreground/80 text-sm mb-1">📅 {formatDate(event.eventDate)}</p>
            <p className="text-accent font-bold text-lg">
              💰 Budget: ₱{event.budget?.toLocaleString('en-PH')}
            </p>
            {event.drawCompleted && (
              <div className="mt-3 inline-flex items-center gap-2 bg-secondary/20 text-secondary px-3 py-1 rounded-full text-sm font-semibold">
                ✅ The draw has been completed!
              </div>
            )}
          </>
        )}
      </Card>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md mb-10">
        <Link to="/reveal" className="flex-1 text-center py-4 px-6 rounded-2xl font-heading text-2xl font-bold transition-transform hover:scale-105 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #c0392b, #96281b)', boxShadow: '0 4px 20px rgba(192,57,43,0.5)' }}>
          🎁 I&apos;m a Participant
          <span className="block text-sm font-body font-normal mt-1 opacity-80">Reveal My Santa</span>
        </Link>
        <Link to="/admin/login" className="flex-1 text-center py-4 px-6 rounded-2xl font-heading text-2xl font-bold transition-transform hover:scale-105 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #27ae60, #1e8449)', boxShadow: '0 4px 20px rgba(39,174,96,0.4)' }}>
          🔐 Admin Login
        </Link>
      </div>

      {/* Decorative bottom */}
      <div className="text-4xl tracking-widest opacity-60" aria-hidden>🎅 🦌 🛷 🦌 🎅</div>
      <p className="text-foreground/40 text-xs mt-6 font-body">
        Merry Christmas from Dejelo! 🎄
      </p>
    </div>
  )
}
