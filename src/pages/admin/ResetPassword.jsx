import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/Toast'
import { Logo } from '../../components/Navbar'
import { supabase } from '../../lib/supabase'

/** Landing page of the "reset password" e-mail link. */
export default function ResetPassword() {
  const { session, loading } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Use at least 8 characters.')
    if (password !== confirm) return setError('The passwords do not match.')
    setBusy(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (err) return setError(err.message)
    toast.success('Password updated.')
    navigate('/admin/dashboard', { replace: true })
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex justify-center"><Logo className="text-5xl" /></Link>
        <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-ink-900 p-8">
          <h1 className="text-2xl font-extrabold">Set a new password</h1>
          {!loading && !session ? (
            <p className="mt-4 text-sm text-ink-300">
              This link is invalid or has expired. <Link to="/admin/login" className="text-rex underline">Go back to sign in</Link> and request a new one.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor="rp-1" className="label">New password</label>
                <input id="rp-1" type="password" autoComplete="new-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div>
                <label htmlFor="rp-2" className="label">Confirm password</label>
                <input id="rp-2" type="password" autoComplete="new-password" className="field" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
              {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400" role="alert">{error}</p>}
              <button className="btn btn-primary w-full" disabled={busy}>
                {busy ? <Loader2 className="animate-spin" size={18} /> : 'Update password'}
              </button>
            </div>
          )}
        </form>
      </div>
    </main>
  )
}
