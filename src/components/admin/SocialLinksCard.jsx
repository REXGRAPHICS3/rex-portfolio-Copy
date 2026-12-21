import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { deleteRow, insertRow, listRows, updateRow } from '../../lib/api'
import { SOCIAL_PLATFORMS, SocialIcon } from '../../lib/icons'
import { useToast } from '../Toast'
import { useSite } from '../../context/SiteContext'
import { Busy, Card, ConfirmDialog, SaveButton } from './ui'

/** Social media links manager. Shared by Profile and Settings pages. */
export default function SocialLinksCard() {
  const toast = useToast()
  const { reload } = useSite()
  const [rows, setRows] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [newPlatform, setNewPlatform] = useState('')

  useEffect(() => {
    listRows('social_links').then(setRows).catch((e) => toast.error(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!rows) return <Card title="Social media links"><Busy /></Card>

  const patch = (id, p) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const free = SOCIAL_PLATFORMS.filter((p) => !rows.some((r) => r.platform === p.value))

  const add = async () => {
    if (!newPlatform) return
    try {
      const meta = SOCIAL_PLATFORMS.find((p) => p.value === newPlatform)
      const row = await insertRow('social_links', { platform: newPlatform, label: meta.label, url: '', sort_order: (rows.at(-1)?.sort_order ?? 0) + 10 })
      setRows((r) => [...r, row])
      setNewPlatform('')
    } catch (e) {
      toast.error(e.message)
    }
  }

  const save = async (e) => {
    e.preventDefault()
    const bad = rows.find((r) => r.url.trim() && !/^https?:\/\//i.test(r.url.trim()))
    if (bad) return toast.error(`${bad.label || bad.platform}: the link must start with http:// or https://`)
    setSaving(true)
    try {
      await Promise.all(rows.map((r) => updateRow('social_links', r.id, { label: r.label.trim(), url: r.url.trim(), is_visible: r.is_visible })))
      await reload()
      toast.success('Social links saved. The website is updated.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    try {
      await deleteRow('social_links', toDelete.id)
      setRows((r) => r.filter((x) => x.id !== toDelete.id))
      await reload()
      toast.success('Link removed.')
    } catch (e) {
      toast.error(e.message)
    } finally {
      setToDelete(null)
    }
  }

  return (
    <Card title="Social media links" description="Links with an empty address are hidden from the website.">
      <form onSubmit={save} className="space-y-4" noValidate>
        {rows.map((r) => (
          <div key={r.id} className="grid items-center gap-3 rounded-2xl border border-white/10 bg-ink-800 p-3 sm:grid-cols-[auto_9rem_1fr_auto_auto]">
            <span className="hidden h-10 w-10 place-items-center rounded-full bg-white/5 text-rex sm:grid">
              <SocialIcon platform={r.platform} size={18} />
            </span>
            <input aria-label="Label" className="field !py-2.5" value={r.label} onChange={(e) => patch(r.id, { label: e.target.value })} placeholder="Label" />
            <input aria-label={`${r.label} URL`} className="field !py-2.5" value={r.url} onChange={(e) => patch(r.id, { url: e.target.value })} placeholder="https://..." inputMode="url" />
            <label className="flex items-center gap-2 text-xs text-ink-300">
              <input type="checkbox" checked={r.is_visible} onChange={(e) => patch(r.id, { is_visible: e.target.checked })} className="h-4 w-4 accent-[#FFD60A]" /> Visible
            </label>
            <button type="button" onClick={() => setToDelete(r)} aria-label={`Delete ${r.label}`} className="grid h-10 w-10 place-items-center rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white">
              <Trash2 size={16} />
            </button>
          </div>
        ))}

        {free.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <select aria-label="Platform to add" className="field !w-auto !py-2.5" value={newPlatform} onChange={(e) => setNewPlatform(e.target.value)}>
              <option value="">Add a platform...</option>
              {free.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <button type="button" onClick={add} disabled={!newPlatform} className="btn btn-dark btn-sm">
              <Plus size={15} /> Add
            </button>
          </div>
        )}
        <SaveButton saving={saving}>Save links</SaveButton>
      </form>

      <ConfirmDialog open={!!toDelete} title="Delete this link?" message={`The ${toDelete?.label || ''} link will be removed from your website.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </Card>
  )
}
