import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { Logo } from '../components/Layout'

const COPY = {
  login: {
    title: 'Log in to book your seats',
    lead: 'Concerts, matches, talks and shows, with the seats left on every one.',
    button: 'Log in',
    busy: 'Logging in…',
    switchText: 'New here?',
    switchLink: 'Create an account',
    switchTo: '/register',
  },
  register: {
    title: 'Create your account',
    lead: 'It takes a minute. Then pick an event and choose how many seats you need.',
    button: 'Create account',
    busy: 'Creating account…',
    switchText: 'Already have an account?',
    switchLink: 'Log in',
    switchTo: '/login',
  },
}

/** Login and registration share one split layout: a photograph and the form. */
export default function AuthPage({ mode }) {
  const copy = COPY[mode]
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  const set = (field) => (event) => setForm((f) => ({ ...f, [field]: event.target.value }))

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (mode === 'login') await login(form.email, form.password)
      else await register(form.name, form.email, form.password)
      navigate(location.state?.from?.pathname ?? '/', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <img
          src="/img/photo-f190017879-960.webp"
          alt="A rock band playing under stage lights to a crowd"
          className="absolute inset-0 h-full w-full object-cover opacity-85 animate-[var(--animate-fade)]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-ink/30" />
        <div className="absolute top-8 left-10">
          <Logo inverted />
        </div>
        <div className="absolute right-10 bottom-10 left-10 text-white animate-[var(--animate-enter)]">
          <p className="max-w-md font-display text-4xl leading-[1.05] tracking-tight">
            See how many seats are left, pick how many you need, and you're in.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-center px-5 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm animate-[var(--animate-enter)]">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-4xl leading-[1.05]">{copy.title}</h1>
          <p className="mt-3 text-muted">{copy.lead}</p>

          <form className="mt-8 space-y-4" onSubmit={submit} noValidate={false}>
            {mode === 'register' && (
              <div>
                <label htmlFor="name" className="label">Your name</label>
                <input id="name" className="field" autoComplete="name" required maxLength={100} value={form.name} onChange={set('name')} />
              </div>
            )}
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" className="field" autoComplete="email" required value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <input
                id="password"
                type="password"
                className="field"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={mode === 'register' ? 8 : undefined}
                maxLength={72}
                value={form.password}
                onChange={set('password')}
                aria-describedby={mode === 'register' ? 'password-hint' : undefined}
              />
              {mode === 'register' && (
                <p id="password-hint" className="mt-1.5 text-xs text-muted">At least 8 characters.</p>
              )}
            </div>

            {error && (
              <p role="alert" className="rounded-[var(--radius-control)] bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary w-full text-base" disabled={busy}>
              {busy ? copy.busy : copy.button}
            </button>
          </form>

          <p className="mt-6 text-sm text-muted">
            {copy.switchText}{' '}
            <Link to={copy.switchTo} state={location.state} className="font-medium text-accent underline-offset-4 hover:underline">
              {copy.switchLink}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
