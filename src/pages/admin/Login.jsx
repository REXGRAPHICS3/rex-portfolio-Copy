import { useState } from 'react'
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, Loader2, Lock, TriangleAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/Toast'
import { Logo } from '../../components/Navbar'
import { isConfigured, supabase } from '../../lib/supabase'
import { isEmail } from '../../lib/utils'

export default function Login() {
  const { signIn, isAdmin, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (isConfigured && !loading && isAdmin) return <Navigate to="/admin/dashboard" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!isEmail(email.trim())) return setError('Enter a valid email address.')
    if (password.length < 6) return setError('Enter your password.')
    setBusy(true)
    try {
      await signIn(email.trim(), password)
      navigate(location.state?.from?.startsWith('/admin') ? location.state.from : '/admin/dashboard', { replace: true })
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'Incorrect email or password.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  const forgot = async () => {
    if (!isEmail(email.trim())) return setError('Type your email above first, then press "Forgot password".')
    setError('')
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin/reset` })
    if (err) return setError(err.message)
    toast.success('If that email belongs to an admin account, a reset link is on its way.')
  }

  return (
    <main className="bg-noise relative grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="absolute -top-40 right-0 h-96 w-96 rounded-full bg-rex/15 blur-[120px]" aria-hidden="true" />
      <div className="relative w-full max-w-md animate-fade-up">
        <Link to="/" className="mb-8 flex justify-center" aria-label="Back to website">
          <Logo className="text-5xl" />
        </Link>
        <form onSubmit={submit} noValidate className="rounded-3xl border border-white/10 bg-ink-900/90 p-7 shadow-2xl backdrop-blur sm:p-9">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-rex text-black">
              <Lock size={18} />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold">Admin sign in</h1>
              <p className="text-sm text-ink-300">Manage your portfolio website.</p>
            </div>
          </div>

          {!isConfigured && (
            <div className="mb-5 flex gap-3 rounded-2xl border border-rex/40 bg-rex/10 p-4 text-sm" role="alert">
              <TriangleAlert className="mt-0.5 shrink-0 text-rex" size={18} />
              <p>
                Supabase is not connected. Copy <code className="text-rex">.env.example</code> to <code className="text-rex">.env</code>, add your project URL and anon key, then restart. See the README.
              </p>
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label htmlFor="lg-email" className="label">Email</label>
              <input id="lg-email" type="email" autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" disabled={!isConfigured} />
            </div>
            <div>
              <label htmlFor="lg-pass" className="label">Password</label>
              <div className="relative">
                <input id="lg-pass" type={show ? 'text' : 'password'} autoComplete="current-password" className="field pr-12" value={password} onChange={(e) => setPassword(e.target.value)} disabled={!isConfigured} />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-ink-300 hover:text-white">
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy || !isConfigured} className="btn btn-primary mt-6 w-full">
            {busy ? <><Loader2 size={18} className="animate-spin" /> Signing in...</> : 'Sign in'}
          </button>
          {isConfigured && (
            <button type="button" onClick={forgot} className="mt-4 w-full text-center text-sm text-ink-300 transition hover:text-rex">
              Forgot password?
            </button>
          )}
        </form>
      </div>
    </main>
  )
}
