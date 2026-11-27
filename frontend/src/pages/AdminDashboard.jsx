import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Card from '../components/Card.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import ChristmasTree from '../components/ChristmasTree.jsx'
import {
  getFamilies, createFamily, deleteFamily,
  getParticipants, addParticipant, deleteParticipant,
  runDraw, resetDraw, revealAll, getEvent,
} from '../api/api.js'
import { EVENT_ID } from '../api/constants.js'

// ── Tab IDs ───────────────────────────────────────────────────────────────────
const TABS = ['families', 'draw', 'reveal-all']

// ── Sub-components ────────────────────────────────────────────────────────────
function FamilyMembersPanel({ family, adminPin, onFamilyDeleted }) {
  const [participants, setParticipants]           = useState([])
  const [loading, setLoading]                     = useState(true)
  const [newName, setNewName]                     = useState('')
  const [newPin, setNewPin]                       = useState('')
  const [adding, setAdding]                       = useState(false)
  const [expanded, setExpanded]                   = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    getParticipants(EVENT_ID, family.id)
      .then(r => setParticipants(r.data || []))
      .catch(() => toast.error(`Failed to load members of ${family.name}`))
      .finally(() => setLoading(false))
  }, [family.id, family.name])

  useEffect(() => { if (expanded) load() }, [expanded, load])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return toast.error('Name is required')
    if (!/^\d{4}$/.test(newPin)) return toast.error('PIN must be exactly 4 digits')
    setAdding(true)
    try {
      await addParticipant(EVENT_ID, family.id, { name: newName.trim(), pin: newPin })
      toast.success(`${newName} added! 🎉`)
      setNewName(''); setNewPin('')
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add participant')
    } finally { setAdding(false) }
  }

  const handleDelete = async (pid, name) => {
    if (!window.confirm(`Remove ${name}?`)) return
    try {
      await deleteParticipant(EVENT_ID, pid)
      toast.success(`${name} removed`)
      load()
    } catch { toast.error('Failed to remove participant') }
  }

  const handleDeleteFamily = async () => {
    if (!window.confirm(`Delete family "${family.name}" and ALL its members?`)) return
    try {
      await deleteFamily(EVENT_ID, family.id)
      toast.success(`Family "${family.name}" deleted`)
      onFamilyDeleted(family.id)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete family')
    }
  }

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(192,57,43,0.3)' }}>
      {/* Family header */}
      <div className="flex items-center justify-between px-4 py-3 cursor-pointer"
        style={{ background: '#3d2020' }}
        onClick={() => setExpanded(v => !v)}>
        <span className="font-heading text-2xl text-accent">🏠 {family.name}</span>
        <div className="flex items-center gap-3">
          <button onClick={e => { e.stopPropagation(); handleDeleteFamily() }}
            className="text-xs px-2 py-1 rounded-lg bg-primary/30 hover:bg-primary/60 text-foreground transition-colors">
            🗑 Delete
          </button>
          <span className="text-foreground/60 text-lg">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div className="px-4 py-4 space-y-4">
          {loading
            ? <LoadingSpinner size="sm" label="Loading members…" />
            : participants.length === 0
              ? <p className="text-foreground/40 text-sm">No members yet.</p>
              : (
                <ul className="space-y-2">
                  {participants.map(p => (
                    <li key={p.id} className="flex items-center justify-between bg-background/50 px-3 py-2 rounded-lg">
                      <span>🧑 {p.name}</span>
                      <button onClick={() => handleDelete(p.id, p.name)}
                        className="text-xs px-2 py-1 rounded bg-primary/30 hover:bg-primary/70 transition-colors">
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )
          }

          {/* Add member form */}
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2 mt-2">
            <input value={newName} onChange={e => setNewName(e.target.value)}
              placeholder="Member name" className="flex-1 min-w-0 px-3 py-2 rounded-lg text-base sm:text-sm outline-none"
              style={{ background: '#1a0a0a', border: '1px solid rgba(192,57,43,0.4)', color: '#fff5f5' }} />
            <input value={newPin} onChange={e => setNewPin(e.target.value)}
              placeholder="4-digit PIN" maxLength={4} pattern="\d{4}" inputMode="numeric"
              className="w-full sm:w-28 px-3 py-2 rounded-lg text-base sm:text-sm font-mono outline-none"
              style={{ background: '#1a0a0a', border: '1px solid rgba(192,57,43,0.4)', color: '#fff5f5' }} />
            <button type="submit" disabled={adding}
              className="px-4 py-2 rounded-lg text-base sm:text-sm font-semibold transition-colors disabled:opacity-60"
              style={{ background: '#27ae60' }}>
              {adding ? '…' : '+ Add'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate              = useNavigate()
  const adminPin              = sessionStorage.getItem('adminPin')
  const [tab, setTab]         = useState('families')
  const [event, setEvent]     = useState(null)
  const [families, setFamilies]       = useState([])
  const [familiesLoading, setFLing]   = useState(true)
  const [newFamily, setNewFamily]     = useState('')
  const [addingFam, setAddingFam]     = useState(false)
  const [drawLoading, setDrawLoading] = useState(false)
  const [revealData, setRevealData]   = useState(null)
  const [revealLoading, setRevealLoading] = useState(false)
  const [confirmReset, setConfirmReset]   = useState(false)

  const loadFamilies = useCallback(() => {
    setFLing(true)
    getFamilies(EVENT_ID)
      .then(r => setFamilies(r.data || []))
      .catch(() => toast.error('Failed to load families'))
      .finally(() => setFLing(false))
  }, [])

  const loadEvent = useCallback(() => {
    getEvent(EVENT_ID).then(r => setEvent(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    loadEvent()
    loadFamilies()
  }, [loadEvent, loadFamilies])

  const handleAddFamily = async (e) => {
    e.preventDefault()
    if (!newFamily.trim()) return toast.error('Family name is required')
    setAddingFam(true)
    try {
      await createFamily(EVENT_ID, { name: newFamily.trim() })
      toast.success(`Family "${newFamily}" created! 🏠`)
      setNewFamily('')
      loadFamilies()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create family')
    } finally { setAddingFam(false) }
  }

  const handleRunDraw = async () => {
    setDrawLoading(true)
    try {
      await runDraw(EVENT_ID, adminPin)
      toast.success('🎉 Draw completed! Everyone has a Secret Santa!')
      loadEvent()
    } catch (err) {
      const msg = err.response?.data?.message || 'Draw failed'
      toast.error(msg)
    } finally { setDrawLoading(false) }
  }

  const handleResetDraw = async () => {
    setDrawLoading(true)
    setConfirmReset(false)
    try {
      await resetDraw(EVENT_ID, adminPin)
      toast.success('Draw has been reset.')
      loadEvent()
      setRevealData(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed')
    } finally { setDrawLoading(false) }
  }

  const handleRevealAll = async () => {
    setRevealLoading(true)
    try {
      const r = await revealAll(EVENT_ID, adminPin)
      setRevealData(r.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reveal assignments')
    } finally { setRevealLoading(false) }
  }

  const logout = () => {
    sessionStorage.removeItem('adminPin')
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen"
      style={{ background: 'radial-gradient(ellipse at top, #2d1b1b 0%, #1a0a0a 70%)' }}>

      {/* Header */}
      <header className="sticky top-0 z-10 px-4 py-3 flex items-center justify-between"
        style={{ background: '#2d1b1b', borderBottom: '1px solid rgba(192,57,43,0.4)' }}>
        <div className="flex items-center gap-3">
          <ChristmasTree />
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl" style={{ color: '#f39c12' }}>Admin Dashboard</h1>
            <p className="text-foreground/50 text-xs">Dejelo Christmas Party Bunot</p>
          </div>
        </div>
        <button onClick={logout}
          className="text-sm px-3 py-1.5 rounded-lg bg-primary/30 hover:bg-primary/60 transition-colors">
          🚪 Logout
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {[
            { id: 'families', label: '👨‍👩‍👧 Families & Members' },
            { id: 'draw',     label: '🎁 Draw' },
            { id: 'reveal-all', label: '📋 Reveal All' },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="px-4 py-2 rounded-xl font-semibold text-sm transition-all"
              style={{
                background: tab === t.id ? '#c0392b' : '#3d2020',
                color: '#fff5f5',
                boxShadow: tab === t.id ? '0 2px 12px rgba(192,57,43,0.5)' : 'none',
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Families Tab ── */}
        {tab === 'families' && (
          <div className="space-y-4 fade-in">
            {/* Add family */}
            <Card>
              <h2 className="font-heading text-2xl mb-4" style={{ color: '#f39c12' }}>Add Family</h2>
              <form onSubmit={handleAddFamily} className="flex gap-2">
                <input value={newFamily} onChange={e => setNewFamily(e.target.value)}
                  placeholder="Family name…" className="flex-1 min-w-0 px-4 py-2 rounded-xl text-base sm:text-sm outline-none"
                  style={{ background: '#1a0a0a', border: '1px solid rgba(192,57,43,0.4)', color: '#fff5f5' }} />
                <button type="submit" disabled={addingFam}
                  className="shrink-0 px-5 py-2 rounded-xl font-semibold transition-colors disabled:opacity-60"
                  style={{ background: '#27ae60' }}>
                  {addingFam ? '…' : '+ Add'}
                </button>
              </form>
            </Card>

            {/* Family list */}
            {familiesLoading
              ? <LoadingSpinner label="Loading families…" />
              : families.length === 0
                ? <Card><p className="text-foreground/50 text-center">No families yet. Add one above!</p></Card>
                : families.map(fam => (
                  <FamilyMembersPanel key={fam.id} family={fam} adminPin={adminPin}
                    onFamilyDeleted={id => setFamilies(fs => fs.filter(f => f.id !== id))} />
                ))
            }
          </div>
        )}

        {/* ── Draw Tab ── */}
        {tab === 'draw' && (
          <div className="space-y-4 fade-in">
            <Card className="text-center">
              <h2 className="font-heading text-3xl mb-4" style={{ color: '#f39c12' }}>🎄 Secret Santa Draw</h2>

              {event?.drawCompleted ? (
                <div className="space-y-4">
                  <div className="py-4 px-6 rounded-2xl"
                    style={{ background: 'rgba(39,174,96,0.2)', border: '1px solid #27ae60' }}>
                    <p className="text-secondary text-xl font-heading font-bold">✅ Draw Completed!</p>
                    <p className="text-foreground/70 text-sm mt-1">Everyone has been assigned a Secret Santa.</p>
                  </div>
                  {!confirmReset
                    ? (
                      <button onClick={() => setConfirmReset(true)}
                        className="w-full py-3 rounded-xl font-semibold text-sm transition-colors"
                        style={{ background: '#7b241c', border: '1px solid #c0392b' }}>
                        🔄 Reset Draw
                      </button>
                    ) : (
                      <div className="rounded-xl p-4 space-y-3"
                        style={{ background: 'rgba(192,57,43,0.2)', border: '1px solid #c0392b' }}>
                        <p className="text-primary font-semibold">⚠️ This will clear all assignments. Are you sure?</p>
                        <div className="flex gap-3">
                          <button onClick={handleResetDraw} disabled={drawLoading}
                            className="flex-1 py-2 rounded-xl bg-primary font-semibold disabled:opacity-60">
                            Yes, Reset
                          </button>
                          <button onClick={() => setConfirmReset(false)}
                            className="flex-1 py-2 rounded-xl font-semibold"
                            style={{ background: '#3d2020' }}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    )
                  }
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-foreground/70">
                    When you&apos;re ready, run the draw to assign Secret Santas!
                  </p>
                  <button onClick={handleRunDraw} disabled={drawLoading}
                    className="w-full py-4 rounded-2xl font-heading text-3xl font-bold transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
                    style={{ background: 'linear-gradient(135deg, #c0392b, #96281b)', boxShadow: '0 4px 24px rgba(192,57,43,0.5)' }}>
                    {drawLoading ? <LoadingSpinner size="sm" label="Running draw…" /> : '🎁 Run the Draw!'}
                  </button>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* ── Reveal All Tab ── */}
        {tab === 'reveal-all' && (
          <div className="space-y-4 fade-in">
            <Card>
              <h2 className="font-heading text-3xl mb-4" style={{ color: '#f39c12' }}>📋 All Assignments</h2>
              <p className="text-foreground/60 text-sm mb-4">Reveal all Secret Santa pairings (admin only).</p>

              {!revealData && (
                <button onClick={handleRevealAll} disabled={revealLoading}
                  className="w-full py-3 rounded-xl font-semibold text-lg transition-colors disabled:opacity-60"
                  style={{ background: '#c0392b' }}>
                  {revealLoading ? <LoadingSpinner size="sm" label="" /> : '👁 Reveal All Assignments'}
                </button>
              )}

              {revealData && (
                <div className="mt-4 space-y-2">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(192,57,43,0.3)' }}>
                          <th className="text-left py-2 px-3 text-accent font-heading text-lg">Giver 🧑</th>
                          <th className="text-left py-2 px-3 text-accent font-heading text-lg">Receiver 🎁</th>
                        </tr>
                      </thead>
                      <tbody>
                        {revealData.map((a, i) => (
                          <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-2 px-3">{a.giverName}</td>
                            <td className="py-2 px-3 text-secondary font-semibold">{a.receiverName}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button onClick={() => setRevealData(null)} className="text-xs text-foreground/40 hover:text-foreground/70 mt-2 transition-colors">
                    Hide
                  </button>
                </div>
              )}
            </Card>
          </div>
        )}

      </main>
    </div>
  )
}
