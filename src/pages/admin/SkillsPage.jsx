import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react'
import { deleteRow, insertRow, listRows, nextSortOrder, saveOrder, updateRow } from '../../lib/api'
import { useToast } from '../../components/Toast'
import { useSite } from '../../context/SiteContext'
import { Busy, ConfirmDialog, EmptyState, PageHeader } from '../../components/admin/ui'

const clamp = (n) => Math.min(100, Math.max(0, Number.isFinite(n) ? Math.round(n) : 0))

function SkillRow({ row, index, total, onSave, onMove, onDelete }) {
  const [draft, setDraft] = useState(row)
  const [saving, setSaving] = useState(false)
  const dirty = draft.name !== row.name || draft.proficiency !== row.proficiency
  useEffect(() => setDraft(row), [row])

  const save = async () => {
    if (!draft.name.trim()) return onSave(null, 'A skill needs a name.')
    setSaving(true)
    await onSave(row, null, { name: draft.name.trim(), proficiency: clamp(draft.proficiency) })
    setSaving(false)
  }

  return (
    <li className={`rounded-3xl border bg-ink-900 p-5 ${dirty ? 'border-rex/60' : 'border-white/10'}`}>
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr_auto] md:items-end">
        <div>
          <label htmlFor={`sk-${row.id}`} className="label">Skill name</label>
          <input id={`sk-${row.id}`} className="field" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={80} />
        </div>
        <div>
          <label htmlFor={`sp-${row.id}`} className="label">Proficiency: {draft.proficiency}%</label>
          <div className="flex items-center gap-3">
            <input id={`sp-${row.id}`} type="range" min={0} max={100} step={5} value={draft.proficiency} onChange={(e) => setDraft({ ...draft, proficiency: Number(e.target.value) })} className="h-2 flex-1 cursor-pointer accent-[#FFD60A]" />
            <input aria-label="Proficiency percentage" type="number" min={0} max={100} className="field !w-20 !py-2.5 text-center" value={draft.proficiency} onChange={(e) => setDraft({ ...draft, proficiency: clamp(Number(e.target.value)) })} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={save} disabled={!dirty || saving} className="btn btn-primary btn-sm"><Save size={15} /> {saving ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={() => onMove(row, -1)} disabled={index === 0} aria-label="Move up" className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 hover:bg-rex hover:text-black disabled:opacity-30"><ArrowUp size={15} /></button>
          <button type="button" onClick={() => onMove(row, 1)} disabled={index === total - 1} aria-label="Move down" className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 hover:bg-rex hover:text-black disabled:opacity-30"><ArrowDown size={15} /></button>
          <button type="button" onClick={() => onDelete(row)} aria-label="Delete skill" className="grid h-9 w-9 place-items-center rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"><Trash2 size={15} /></button>
        </div>
      </div>
    </li>
  )
}

export default function SkillsPage() {
  const toast = useToast()
  const { reload } = useSite()
  const [rows, setRows] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  useEffect(() => {
    listRows('skills').then(setRows).catch((e) => (toast.error(e.message), setRows([])))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!rows) return <Busy />

  const onSave = async (row, validationError, patch) => {
    if (validationError) return toast.error(validationError)
    try {
      const saved = await updateRow('skills', row.id, patch)
      setRows((r) => r.map((x) => (x.id === row.id ? saved : x)))
      await reload()
      toast.success('Skill saved. The website is updated.')
    } catch (e) {
      toast.error(e.message)
    }
  }

  const add = async () => {
    try {
      const row = await insertRow('skills', { name: 'New skill', proficiency: 70, sort_order: await nextSortOrder('skills') })
      setRows((r) => [...r, row])
      toast.info('Skill added. Rename it and set the level, then save.')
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
      setRows(await saveOrder('skills', next))
      await reload()
    } catch (e) {
      toast.error(e.message)
      setRows(await listRows('skills'))
    }
  }

  const remove = async () => {
    try {
      await deleteRow('skills', toDelete.id)
      setRows((r) => r.filter((x) => x.id !== toDelete.id))
      await reload()
      toast.success('Skill deleted.')
    } catch (e) {
      toast.error(e.message)
    } finally {
      setToDelete(null)
    }
  }

  return (
    <>
      <PageHeader title="Skills" subtitle="Skills and proficiency bars shown on your website. Set the level honestly: visitors notice." actions={<button onClick={add} className="btn btn-primary btn-sm"><Plus size={16} /> Add skill</button>} />
      {rows.length === 0 ? <EmptyState title="No skills yet" text="Add the tools and technologies you work with." /> : (
        <ul className="space-y-4">
          {rows.map((r, i) => <SkillRow key={r.id} row={r} index={i} total={rows.length} onSave={onSave} onMove={move} onDelete={setToDelete} />)}
        </ul>
      )}
      <ConfirmDialog open={!!toDelete} title="Delete this skill?" message={`"${toDelete?.name}" will be removed from your website.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  )
}
