import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react'
import { deleteRow, insertRow, listRows, nextSortOrder, saveOrder, updateRow } from '../../lib/api'
import { SERVICE_ICONS, ServiceIcon } from '../../lib/icons'
import { useToast } from '../../components/Toast'
import { useSite } from '../../context/SiteContext'
import { Busy, Card, ConfirmDialog, EmptyState, Field, PageHeader } from '../../components/admin/ui'

function ServiceRow({ row, index, total, onSave, onMove, onDelete }) {
  const [draft, setDraft] = useState(row)
  const [saving, setSaving] = useState(false)
  const [pickIcon, setPickIcon] = useState(false)
  const dirty = ['title', 'description', 'icon', 'is_visible'].some((k) => draft[k] !== row[k])

  useEffect(() => setDraft(row), [row])

  const save = async () => {
    if (!draft.title.trim()) return onSave(null, 'A service needs a title.')
    setSaving(true)
    await onSave(row, null, { title: draft.title.trim(), description: draft.description.trim(), icon: draft.icon, is_visible: draft.is_visible })
    setSaving(false)
  }

  return (
    <li className={`rounded-3xl border bg-ink-900 p-5 transition ${dirty ? 'border-rex/60' : 'border-white/10'}`}>
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="shrink-0">
          <button type="button" onClick={() => setPickIcon((p) => !p)} aria-expanded={pickIcon} aria-label="Change icon" className="grid h-16 w-16 place-items-center rounded-2xl border border-white/15 bg-ink-800 text-rex transition hover:border-rex">
            <ServiceIcon name={draft.icon} size={28} />
          </button>
          <p className="mt-2 text-center font-mono text-[10px] text-ink-400">#{index + 1}</p>
        </div>
        <div className="grid flex-1 gap-4">
          <Field label="Title" htmlFor={`st-${row.id}`}>
            <input id={`st-${row.id}`} className="field" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} maxLength={120} />
          </Field>
          <Field label="Description" htmlFor={`sd-${row.id}`}>
            <textarea id={`sd-${row.id}`} rows={2} className="field resize-y" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          </Field>
          {pickIcon && (
            <div className="grid grid-cols-6 gap-2 rounded-2xl bg-ink-800 p-3 sm:grid-cols-8 lg:grid-cols-12" role="listbox" aria-label="Choose an icon">
              {Object.keys(SERVICE_ICONS).map((name) => (
                <button key={name} type="button" role="option" aria-selected={draft.icon === name} title={name} onClick={() => (setDraft({ ...draft, icon: name }), setPickIcon(false))} className={`grid h-11 place-items-center rounded-xl transition ${draft.icon === name ? 'bg-rex text-black' : 'bg-white/5 hover:bg-white/15'}`}>
                  <ServiceIcon name={name} size={20} />
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={save} disabled={!dirty || saving} className="btn btn-primary btn-sm">
              <Save size={15} /> {saving ? 'Saving...' : 'Save'}
            </button>
            <button type="button" onClick={() => setDraft({ ...draft, is_visible: !draft.is_visible })} aria-pressed={draft.is_visible} className="btn btn-dark btn-sm">
              {draft.is_visible ? <><Eye size={15} /> Visible</> : <><EyeOff size={15} /> Hidden</>}
            </button>
            <span className="flex-1" />
            <button type="button" onClick={() => onMove(row, -1)} disabled={index === 0} aria-label="Move up" className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 hover:bg-rex hover:text-black disabled:opacity-30"><ArrowUp size={15} /></button>
            <button type="button" onClick={() => onMove(row, 1)} disabled={index === total - 1} aria-label="Move down" className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 hover:bg-rex hover:text-black disabled:opacity-30"><ArrowDown size={15} /></button>
            <button type="button" onClick={() => onDelete(row)} aria-label="Delete service" className="grid h-9 w-9 place-items-center rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"><Trash2 size={15} /></button>
          </div>
        </div>
      </div>
    </li>
  )
}

export default function ServicesPage() {
  const toast = useToast()
  const { reload } = useSite()
  const [rows, setRows] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  useEffect(() => {
    listRows('services').then(setRows).catch((e) => (toast.error(e.message), setRows([])))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!rows) return <Busy />

  const onSave = async (row, validationError, patch) => {
    if (validationError) return toast.error(validationError)
    try {
      const saved = await updateRow('services', row.id, patch)
      setRows((r) => r.map((x) => (x.id === row.id ? saved : x)))
      await reload()
      toast.success('Service saved. The website is updated.')
    } catch (e) {
      toast.error(e.message)
    }
  }

  const add = async () => {
    try {
      const row = await insertRow('services', { title: 'New service', description: 'Describe this service.', icon: 'Sparkles', sort_order: await nextSortOrder('services') })
      setRows((r) => [...r, row])
      toast.info('Service added. Edit the title and description, then save.')
    } catch (e) {
      toast.error(e.message)
    }
  }

  const move = async (row, dir) => {
    const i = rows.findIndex((r) => r.id === row.id)
    const j = i + dir
    if (j < 0 || j >= rows.length) return
    const next = [...rows]
    ;[next[i], next[j]] = [next[j], next[i]]
    setRows(next)
    try {
      setRows(await saveOrder('services', next))
      await reload()
    } catch (e) {
      toast.error(e.message)
      setRows(await listRows('services'))
    }
  }

  const remove = async () => {
    try {
      await deleteRow('services', toDelete.id)
      setRows((r) => r.filter((x) => x.id !== toDelete.id))
      await reload()
      toast.success('Service deleted.')
    } catch (e) {
      toast.error(e.message)
    } finally {
      setToDelete(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Services"
        subtitle="The cards shown in the Services section. Click an icon to change it."
        actions={<button onClick={add} className="btn btn-primary btn-sm"><Plus size={16} /> Add service</button>}
      />
      {rows.length === 0 ? (
        <EmptyState title="No services" text="Add the services you offer." />
      ) : (
        <ul className="space-y-4">
          {rows.map((r, i) => (
            <ServiceRow key={r.id} row={r} index={i} total={rows.length} onSave={onSave} onMove={move} onDelete={setToDelete} />
          ))}
        </ul>
      )}
      <ConfirmDialog open={!!toDelete} title="Delete this service?" message={`"${toDelete?.title}" will be removed from your website.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  )
}
