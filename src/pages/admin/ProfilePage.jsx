import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSite } from '../../context/SiteContext'
import { useToast } from '../../components/Toast'
import { getAdminProfile, updateRow } from '../../lib/api'
import { removeImages, thumbUrlFor } from '../../lib/storage'
import { BUNDLED_AVATAR } from '../../lib/defaults'
import { Busy, Card, Field, PageHeader, SaveButton } from '../../components/admin/ui'
import ImageUploader from '../../components/admin/ImageUploader'
import ContactInfoCard from '../../components/admin/ContactInfoCard'
import SocialLinksCard from '../../components/admin/SocialLinksCard'

const TEXT_FIELDS = [
  ['bio', 'Introduction (biography)', 'Shown first in the About section.', 4],
  ['creative_journey', 'Creative journey', 'How you got into design and development.', 4],
  ['professional_background', 'Professional background', 'Your work history and focus.', 4],
  ['experience', 'Experience', 'Clients, roles, milestones.', 4],
  ['goals', 'Goals', 'Where you are heading.', 3],
  ['design_philosophy', 'Design philosophy', 'Shown as a highlighted quote.', 3],
]

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth()
  const { reload } = useSite()
  const toast = useToast()
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const originalAvatar = useRef(null)

  useEffect(() => {
    getAdminProfile(user.id)
      .then((p) => {
        originalAvatar.current = p?.avatar_url || null
        setForm({
          full_name: p?.full_name || '',
          title: p?.title || '',
          avatar_url: p?.avatar_url || null,
          ...Object.fromEntries(TEXT_FIELDS.map(([k]) => [k, p?.[k] || ''])),
        })
      })
      .catch((e) => toast.error(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  if (!form) return <Busy />
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!form.full_name.trim()) found.full_name = 'Your name is required.'
    if (!form.title.trim()) found.title = 'Your professional title is required.'
    setErrors(found)
    if (Object.keys(found).length) return toast.error('Please fix the highlighted fields.')
    setSaving(true)
    try {
      await updateRow('profiles', user.id, { ...form, full_name: form.full_name.trim(), title: form.title.trim() })
      if (originalAvatar.current && originalAvatar.current !== form.avatar_url) {
        await removeImages([originalAvatar.current, thumbUrlFor(originalAvatar.current)])
      }
      originalAvatar.current = form.avatar_url
      await Promise.all([refreshProfile(), reload()])
      toast.success('Profile saved. Your website is updated.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Profile" subtitle="Your photo, name and the story shown in the About section." />
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-3">
        <Card title="Profile picture" className="lg:col-span-1 lg:self-start">
          <ImageUploader
            label="Photo"
            value={form.avatar_url ? { url: form.avatar_url, thumb: form.avatar_url } : null}
            fallback={BUNDLED_AVATAR.full}
            onChange={(img) => setForm((f) => ({ ...f, avatar_url: img?.url || null }))}
            folder="profile"
            helper="Shown in the hero and About section. Your original photo is only resized, never altered. Removing it brings back the bundled default photo. Click Save afterwards."
          />
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card title="Basic information">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" htmlFor="pr-name" error={errors.full_name}>
                <input id="pr-name" className="field" value={form.full_name} onChange={set('full_name')} aria-invalid={!!errors.full_name} />
              </Field>
              <Field label="Professional title" htmlFor="pr-title" error={errors.title}>
                <input id="pr-title" className="field" value={form.title} onChange={set('title')} aria-invalid={!!errors.title} />
              </Field>
            </div>
          </Card>

          <Card title="About me content" description="Leave a blank line to start a new paragraph. Empty sections are hidden on the website.">
            <div className="space-y-5">
              {TEXT_FIELDS.map(([key, label, hint, rows]) => (
                <Field key={key} label={label} htmlFor={`pr-${key}`} hint={hint}>
                  <textarea id={`pr-${key}`} rows={rows} className="field resize-y" value={form[key]} onChange={set(key)} />
                </Field>
              ))}
            </div>
          </Card>

          <div className="sticky bottom-4 z-10 flex justify-end">
            <div className="rounded-full bg-ink-950/90 p-2 shadow-2xl ring-1 ring-white/10 backdrop-blur">
              <SaveButton saving={saving}>Save profile</SaveButton>
            </div>
          </div>
        </div>
      </form>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ContactInfoCard />
        <SocialLinksCard />
      </div>
    </>
  )
}
