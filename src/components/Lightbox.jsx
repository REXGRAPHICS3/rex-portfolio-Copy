import { useCallback, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

/**
 * Full-screen image viewer.
 * images: [{ url, thumb, alt }]; index: current; onClose/onIndex: callbacks.
 * Keyboard: Esc, ← →. Touch: swipe left/right.
 */
export default function Lightbox({ images, index, onClose, onIndex, caption }) {
  const touch = useRef(null)
  const open = index !== null && index !== undefined && images[index]

  const go = useCallback(
    (dir) => onIndex((index + dir + images.length) % images.length),
    [index, images.length, onIndex],
  )

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('no-scroll')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('no-scroll')
    }
  }, [open, go, onClose])

  // preload neighbours so next/prev feel instant
  useEffect(() => {
    if (!open) return
    ;[1, -1].forEach((d) => {
      const n = images[(index + d + images.length) % images.length]
      if (n) new Image().src = n.url
    })
  }, [open, index, images])

  if (!open) return null
  const current = images[index]

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col bg-black/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      onClick={onClose}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return
        const dx = e.changedTouches[0].clientX - touch.current
        touch.current = null
        if (Math.abs(dx) > 60 && images.length > 1) go(dx < 0 ? 1 : -1)
      }}
    >
      <div className="flex items-center justify-between px-4 py-4 sm:px-8" onClick={(e) => e.stopPropagation()}>
        <p className="font-mono text-xs tracking-widest text-ink-300">
          {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
        </p>
        <button onClick={onClose} aria-label="Close viewer" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white transition hover:border-rex hover:text-rex">
          <X size={20} />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        {images.length > 1 && (
          <button
            onClick={(e) => (e.stopPropagation(), go(-1))}
            aria-label="Previous image"
            className="absolute left-2 z-10 grid h-12 w-12 place-items-center rounded-full bg-black/60 text-white transition hover:bg-rex hover:text-black sm:left-6"
          >
            <ChevronLeft size={24} />
          </button>
        )}
        <img
          key={current.url}
          src={current.url}
          alt={current.alt || ''}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full animate-fade-up rounded-lg object-contain shadow-2xl"
          draggable="false"
        />
        {images.length > 1 && (
          <button
            onClick={(e) => (e.stopPropagation(), go(1))}
            aria-label="Next image"
            className="absolute right-2 z-10 grid h-12 w-12 place-items-center rounded-full bg-black/60 text-white transition hover:bg-rex hover:text-black sm:right-6"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>

      <div className="px-4 py-5 text-center sm:px-8" onClick={(e) => e.stopPropagation()}>
        {caption && <p className="font-display text-lg font-bold">{caption}</p>}
      </div>
    </div>
  )
}
