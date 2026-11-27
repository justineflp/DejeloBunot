import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Snowfall from '../components/Snowfall.jsx'
import Card from '../components/Card.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import { getFamilies, getParticipants, reveal, updateWishlist } from '../api/api.js'
import { EVENT_ID } from '../api/constants.js'

// ── Gift Box (clean CSS-only animation, no emojis) ────────────────────────────
function GiftReveal({ open, name, wishlist }) {
  const [phase, setPhase] = useState('closed') // closed | opening | revealed

  useEffect(() => {
    if (!open) {
      setPhase('closed')
      return
    }
    setPhase('opening')
    const t = setTimeout(() => setPhase('revealed'), 1200)
    return () => clearTimeout(t)
  }, [open])

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* CSS Gift box */}
      <div className="gift-scene relative flex flex-col items-center select-none" aria-hidden>
        <div
          className={`gift-lid relative w-44 h-11 rounded-t-xl flex items-center justify-center z-10 ${phase === 'opening' || phase === 'revealed' ? 'open' : ''}`}
          style={{
            background: 'linear-gradient(135deg, #c0392b 0%, #922b21 100%)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.45)',
            borderBottom: '2px solid rgba(243,156,18,0.55)',
          }}
        >
          {/* Ribbon bow loop */}
          <div className="w-8 h-3 rounded-full border-2 border-[#f39c12] opacity-85" />
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2.5 opacity-60"
            style={{ background: '#f39c12' }}
          />
        </div>

        <div
          className="relative w-48 h-32 rounded-b-2xl flex items-center justify-center overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #c0392b 0%, #7b241c 100%)',
            boxShadow: '0 10px 32px rgba(0,0,0,0.55)',
          }}
        >
          <div
            className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-5 opacity-55"
            style={{ background: '#f39c12' }}
          />
          <div
            className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-5 opacity-55"
            style={{ background: '#f39c12' }}
          />
        </div>
      </div>

      {phase === 'opening' && (
        <p className="text-accent font-heading text-2xl tracking-wide animate-pulse">
          Revealing your match…
        </p>
      )}

      {phase === 'revealed' && (
        <div className="text-center fade-in space-y-4 max-w-sm w-full">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] font-semibold text-accent mb-1">
              Your Assigned Recipient
            </p>
            <p className="shimmer-text font-heading text-5xl sm:text-6xl font-bold leading-tight">
              {name}
            </p>
          </div>

          <div
            className="p-4 rounded-xl text-left"
            style={{ background: 'rgba(39,174,96,0.14)', border: '1px solid rgba(39,174,96,0.4)' }}
          >
            <p className="text-secondary font-semibold text-xs uppercase tracking-wider mb-2">
              {name}&apos;s Wishlist
            </p>
            {wishlist ? (
              <p className="text-foreground/90 text-sm whitespace-pre-wrap">{wishlist}</p>
            ) : (
              <p className="text-foreground/45 text-sm italic">No wishlist items added yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Wishlist Form ─────────────────────────────────────────────────────────────
function WishlistForm({ eventId, pid, participantName, initialWishlist, pin, onSaved }) {
  const [open, setOpen]         = useState(false)
  const [wishlist, setWishlist] = useState(initialWishlist || '')
  const [saving, setSaving]     = useState(false)

  useEffect(() => {
    setWishlist(initialWishlist || '')
  }, [initialWishlist])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateWishlist(eventId, pid, pid, pin, wishlist)
      toast.success('Your wishlist has been saved.')
      onSaved?.(wishlist)
      setOpen(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save wishlist.')
    } finally { setSaving(false) }
  }

  return (
    <div className="mt-4 w-full max-w-sm">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full py-3 px-4 rounded-xl font-semibold text-sm transition-colors"
        style={{ background: '#3d2020', border: '1px solid rgba(192,57,43,0.4)' }}
      >
        {open ? 'Hide My Wishlist' : `Update My Wishlist (${participantName})`}
      </button>

      {open && (
        <Card className="mt-3 fade-in">
          <form onSubmit={handleSave} className="space-y-3">
            <label className="block text-xs uppercase tracking-wider font-semibold text-foreground/75">
              {participantName}&apos;s Wishlist (visible to your Secret Santa)
            </label>
            <textarea
              value={wishlist}
              onChange={e => setWishlist(e.target.value)}
              rows={4}
              placeholder="List gift ideas, sizes, or preferences…"
              className="w-full px-4 py-3 rounded-xl text-base sm:text-sm outline-none resize-none"
              style={{ background: '#1a0a0a', border: '1px solid rgba(192,57,43,0.4)', color: '#fff5f5' }}
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60"
              style={{ background: '#27ae60' }}
            >
              {saving ? 'Saving…' : 'Save Wishlist'}
            </button>
          </form>
        </Card>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function RevealPage() {
  const [families, setFamilies]             = useState([])
  const [allParts, setAllParts]             = useState([])
  const [loading, setLoading]               = useState(true)
  const [waking, setWaking]                 = useState(false)
  const [loadError, setLoadError]           = useState(false)
  const [selectedId, setSelectedId]         = useState('')
  const [actionMode, setActionMode]         = useState('reveal') // 'reveal' | 'wishlist'
  const [pin, setPin]                       = useState('')
  const [wishlistText, setWishlistText]     = useState('')
  const [savingWishlist, setSavingWishlist] = useState(false)
  const [wishlistSaved, setWishlistSaved]   = useState(false)
  const [revealing, setRevealing]           = useState(false)
  const [result, setResult]                 = useState(null)
  const [openBox, setOpenBox]               = useState(false)
  const [error, setError]                   = useState(null)

  const selectedParticipant = allParts.find(p => String(p.id) === String(selectedId))

  const handleSelectParticipant = (newId) => {
    setSelectedId(newId)
    setError(null)
    setWishlistSaved(false)
    const found = allParts.find(p => String(p.id) === String(newId))
    setWishlistText(found?.wishlist || '')
  }

  const handleSwitchMode = (mode) => {
    setActionMode(mode)
    setError(null)
    setWishlistSaved(false)
    if (mode === 'wishlist' && selectedParticipant) {
      setWishlistText(selectedParticipant.wishlist || '')
    }
  }

  const loadParticipants = useCallback(async () => {
    setLoading(true)
    setLoadError(false)
    setWaking(false)
    const wakeTimer = setTimeout(() => setWaking(true), 3000)
    try {
      const r = await getFamilies(EVENT_ID)
      const fams = r.data || []
      setFamilies(fams)
      const all = await Promise.all(
        fams.map(f =>
          getParticipants(EVENT_ID, f.id)
            .then(pr => (pr.data || []).map(p => ({ ...p, familyId: f.id, familyName: f.name })))
            .catch(() => [])
        )
      )
      setAllParts(all.flat())
    } catch {
      setLoadError(true)
      toast.error('Server is waking up or unreachable. Please retry.')
    } finally {
      clearTimeout(wakeTimer)
      setLoading(false)
      setWaking(false)
    }
  }, [])

  useEffect(() => {
    loadParticipants()
  }, [loadParticipants])

  const handleReveal = async (e) => {
    e.preventDefault()
    if (!selectedId) return toast.error('Please select your name.')
    if (!pin.trim()) return toast.error('Please enter your 4-digit PIN.')
    setError(null)
    setRevealing(true)
    try {
      const r = await reveal(EVENT_ID, selectedId, pin)
      setResult(r.data)
      setOpenBox(true)
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid PIN or draw has not been completed yet.'
      setError(msg)
      toast.error(msg)
    } finally { setRevealing(false) }
  }

  const handleSaveWishlistOnly = async (e) => {
    e.preventDefault()
    if (!selectedId) return toast.error('Please select your name.')
    if (!pin.trim()) return toast.error('Please enter your 4-digit PIN.')
    setError(null)
    setSavingWishlist(true)
    setWishlistSaved(false)
    try {
      await updateWishlist(EVENT_ID, selectedId, selectedId, pin, wishlistText)
      setAllParts(prev =>
        prev.map(p => (String(p.id) === String(selectedId) ? { ...p, wishlist: wishlistText } : p))
      )
      setWishlistSaved(true)
      toast.success(`Wishlist saved for ${selectedParticipant?.name || 'participant'}.`)
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid PIN or could not save wishlist.'
      setError(msg)
      toast.error(msg)
    } finally { setSavingWishlist(false) }
  }

  const reset = () => {
    setResult(null)
    setOpenBox(false)
    setPin('')
    setSelectedId('')
    setActionMode('reveal')
    setWishlistText('')
    setWishlistSaved(false)
    setError(null)
  }

  const byFamily = families.map(f => ({
    family: f,
    parts: allParts.filter(p => p.familyId === f.id),
  }))

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start py-10 px-4 relative"
      style={{ background: 'radial-gradient(ellipse at top, #2d1b1b 0%, #1a0a0a 70%)' }}
    >
      <Snowfall count={25} />

      <div className="text-center mb-8 max-w-md">
        <p className="text-xs uppercase tracking-[0.3em] font-semibold mb-1" style={{ color: '#c0392b' }}>
          Dejelo Christmas Party Bunot
        </p>
        <h1 className="font-heading text-5xl sm:text-6xl" style={{ color: '#f39c12' }}>
          Participant Portal
        </h1>
        <p className="text-foreground/60 text-sm mt-2">
          Select your name and enter your 4-digit PIN to reveal your recipient or update your wishlist.
        </p>
      </div>

      {!result ? (
        <Card className="w-full max-w-sm fade-in">
          {loading ? (
            <LoadingSpinner
              label={waking ? 'Waking up server (up to 30–50s on first visit)…' : 'Loading participants…'}
            />
          ) : loadError ? (
            <div className="text-center space-y-3 py-2">
              <p className="text-primary text-sm">
                The server is taking longer than expected to wake up.
              </p>
              <button
                type="button"
                onClick={loadParticipants}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                style={{ background: '#c0392b', color: '#fff5f5' }}
              >
                Wake Server &amp; Retry
              </button>
            </div>
          ) : (
            <form onSubmit={actionMode === 'reveal' ? handleReveal : handleSaveWishlistOnly} className="space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2 text-foreground/75">
                  Select Your Name
                </label>
                <select
                  value={selectedId}
                  onChange={e => handleSelectParticipant(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-base sm:text-sm outline-none appearance-none"
                  style={{ background: '#1a0a0a', border: '1px solid rgba(192,57,43,0.4)', color: '#fff5f5' }}
                >
                  <option value="">Choose participant…</option>
                  {byFamily.map(({ family, parts }) => (
                    parts.length > 0 && (
                      <optgroup key={family.id} label={family.name}>
                        {parts.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </optgroup>
                    )
                  ))}
                </select>
              </div>

              {selectedId && (
                <div className="fade-in">
                  <p className="block text-xs uppercase tracking-wider font-semibold mb-2 text-foreground/75">
                    Choose Action
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('reveal')}
                      className="py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all"
                      style={{
                        background: actionMode === 'reveal' ? '#c0392b' : '#1a0a0a',
                        border: `1px solid ${actionMode === 'reveal' ? '#c0392b' : 'rgba(192,57,43,0.35)'}`,
                        color: '#fff5f5',
                      }}
                    >
                      Reveal Bunot
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('wishlist')}
                      className="py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all"
                      style={{
                        background: actionMode === 'wishlist' ? '#27ae60' : '#1a0a0a',
                        border: `1px solid ${actionMode === 'wishlist' ? '#27ae60' : 'rgba(39,174,96,0.35)'}`,
                        color: '#fff5f5',
                      }}
                    >
                      Update Wishlist
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2 text-foreground/75">
                  4-Digit PIN
                </label>
                <input
                  type="password"
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  placeholder="••••"
                  maxLength={4}
                  inputMode="numeric"
                  className="w-full px-4 py-3 rounded-xl text-lg font-mono tracking-widest outline-none text-center"
                  style={{ background: '#1a0a0a', border: '1px solid rgba(192,57,43,0.4)', color: '#fff5f5' }}
                />
              </div>

              {selectedId && actionMode === 'wishlist' && (
                <div className="fade-in">
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-2 text-foreground/75">
                    Wishlist for {selectedParticipant?.name}
                  </label>
                  <textarea
                    value={wishlistText}
                    onChange={e => { setWishlistText(e.target.value); setWishlistSaved(false) }}
                    rows={4}
                    placeholder="List gift ideas, sizes, or preferences…"
                    className="w-full px-4 py-3 rounded-xl text-base sm:text-sm outline-none resize-none"
                    style={{ background: '#1a0a0a', border: '1px solid rgba(39,174,96,0.4)', color: '#fff5f5' }}
                  />
                </div>
              )}

              {error && <p className="text-primary text-sm text-center">{error}</p>}

              {wishlistSaved && actionMode === 'wishlist' && (
                <div
                  className="p-3 rounded-xl text-center space-y-2 fade-in"
                  style={{ background: 'rgba(39,174,96,0.18)', border: '1px solid rgba(39,174,96,0.5)' }}
                >
                  <p className="text-secondary text-sm font-semibold">Wishlist updated.</p>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('reveal')}
                    className="text-xs underline text-accent hover:opacity-80"
                  >
                    Switch to Reveal Bunot →
                  </button>
                </div>
              )}

              {actionMode === 'reveal' ? (
                <button
                  type="submit"
                  disabled={revealing}
                  className="w-full py-4 rounded-2xl font-heading text-3xl font-bold transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #c0392b, #96281b)', boxShadow: '0 4px 20px rgba(192,57,43,0.45)' }}
                >
                  {revealing ? <LoadingSpinner size="sm" label="Verifying…" /> : 'Reveal Bunot'}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={savingWishlist}
                  className="w-full py-4 rounded-2xl font-heading text-3xl font-bold transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #27ae60, #1e8449)', boxShadow: '0 4px 20px rgba(39,174,96,0.35)' }}
                >
                  {savingWishlist ? <LoadingSpinner size="sm" label="Saving…" /> : 'Save Wishlist'}
                </button>
              )}
            </form>
          )}
        </Card>
      ) : (
        <div className="flex flex-col items-center gap-6 fade-in w-full max-w-sm">
          <GiftReveal open={openBox} name={result.receiverName} wishlist={result.receiverWishlist} />

          <WishlistForm
            eventId={EVENT_ID}
            pid={selectedId}
            participantName={result.giverName}
            initialWishlist={allParts.find(p => String(p.id) === String(selectedId))?.wishlist || ''}
            pin={pin}
            onSaved={(newWishlist) =>
              setAllParts(prev =>
                prev.map(p => (String(p.id) === String(selectedId) ? { ...p, wishlist: newWishlist } : p))
              )
            }
          />

          <button
            type="button"
            onClick={reset}
            className="text-sm text-foreground/50 hover:text-foreground/80 transition-colors mt-2"
          >
            ← Switch Participant
          </button>
        </div>
      )}

      <div className="mt-10">
        <Link to="/" className="text-foreground/45 text-sm hover:text-accent transition-colors">
          ← Back to Home
        </Link>
      </div>
    </div>
  )
}
