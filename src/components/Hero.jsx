import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, MoveRight } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { useSectionNav } from './Navbar'
import SocialRow from './SocialRow'
import ResponsiveImage from './ResponsiveImage'
import { BUNDLED_AVATAR } from '../lib/defaults'

const ROLES = ['Graphic Designer', 'Web Developer', 'Brand Builder', 'Visual Storyteller']

function Headline({ text, highlight }) {
  const i = highlight ? text.indexOf(highlight) : -1
  if (i === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <span
        className="text-rex [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
        style={{ backgroundImage: 'linear-gradient(transparent 84%, rgba(255,214,10,.32) 84%)' }}
      >
        {highlight}
      </span>
      {text.slice(i + highlight.length)}
    </>
  )
}

export default function Hero() {
  const { settings, profile, services } = useSite()
  const goTo = useSectionNav()
  const [role, setRole] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setRole((r) => (r + 1) % ROLES.length), 2600)
    return () => clearInterval(t)
  }, [])

  const avatar = profile.avatar_url ? { full: profile.avatar_url, thumb: profile.avatar_url } : BUNDLED_AVATAR
  const marquee = (services.length ? services.map((s) => s.title) : ROLES).concat(ROLES)

  return (
    <section id="home" className="bg-noise relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-28 sm:pt-32">
      {/* background effects */}
      <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute -right-40 top-10 -z-10 h-[34rem] w-[34rem] rounded-full bg-rex/20 blur-[140px]" aria-hidden="true" />
      <div className="absolute -left-52 bottom-0 -z-10 h-[26rem] w-[26rem] rounded-full bg-rex/[0.07] blur-[120px]" aria-hidden="true" />
      <span
        className="text-outline pointer-events-none absolute -bottom-10 left-1/2 -z-10 -translate-x-1/2 select-none font-display text-[38vw] font-extrabold leading-none lg:text-[24vw]"
        aria-hidden="true"
      >
        REX
      </span>

      <div className="container-x grid flex-1 items-center gap-12 pb-20 lg:grid-cols-12 lg:gap-8">
        {/* copy */}
        <div className="order-2 lg:order-1 lg:col-span-7">
          <div className="animate-fade-up inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 py-1.5 pl-3 pr-4 backdrop-blur" style={{ animationDelay: '.05s' }}>
            <span className="h-2 w-2 animate-pulse-dot rounded-full bg-rex" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-200">{settings.hero_badge}</span>
          </div>

          <h1 className="animate-fade-up mt-7 text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-[4.4rem] xl:text-7xl" style={{ animationDelay: '.15s' }}>
            <Headline text={settings.hero_headline} highlight={settings.hero_highlight} />
          </h1>

          <p className="animate-fade-up mt-6 flex items-center gap-3 font-mono text-sm text-ink-300" style={{ animationDelay: '.3s' }}>
            <MoveRight size={16} className="text-rex" />
            <span className="relative inline-block h-6 overflow-hidden">
              <span key={role} className="inline-block animate-word-in text-white">
                {ROLES[role]}
              </span>
            </span>
          </p>

          <p className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-ink-200 sm:text-lg" style={{ animationDelay: '.4s' }}>
            {settings.hero_subtext}
          </p>

          <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: '.5s' }}>
            {settings.show_portfolio && (
              <a href="/#work" onClick={(e) => (e.preventDefault(), goTo('work'))} className="btn btn-primary">
                View My Portfolio <ArrowDown size={16} />
              </a>
            )}
            {settings.show_contact && (
              <a href="/#contact" onClick={(e) => (e.preventDefault(), goTo('contact'))} className="btn btn-ghost">
                Hire Me <ArrowUpRight size={16} />
              </a>
            )}
          </div>

          <SocialRow className="animate-fade-up mt-9" />
        </div>

        {/* photo */}
        <div className="order-1 mx-auto w-full max-w-[22rem] animate-fade-up sm:max-w-sm lg:order-2 lg:col-span-5 lg:max-w-md lg:justify-self-end" style={{ animationDelay: '.25s' }}>
          <div className="relative">
            <div className="absolute -bottom-4 -right-4 h-full w-full rounded-[2rem] bg-rex sm:-bottom-5 sm:-right-5" aria-hidden="true" />
            <div className="absolute -left-4 -top-4 h-24 w-24 rounded-full border border-dashed border-rex/60 sm:-left-8 sm:-top-8 sm:h-32 sm:w-32" aria-hidden="true" />
            <ResponsiveImage
              src={avatar.full}
              thumb={avatar.thumb}
              alt={`${profile.full_name} - ${profile.title}`}
              eager
              sizes="(min-width:1024px) 28rem, 90vw"
              position="object-top"
              className="relative aspect-[4/5] rounded-[2rem] border border-white/10"
            />
            {/* rotating badge */}
            <div className="absolute -left-6 bottom-10 hidden h-28 w-28 place-items-center rounded-full bg-ink-950 sm:grid" aria-hidden="true">
              <svg viewBox="0 0 120 120" className="absolute inset-0 animate-spin-slow">
                <defs>
                  <path id="circ" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                </defs>
                <text className="fill-white font-mono text-[10.5px] uppercase tracking-[0.28em]">
                  <textPath href="#circ">Design • Develop • Deliver •</textPath>
                </text>
              </svg>
              <span className="font-display text-2xl font-extrabold text-rex">R</span>
            </div>
            <div className="absolute -right-2 top-8 hidden animate-floaty rounded-2xl border border-white/10 bg-ink-950/90 px-4 py-3 shadow-xl backdrop-blur sm:block lg:-right-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-300">Creative</p>
              <p className="font-display text-sm font-bold">{profile.title}</p>
            </div>
          </div>
        </div>
      </div>

      {/* marquee strip */}
      <div className="relative -rotate-1 scale-[1.02] bg-rex py-3 text-black" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-lg font-extrabold uppercase">
          {[...marquee, ...marquee].map((t, i) => (
            <span key={i} className="flex items-center gap-10">
              {t}
              <span className="h-2 w-2 rotate-45 bg-black" />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
