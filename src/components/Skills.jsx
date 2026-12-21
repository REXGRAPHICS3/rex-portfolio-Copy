import { useSite } from '../context/SiteContext'
import Reveal from './Reveal'

export default function Skills() {
  const { skills } = useSite()
  if (!skills.length) return null

  return (
    <section id="skills" className="section-pad relative bg-ink-900">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <span className="eyebrow">04 / Skills</span>
          <h2 className="section-title">Tools of the trade.</h2>
          <p className="mt-5 text-lg text-ink-300">The software and technologies I use every day to turn ideas into finished work.</p>
        </Reveal>

        <div className="grid gap-x-12 gap-y-7 sm:grid-cols-2 lg:col-span-8">
          {skills.map((s, i) => (
            <Reveal key={s.id} delay={(i % 2) * 90} className="group" role="group" aria-label={`${s.name} ${s.proficiency}%`}>
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="font-sans text-base font-semibold">{s.name}</h3>
                <span className="font-mono text-sm text-rex">{s.proficiency}%</span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-valuenow={s.proficiency}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={s.name}
              >
                <div
                  className="skill-fill relative h-full rounded-full bg-gradient-to-r from-rex-deep to-rex"
                  style={{ '--w': `${s.proficiency}%`, '--d': `${200 + i * 60}ms` }}
                >
                  <span className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 translate-x-1/2 rounded-full bg-rex shadow-[0_0_18px_4px_rgba(255,214,10,.55)]" />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
