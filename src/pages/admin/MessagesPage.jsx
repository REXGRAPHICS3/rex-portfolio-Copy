import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Circle, CircleCheck, Mail, Reply, Trash2 } from 'lucide-react'
import { deleteRow, listRows, updateRow } from '../../lib/api'
import { formatDateTime, timeAgo } from '../../lib/utils'
import { useToast } from '../../components/Toast'
import { Busy, ConfirmDialog, EmptyState, PageHeader } from '../../components/admin/ui'

const notify = () => window.dispatchEvent(new Event('rex:messages-changed'))

export default function MessagesPage() {
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [toDelete, setToDelete] = useState(null)

  useEffect(() => {
    listRows('contact_messages', { order: 'created_at', ascending: false }).then(setRows).catch((e) => (toast.error(e.message), setRows([])))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const shown = useMemo(() => (rows || []).filter((m) => filter === 'all' || !m.is_read), [rows, filter])
  if (!rows) return <Busy />
  const selected = rows.find((m) => m.id === selectedId)

  const setRead = async (m, is_read) => {
    setRows((r) => r.map((x) => (x.id === m.id ? { ...x, is_read } : x)))
    try {
      await updateRow('contact_messages', m.id, { is_read })
      notify()
    } catch (e) {
      toast.error(e.message)
      setRows((r) => r.map((x) => (x.id === m.id ? { ...x, is_read: m.is_read } : x)))
    }
  }

  const open = (m) => {
    setSelectedId(m.id)
    if (!m.is_read) setRead(m, true)
  }

  const remove = async () => {
    try {
      await deleteRow('contact_messages', toDelete.id)
      setRows((r) => r.filter((x) => x.id !== toDelete.id))
      if (selectedId === toDelete.id) setSelectedId(null)
      notify()
      toast.success('Message deleted.')
    } catch (e) {
      toast.error(e.message)
    } finally {
      setToDelete(null)
    }
  }

  const unread = rows.filter((m) => !m.is_read).length

  return (
    <>
      <PageHeader title="Messages" subtitle={`${rows.length} message${rows.length === 1 ? '' : 's'} · ${unread} unread`} />
      {rows.length === 0 ? (
        <EmptyState title="Inbox is empty" text="Messages sent through the contact form on your website will appear here." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* list */}
          <div className={`lg:col-span-2 ${selected ? 'hidden lg:block' : ''}`}>
            <div className="mb-4 flex gap-2" role="tablist">
              {[['all', 'All'], ['unread', 'Unread']].map(([v, l]) => (
                <button key={v} role="tab" aria-selected={filter === v} onClick={() => setFilter(v)} className={`rounded-full border px-4 py-2 text-sm font-medium ${filter === v ? 'border-rex bg-rex text-black' : 'border-white/15 text-ink-200 hover:border-rex'}`}>{l}</button>
              ))}
            </div>
            <ul className="space-y-2">
              {shown.map((m) => (
                <li key={m.id}>
                  <button onClick={() => open(m)} aria-current={selectedId === m.id} className={`block w-full rounded-2xl border p-4 text-left transition ${selectedId === m.id ? 'border-rex bg-rex/10' : 'border-white/10 bg-ink-900 hover:border-white/30'}`}>
                    <span className="flex items-center gap-2">
                      {!m.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-rex" aria-label="Unread" />}
                      <span className={`flex-1 truncate text-sm ${m.is_read ? 'font-medium text-ink-200' : 'font-bold'}`}>{m.name}</span>
                      <span className="shrink-0 font-mono text-[10px] text-ink-400">{timeAgo(m.created_at)}</span>
                    </span>
                    <span className="mt-1 block truncate text-sm">{m.subject || '(no subject)'}</span>
                    <span className="mt-0.5 block truncate text-xs text-ink-400">{m.message}</span>
                  </button>
                </li>
              ))}
              {shown.length === 0 && <li className="p-6 text-center text-sm text-ink-300">No unread messages.</li>}
            </ul>
          </div>

          {/* detail */}
          <div className={`lg:col-span-3 ${selected ? '' : 'hidden lg:block'}`}>
            {selected ? (
              <article className="rounded-3xl border border-white/10 bg-ink-900 p-6 sm:p-8">
                <button onClick={() => setSelectedId(null)} className="mb-5 inline-flex items-center gap-2 text-sm text-ink-300 hover:text-rex lg:hidden"><ArrowLeft size={16} /> All messages</button>
                <h2 className="text-2xl font-bold">{selected.subject || '(no subject)'}</h2>
                <dl className="mt-5 grid gap-3 rounded-2xl bg-ink-800 p-4 text-sm sm:grid-cols-2">
                  <div><dt className="label !mb-1">From</dt><dd className="font-medium">{selected.name}</dd></div>
                  <div><dt className="label !mb-1">Email</dt><dd className="break-all"><a className="text-rex hover:underline" href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>
                  <div className="sm:col-span-2"><dt className="label !mb-1">Received</dt><dd>{formatDateTime(selected.created_at)}</dd></div>
                </dl>
                <p className="mt-6 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ink-100">{selected.message}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a className="btn btn-primary btn-sm" href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || 'Your message'}`)}`}><Reply size={15} /> Reply by email</a>
                  <button className="btn btn-dark btn-sm" onClick={() => setRead(selected, !selected.is_read)}>
                    {selected.is_read ? <><Circle size={15} /> Mark as unread</> : <><CircleCheck size={15} /> Mark as read</>}
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => setToDelete(selected)}><Trash2 size={15} /> Delete</button>
                </div>
              </article>
            ) : (
              <div className="hidden h-full min-h-[18rem] place-items-center rounded-3xl border border-dashed border-white/15 p-10 text-center text-ink-300 lg:grid">
                <span><Mail className="mx-auto mb-3" /> Select a message to read it.</span>
              </div>
            )}
          </div>
        </div>
      )}
      <ConfirmDialog open={!!toDelete} title="Delete this message?" message={`The message from ${toDelete?.name} will be permanently deleted.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  )
}
