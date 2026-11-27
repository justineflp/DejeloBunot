import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Snowfall from '../components/Snowfall.jsx'
import Card from '../components/Card.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import { getEvent } from '../api/api.js'
import { EVENT_ID } from '../api/constants.js'

export default function HomePage() {
  const [event, setEvent]       = useState(null)
  const [loading, setLoading]   = useState(true)
  const [waking, setWaking]     = useState(false)
  const [error, setError]       = useState(null)

  const loadEvent = useCallback(async () => {
    setLoading(true)
    setError(null)
    setWaking(false)
    const wakeTimer = setTimeout(() => setWaking(true), 3000)
    try {
      const r = await getEvent(EVENT_ID)
      setEvent(r.data)
    } catch {
      setError('Server is still waking up or unreachable. Click Retry to reconnect.')
    } finally {
      clearTimeout(wakeTimer)
      setLoading(false)
      setWaking(false)
    }
  }, [])

  useEffect(() => {
    loadEvent()
  }, [loadEvent])

  const formatDate = (d) =>
    d
      ? new Date(`${d}T00:00:00`).toLocaleDateString('en-PH', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : 'To be announced'

  const formatBudget = (b) =>
    b !== null && b !== undefined
      ? `PHP ${Number(b).toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
      : 'Not specified'

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center relative px-4 py-12"
      style={{ background: 'radial-gradient(ellipse at top, #2d1b1b 0%, #1a0a0a 70%)' }}
    >
      <Snowfall count={35} />

      <p
        className="text-xs uppercase tracking-[0.35em] font-semibold mb-3 text-center"
        style={{ color: '#f39c12' }}
      >
        Annual Secret Santa Exchange
      </p>

      <h1
        className="font-heading text-5xl sm:text-7xl text-center leading-tight mb-2"
        style={{ color: '#f39c12', textShadow: '0 0 30px rgba(243,156,18,0.35)' }}
      >
        Dejelo Christmas Party
      </h1>
      <h2
        className="font-heading text-4xl sm:text-5xl text-center leading-tight mb-8"
        style={{ color: '#c0392b', textShadow: '0 0 20px rgba(192,57,43,0.45)' }}
      >
        Bunot
      </h2>

      {/* Event summary card */}
      <Card className="w-full max-w-md mb-8">
        {loading && (
          <LoadingSpinner
            label={waking ? 'Waking up server (up to 30–50s on first visit)…' : 'Loading event details…'}
          />
        )}
        {error && (
          <div className="text-center space-y-3">
            <p className="text-primary text-sm">{error}</p>
            <button
              type="button"
              onClick={loadEvent}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
              style={{ background: '#c0392b', color: '#fff5f5' }}
            >
              Wake Server &amp; Retry
            </button>
          </div>
        )}
        {event && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-foreground/60 uppercase tracking-wider text-xs font-semibold">Event Date</span>
              <span className="text-foreground font-semibold">{formatDate(event.eventDate)}</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-foreground/60 uppercase tracking-wider text-xs font-semibold">Gift Budget</span>
              <span className="text-accent font-bold text-base">{formatBudget(event.budget)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-foreground/60 uppercase tracking-wider text-xs font-semibold">Draw Status</span>
              <span
                className="px-3 py-0.5 rounded-full text-xs font-semibold"
                style={{
                  background: event.drawCompleted ? 'rgba(39,174,96,0.2)' : 'rgba(243,156,18,0.15)',
                  color: event.drawCompleted ? '#2ecc71' : '#f39c12',
                  border: `1px solid ${event.drawCompleted ? 'rgba(39,174,96,0.4)' : 'rgba(243,156,18,0.35)'}`,
                }}
              >
                {event.drawCompleted ? 'Draw Completed' : 'Registration Open'}
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md mb-10">
        <Link
          to="/reveal"
          className="flex-1 text-center py-4 px-6 rounded-2xl transition-transform hover:scale-[1.02] active:scale-95"
          style={{ background: 'linear-gradient(135deg, #c0392b, #96281b)', boxShadow: '0 4px 20px rgba(192,57,43,0.45)' }}
        >
          <span className="block font-heading text-2xl font-bold text-white">Participant Portal</span>
          <span className="block text-xs font-body mt-1 text-white/80">Reveal bunot or update wishlist</span>
        </Link>
        <Link
          to="/admin/login"
          className="flex-1 text-center py-4 px-6 rounded-2xl transition-transform hover:scale-[1.02] active:scale-95"
          style={{ background: 'linear-gradient(135deg, #27ae60, #1e8449)', boxShadow: '0 4px 20px rgba(39,174,96,0.35)' }}
        >
          <span className="block font-heading text-2xl font-bold text-white">Admin Console</span>
          <span className="block text-xs font-body mt-1 text-white/80">Manage families, event & draw</span>
        </Link>
      </div>

      <p className="text-foreground/40 text-xs tracking-wide text-center font-body">
        Dejelo Family Secret Santa Exchange
      </p>
    </div>
  )
}
