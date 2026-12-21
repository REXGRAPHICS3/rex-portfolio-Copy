import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY, BUCKET } from './supabase'

export const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
export const MAX_INPUT_MB = 15 // raw file picked from the device (it is compressed before upload)
const FULL_WIDTH = 1800
const THUMB_WIDTH = 640

export function validateImage(file) {
  if (!file) return 'No file selected.'
  if (!ALLOWED_TYPES.includes(file.type)) return `"${file.name}" is not supported. Use JPG, PNG or WebP.`
  if (file.size > MAX_INPUT_MB * 1024 * 1024) return `"${file.name}" is larger than ${MAX_INPUT_MB} MB.`
  return null
}

/** Resize + re-encode in the browser (WebP when supported) so pages load fast. */
async function renderVariant(file, maxWidth, quality) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, maxWidth / bitmap.width)
  const w = Math.max(1, Math.round(bitmap.width * scale))
  const h = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close?.()
  let blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', quality))
  if (!blob || blob.type !== 'image/webp') {
    blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality))
  }
  if (!blob) throw new Error('Could not process this image.')
  return { blob, width: w, height: h }
}

const extFor = (type) => (type === 'image/webp' ? 'webp' : type === 'image/png' ? 'png' : 'jpg')

/** Upload one blob with real progress events (supabase-js does not expose progress). */
function xhrUpload(path, blob, token, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const safePath = path.split('/').map(encodeURIComponent).join('/')
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${safePath}`)
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY)
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('x-upsert', 'true')
    xhr.setRequestHeader('cache-control', 'max-age=31536000')
    xhr.setRequestHeader('Content-Type', blob.type)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total)
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve()
      let msg = `Upload failed (${xhr.status})`
      try {
        msg = JSON.parse(xhr.responseText).message || msg
      } catch {
        /* ignore */
      }
      reject(new Error(msg))
    }
    xhr.onerror = () => reject(new Error('Network error while uploading.'))
    xhr.onabort = () => reject(new Error('Upload cancelled.'))
    xhr.send(blob)
  })
}

const publicUrl = (path) => supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl

/**
 * Process + upload an image (a large version and a small thumbnail).
 * Returns { url, thumb } - public URLs that are stored in the database.
 */
export async function uploadImage(file, { folder = 'misc', onProgress } = {}) {
  const invalid = validateImage(file)
  if (invalid) throw new Error(invalid)

  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Your session expired. Please sign in again.')

  const [full, thumb] = await Promise.all([
    renderVariant(file, FULL_WIDTH, 0.86),
    renderVariant(file, THUMB_WIDTH, 0.8),
  ])

  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  const fullPath = `${folder}/${id}.${extFor(full.blob.type)}`
  const thumbPath = `${folder}/${id}_thumb.${extFor(thumb.blob.type)}`

  // Thumbnail is tiny, so it counts for 15% of progress; the full image for 85%.
  await xhrUpload(thumbPath, thumb.blob, token, (p) => onProgress?.(p * 0.15))
  await xhrUpload(fullPath, full.blob, token, (p) => onProgress?.(0.15 + p * 0.85))
  onProgress?.(1)
  return { url: publicUrl(fullPath), thumb: publicUrl(thumbPath) }
}

/** Convert a public URL back to its storage path. */
export function pathFromUrl(url) {
  if (!url) return null
  const marker = `/object/public/${BUCKET}/`
  const i = url.indexOf(marker)
  if (i === -1) return null
  return decodeURIComponent(url.slice(i + marker.length).split('?')[0])
}

/** Delete files from storage (ignores URLs that are not ours, e.g. the bundled photo). */
export async function removeImages(urls = []) {
  const paths = [...new Set(urls.map(pathFromUrl).filter(Boolean))]
  if (!paths.length) return
  const { error } = await supabase.storage.from(BUCKET).remove(paths)
  if (error) console.warn('Storage cleanup failed:', error.message)
}

/** URLs that were in `before` but are not in `after` (to clean up after a successful save). */
export const removedUrls = (before = [], after = []) => {
  const keep = new Set(after.filter(Boolean))
  return before.filter((u) => u && !keep.has(u))
}

/** The small version of an uploaded image lives next to it as `<name>_thumb.<ext>`. */
export const thumbUrlFor = (url) => (url ? url.replace(/\.(webp|jpe?g|png)(\?.*)?$/i, '_thumb.$1') : null)
