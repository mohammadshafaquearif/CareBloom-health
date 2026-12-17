import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Lock, Mail, ShieldCheck, User } from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { ErrorBox } from '../components/ui'
import { signInWithEmail, signInWithGoogle, signUpWithEmail, useSession } from '../lib/auth'
import { isSupabaseConfigured } from '../lib/supabase'

export default function Login() {
  const nav = useNavigate()
  const { isLoggedIn, staff } = useSession()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (isLoggedIn) {
      nav(staff ? '/admin' : '/my-visits', { replace: true })
    }
  }, [isLoggedIn, staff, nav])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setNotice(null)

    if (mode === 'signup') {
      const res = await signUpWithEmail(email.trim(), password, fullName.trim())
      setBusy(false)
      if (res.error) setError(res.error)
      else if (res.needsConfirmation) {
        setNotice('Account created! Please check your email inbox to confirm your email before signing in.')
      } else {
        nav('/my-visits')
      }
      return
    }

    const res = await signInWithEmail(email.trim(), password)
    setBusy(false)
    if (res.error) setError(res.error)
  }

  async function handleGoogle() {
    setBusy(true)
    setError(null)
    const res = await signInWithGoogle('/my-visits')
    setBusy(false)
    if (res.error) setError(res.error)
  }

  return (
    <div className="min-h-screen bg-navy-50">
      <HospitalNavbar />

      <main className="mx-auto grid max-w-5xl items-center gap-8 px-5 py-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-bold text-brand-700 ring-1 ring-brand-200">
            <ShieldCheck size={14} /> Patient Health Portal
          </span>
          <h1 className="text-3xl font-extrabold text-navy-950 sm:text-4xl">
            Sign in to Track Your Appointments, Vitals &amp; OPD Tokens
          </h1>
          <p className="text-sm leading-relaxed text-navy-700">
            Create a patient account with Email or Google to keep all your hospital OPD visits, recorded vitals, and
            booked appointment tokens in one secure place.
          </p>
          <ul className="space-y-2.5 text-sm text-navy-800">
            {[
              'View active & past OPD consultation tokens',
              'Instant Google One-Click Sign-In & Sign-Up',
              'Access recorded vitals (BP, Pulse, SpO2) & floor room details',
              'Quick re-booking for follow-up visits',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 size={16} className="shrink-0 text-brand-600" /> {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="card border-t-4 border-t-brand-600 p-6 sm:p-8 lg:col-span-6">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-navy-50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('signin')
                setError(null)
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === 'signin' ? 'bg-white text-brand-600 shadow-sm' : 'text-navy-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup')
                setError(null)
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === 'signup' ? 'bg-white text-brand-600 shadow-sm' : 'text-navy-600'
              }`}
            >
              Create Account (Sign Up)
            </button>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogle}
            className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-sm font-bold text-navy-950 ring-1 ring-navy-100 transition hover:bg-navy-50"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold text-navy-500">
            <span className="h-px flex-1 bg-navy-100" />
            OR WITH EMAIL
            <span className="h-px flex-1 bg-navy-100" />
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-4 rounded-xl bg-brand-50 p-3 text-xs text-brand-700 ring-1 ring-brand-200">
              <b>Demo Auth Active:</b> Add <code>VITE_SUPABASE_URL</code> &amp; <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>{' '}
              in <code>.env</code> to enable live Supabase &amp; Google OAuth.
            </div>
          )}

          {error && <div className="mb-3"><ErrorBox message={error} /></div>}
          {notice && (
            <div className="mb-3 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <label className="block text-xs font-bold text-navy-700">
                Full Name
                <div className="relative mt-1">
                  <User size={16} className="absolute left-3.5 top-3 text-navy-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Rajesh Sharma"
                    className="w-full rounded-xl bg-navy-50 py-2.5 pl-10 pr-3 text-sm ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600"
                  />
                </div>
              </label>
            )}

            <label className="block text-xs font-bold text-navy-700">
              Email Address
              <div className="relative mt-1">
                <Mail size={16} className="absolute left-3.5 top-3 text-navy-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="patient@example.com"
                  className="w-full rounded-xl bg-navy-50 py-2.5 pl-10 pr-3 text-sm ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600"
                />
              </div>
            </label>

            <label className="block text-xs font-bold text-navy-700">
              Password
              <div className="relative mt-1">
                <Lock size={16} className="absolute left-3.5 top-3 text-navy-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl bg-navy-50 py-2.5 pl-10 pr-3 text-sm ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600"
                />
              </div>
            </label>

            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? 'Please wait…' : mode === 'signup' ? 'Create Patient Account' : 'Sign In to Portal'}{' '}
              <ArrowRight size={16} />
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-navy-500">
            Just visiting for quick check-in?{' '}
            <Link to="/check-in" className="font-bold text-brand-600 hover:underline">
              Continue without sign-in →
            </Link>
          </p>
        </div>
      </main>

      <HospitalFooter />
    </div>
  )
}
