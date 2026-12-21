import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { isConfigured } from '../lib/supabase'
import { fetchPublicData } from '../lib/api'
import {
  DEFAULT_PROFILE, DEFAULT_SETTINGS, DEFAULT_SERVICES, DEFAULT_SKILLS, DEFAULT_CATEGORIES,
} from '../lib/defaults'

const SiteContext = createContext(null)

// Preview mode (Supabase not configured): show default text, but NO fake portfolio projects.
const PREVIEW = {
  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,
  socials: [],
  services: DEFAULT_SERVICES,
  skills: DEFAULT_SKILLS,
  categories: DEFAULT_CATEGORIES,
  projects: [],
}

export function SiteProvider({ children }) {
  const [raw, setRaw] = useState(isConfigured ? null : PREVIEW)
  const [loading, setLoading] = useState(isConfigured)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    if (!isConfigured) return
    try {
      setError(null)
      setRaw(await fetchPublicData())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const value = useMemo(() => {
    const data = raw || { socials: [], services: [], skills: [], categories: [], projects: [] }
    return {
      loading,
      error,
      reload,
      preview: !isConfigured,
      profile: { ...DEFAULT_PROFILE, ...(data.profile || {}) },
      settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
      socials: data.socials.filter((s) => s.url),
      services: data.services,
      skills: data.skills,
      categories: data.categories,
      projects: data.projects,
    }
  }, [raw, loading, error, reload])

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export const useSite = () => {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>')
  return ctx
}
