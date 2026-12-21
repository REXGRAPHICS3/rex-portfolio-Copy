import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Resolve the public site URL used in <meta> tags (Open Graph, canonical).
// Priority: VITE_SITE_URL -> Vercel production URL -> a sensible default.
function resolveSiteUrl(env) {
  if (env.VITE_SITE_URL) return env.VITE_SITE_URL.replace(/\/$/, '')
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (vercel) return `https://${vercel}`
  return 'https://rex-portfolio.vercel.app'
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = resolveSiteUrl(env)
  return {
    plugins: [
      react(),
      {
        name: 'rex-inject-site-url',
        transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
      },
    ],
    define: { __SITE_URL__: JSON.stringify(siteUrl) },
    build: {
      target: 'es2020',
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            supabase: ['@supabase/supabase-js'],
          },
        },
      },
    },
  }
})
