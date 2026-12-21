// Generates public/robots.txt and public/sitemap.xml before every build.
// Reads VITE_SITE_URL / VITE_SUPABASE_* from .env or the host's environment (Vercel).
// If Supabase is reachable, published project pages are added to the sitemap.
import { writeFileSync, mkdirSync } from 'node:fs'
import { loadEnv } from 'vite'

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env }
const site = (
  env.VITE_SITE_URL ||
  (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'https://rex-portfolio.vercel.app'
).replace(/\/$/, '')

const urls = [{ loc: `${site}/`, lastmod: new Date().toISOString().slice(0, 10), priority: '1.0' }]

const sbUrl = env.VITE_SUPABASE_URL
const sbKey = env.VITE_SUPABASE_ANON_KEY
if (sbUrl && sbKey && !sbUrl.includes('your-project')) {
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 8000)
    const res = await fetch(`${sbUrl}/rest/v1/projects?select=slug,updated_at&status=eq.published`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      signal: ctrl.signal,
    })
    clearTimeout(timer)
    if (res.ok) {
      for (const p of await res.json()) {
        urls.push({ loc: `${site}/work/${p.slug}`, lastmod: (p.updated_at || '').slice(0, 10), priority: '0.7' })
      }
    }
  } catch (err) {
    console.warn('[seo] Could not load projects for sitemap, using homepage only:', err.message)
  }
}

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}    <priority>${u.priority}</priority>\n  </url>`,
    )
    .join('\n') +
  `\n</urlset>\n`

const robots = `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${site}/sitemap.xml\n`

mkdirSync('public', { recursive: true })
writeFileSync('public/sitemap.xml', xml)
writeFileSync('public/robots.txt', robots)
console.log(`[seo] sitemap (${urls.length} URLs) and robots.txt written for ${site}`)
