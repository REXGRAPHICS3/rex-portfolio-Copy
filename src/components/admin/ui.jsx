import { useEffect } from 'react'
import { Loader2, TriangleAlert } from 'lucide-react'

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-ink-300">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}

export function Card({ title, description, children, className = '', actions }) {
  return (
    <section className={`rounded-3xl border border-white/10 bg-ink-900 p-5 sm:p-7 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-bold">{title}</h2>}
            {description && <p className="mt-1 text-sm text-ink-300">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

export function Field({ label, hint, error, htmlFor, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>}
      {error && (
        <p className="mt-1.5 text-xs text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function Toggle({ checked, onChange, label, description, disabled }) {
  return (
    <label className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-ink-800 p-4 ${disabled ? 'opacity-60' : ''}`}>
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ink-300">{description}</span>}
      </span>
      <span className="relative shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span className="block h-7 w-12 rounded-full bg-ink-500 transition-colors peer-checked:bg-rex peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rex" />
        <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform peer-checked:translate-x-5 peer-checked:bg-black" />
      </span>
    </label>
  )
}

export function StatusBadge({ status }) {
  const published = status === 'published'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest ${published ? 'bg-rex/15 text-rex' : 'bg-white/10 text-ink-200'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${published ? 'bg-rex' : 'bg-ink-300'}`} />
      {published ? 'Published' : 'Draft'}
    </span>
  )
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/15 p-10 text-center">
      <p className="font-display text-xl font-bold">{title}</p>
      {text && <p className="mx-auto mt-2 max-w-md text-sm text-ink-300">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Busy({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-ink-300" role="status">
      <Loader2 className="animate-spin text-rex" size={22} /> {label}
    </div>
  )
}

export function SaveButton({ saving, children = 'Save changes', ...props }) {
  return (
    <button type="submit" disabled={saving} className="btn btn-primary" {...props}>
      {saving ? (
        <>
          <Loader2 size={16} className="animate-spin" /> Saving...
        </>
      ) : (
        children
      )}
    </button>
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', danger = true, busy, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && !busy && onCancel()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, busy, onCancel])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[95] grid place-items-center bg-black/80 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onClick={() => !busy && onCancel()}>
      <div className="w-full max-w-md animate-fade-up rounded-3xl border border-white/10 bg-ink-800 p-7" onClick={(e) => e.stopPropagation()}>
        <span className={`grid h-12 w-12 place-items-center rounded-full ${danger ? 'bg-red-500/15 text-red-400' : 'bg-rex/15 text-rex'}`}>
          <TriangleAlert size={22} />
        </span>
        <h2 id="confirm-title" className="mt-5 text-xl font-bold">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-300">{message}</p>
        <div className="mt-7 flex justify-end gap-3">
          <button type="button" className="btn btn-dark btn-sm" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={`btn btn-sm ${danger ? 'bg-red-500 text-white hover:bg-red-600' : 'btn-primary'}`} onClick={onConfirm} disabled={busy}>
            {busy ? <Loader2 size={14} className="animate-spin" /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
