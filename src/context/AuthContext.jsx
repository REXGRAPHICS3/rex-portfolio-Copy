import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isConfigured } from '../lib/supabase'
import { getAdminProfile } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(isConfigured)
  const [recovery, setRecovery] = useState(false)

  const loadProfile = useCallback(async (user) => {
    if (!user) return setProfile(null)
    try {
      setProfile(await getAdminProfile(user.id))
    } catch {
      setProfile(null)
    }
  }, [])

  useEffect(() => {
    if (!isConfigured) return undefined
    let active = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      setSession(data.session)
      await loadProfile(data.session?.user)
      if (active) setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      // defer: never await supabase calls directly inside this callback
      setTimeout(() => loadProfile(next?.user), 0)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
    const p = await getAdminProfile(data.user.id)
    if (p?.role !== 'admin') {
      await supabase.auth.signOut()
      throw new Error('This account is not an administrator.')
    }
    setSession(data.session)
    setProfile(p)
    return p
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
  }, [])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      isAdmin: profile?.role === 'admin',
      loading,
      recovery,
      signIn,
      signOut,
      refreshProfile: () => loadProfile(session?.user),
    }),
    [session, profile, loading, recovery, signIn, signOut, loadProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
