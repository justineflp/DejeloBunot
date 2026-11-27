export default function ChristmasTree({ className = '' }) {
  return (
    <div className={`flex flex-col items-center select-none ${className}`} aria-hidden>
      <div className="text-secondary text-5xl leading-none">🌲</div>
      <div className="text-xs text-accent font-heading tracking-widest mt-1">✦ ✦ ✦</div>
    </div>
  )
}
