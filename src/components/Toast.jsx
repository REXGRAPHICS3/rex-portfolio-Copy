import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const push = useCallback(
    (type, message, ms = 4500) => {
      const id = ++idRef.current
      setToasts((t) => [...t.slice(-3), { id, type, message }])
      if (ms) setTimeout(() => dismiss(id), ms)
      return id
    },
    [dismiss],
  )

  const api = useMemo(
    () => ({
      success: (m, ms) => push('success', m, ms),
      error: (m, ms) => push('error', m, ms ?? 7000),
      info: (m, ms) => push('info', m, ms),
      dismiss,
    }),
    [push, dismiss],
  )

  const styles = {
    success: { icon: CheckCircle2, cls: 'border-rex/40 text-rex' },
    error: { icon: AlertCircle, cls: 'border-red-500/50 text-red-400' },
    info: { icon: Info, cls: 'border-white/20 text-white' },
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-3 p-4 sm:items-end sm:p-6"
        aria-live="polite"
        role="status"
      >
        {toasts.map((t) => {
          const { icon: Icon, cls } = styles[t.type]
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-2xl border bg-ink-800/95 p-4 shadow-2xl backdrop-blur ${cls}`}
            >
              <Icon size={20} className="mt-0.5 shrink-0" />
              <p className="flex-1 text-sm leading-relaxed text-white">{t.message}</p>
              <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification" className="text-ink-300 hover:text-white">
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
