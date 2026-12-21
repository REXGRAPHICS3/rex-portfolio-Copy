import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ExternalLink, FolderKanban, LayoutDashboard, LogOut, Mail, Menu, Settings, Sparkles, SlidersHorizontal, User, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/Toast'
import { countUnreadMessages } from '../../lib/api'
import { Logo } from '../../components/Navbar'

const NAV = [
  { to: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: 'projects', label: 'Portfolio', icon: FolderKanban },
  { to: 'profile', label: 'Profile', icon: User },
  { to: 'services', label: 'Services', icon: Sparkles },
  { to: 'skills', label: 'Skills', icon: SlidersHorizontal },
  { to: 'messages', label: 'Messages', icon: Mail, badge: true },
  { to: 'settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout() {
  const { profile, user, signOut } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    const refresh = () => countUnreadMessages().then(setUnread)
    refresh()
    window.addEventListener('rex:messages-changed', refresh)
    return () => window.removeEventListener('rex:messages-changed', refresh)
  }, [pathname])

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
    return () => document.body.classList.remove('no-scroll')
  }, [open])

  const logout = async () => {
    await signOut()
    toast.info('You have been signed out.')
    navigate('/admin/login', { replace: true })
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-6 py-6">
        <Link to="/admin/dashboard" aria-label="Dashboard home">
          <Logo className="text-3xl" />
        </Link>
        <span className="rounded-full bg-rex/15 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-rex">Admin</span>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin navigation">
        {NAV.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={`/admin/${to}`}
            className={({ isActive }) =>
              `flex min-h-[48px] items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-rex text-black' : 'text-ink-200 hover:bg-white/5 hover:text-white'}`
            }
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            {badge && unread > 0 && <span className="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-black px-1.5 font-mono text-[10px] text-rex ring-1 ring-rex">{unread}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-2 border-t border-white/10 p-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center gap-3 rounded-2xl px-4 text-sm text-ink-200 transition hover:bg-white/5 hover:text-white">
          <ExternalLink size={17} /> View website
        </a>
        <button onClick={logout} className="flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-4 text-sm text-ink-200 transition hover:bg-red-500/10 hover:text-red-400">
          <LogOut size={17} /> Sign out
        </button>
        <p className="truncate px-4 pt-1 text-xs text-ink-400" title={user?.email}>
          {profile?.full_name || 'Admin'} · {user?.email}
        </p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-ink-950 lg:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-white/10 bg-ink-900 lg:block">{sidebar}</aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-ink-950/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo className="text-2xl" />
        <button onClick={() => setOpen(true)} aria-label="Open admin menu" className="grid h-11 w-11 place-items-center rounded-full border border-white/15">
          <Menu size={20} />
        </button>
      </header>

      {/* mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-black/70 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} onClick={() => setOpen(false)} />
        <aside className={`absolute inset-y-0 left-0 w-[19rem] max-w-[85%] bg-ink-900 shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <button onClick={() => setOpen(false)} aria-label="Close admin menu" className="absolute right-3 top-5 grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
            <X size={18} />
          </button>
          {sidebar}
        </aside>
      </div>

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
