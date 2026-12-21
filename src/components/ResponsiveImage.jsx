import { useState } from 'react'

/**
 * Lazy-loaded, responsive image with a fade-in.
 * `src` is the large version, `thumb` the small one - the browser picks the best size.
 */
export default function ResponsiveImage({
  src,
  thumb,
  alt = '',
  sizes = '(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw',
  className = '',
  imgClassName = '',
  eager = false,
  fit = 'object-cover',
  position = 'object-center',
}) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const useSet = thumb && thumb !== src

  return (
    <div className={`relative overflow-hidden bg-ink-800 ${className}`}>
      {!loaded && !failed && <div className="skeleton absolute inset-0" aria-hidden="true" />}
      {failed ? (
        <div className="absolute inset-0 grid place-items-center text-xs text-ink-400">Image unavailable</div>
      ) : (
        <img
          src={src || thumb}
          srcSet={useSet ? `${thumb} 640w, ${src} 1800w` : undefined}
          sizes={useSet ? sizes : undefined}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchpriority={eager ? 'high' : undefined}
          draggable="false"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`img-fade ${loaded ? 'loaded' : ''} h-full w-full ${fit} ${position} ${imgClassName}`}
        />
      )}
    </div>
  )
}
