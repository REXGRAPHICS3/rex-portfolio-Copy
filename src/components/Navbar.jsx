import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { useSite } from '../context/SiteContext'

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-baseline font-display text-2xl font-extrabold tracking-tight ${className}`}>
      REX<span className="ml-0.5 inline-block h-2 w-2 rounded-[2px] bg-rex" aria-hidden="true" />
    </span>
  )
}

export function useSectionNav() {
  const navigate = useNavigate()
  const location = useLocation()
  return (id) => {
    if (location.pathname === '/') {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else window.scrollTo({ top: 0, behavior: 'smooth' })
      history.replaceState(null, '', id === 'home' ? '/' : `/#${id}`)
    } else {
      navigate('/', { state: { scrollTo: id } })
    }
  }
}

export default function Navbar() {
  const { settings } = useSite()
  const goTo = useSectionNav()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const { pathname } = useLocation()

  const links = [
    { id: 'home', label: 'Home', show: true },
    { id: 'about', label: 'About', show: settings.show_about },
    { id: 'services', label: 'Services', show: settings.show_services },
    { id: 'work', label: 'Work', show: settings.show_portfolio },
    { id: 'skills', label: 'Skills', show: settings.show_skills },
    { id: 'contact', label: 'Contact', show: settings.show_contact },
  ].filter((l) => l.show)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // highlight the section currently in view (home page only)
  useEffect(() => {
    if (pathname !== '/') return undefined
    const sections = links.map((l) => document.getElementById(l.id)).filter(Boolean)
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, links.length])

  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
    return () => document.body.classList.remove('no-scroll')
  }, [open])

  useEffect(() => setOpen(false), [pathname])

  const click = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    goTo(id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open ? 'bg-ink-950/85 py-3 backdrop-blur-xl border-b border-white/5' : 'bg-transparent py-5'
      }`}
    >
      <nav className="container-x flex items-center justify-between" aria-label="Main navigation">
        <a href="/" onClick={click('home')} aria-label="REX - back to top" className="relative z-[60]">
          <Logo />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={l.id === 'home' ? '/' : `/#${l.id}`}
                onClick={click(l.id)}
                aria-current={pathname === '/' && active === l.id ? 'page' : undefined}
                className={`group relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  pathname === '/' && active === l.id ? 'text-rex' : 'text-ink-200 hover:text-white'
                }`}
              >
                {l.label}
                <span
                  className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-rex transition-transform duration-300 ${
                    pathname === '/' && active === l.id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {settings.show_contact && (
            <a href="/#contact" onClick={click('contact')} className="btn btn-primary btn-sm hidden sm:inline-flex">
              Hire Me <ArrowUpRight size={15} />
            </a>
          )}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="relative z-[60] grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition hover:border-rex hover:text-rex lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-[55] flex flex-col bg-ink-950 px-6 pb-10 pt-28 transition-all duration-500 lg:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <ul className="flex flex-1 flex-col justify-center gap-1">
          {links.map((l, i) => (
            <li
              key={l.id}
              style={{ transitionDelay: open ? `${80 + i * 55}ms` : '0ms' }}
              className={`transition-all duration-500 ${open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
            >
              <a
                href={l.id === 'home' ? '/' : `/#${l.id}`}
                onClick={click(l.id)}
                className="flex items-baseline gap-4 border-b border-white/10 py-4 font-display text-4xl font-extrabold"
              >
                <span className="font-mono text-xs text-rex">0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        {settings.show_contact && (
          <a href="/#contact" onClick={click('contact')} className="btn btn-primary w-full">
            Hire Me <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </header>
  )
}
