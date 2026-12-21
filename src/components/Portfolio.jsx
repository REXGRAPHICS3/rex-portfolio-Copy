import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Expand, Star } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import Reveal from './Reveal'
import ResponsiveImage from './ResponsiveImage'
import Lightbox from './Lightbox'
import { formatDate } from '../lib/utils'

function ProjectCard({ project, onPreview, large = false }) {
  return (
    <article className="group relative overflow-hidden rounded-3xl border border-white/10 bg-ink-800">
      <Link to={`/work/${project.slug}`} aria-label={`View project: ${project.title}`} className="block">
        <ResponsiveImage
          src={project.main_image_url}
          thumb={project.main_thumb_url}
          alt={project.title}
          sizes={large ? '(min-width:1024px) 50vw, 100vw' : '(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw'}
          className={large ? 'aspect-[4/3]' : 'aspect-[4/5]'}
          imgClassName="transition-transform duration-[900ms] ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-rex">
            {project.category?.name || 'Project'}
            {project.is_featured && <Star size={11} className="fill-rex" aria-label="Featured" />}
          </div>
          <h3 className="mt-2 flex items-end justify-between gap-3 text-xl font-bold leading-tight sm:text-2xl">
            {project.title}
            <span className="grid h-10 w-10 shrink-0 translate-y-2 place-items-center rounded-full bg-rex text-black opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight size={18} />
            </span>
          </h3>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => onPreview(project)}
        aria-label={`Quick preview of ${project.title}`}
        className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white opacity-100 backdrop-blur transition hover:bg-rex hover:text-black sm:opacity-0 sm:group-hover:opacity-100"
      >
        <Expand size={16} />
      </button>
    </article>
  )
}

export default function Portfolio() {
  const { projects, categories, loading } = useSite()
  const [filter, setFilter] = useState('all')
  const [preview, setPreview] = useState(null) // { images, index, caption }

  const featured = useMemo(() => projects.filter((p) => p.is_featured), [projects])
  const usedCategories = useMemo(() => {
    const ids = new Set(projects.map((p) => p.category_id).filter(Boolean))
    return categories.filter((c) => ids.has(c.id))
  }, [projects, categories])
  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.category?.slug === filter)),
    [projects, filter],
  )

  const openPreview = (project) => {
    const images = [
      { url: project.main_image_url, alt: project.title },
      ...(project.gallery || []).map((g) => ({ url: g.url, alt: project.title })),
    ].filter((i) => i.url)
    setPreview({ images, index: 0, caption: project.title })
  }

  return (
    <section id="work" className="section-pad relative">
      <div className="container-x">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow">03 / Selected work</span>
            <h2 className="section-title">Projects that speak for themselves.</h2>
          </div>
          <p className="max-w-sm text-ink-300">
            A collection of logos, brands, posters, social designs and websites. Tap any project to see the full story.
          </p>
        </Reveal>

        {loading && (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton aspect-[4/5] rounded-3xl" />
            ))}
          </div>
        )}

        {!loading && projects.length === 0 && (
          <Reveal className="mt-14 rounded-3xl border border-dashed border-white/15 p-12 text-center">
            <p className="font-display text-2xl font-bold">New work is on the way.</p>
            <p className="mt-2 text-ink-300">Published projects will appear here automatically.</p>
          </Reveal>
        )}

        {featured.length > 0 && (
          <div className="mt-14">
            <Reveal as="h3" className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-ink-300">
              <Star size={14} className="fill-rex text-rex" /> Featured projects
            </Reveal>
            <div className={`grid gap-6 ${featured.length === 1 ? '' : 'lg:grid-cols-2'}`}>
              {featured.slice(0, 4).map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <ProjectCard project={p} onPreview={openPreview} large />
                </Reveal>
              ))}
            </div>
          </div>
        )}

        {projects.length > 0 && (
          <div className="mt-16">
            <Reveal as="h3" className="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-ink-300">
              All projects
            </Reveal>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="tablist" aria-label="Filter projects by category">
              {[{ slug: 'all', name: 'All' }, ...usedCategories].map((c) => (
                <button
                  key={c.slug}
                  role="tab"
                  aria-selected={filter === c.slug}
                  onClick={() => setFilter(c.slug)}
                  className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-300 ${
                    filter === c.slug ? 'border-rex bg-rex text-black' : 'border-white/15 text-ink-200 hover:border-rex hover:text-rex'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div key={filter} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((p, i) => (
                <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                  <ProjectCard project={p} onPreview={openPreview} />
                  <p className="mt-3 px-1 font-mono text-[11px] uppercase tracking-widest text-ink-400">{formatDate(p.project_date, { year: 'numeric', month: 'short' })}</p>
                </div>
              ))}
            </div>
            {visible.length === 0 && <p className="mt-10 text-center text-ink-300">No projects in this category yet.</p>}
          </div>
        )}
      </div>

      <Lightbox
        images={preview?.images || []}
        index={preview ? preview.index : null}
        caption={preview?.caption}
        onClose={() => setPreview(null)}
        onIndex={(i) => setPreview((p) => ({ ...p, index: i }))}
      />
    </section>
  )
}
