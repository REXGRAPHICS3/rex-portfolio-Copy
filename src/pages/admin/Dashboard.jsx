import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Eye, FilePen, FolderKanban, Mail, Plus, Sparkles, MessageSquare, Pencil } from 'lucide-react'
import { listRows } from '../../lib/api'
import { timeAgo } from '../../lib/utils'
import { useToast } from '../../components/Toast'
import { useAuth } from '../../context/AuthContext'
import { Busy, Card, PageHeader } from '../../components/admin/ui'

function Stat({ icon: Icon, label, value, to, accent }) {
  return (
    <Link to={to} className="group relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900 p-5 transition hover:border-rex/60">
      <span className={`grid h-10 w-10 place-items-center rounded-full ${accent ? 'bg-rex text-black' : 'bg-white/5 text-rex'}`}>
        <Icon size={18} />
      </span>
      <p className="mt-5 font-display text-4xl font-extrabold">{value}</p>
      <p className="mt-1 text-sm text-ink-300">{label}</p>
      <ArrowUpRight size={16} className="absolute right-5 top-5 text-ink-500 transition group-hover:text-rex" />
    </Link>
  )
}

export default function Dashboard() {
  const toast = useToast()
  const { profile } = useAuth()
  const [data, setData] = useState(null)

  useEffect(() => {
    Promise.all([
      listRows('projects', { order: 'updated_at', ascending: false }),
      listRows('services'),
      listRows('contact_messages', { order: 'created_at', ascending: false }),
    ])
      .then(([projects, services, messages]) => setData({ projects, services, messages }))
      .catch((e) => toast.error(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!data) return <Busy />
  const { projects, services, messages } = data
  const published = projects.filter((p) => p.status === 'published').length
  const unread = messages.filter((m) => !m.is_read).length

  const activity = [
    ...projects.slice(0, 8).map((p) => ({
      key: `p${p.id}`,
      at: p.updated_at,
      icon: p.created_at === p.updated_at ? Plus : Pencil,
      text: `${p.created_at === p.updated_at ? 'Added' : 'Updated'} project "${p.title}"`,
      meta: p.status === 'published' ? 'Published' : 'Draft',
      to: `/admin/projects/${p.id}`,
    })),
    ...messages.slice(0, 8).map((m) => ({
      key: `m${m.id}`,
      at: m.created_at,
      icon: MessageSquare,
      text: `New message from ${m.name}`,
      meta: m.subject || 'No subject',
      to: '/admin/messages',
    })),
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8)

  return (
    <>
      <PageHeader
        title={`Welcome back${profile?.full_name ? `, ${profile.full_name}` : ''}`}
        subtitle="Here is what is happening on your website."
        actions={
          <Link to="/admin/projects/new" className="btn btn-primary btn-sm">
            <Plus size={16} /> New project
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat icon={FolderKanban} label="Total projects" value={projects.length} to="/admin/projects" />
        <Stat icon={Eye} label="Published" value={published} to="/admin/projects" accent />
        <Stat icon={FilePen} label="Drafts" value={projects.length - published} to="/admin/projects" />
        <Stat icon={Sparkles} label="Services" value={services.length} to="/admin/services" />
        <Stat icon={Mail} label={`Messages${unread ? ` (${unread} new)` : ''}`} value={messages.length} to="/admin/messages" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card title="Recent activity" className="lg:col-span-2">
          {activity.length === 0 ? (
            <p className="text-sm text-ink-300">No activity yet. Add your first project to get started.</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {activity.map((a) => (
                <li key={a.key}>
                  <Link to={a.to} className="flex items-center gap-4 py-3.5 transition hover:text-rex">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 text-rex">
                      <a.icon size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{a.text}</span>
                      <span className="block truncate text-xs text-ink-400">{a.meta}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-ink-400">{timeAgo(a.at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Quick actions">
          <div className="space-y-3">
            <Link to="/admin/projects/new" className="btn btn-dark w-full justify-start"><Plus size={16} /> Upload a new design</Link>
            <Link to="/admin/profile" className="btn btn-dark w-full justify-start">Update profile picture</Link>
            <Link to="/admin/messages" className="btn btn-dark w-full justify-start">Read messages</Link>
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full justify-start">
              View live website <ArrowUpRight size={16} />
            </a>
          </div>
        </Card>
      </div>
    </>
  )
}
