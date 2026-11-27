/**
 * Reusable card with Christmas-themed border
 */
export default function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl p-6 ${className}`}
      style={{
        background: '#2d1b1b',
        border: '1px solid rgba(192,57,43,0.4)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}
    >
      {children}
    </div>
  )
}
