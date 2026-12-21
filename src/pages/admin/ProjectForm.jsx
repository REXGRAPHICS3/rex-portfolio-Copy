import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Send } from 'lucide-react'
import { getProject, insertRow, listRows, nextSortOrder, uniqueProjectSlug, updateRow } from '../../lib/api'
import { removeImages, removedUrls } from '../../lib/storage'
import { useToast } from '../../components/Toast'
import { useSite } from '../../context/SiteContext'
import { Busy, Card, Field, PageHeader, Toggle } from '../../components/admin/ui'
import ImageUploader from '../../components/admin/ImageUploader'
import GalleryManager from '../../components/admin/GalleryManager'

const imagesOf = (p) => [p.main_image_url, p.main_thumb_url, ...(p.gallery || []).flatMap((g) => [g.url, g.thumb])].filter(Boolean)

export default function ProjectForm() {
  const { id } = useParams()
  const isNew = id === 'new'
  const navigate = useNavigate()
  const toast = useToast()
  const { reload } = useSite()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const original = useRef(null)
  const draftId = useMemo(() => (isNew ? crypto.randomUUID() : id), [id, isNew]) // storage folder name

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const cats = await listRows('project_categories')
        if (!alive) return
        setCategories(cats)
        if (isNew) {
          setForm({ title: '', description: '', category_id: cats[0]?.id || '', project_date: new Date().toISOString().slice(0, 10), is_featured: false, status: 'draft', main_image_url: null, main_thumb_url: null, gallery: [] })
        } else {
          const p = await getProject(id)
          if (!alive) return
          if (!p) return (toast.error('Project not found.'), navigate('/admin/projects', { replace: true }))
          original.current = p
          setForm({ ...p, project_date: p.project_date || '', category_id: p.category_id || '', gallery: p.gallery || [] })
        }
      } catch (e) {
        toast.error(e.message)
      }
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (!form) return <Busy />
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const save = async (statusOverride) => {
    const status = statusOverride || form.status
    const found = {}
    if (!form.title.trim()) found.title = 'A title is required.'
    if (form.title.length > 160) found.title = 'Title is too long (max 160 characters).'
    if (status === 'published' && !form.main_image_url) found.main_image = 'Upload a main image before publishing.'
    setErrors(found)
    if (Object.keys(found).length) {
      toast.error(Object.values(found)[0])
      return
    }
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category_id: form.category_id || null,
        project_date: form.project_date || null,
        is_featured: form.is_featured,
        status,
        main_image_url: form.main_image_url,
        main_thumb_url: form.main_thumb_url,
        gallery: form.gallery,
      }
      if (isNew) {
        payload.slug = await uniqueProjectSlug(payload.title)
        payload.sort_order = await nextSortOrder('projects', { atTop: true })
        await insertRow('projects', { id: draftId, ...payload })
      } else {
        await updateRow('projects', id, payload)
        // delete files that were removed/replaced, only after the save succeeded
        await removeImages(removedUrls(imagesOf(original.current), imagesOf(payload)))
      }
      await reload()
      toast.success(status === 'published' ? 'Saved and published. It is live on your website.' : 'Saved as draft.')
      navigate('/admin/projects')
    } catch (e) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Link to="/admin/projects" className="mb-5 inline-flex items-center gap-2 text-sm text-ink-300 hover:text-rex">
        <ArrowLeft size={16} /> Back to portfolio
      </Link>
      <PageHeader title={isNew ? 'New project' : 'Edit project'} subtitle="Fill in the details, upload your images and publish when you are ready." />

      <form onSubmit={(e) => (e.preventDefault(), save())} noValidate className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Details">
            <div className="space-y-5">
              <Field label="Project title" htmlFor="pf-title" error={errors.title}>
                <input id="pf-title" className="field" value={form.title} onChange={set('title')} aria-invalid={!!errors.title} placeholder="e.g. Nova Coffee brand identity" maxLength={160} />
              </Field>
              <Field label="Description" htmlFor="pf-desc" hint="Tell the story: the brief, your approach and the result. Leave a blank line to start a new paragraph.">
                <textarea id="pf-desc" rows={7} className="field resize-y" value={form.description} onChange={set('description')} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Category" htmlFor="pf-cat">
                  <select id="pf-cat" className="field" value={form.category_id} onChange={set('category_id')}>
                    <option value="">Uncategorised</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Project date" htmlFor="pf-date">
                  <input id="pf-date" type="date" className="field" value={form.project_date} onChange={set('project_date')} />
                </Field>
              </div>
            </div>
          </Card>

          <Card title="Gallery" description="Extra images shown on the project page and in the full-screen viewer.">
            <GalleryManager items={form.gallery} onChange={(gallery) => setForm((f) => ({ ...f, gallery }))} folder={`projects/${draftId}`} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Publishing">
            <div className="space-y-4">
              <Field label="Status" htmlFor="pf-status">
                <select id="pf-status" className="field" value={form.status} onChange={set('status')}>
                  <option value="draft">Draft (hidden)</option>
                  <option value="published">Published (live)</option>
                </select>
              </Field>
              <Toggle checked={form.is_featured} onChange={(v) => setForm((f) => ({ ...f, is_featured: v }))} label="Featured project" description="Shown in the Featured section." />
              <div className="flex flex-col gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn btn-dark">
                  <Save size={16} /> {saving ? 'Saving...' : 'Save'}
                </button>
                {form.status !== 'published' && (
                  <button type="button" disabled={saving} onClick={() => save('published')} className="btn btn-primary">
                    <Send size={16} /> Save &amp; publish
                  </button>
                )}
              </div>
            </div>
          </Card>

          <Card title="Main image">
            <ImageUploader
              label="Cover image"
              value={form.main_image_url ? { url: form.main_image_url, thumb: form.main_thumb_url } : null}
              onChange={(img) => {
                setForm((f) => ({ ...f, main_image_url: img?.url || null, main_thumb_url: img?.thumb || null }))
                setErrors((x) => ({ ...x, main_image: undefined }))
              }}
              folder={`projects/${draftId}`}
              aspect="aspect-[4/5]"
              helper="Shown on the portfolio grid and as the first image of the project page."
            />
            {errors.main_image && <p className="mt-2 text-xs text-red-400" role="alert">{errors.main_image}</p>}
          </Card>
        </div>
      </form>
    </>
  )
}
