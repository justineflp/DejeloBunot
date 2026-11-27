import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Card from '../components/Card.jsx'
import Snowfall from '../components/Snowfall.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import { verifyAdmin } from '../api/api.js'
import { EVENT_ID } from '../api/constants.js'

export default function AdminLoginPage() {
  const [pin, setPin]         = useState('')
  const [loading, setLoading] = useState(false)
  const navigate              = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!pin.trim()) return toast.error('Please enter the administrator PIN.')
    setLoading(true)
    try {
      const res = await verifyAdmin(EVENT_ID, pin)
      if (res.data?.valid) {
        sessionStorage.setItem('adminPin', pin)
        toast.success('Signed in to Admin Console.')
        navigate('/admin')
      } else {
        toast.error('Incorrect administrator PIN.')
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid PIN or server error.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative"
      style={{ background: 'radial-gradient(ellipse at top, #2d1b1b 0%, #1a0a0a 70%)' }}
    >
      <Snowfall count={20} />

      <div className="w-full max-w-sm fade-in">
        <div className="text-center mb-6">
          <p className="text-xs uppercase tracking-[0.3em] font-semibold mb-1" style={{ color: '#c0392b' }}>
            Dejelo Christmas Party Bunot
          </p>
          <h1 className="font-heading text-5xl" style={{ color: '#f39c12' }}>Admin Console</h1>
          <p className="text-foreground/60 text-sm mt-1">Sign in with your administrator PIN to manage the event.</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label htmlFor="pin" className="block text-xs uppercase tracking-wider font-semibold mb-2 text-foreground/70">
                Administrator PIN
              </label>
              <input
                id="pin"
                type="password"
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="Enter PIN"
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-xl text-lg font-mono tracking-widest outline-none focus:ring-2"
                style={{
                  background: '#1a0a0a',
                  border: '1px solid rgba(192,57,43,0.5)',
                  color: '#fff5f5',
                  '--tw-ring-color': '#c0392b',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-heading text-2xl font-bold transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #c0392b, #96281b)', boxShadow: '0 4px 20px rgba(192,57,43,0.45)' }}
            >
              {loading ? <LoadingSpinner size="sm" label="" /> : 'Sign In'}
            </button>
          </form>
        </Card>

        <div className="text-center mt-6">
          <Link to="/" className="text-foreground/50 text-sm hover:text-accent transition-colors">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
