export default function LoadingSpinner({ size = 'md', label = 'Loading…' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`${sizes[size]} border-4 border-card border-t-primary rounded-full animate-spin`}
        role="status"
        aria-label={label}
      />
      {label && <span className="text-sm text-foreground/60">{label}</span>}
    </div>
  )
}
