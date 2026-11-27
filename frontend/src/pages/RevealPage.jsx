import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Snowfall from '../components/Snowfall.jsx'
import Card from '../components/Card.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import { getFamilies, getParticipants, reveal, updateWishlist } from '../api/api.js'
import { EVENT_ID } from '../api/constants.js'

// ── Gift Box (self-contained CSS animation) ───────────────────────────────────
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
    <div className="flex flex-col items-center gap-6">
      {/* Gift box */}
      <div className="gift-scene relative flex flex-col items-center select-none">
        {/* Lid */}
        <div
          className={`gift-lid relative w-44 h-12 rounded-t-xl flex items-center justify-center z-10 ${phase === 'opening' || phase === 'revealed' ? 'open' : ''}`}
          style={{ background: 'linear-gradient(135deg, #c0392b 0%, #922b21 100%)', boxShadow: '0 2px 12px #0005' }}
        >
          {/* Bow */}
          <span className="text-3xl" aria-hidden>🎀</span>
          {/* Ribbon strip on lid */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 opacity-60"
            style={{ background: '#f39c12' }} />
        </div>

        {/* Box body */}
        <div
          className="relative w-52 h-36 rounded-b-2xl flex items-center justify-center overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #c0392b 0%, #7b241c 100%)', boxShadow: '0 8px 32px #0007' }}
        >
          {/* Vertical ribbon */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-5 opacity-50"
            style={{ background: '#f39c12' }} />
          {/* Horizontal ribbon */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-5 opacity-50"
            style={{ background: '#f39c12' }} />

          <span className={`text-7xl transition-all duration-500 relative z-10 ${phase === 'revealed' ? 'scale-110' : 'scale-100'}`}>
            🎁
          </span>

          {/* Sparkles on reveal */}
          {phase === 'revealed' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {['✨','⭐','✨','🌟','✨'].map((s, i) => (
                <span key={i}
                  className="absolute text-2xl"
                  style={{
                    top:  `${10 + Math.sin(i * 72 * Math.PI / 180) * 40}%`,
                    left: `${50 + Math.cos(i * 72 * Math.PI / 180) * 40}%`,
                    animation: `fadeIn 0.4s ease ${i * 0.1}s both`,
                  }}>
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Revealed content */}
      {phase === 'revealed' && (
        <div className="text-center fade-in space-y-3 max-w-sm w-full">
          <p className="font-heading text-2xl sm:text-3xl" style={{ color: '#f39c12' }}>
            🎅 Ho ho ho!
          </p>
          <p className="text-foreground/80 text-sm">You drew (your bunot):</p>
          <p className="shimmer-text font-heading text-5xl sm:text-6xl font-bold">{name}</p>

          <div className="mt-4 p-4 rounded-xl text-left"
            style={{ background: 'rgba(39,174,96,0.15)', border: '1px solid rgba(39,174,96,0.4)' }}>
            <p className="text-secondary font-semibold text-sm mb-2">🎄 {name}&apos;s Wishlist:</p>
            {wishlist
              ? <p className="text-foreground/80 text-sm whitespace-pre-wrap">{wishlist}</p>
              : <p className="text-foreground/40 text-sm italic">No wishlist added yet.</p>
            }
          </div>
        </div>
      )}

      {phase === 'opening' && (
        <p className="text-accent font-heading text-2xl animate-bounce">Opening… 🎊</p>
      )}
    </div>
  )
}

// ── Wishlist Form ─────────────────────────────────────────────────────────────
function WishlistForm({ eventId, pid, participantName, initialWishlist, pin, onSaved }) {
  const [open, setOpen]       = useState(false)
  const [wishlist, setWishlist] = useState(initialWishlist || '')
  const [saving, setSaving]   = useState(false)

  useEffect(() => {
    setWishlist(initialWishlist || '')
  }, [initialWishlist])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateWishlist(eventId, pid, pid, pin, wishlist)
      toast.success('Your wishlist was saved! 🎁')
      onSaved?.(wishlist)
      setOpen(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save wishlist')
    } finally { setSaving(false) }
  }

  return (
    <div className="mt-6 w-full max-w-sm">
      <button onClick={() => setOpen(v => !v)}
        className="w-full py-3 rounded-xl font-semibold text-sm transition-colors"
        style={{ background: '#3d2020', border: '1px solid rgba(192,57,43,0.4)' }}>
        {open ? '▲ Hide My Wishlist' : `📝 Update My Wishlist (${participantName})`}
      </button>

      {open && (
        <Card className="mt-3 fade-in">
          <form onSubmit={handleSave} className="space-y-3">
            <label className="block text-sm font-semibold text-foreground/80">
              {participantName}&apos;s wishlist (for your Secret Santa to see):
            </label>
            <textarea
              value={wishlist}
              onChange={e => setWishlist(e.target.value)}
              rows={4}
              placeholder="e.g. Socks, chocolates, a good book…"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
              style={{ background: '#1a0a0a', border: '1px solid rgba(192,57,43,0.4)', color: '#fff5f5' }}
            />
            <button type="submit" disabled={saving}
              className="w-full py-2.5 rounded-xl font-semibold transition-colors disabled:opacity-60"
              style={{ background: '#27ae60' }}>
              {saving ? '…Saving' : '💾 Save Wishlist'}
            </button>
          </form>
        </Card>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function RevealPage() {
  const [families, setFamilies]   = useState([])
  const [allParts, setAllParts]   = useState([]) // flat list of participants
  const [loading, setLoading]     = useState(true)
  const [selectedId, setSelectedId] = useState('')
  const [actionMode, setActionMode] = useState('reveal') // 'reveal' | 'wishlist'
  const [pin, setPin]               = useState('')
  const [wishlistText, setWishlistText] = useState('')
  const [savingWishlist, setSavingWishlist] = useState(false)
  const [wishlistSaved, setWishlistSaved]   = useState(false)
  const [revealing, setRevealing]   = useState(false)
  const [result, setResult]         = useState(null)   // { receiverName, wishlist }
  const [openBox, setOpenBox]       = useState(false)
  const [error, setError]           = useState(null)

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

  // Load families + participants
  useEffect(() => {
    setLoading(true)
    getFamilies(EVENT_ID)
      .then(async r => {
        const fams = r.data || []
        setFamilies(fams)
        // Fetch participants for each family in parallel
        const all = await Promise.all(
          fams.map(f =>
            getParticipants(EVENT_ID, f.id)
              .then(pr => (pr.data || []).map(p => ({ ...p, familyId: f.id, familyName: f.name })))
              .catch(() => [])
          )
        )
        setAllParts(all.flat())
      })
      .catch(() => toast.error('Could not load participants'))
      .finally(() => setLoading(false))
  }, [])

  const handleReveal = async (e) => {
    e.preventDefault()
    if (!selectedId) return toast.error('Please select your name')
    if (!pin.trim()) return toast.error('Please enter your PIN')
    setError(null)
    setRevealing(true)
    try {
      const r = await reveal(EVENT_ID, selectedId, pin)
      setResult(r.data)
      setOpenBox(true)
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid PIN or no assignment yet.'
      setError(msg)
      toast.error(msg)
    } finally { setRevealing(false) }
  }

  const handleSaveWishlistOnly = async (e) => {
    e.preventDefault()
    if (!selectedId) return toast.error('Please select your name')
    if (!pin.trim()) return toast.error('Please enter your PIN')
    setError(null)
    setSavingWishlist(true)
    setWishlistSaved(false)
    try {
      await updateWishlist(EVENT_ID, selectedId, selectedId, pin, wishlistText)
      setAllParts(prev =>
        prev.map(p => (String(p.id) === String(selectedId) ? { ...p, wishlist: wishlistText } : p))
      )
      setWishlistSaved(true)
      toast.success(`Wishlist saved for ${selectedParticipant?.name || 'you'}! 🎁`)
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

  // Group participants by family for <optgroup>
  const byFamily = families.map(f => ({
    family: f,
    parts:  allParts.filter(p => p.familyId === f.id),
  }))

  return (
    <div className="min-h-screen flex flex-col items-center justify-start py-10 px-4 relative"
      style={{ background: 'radial-gradient(ellipse at top, #2d1b1b 0%, #1a0a0a 70%)' }}>
      <Snowfall count={25} />

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="font-heading text-5xl sm:text-6xl" style={{ color: '#f39c12' }}>
          🎁 Reveal Your Bunot
        </h1>
        <p className="text-foreground/60 text-sm mt-2">Select your name and enter your PIN to see who you drew!</p>
      </div>

      {!result ? (
        /* Step 1 — Select + PIN */
        <Card className="w-full max-w-sm fade-in">
          {loading
            ? <LoadingSpinner label="Loading participants…" />
            : (
              <form onSubmit={actionMode === 'reveal' ? handleReveal : handleSaveWishlistOnly} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground/80">
                    👤 Select Your Name
                  </label>
                  <select
                    value={selectedId}
                    onChange={e => handleSelectParticipant(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl text-base sm:text-sm outline-none appearance-none"
                    style={{ background: '#1a0a0a', border: '1px solid rgba(192,57,43,0.4)', color: '#fff5f5' }}>
                    <option value="">— Choose participant —</option>
                    {byFamily.map(({ family, parts }) => (
                      parts.length > 0 && (
                        <optgroup key={family.id} label={`🏠 ${family.name}`}>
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
                    <p className="block text-sm font-semibold mb-2 text-foreground/80">
                      ✨ What would you like to do?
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
                        }}>
                        🎁 Reveal My Bunot
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchMode('wishlist')}
                        className="py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all"
                        style={{
                          background: actionMode === 'wishlist' ? '#27ae60' : '#1a0a0a',
                          border: `1px solid ${actionMode === 'wishlist' ? '#27ae60' : 'rgba(39,174,96,0.35)'}`,
                          color: '#fff5f5',
                        }}>
                        📝 Update Wishlist
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground/80">
                    🔑 Your 4-digit PIN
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
                    <label className="block text-sm font-semibold mb-2 text-foreground/80">
                      🎁 {selectedParticipant?.name}&apos;s Wishlist (for your Secret Santa):
                    </label>
                    <textarea
                      value={wishlistText}
                      onChange={e => { setWishlistText(e.target.value); setWishlistSaved(false) }}
                      rows={4}
                      placeholder="e.g. Socks, chocolates, a good book…"
                      className="w-full px-4 py-3 rounded-xl text-base sm:text-sm outline-none resize-none"
                      style={{ background: '#1a0a0a', border: '1px solid rgba(39,174,96,0.4)', color: '#fff5f5' }}
                    />
                  </div>
                )}

                {error && (
                  <p className="text-primary text-sm text-center">{error}</p>
                )}

                {wishlistSaved && actionMode === 'wishlist' && (
                  <div className="p-3 rounded-xl text-center space-y-2 fade-in"
                    style={{ background: 'rgba(39,174,96,0.18)', border: '1px solid rgba(39,174,96,0.5)' }}>
                    <p className="text-secondary text-sm font-semibold">✅ Wishlist updated!</p>
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('reveal')}
                      className="text-xs underline text-accent hover:opacity-80">
                      Ready to see who you drew? Switch to Reveal My Bunot →
                    </button>
                  </div>
                )}

                {actionMode === 'reveal' ? (
                  <button type="submit" disabled={revealing}
                    className="w-full py-4 rounded-2xl font-heading text-3xl font-bold transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
                    style={{ background: 'linear-gradient(135deg, #c0392b, #96281b)', boxShadow: '0 4px 20px rgba(192,57,43,0.5)' }}>
                    {revealing ? <LoadingSpinner size="sm" label="Checking…" /> : '🎁 Open My Gift!'}
                  </button>
                ) : (
                  <button type="submit" disabled={savingWishlist}
                    className="w-full py-4 rounded-2xl font-heading text-3xl font-bold transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
                    style={{ background: 'linear-gradient(135deg, #27ae60, #1e8449)', boxShadow: '0 4px 20px rgba(39,174,96,0.4)' }}>
                    {savingWishlist ? <LoadingSpinner size="sm" label="Saving…" /> : '💾 Save My Wishlist'}
                  </button>
                )}
              </form>
            )
          }
        </Card>
      ) : (
        /* Step 2 — Animated reveal */
        <div className="flex flex-col items-center gap-6 fade-in w-full max-w-sm">
          <GiftReveal open={openBox} name={result.receiverName} wishlist={result.receiverWishlist} />

          {/* Step 3 — Wishlist update (only for the signed-in participant) */}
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

          <button onClick={reset}
            className="text-sm text-foreground/40 hover:text-foreground/70 transition-colors mt-2">
            ← Check another participant
          </button>
        </div>
      )}

      <div className="mt-10">
        <Link to="/" className="text-foreground/40 text-sm hover:text-accent transition-colors">
          ← Back to Home
        </Link>
      </div>
    </div>
  )
}
