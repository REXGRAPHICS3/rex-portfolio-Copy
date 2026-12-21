import { useEffect, useState } from 'react'
import { getSettings, saveSettings } from '../../lib/api'
import { digitsOnly, isEmail } from '../../lib/utils'
import { useToast } from '../Toast'
import { useSite } from '../../context/SiteContext'
import { Busy, Card, Field, SaveButton } from './ui'

/** Contact information (email, phone, WhatsApp, location). Shared by Profile and Settings pages. */
export default function ContactInfoCard() {
  const toast = useToast()
  const { reload } = useSite()
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    getSettings()
      .then((s) => setForm({ contact_email: s?.contact_email || '', contact_phone: s?.contact_phone || '', whatsapp_number: s?.whatsapp_number || '', location: s?.location || '' }))
      .catch((e) => toast.error(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!form) return <Card title="Contact information"><Busy /></Card>
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (form.contact_email && !isEmail(form.contact_email.trim())) found.contact_email = 'Enter a valid email address.'
    if (form.whatsapp_number && digitsOnly(form.whatsapp_number).length < 8) found.whatsapp_number = 'Enter the full number with country code, e.g. 2348012345678.'
    setErrors(found)
    if (Object.keys(found).length) return toast.error('Please fix the highlighted fields.')
    setSaving(true)
    try {
      await saveSettings({
        contact_email: form.contact_email.trim(),
        contact_phone: form.contact_phone.trim(),
        whatsapp_number: digitsOnly(form.whatsapp_number),
        location: form.location.trim(),
      })
      await reload()
      toast.success('Contact information saved. The website is updated.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Contact information" description="Shown in the Contact section of your website.">
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate>
        <Field label="Email" htmlFor="ci-email" error={errors.contact_email}>
          <input id="ci-email" type="email" className="field" value={form.contact_email} onChange={set('contact_email')} aria-invalid={!!errors.contact_email} placeholder="you@example.com" />
        </Field>
        <Field label="Phone" htmlFor="ci-phone">
          <input id="ci-phone" className="field" value={form.contact_phone} onChange={set('contact_phone')} placeholder="+234 801 234 5678" />
        </Field>
        <Field label="WhatsApp number" htmlFor="ci-wa" hint="Digits only, with country code and no +. Example: 2348012345678" error={errors.whatsapp_number}>
          <input id="ci-wa" inputMode="numeric" className="field" value={form.whatsapp_number} onChange={set('whatsapp_number')} aria-invalid={!!errors.whatsapp_number} placeholder="2348012345678" />
        </Field>
        <Field label="Location" htmlFor="ci-loc">
          <input id="ci-loc" className="field" value={form.location} onChange={set('location')} placeholder="Lagos, Nigeria" />
        </Field>
        <div className="sm:col-span-2">
          <SaveButton saving={saving} />
        </div>
      </form>
    </Card>
  )
}
