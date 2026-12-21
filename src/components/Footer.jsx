import { ArrowUp } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { Logo, useSectionNav } from './Navbar'
import SocialRow from './SocialRow'

export default function Footer() {
  const { settings, profile } = useSite()
  const goTo = useSectionNav()
  const year = new Date().getFullYear()
  const nav = [
    ['about', 'About', settings.show_about],
    ['services', 'Services', settings.show_services],
    ['work', 'Work', settings.show_portfolio],
    ['skills', 'Skills', settings.show_skills],
    ['contact', 'Contact', settings.show_contact],
  ].filter((n) => n[2])

  return (
    <footer className="border-t border-white/10 bg-ink-950 pb-10 pt-16">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div>
            <Logo className="text-5xl" />
            <p className="mt-4 max-w-xs text-ink-300">{profile.title}</p>
          </div>
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-7 gap-y-3">
              {nav.map(([id, label]) => (
                <li key={id}>
                  <a href={`/#${id}`} onClick={(e) => (e.preventDefault(), goTo(id))} className="text-sm text-ink-200 transition hover:text-rex">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <SocialRow />
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-ink-400 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {profile.full_name?.toUpperCase() || 'REX'}. All rights reserved. {settings.footer_text}
          </p>
          <button
            onClick={() => goTo('home')}
            className="inline-flex items-center gap-2 transition hover:text-rex"
            aria-label="Back to top"
          >
            Back to top <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  )
}
