import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, Expand, Tag } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { useSeo } from '../lib/useSeo'
import { formatDate, readingParagraphs } from '../lib/utils'
import ResponsiveImage from '../components/ResponsiveImage'
import Lightbox from '../components/Lightbox'
import Reveal from '../components/Reveal'
import NotFound from './NotFound'

export default function ProjectPage() {
  const { slug } = useParams()
  const { projects, loading, settings } = useSite()
  const [lightbox, setLightbox] = useState(null)

  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]

  const images = useMemo(() => {
    if (!project) return []
    return [
      project.main_image_url && { url: project.main_image_url, thumb: project.main_thumb_url, alt: project.title },
      ...(project.gallery || []).map((g, i) => ({ url: g.url, thumb: g.thumb, alt: `${project.title} - image ${i + 2}` })),
    ].filter(Boolean)
  }, [project])

  useSeo({
    title: project ? `${project.title} | REX` : settings.site_title,
    description: project?.description?.slice(0, 160) || settings.site_description,
    image: project?.main_image_url,
    path: `/work/${slug}`,
  })

  useEffect(() => window.scrollTo({ top: 0 }), [slug])

  if (loading) return <div className="min-h-screen pt-40"><div className="container-x"><div className="skeleton h-96 rounded-3xl" /></div></div>
  if (!project) return <NotFound message="That project could not be found. It may have been unpublished." />

  const prev = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]

  return (
    <article className="pt-28 sm:pt-36">
      <div className="container-x">
        <Link to="/#work" state={{ scrollTo: 'work' }} className="inline-flex items-center gap-2 text-sm text-ink-300 transition hover:text-rex">
          <ArrowLeft size={16} /> Back to portfolio
        </Link>

        <header className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow">{project.category?.name || 'Project'}</p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">{project.title}</h1>
          </div>
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink-300 lg:col-span-4 lg:justify-end">
            {project.project_date && (
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-rex" />
                <dt className="sr-only">Date</dt>
                <dd>{formatDate(project.project_date, { year: 'numeric', month: 'long' })}</dd>
              </div>
            )}
            {project.category && (
              <div className="flex items-center gap-2">
                <Tag size={16} className="text-rex" />
                <dt className="sr-only">Category</dt>
                <dd>{project.category.name}</dd>
              </div>
            )}
          </dl>
        </header>

        {images[0] && (
          <Reveal className="mt-10">
            <button type="button" onClick={() => setLightbox(0)} className="group relative block w-full overflow-hidden rounded-3xl border border-white/10" aria-label="Open image full screen">
              <ResponsiveImage src={images[0].url} thumb={images[0].thumb} alt={images[0].alt} eager sizes="100vw" fit="object-contain" className="aspect-[4/3] bg-ink-900 sm:aspect-[16/10]" imgClassName="transition-transform duration-700 group-hover:scale-[1.02]" />
              <span className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition group-hover:bg-rex group-hover:text-black">
                <Expand size={18} />
              </span>
            </button>
          </Reveal>
        )}

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 text-lg leading-relaxed text-ink-200 lg:col-span-7">
            {readingParagraphs(project.description).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {!project.description && <p className="text-ink-400">No description provided.</p>}
          </div>
        </div>

        {images.length > 1 && (
          <section className="mt-16" aria-label="Project gallery">
            <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-ink-300">Gallery</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {images.slice(1).map((img, i) => (
                <Reveal key={img.url} delay={(i % 3) * 80}>
                  <button type="button" onClick={() => setLightbox(i + 1)} className="group relative block w-full overflow-hidden rounded-2xl border border-white/10" aria-label={`Open image ${i + 2} full screen`}>
                    <ResponsiveImage src={img.url} thumb={img.thumb} alt={img.alt} className="aspect-[4/3]" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                      <Expand size={28} />
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>

      {projects.length > 1 && (
        <nav className="mt-24 border-t border-white/10" aria-label="More projects">
          <div className="container-x grid sm:grid-cols-2">
            <Link to={`/work/${prev.slug}`} className="group flex items-center gap-4 border-b border-white/10 py-8 sm:border-b-0 sm:border-r sm:pr-8">
              <ArrowLeft className="text-ink-400 transition group-hover:-translate-x-1 group-hover:text-rex" />
              <span>
                <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">Previous</span>
                <span className="font-display text-xl font-bold">{prev.title}</span>
              </span>
            </Link>
            <Link to={`/work/${next.slug}`} className="group flex items-center justify-end gap-4 py-8 text-right sm:pl-8">
              <span>
                <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">Next</span>
                <span className="font-display text-xl font-bold">{next.title}</span>
              </span>
              <ArrowRight className="text-ink-400 transition group-hover:translate-x-1 group-hover:text-rex" />
            </Link>
          </div>
        </nav>
      )}

      <div className="container-x pb-24 pt-4 text-center">
        <Link to="/" state={{ scrollTo: 'contact' }} className="btn btn-primary">
          Start a project with me <ArrowUpRight size={16} />
        </Link>
      </div>

      <Lightbox images={images} index={lightbox} caption={project.title} onClose={() => setLightbox(null)} onIndex={setLightbox} />
    </article>
  )
}
