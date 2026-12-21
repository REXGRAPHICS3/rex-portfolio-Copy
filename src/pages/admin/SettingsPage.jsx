import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { getSettings, saveSettings } from '../../lib/api'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../components/Toast'
import { useSite } from '../../context/SiteContext'
import { Busy, Card, Field, PageHeader, SaveButton, Toggle } from '../../components/admin/ui'
import ContactInfoCard from '../../components/admin/ContactInfoCard'
import SocialLinksCard from '../../components/admin/SocialLinksCard'

const SECTIONS = [
  ['show_about', 'About', 'Your story, philosophy and background.'],
  ['show_services', 'Services', 'The service cards.'],
  ['show_portfolio', 'Portfolio', 'Featured and all projects.'],
  ['show_skills', 'Skills', 'Skill bars.'],
  ['show_contact', 'Contact', 'Contact form and links.'],
]

function PasswordCard() {
  const toast = useToast()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (pw.length < 8) return setError('Use at least 8 characters.')
    if (pw !== pw2) return setError('The passwords do not match.')
    setBusy(true)
    const { error: err } = await supabase.auth.updateUser({ password: pw })
    setBusy(false)
    if (err) return setError(err.message)
    setPw('')
    setPw2('')
    toast.success('Password changed.')
  }

  return (
    <Card title="Change password">
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate>
        <Field label="New password" htmlFor="pw1"><input id="pw1" type="password" autoComplete="new-password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
        <Field label="Confirm new password" htmlFor="pw2"><input id="pw2" type="password" autoComplete="new-password" className="field" value={pw2} onChange={(e) => setPw2(e.target.value)} /></Field>
        {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400 sm:col-span-2" role="alert">{error}</p>}
        <div className="sm:col-span-2">
          <button className="btn btn-dark" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : 'Update password'}</button>
        </div>
      </form>
    </Card>
  )
}

export default function SettingsPage() {
  const toast = useToast()
  const { reload } = useSite()
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    getSettings().then(setForm).catch((e) => toast.error(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!form) return <Busy />

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!form.site_title.trim()) found.site_title = 'The website title is required.'
    if (!form.hero_headline.trim()) found.hero_headline = 'The homepage headline is required.'
    if (form.hero_highlight && !form.hero_headline.includes(form.hero_highlight)) found.hero_highlight = 'The highlighted words must appear exactly inside the headline.'
    setErrors(found)
    if (Object.keys(found).length) return toast.error('Please fix the highlighted fields.')
    setSaving(true)
    try {
      const keys = ['site_title', 'site_description', 'hero_badge', 'hero_headline', 'hero_highlight', 'hero_subtext', 'footer_text', ...SECTIONS.map((s) => s[0])]
      const patch = Object.fromEntries(keys.map((k) => [k, typeof form[k] === 'string' ? form[k].trim() : form[k]]))
      setForm(await saveSettings(patch))
      await reload()
      toast.success('Settings saved. The website is updated.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Website settings" subtitle="Titles, homepage text and which sections visitors can see." />
      <form onSubmit={submit} noValidate className="space-y-6">
        <Card title="Website" description="The title and description appear in browser tabs and Google results.">
          <div className="space-y-5">
            <Field label="Website title" htmlFor="ws-title" error={errors.site_title}><input id="ws-title" className="field" value={form.site_title} onChange={set('site_title')} aria-invalid={!!errors.site_title} maxLength={120} /></Field>
            <Field label="Website description" htmlFor="ws-desc" hint="Keep it under about 160 characters for search results."><textarea id="ws-desc" rows={3} className="field resize-y" value={form.site_description} onChange={set('site_description')} maxLength={300} /></Field>
            <Field label="Footer text" htmlFor="ws-footer"><input id="ws-footer" className="field" value={form.footer_text} onChange={set('footer_text')} maxLength={160} /></Field>
          </div>
        </Card>

        <Card title="Homepage hero">
          <div className="space-y-5">
            <Field label="Badge text" htmlFor="ws-badge" hint="The small label above the headline."><input id="ws-badge" className="field" value={form.hero_badge} onChange={set('hero_badge')} maxLength={80} /></Field>
            <Field label="Headline" htmlFor="ws-head" error={errors.hero_headline}><textarea id="ws-head" rows={2} className="field resize-y" value={form.hero_headline} onChange={set('hero_headline')} aria-invalid={!!errors.hero_headline} maxLength={160} /></Field>
            <Field label="Highlighted words" htmlFor="ws-high" hint="Part of the headline shown in yellow. Must match the headline text exactly. Leave empty for no highlight." error={errors.hero_highlight}><input id="ws-high" className="field" value={form.hero_highlight} onChange={set('hero_highlight')} aria-invalid={!!errors.hero_highlight} /></Field>
            <Field label="Supporting text" htmlFor="ws-sub"><textarea id="ws-sub" rows={3} className="field resize-y" value={form.hero_subtext} onChange={set('hero_subtext')} maxLength={400} /></Field>
          </div>
        </Card>

        <Card title="Section visibility" description="Turn sections of the public website on or off.">
          <div className="grid gap-3 sm:grid-cols-2">
            {SECTIONS.map(([key, label, desc]) => (
              <Toggle key={key} checked={!!form[key]} onChange={(v) => setForm((f) => ({ ...f, [key]: v }))} label={label} description={desc} />
            ))}
          </div>
        </Card>

        <div className="flex justify-end"><SaveButton saving={saving}>Save settings</SaveButton></div>
      </form>

      <div className="mt-6 space-y-6">
        <ContactInfoCard />
        <SocialLinksCard />
        <PasswordCard />
      </div>
    </>
  )
}
