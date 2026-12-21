import { useSite } from '../context/SiteContext'
import Reveal from './Reveal'
import ResponsiveImage from './ResponsiveImage'
import { BUNDLED_AVATAR } from '../lib/defaults'
import { readingParagraphs } from '../lib/utils'

const BLOCKS = [
  ['creative_journey', 'My Creative Journey'],
  ['professional_background', 'Professional Background'],
  ['experience', 'Experience'],
  ['goals', 'My Goals'],
]

export default function About() {
  const { profile } = useSite()
  const avatar = profile.avatar_url ? { full: profile.avatar_url, thumb: profile.avatar_url } : BUNDLED_AVATAR
  const blocks = BLOCKS.filter(([key]) => profile[key]?.trim())

  return (
    <section id="about" className="section-pad relative">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-20">
        <Reveal className="lg:col-span-5">
          <div className="relative mx-auto max-w-md lg:sticky lg:top-28">
            <ResponsiveImage
              src={avatar.full}
              thumb={avatar.thumb}
              alt={`Portrait of ${profile.full_name}`}
              sizes="(min-width:1024px) 28rem, 90vw"
              position="object-top"
              className="aspect-[4/5] rounded-[2rem] border border-white/10 grayscale-[.15]"
            />
            <div className="absolute -bottom-5 left-6 right-6 rounded-2xl bg-rex px-6 py-5 text-black shadow-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-70">{profile.title}</p>
              <p className="font-display text-3xl font-extrabold leading-none">{profile.full_name}</p>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-7">
          <Reveal>
            <span className="eyebrow">01 / About me</span>
            <h2 className="section-title">Design with intent. Build with care.</h2>
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-8 space-y-4 text-lg leading-relaxed text-ink-200 sm:text-xl">
              {readingParagraphs(profile.bio).map((p, i) => (
                <p key={i} className={i === 0 ? 'text-white' : ''}>
                  {p}
                </p>
              ))}
            </div>
          </Reveal>

          {profile.design_philosophy?.trim() && (
            <Reveal delay={150}>
              <figure className="relative mt-10 rounded-3xl border border-rex/30 bg-rex/[0.06] p-7 sm:p-9">
                <span className="absolute -top-5 left-7 font-display text-7xl leading-none text-rex" aria-hidden="true">
                  “
                </span>
                <figcaption className="font-mono text-[11px] uppercase tracking-[0.25em] text-rex">Design philosophy</figcaption>
                <blockquote className="mt-3 font-display text-xl font-bold leading-snug sm:text-2xl">{profile.design_philosophy}</blockquote>
              </figure>
            </Reveal>
          )}

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {blocks.map(([key, title], i) => (
              <Reveal key={key} delay={i * 80} className="rounded-3xl border border-white/10 bg-ink-900 p-7 transition-colors hover:border-rex/50">
                <p className="font-mono text-xs text-rex">0{i + 1}</p>
                <h3 className="mt-3 text-xl font-bold">{title}</h3>
                <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-300">
                  {readingParagraphs(profile[key]).map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
