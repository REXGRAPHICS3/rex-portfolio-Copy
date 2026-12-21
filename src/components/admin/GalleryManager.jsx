import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, ImagePlus, Loader2, Trash2, UploadCloud, X } from 'lucide-react'
import { uploadImage, validateImage } from '../../lib/storage'
import { useToast } from '../Toast'

/**
 * Multi-image gallery editor.
 *  items:    [{ url, thumb }]   already uploaded images
 *  onChange: (items) => void
 * New files are queued with previews first; "Upload" sends them with per-file progress.
 */
export default function GalleryManager({ items, onChange, folder }) {
  const toast = useToast()
  const inputRef = useRef(null)
  const [queue, setQueue] = useState([]) // { id, file, preview, progress, status: 'ready'|'uploading'|'error', error }
  const [busy, setBusy] = useState(false)
  const latest = useRef(queue)
  latest.current = queue

  useEffect(() => () => latest.current.forEach((q) => URL.revokeObjectURL(q.preview)), [])

  const addFiles = (fileList) => {
    const next = []
    for (const file of Array.from(fileList)) {
      const invalid = validateImage(file)
      if (invalid) {
        toast.error(invalid)
        continue
      }
      next.push({ id: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file), progress: 0, status: 'ready' })
    }
    setQueue((q) => [...q, ...next])
  }

  const patch = (id, p) => setQueue((q) => q.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const dropFromQueue = (id) =>
    setQueue((q) => {
      const hit = q.find((x) => x.id === id)
      if (hit) URL.revokeObjectURL(hit.preview)
      return q.filter((x) => x.id !== id)
    })

  const uploadAll = async () => {
    setBusy(true)
    let acc = [...items]
    let failed = 0
    for (const entry of latest.current.filter((q) => q.status !== 'uploading')) {
      patch(entry.id, { status: 'uploading', progress: 0, error: undefined })
      try {
        const res = await uploadImage(entry.file, { folder, onProgress: (p) => patch(entry.id, { progress: p }) })
        acc = [...acc, res]
        onChange(acc)
        dropFromQueue(entry.id)
      } catch (e) {
        failed++
        patch(entry.id, { status: 'error', error: e.message })
      }
    }
    setBusy(false)
    if (failed) toast.error(`${failed} image(s) failed to upload. You can retry them.`)
    else toast.success('Gallery images uploaded. Remember to save your changes.')
  }

  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label !mb-0">Gallery images ({items.length})</p>
        <button type="button" className="btn btn-dark btn-sm" onClick={() => inputRef.current?.click()} disabled={busy}>
          <ImagePlus size={15} /> Add images
        </button>
      </div>
      <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => (addFiles(e.target.files), (e.target.value = ''))} />

      {items.length === 0 && queue.length === 0 && (
        <button type="button" onClick={() => inputRef.current?.click()} className="mt-3 grid w-full place-items-center rounded-2xl border-2 border-dashed border-white/15 p-8 text-sm text-ink-300 transition hover:border-rex hover:text-rex">
          Select one or more images for the project gallery
        </button>
      )}

      {items.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((img, i) => (
            <li key={img.url} className="overflow-hidden rounded-2xl border border-white/10 bg-ink-800">
              <img src={img.thumb || img.url} alt={`Gallery image ${i + 1}`} loading="lazy" className="aspect-square w-full object-cover" />
              <div className="flex items-center justify-between p-2">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier" className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 hover:bg-rex hover:text-black disabled:opacity-30">
                    <ArrowLeft size={14} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move later" className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 hover:bg-rex hover:text-black disabled:opacity-30">
                    <ArrowRight size={14} />
                  </button>
                </div>
                <button type="button" onClick={() => onChange(items.filter((_, k) => k !== i))} aria-label="Remove image" className="grid h-8 w-8 place-items-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white">
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {queue.length > 0 && (
        <div className="mt-5 rounded-2xl border border-rex/30 bg-rex/[0.05] p-4">
          <p className="font-mono text-[11px] uppercase tracking-widest text-rex">Ready to upload ({queue.length})</p>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {queue.map((q) => (
              <li key={q.id} className="relative overflow-hidden rounded-xl border border-white/10 bg-ink-800">
                <img src={q.preview} alt="Selected file preview" className="aspect-square w-full object-cover" />
                {q.status === 'uploading' && (
                  <div className="absolute inset-0 grid place-items-center bg-black/70">
                    <div className="w-4/5">
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={Math.round(q.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full bg-rex transition-all" style={{ width: `${q.progress * 100}%` }} />
                      </div>
                      <p className="mt-1 text-center font-mono text-[10px]">{Math.round(q.progress * 100)}%</p>
                    </div>
                  </div>
                )}
                {q.status === 'error' && <p className="absolute inset-x-0 bottom-0 bg-red-600 p-1 text-center text-[10px]">{q.error || 'Failed'}</p>}
                {q.status !== 'uploading' && (
                  <button type="button" onClick={() => dropFromQueue(q.id)} aria-label="Remove from queue" className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/70 hover:bg-red-500">
                    <X size={13} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-primary btn-sm mt-4" onClick={uploadAll} disabled={busy}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <UploadCloud size={15} />} Upload {queue.length} image{queue.length > 1 ? 's' : ''}
          </button>
        </div>
      )}
      <p className="mt-3 flex items-center gap-2 text-xs text-ink-400">
        <CheckCircle2 size={13} /> JPG, PNG or WebP. Images are resized and converted for fast loading automatically.
      </p>
    </div>
  )
}
