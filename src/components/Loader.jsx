import { Logo } from './Navbar'

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink-950" role="status" aria-label={label}>
      <div className="text-center">
        <Logo className="animate-pulse text-6xl" />
        <div className="mx-auto mt-6 h-[3px] w-28 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-marquee rounded-full bg-rex" style={{ animationDuration: '1.1s' }} />
        </div>
      </div>
    </div>
  )
}

export function Spinner({ className = '' }) {
  return <span className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-rex ${className}`} role="status" aria-label="Loading" />
}
