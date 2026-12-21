import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useSeo } from '../lib/useSeo'

export default function NotFound({ message = "The page you're looking for doesn't exist." }) {
  useSeo({ title: 'Page not found | REX', description: message, noindex: true })
  return (
    <main className="relative grid min-h-[100svh] place-items-center overflow-hidden px-6 text-center">
      <span className="text-outline pointer-events-none absolute select-none font-display text-[45vw] font-extrabold leading-none" aria-hidden="true">
        404
      </span>
      <div className="relative">
        <p className="eyebrow justify-center">Lost in the layers</p>
        <h1 className="mt-5 text-4xl font-extrabold sm:text-6xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-ink-300">{message}</p>
        <Link to="/" className="btn btn-primary mt-8">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </div>
    </main>
  )
}
