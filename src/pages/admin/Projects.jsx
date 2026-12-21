import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, Eye, EyeOff, ImageOff, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { deleteRow, listRows, saveOrder, updateRow } from '../../lib/api'
import { removeImages } from '../../lib/storage'
import { formatDate } from '../../lib/utils'
import { useToast } from '../../components/Toast'
import { Busy, ConfirmDialog, EmptyState, PageHeader, StatusBadge } from '../../components/admin/ui'

const TABS = [
  ['all', 'All'],
  ['published', 'Published'],
  ['draft', 'Drafts'],
]

export default function Projects() {
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [categories, setCategories] = useState([])
  const [tab, setTab] = useState('all')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    Promise.all([listRows('projects'), listRows('project_categories')])
      .then(([p, c]) => (setRows(p), setCategories(c)))
      .catch((e) => (toast.error(e.message), setRows([])))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const catName = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c.name])), [categories])
  if (!rows) return <Busy />

  const shown = rows.filter((r) => tab === 'all' || r.status === tab)

  const update = async (row, patch, okMsg) => {
    try {
      const saved = await updateRow('projects', row.id, patch)
      setRows((r) => r.map((x) => (x.id === row.id ? { ...x, ...saved } : x)))
      if (okMsg) toast.success(okMsg)
    } catch (e) {
      toast.error(e.message)
    }
  }

  // Reorder inside the FULL list so the public order stays consistent.
  const move = async (row, dir) => {
    const idxShown = shown.findIndex((r) => r.id === row.id)
    const neighbour = shown[idxShown + dir]
    if (!neighbour) return
    const next = [...rows]
    const a = next.findIndex((r) => r.id === row.id)
    const b = next.findIndex((r) => r.id === neighbour.id)
    ;[next[a], next[b]] = [next[b], next[a]]
    setRows(next) // optimistic
    try {
      setRows(await saveOrder('projects', next))
    } catch (e) {
      toast.error(`Could not save the new order: ${e.message}`)
      setRows(await listRows('projects'))
    }
  }

  const remove = async () => {
    setDeleting(true)
    try {
      await deleteRow('projects', toDelete.id)
      await removeImages([toDelete.main_image_url, toDelete.main_thumb_url, ...(toDelete.gallery || []).flatMap((g) => [g.url, g.thumb])])
      setRows((r) => r.filter((x) => x.id !== toDelete.id))
      toast.success(`"${toDelete.title}" was deleted.`)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Portfolio"
        subtitle="Upload, edit, publish and reorder your work. The order here is the order visitors see."
        actions={
          <Link to="/admin/projects/new" className="btn btn-primary btn-sm">
            <Plus size={16} /> New project
          </Link>
        }
      />

      <div className="mb-6 flex gap-2 overflow-x-auto" role="tablist">
        {TABS.map(([v, label]) => (
          <button key={v} role="tab" aria-selected={tab === v} onClick={() => setTab(v)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${tab === v ? 'border-rex bg-rex text-black' : 'border-white/15 text-ink-200 hover:border-rex'}`}>
            {label} <span className="ml-1 font-mono text-xs opacity-70">{v === 'all' ? rows.length : rows.filter((r) => r.status === v).length}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          title={rows.length ? 'Nothing here' : 'No projects yet'}
          text={rows.length ? 'No projects match this filter.' : 'Upload your first design to start building your portfolio.'}
          action={!rows.length && <Link to="/admin/projects/new" className="btn btn-primary btn-sm"><Plus size={16} /> Add first project</Link>}
        />
      ) : (
        <ul className="space-y-3">
          {shown.map((p, i) => (
            <li key={p.id} className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-ink-900 p-4 sm:flex-row sm:items-center">
              <Link to={`/admin/projects/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-ink-800">
                  {p.main_thumb_url || p.main_image_url ? <img src={p.main_thumb_url || p.main_image_url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <ImageOff className="text-ink-500" />}
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-base font-bold">{p.title}</span>
                    {p.is_featured && <Star size={14} className="fill-rex text-rex" aria-label="Featured" />}
                  </span>
                  <span className="mt-1 block text-xs text-ink-300">
                    {catName[p.category_id] || 'Uncategorised'} · {formatDate(p.project_date)} · {(p.gallery?.length || 0) + (p.main_image_url ? 1 : 0)} image(s)
                  </span>
                  <span className="mt-2 block"><StatusBadge status={p.status} /></span>
                </span>
              </Link>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <button onClick={() => move(p, -1)} disabled={i === 0} aria-label="Move up" className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 transition hover:bg-rex hover:text-black disabled:opacity-30"><ArrowUp size={16} /></button>
                <button onClick={() => move(p, 1)} disabled={i === shown.length - 1} aria-label="Move down" className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 transition hover:bg-rex hover:text-black disabled:opacity-30"><ArrowDown size={16} /></button>
                <button onClick={() => update(p, { is_featured: !p.is_featured }, p.is_featured ? 'Removed from featured.' : 'Marked as featured.')} aria-pressed={p.is_featured} aria-label={p.is_featured ? 'Remove from featured' : 'Mark as featured'} className={`grid h-10 w-10 place-items-center rounded-xl transition ${p.is_featured ? 'bg-rex text-black' : 'bg-white/5 hover:bg-rex hover:text-black'}`}><Star size={16} /></button>
                <button
                  onClick={() => {
                    if (p.status === 'draft' && !p.main_image_url) return toast.error('Add a main image before publishing.')
                    update(p, { status: p.status === 'published' ? 'draft' : 'published' }, p.status === 'published' ? 'Moved to drafts.' : 'Published. It is live on your website.')
                  }}
                  aria-label={p.status === 'published' ? 'Unpublish' : 'Publish'}
                  className="btn btn-dark btn-sm"
                >
                  {p.status === 'published' ? <><EyeOff size={15} /> Unpublish</> : <><Eye size={15} /> Publish</>}
                </button>
                <Link to={`/admin/projects/${p.id}`} aria-label="Edit project" className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 transition hover:bg-rex hover:text-black"><Pencil size={16} /></Link>
                <button onClick={() => setToDelete(p)} aria-label="Delete project" className="grid h-10 w-10 place-items-center rounded-xl bg-red-500/10 text-red-400 transition hover:bg-red-500 hover:text-white"><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog open={!!toDelete} busy={deleting} title="Delete this project?" message={`"${toDelete?.title}" and all of its uploaded images will be permanently removed. This cannot be undone.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  )
}
