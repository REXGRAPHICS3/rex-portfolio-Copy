import { useSite } from '../context/SiteContext'
import { ServiceIcon } from '../lib/icons'
import Reveal from './Reveal'

export default function Services() {
  const { services } = useSite()
  if (!services.length) return null

  return (
    <section id="services" className="section-pad relative bg-ink-900">
      <div className="container-x">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">02 / Services</span>
          <h2 className="section-title">What I can create for you.</h2>
          <p className="mt-5 text-lg text-ink-300">From a single logo to a complete brand and website, every project gets the same attention to detail.</p>
        </Reveal>

        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {services.map((s, i) => (
            <Reveal
              key={s.id}
              delay={(i % 4) * 70}
              className="group relative isolate flex min-h-[17rem] flex-col justify-between overflow-hidden bg-ink-900 p-7 transition-colors duration-500 hover:text-black"
            >
              {/* yellow wipe on hover */}
              <span
                className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-rex transition-transform duration-500 ease-out group-hover:scale-y-100"
                aria-hidden="true"
              />
              <div className="flex items-start justify-between">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/15 text-rex transition-all duration-500 group-hover:rotate-[-8deg] group-hover:border-black/20 group-hover:bg-black group-hover:text-rex">
                  <ServiceIcon name={s.icon} size={26} strokeWidth={1.75} />
                </span>
                <span className="font-mono text-xs text-ink-400 transition-colors group-hover:text-black/60">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div>
                <h3 className="mt-8 text-xl font-bold leading-tight">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-300 transition-colors group-hover:text-black/75">{s.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
