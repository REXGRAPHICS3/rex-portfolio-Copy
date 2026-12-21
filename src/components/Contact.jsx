import { useState } from 'react'
import { ArrowUpRight, Loader2, Send } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { useToast } from './Toast'
import Reveal from './Reveal'
import { useContactLinks } from './SocialRow'
import { SocialIcon } from '../lib/icons'
import { sendContactMessage } from '../lib/api'
import { isConfigured } from '../lib/supabase'
import { isEmail } from '../lib/utils'

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' } // `website` = honeypot
const COOLDOWN_MS = 30_000

function validate(v) {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!isEmail(v.email.trim())) e.email = 'Please enter a valid email address.'
  if (v.subject.trim().length > 200) e.subject = 'Subject is too long (max 200 characters).'
  if (v.message.trim().length < 10) e.message = 'Your message should be at least 10 characters.'
  if (v.message.trim().length > 5000) e.message = 'Message is too long (max 5000 characters).'
  return e
}

export default function Contact() {
  const { settings } = useSite()
  const toast = useToast()
  const links = useContactLinks()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (values.website) return // bot filled the hidden field: silently ignore
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      toast.error('Please fix the highlighted fields.')
      document.querySelector('#contact-form [aria-invalid="true"]')?.focus()
      return
    }
    const last = Number(localStorage.getItem('rex:last-message') || 0)
    if (Date.now() - last < COOLDOWN_MS) {
      toast.info('You just sent a message. Please wait a few seconds before sending another.')
      return
    }
    if (!isConfigured) {
      toast.error('The contact form is not connected to a database yet (preview mode).')
      return
    }
    setSending(true)
    try {
      await sendContactMessage(values)
      localStorage.setItem('rex:last-message', String(Date.now()))
      setValues(EMPTY)
      setSent(true)
      toast.success("Message sent! I'll get back to you soon.")
    } catch (err) {
      toast.error(`Could not send your message: ${err.message}`)
    } finally {
      setSending(false)
    }
  }

  const err = (k) => errors[k] && (
    <p id={`${k}-err`} className="mt-1.5 text-xs text-red-400" role="alert">
      {errors[k]}
    </p>
  )

  return (
    <section id="contact" className="section-pad relative overflow-hidden">
      <div className="absolute -left-40 top-1/3 -z-10 h-96 w-96 rounded-full bg-rex/10 blur-[130px]" aria-hidden="true" />
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <span className="eyebrow">05 / Contact</span>
          <h2 className="section-title">
            Let&apos;s build something <span className="text-rex">great</span> together.
          </h2>
          <p className="mt-5 max-w-md text-lg text-ink-300">
            Have a logo, brand, poster or website in mind? Send a message or reach out directly on any of these channels.
          </p>

          <ul className="mt-9 space-y-3">
            {links.map((l) => (
              <li key={l.key}>
                <a
                  href={l.href}
                  target={l.platform === 'email' ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-ink-900 p-4 transition-all duration-300 hover:border-rex hover:bg-ink-800"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/5 text-rex transition-colors group-hover:bg-rex group-hover:text-black">
                    <SocialIcon platform={l.platform} size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{l.label}</span>
                    <span className="block truncate text-sm text-ink-300">{l.value}</span>
                  </span>
                  <ArrowUpRight size={18} className="text-ink-400 transition group-hover:text-rex" />
                </a>
              </li>
            ))}
            {!links.length && (
              <li className="rounded-2xl border border-dashed border-white/15 p-5 text-sm text-ink-300">
                Contact links will appear here once they are added in the admin dashboard.
              </li>
            )}
          </ul>
          {settings.location && <p className="mt-6 text-sm text-ink-300">Based in {settings.location}</p>}
        </Reveal>

        <Reveal delay={120} className="lg:col-span-7">
          <form
            id="contact-form"
            onSubmit={submit}
            noValidate
            className="rounded-3xl border border-white/10 bg-ink-900 p-6 sm:p-10"
            aria-labelledby="contact-form-title"
          >
            <h3 id="contact-form-title" className="font-display text-2xl font-bold">
              Send a message
            </h3>

            {sent && (
              <div className="mt-5 rounded-2xl border border-rex/40 bg-rex/10 p-4 text-sm" role="status">
                <strong className="text-rex">Thank you!</strong> Your message has been delivered. I&apos;ll reply to your email as soon as I can.
              </div>
            )}

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="cf-name" className="label">Name</label>
                <input id="cf-name" className="field" autoComplete="name" value={values.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined} placeholder="Your name" maxLength={120} />
                {err('name')}
              </div>
              <div>
                <label htmlFor="cf-email" className="label">Email</label>
                <input id="cf-email" type="email" inputMode="email" className="field" autoComplete="email" value={values.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined} placeholder="you@example.com" maxLength={200} />
                {err('email')}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cf-subject" className="label">Subject</label>
                <input id="cf-subject" className="field" value={values.subject} onChange={set('subject')} aria-invalid={!!errors.subject} placeholder="What is this about?" maxLength={200} />
                {err('subject')}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cf-message" className="label">Message</label>
                <textarea id="cf-message" rows={6} className="field resize-y" value={values.message} onChange={set('message')} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-err' : undefined} placeholder="Tell me about your project..." maxLength={5000} />
                <div className="mt-1.5 flex justify-between text-xs text-ink-400">
                  <span>{err('message') || ' '}</span>
                  <span>{values.message.length}/5000</span>
                </div>
              </div>
              {/* honeypot - hidden from people, bots fill it */}
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
                </label>
              </div>
            </div>

            <button type="submit" disabled={sending} className="btn btn-primary mt-7 w-full sm:w-auto">
              {sending ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Sending...
                </>
              ) : (
                <>
                  Send message <Send size={16} />
                </>
              )}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
