import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud, X } from 'lucide-react'
import { uploadImage, validateImage } from '../../lib/storage'
import { useToast } from '../Toast'
import ResponsiveImage from '../ResponsiveImage'

/**
 * Single-image uploader: choose file -> preview -> Upload (with progress) -> value updated.
 * Props:
 *  value:    { url, thumb } | null   - the current image
 *  onChange: (next | null) => void   - next = { url, thumb }
 *  folder:   storage folder, e.g. "projects/<id>" or "profile"
 *  fallback: optional URL shown when there is no uploaded image (e.g. the bundled photo)
 */
export default function ImageUploader({ value, onChange, folder = 'misc', label = 'Image', aspect = 'aspect-[4/5]', helper, fallback }) {
  const toast = useToast()
  const inputRef = useRef(null)
  const [pending, setPending] = useState(null) // { file, preview }
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)

  useEffect(() => () => pending && URL.revokeObjectURL(pending.preview), [pending])

  const pick = (file) => {
    const invalid = validateImage(file)
    if (invalid) return toast.error(invalid)
    setPending({ file, preview: URL.createObjectURL(file) })
    setProgress(0)
  }

  const upload = async () => {
    if (!pending) return
    setBusy(true)
    try {
      const res = await uploadImage(pending.file, { folder, onProgress: setProgress })
      onChange(res)
      setPending(null)
      toast.success('Image uploaded. Remember to save your changes.')
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  const shown = pending?.preview || value?.url || fallback

  return (
    <div>
      <p className="label">{label}</p>
      <div
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed bg-ink-800 transition-colors ${drag ? 'border-rex' : 'border-white/15'} ${aspect}`}
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          if (e.dataTransfer.files[0]) pick(e.dataTransfer.files[0])
        }}
      >
        {shown ? (
          pending ? (
            <img src={shown} alt="Preview of the selected file" className="h-full w-full object-cover" />
          ) : (
            <ResponsiveImage src={shown} thumb={value?.thumb} alt={label} className="h-full w-full" sizes="400px" />
          )
        ) : (
          <button type="button" onClick={() => inputRef.current?.click()} className="grid h-full w-full place-items-center p-6 text-center text-ink-300 transition hover:text-rex">
            <span>
              <ImagePlus className="mx-auto mb-3" size={32} />
              <span className="block text-sm font-semibold">Click or drop an image</span>
              <span className="mt-1 block text-xs text-ink-400">JPG, PNG or WebP</span>
            </span>
          </button>
        )}

        {pending && <span className="absolute left-3 top-3 rounded-full bg-rex px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-black">Preview - not uploaded yet</span>}

        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-black/70 p-6">
            <div className="w-full max-w-[14rem] text-center">
              <Loader2 className="mx-auto mb-3 animate-spin text-rex" />
              <div className="h-2 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full bg-rex transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              <p className="mt-2 font-mono text-xs">{Math.round(progress * 100)}%</p>
            </div>
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => (e.target.files[0] && pick(e.target.files[0]), (e.target.value = ''))} />

      <div className="mt-3 flex flex-wrap gap-2">
        {pending ? (
          <>
            <button type="button" className="btn btn-primary btn-sm" onClick={upload} disabled={busy}>
              <UploadCloud size={15} /> Upload
            </button>
            <button type="button" className="btn btn-dark btn-sm" onClick={() => setPending(null)} disabled={busy}>
              <X size={15} /> Cancel
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-dark btn-sm" onClick={() => inputRef.current?.click()}>
              {value?.url ? <RefreshCw size={15} /> : <ImagePlus size={15} />} {value?.url ? 'Replace' : 'Choose image'}
            </button>
            {value?.url && (
              <button type="button" className="btn btn-danger btn-sm" onClick={() => onChange(null)}>
                <Trash2 size={15} /> Remove
              </button>
            )}
          </>
        )}
      </div>
      {helper && <p className="mt-2 text-xs text-ink-400">{helper}</p>}
    </div>
  )
}
