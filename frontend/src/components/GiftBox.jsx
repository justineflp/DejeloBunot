import { useState, useEffect } from 'react'

/**
 * GiftBox component
 * Props:
 *  - open: boolean — triggers the opening animation
 *  - onAnimationEnd: fn — called when animation finishes
 */
export default function GiftBox({ open, onAnimationEnd }) {
  const [lidOpen, setLidOpen] = useState(false)

  useEffect(() => {
    if (open) {
      // small delay before lid flies
      const t = setTimeout(() => {
        setLidOpen(true)
        // fire callback after animation
        const t2 = setTimeout(() => onAnimationEnd?.(), 900)
        return () => clearTimeout(t2)
      }, 400)
      return () => clearTimeout(t)
    }
  }, [open, onAnimationEnd])

  return (
    <div className="gift-scene flex flex-col items-center select-none" aria-hidden>
      {/* Lid */}
      <div
        className={`gift-lid w-36 h-10 rounded-t-lg flex items-center justify-center ${lidOpen ? 'open' : ''}`}
        style={{ background: 'linear-gradient(135deg, #c0392b 0%, #96281b 100%)', boxShadow: '0 2px 12px #0006' }}
      >
        {/* Bow */}
        <span className="text-accent text-2xl font-bold font-heading" style={{ color: '#f39c12' }}>🎀</span>
      </div>

      {/* Box body */}
      <div
        className="w-40 h-32 rounded-b-lg flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #c0392b 0%, #7b241c 100%)', boxShadow: '0 6px 24px #0008' }}
      >
        {/* Ribbon vertical */}
        <div className="absolute w-4 h-32 opacity-50" style={{ background: '#f39c12' }} />
        {/* Ribbon horizontal */}
        <div className="absolute w-40 h-4 opacity-50" style={{ background: '#f39c12', marginTop: 0 }} />
        <span className={`text-6xl transition-all duration-300 ${lidOpen ? 'scale-110' : 'scale-100'}`}>🎁</span>
      </div>
    </div>
  )
}
