import { useEffect, useRef } from 'react'

const FLAKES = ['❄', '❅', '❆', '✦', '·']

export default function Snowfall({ count = 30 }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const flakes = []
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span')
      el.className = 'snowflake'
      el.textContent = FLAKES[Math.floor(Math.random() * FLAKES.length)]

      const size     = 0.7 + Math.random() * 1.4
      const left     = Math.random() * 100
      const delay    = Math.random() * 10
      const duration = 7 + Math.random() * 10
      const opacity  = 0.4 + Math.random() * 0.6

      el.style.cssText = `
        left: ${left}vw;
        font-size: ${size}em;
        animation-delay: ${delay}s;
        animation-duration: ${duration}s;
        opacity: ${opacity};
      `
      container.appendChild(el)
      flakes.push(el)
    }

    return () => { flakes.forEach(f => f.remove()) }
  }, [count])

  return <div ref={containerRef} className="pointer-events-none" aria-hidden />
}
