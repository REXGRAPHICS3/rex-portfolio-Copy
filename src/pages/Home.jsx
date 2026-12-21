import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useSite } from '../context/SiteContext'
import { useSeo } from '../lib/useSeo'
import Hero from '../components/Hero'
import About from '../components/About'
import Services from '../components/Services'
import Portfolio from '../components/Portfolio'
import Skills from '../components/Skills'
import Contact from '../components/Contact'

export default function Home() {
  const { settings, profile, loading, preview } = useSite()
  const location = useLocation()

  useSeo({
    title: settings.site_title,
    description: settings.site_description,
    image: profile.avatar_url ? undefined : '/og-image.jpg',
    path: '/',
  })

  // Scroll to a section when arriving from another page or via /#section
  useEffect(() => {
    if (loading) return undefined
    const id = location.state?.scrollTo || location.hash.replace('#', '')
    if (!id) return undefined
    const t = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
    return () => clearTimeout(t)
  }, [loading, location.state, location.hash])

  // Structured data for search engines
  useEffect(() => {
    const el = document.createElement('script')
    el.type = 'application/ld+json'
    el.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.full_name,
      jobTitle: profile.title,
      url: window.location.origin,
    })
    document.head.appendChild(el)
    return () => el.remove()
  }, [profile.full_name, profile.title])

  return (
    <>
      {preview && (
        <div className="fixed inset-x-0 bottom-0 z-[70] bg-rex px-4 py-2 text-center text-xs font-semibold text-black">
          Preview mode: Supabase is not connected yet. Add your keys in <code>.env</code> to load real content.
        </div>
      )}
      <Hero />
      {settings.show_about && <About />}
      {settings.show_services && <Services />}
      {settings.show_portfolio && <Portfolio />}
      {settings.show_skills && <Skills />}
      {settings.show_contact && <Contact />}
    </>
  )
}
