import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import Backdrop3D from '../components/Backdrop3D'
import { Logo } from '../components/Layout'
import { DEMO_ACCOUNTS } from '../lib/demo'
import { MAX_TICKETS_PER_BOOKING } from '../lib/format'

const COPY = {
  login: {
    title: 'Log in to book event tickets',
    button: 'Log in',
    busy: 'Logging in…',
    switchText: 'New here?',
    switchLink: 'Create an account',
    switchTo: '/register',
  },
  register: {
    title: 'Create an account for event tickets',
    button: 'Create account',
    busy: 'Creating account…',
    switchText: 'Already have an account?',
    switchLink: 'Log in',
    switchTo: '/login',
  },
}

/** Login and registration share one layout: the form beside a photograph. */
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

  async function tryDemo(account) {
    setBusy(true)
    setError('')
    try {
      await login(account.email, account.password)
      navigate(location.state?.from?.pathname ?? '/', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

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
    <div className="flex min-h-dvh flex-col">
      <Backdrop3D />
      <a
        href="#auth-form"
        className="sr-only z-[70] rounded-md bg-accent px-3 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to the form
      </a>
      <header className="nav">
        <div className="wrap flex h-16 items-center">
          <Logo />
        </div>
      </header>

      <main className="flex-1">
        <section className="wrap grid items-start gap-8 pt-6 pb-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:pt-10" data-enter>
          <div className="animate-[var(--animate-enter)]">
            <h1 className="text-4xl leading-[1.05] sm:text-5xl">{copy.title}</h1>
            <p className="mt-3 text-ink/80">
              Concerts, matches, talks and shows, with the seats left shown on every event. Book up
              to {MAX_TICKETS_PER_BOOKING} tickets at a time.
            </p>

            <form id="auth-form" className="mt-8 max-w-md space-y-4" onSubmit={submit}>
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

            {mode === 'login' && (
              <div className="mt-8 max-w-md">
                <p className="eyebrow">Just looking? Skip the sign-up</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {Object.values(DEMO_ACCOUNTS).map((account) => (
                    <button key={account.email} type="button" className="btn-quiet" disabled={busy} onClick={() => tryDemo(account)}>
                      {account.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-6 text-sm text-muted">
              {copy.switchText}{' '}
              <Link
                to={copy.switchTo}
                state={location.state}
                className="inline-flex min-h-11 items-center font-medium text-ink underline decoration-line decoration-2 underline-offset-4 transition hover:decoration-ink"
              >
                {copy.switchLink}
              </Link>
            </p>
          </div>

          <div className="overflow-hidden rounded-[var(--radius-card)] bg-petrol-700 p-2 shadow-[var(--shadow-lift)] ring-1 ring-white/10 lg:h-[calc(100dvh-10rem)] lg:max-h-[620px] animate-[var(--animate-enter)] [animation-delay:120ms]">
            <img
              src="/img/photo-f190017879.webp"
              srcSet="/img/photo-f190017879-500.webp 500w, /img/photo-f190017879-960.webp 960w, /img/photo-f190017879.webp 1280w"
              sizes="(max-width: 1023px) 100vw, 640px"
              width="1280"
              height="853"
              alt="A rock band playing under stage lights"
              className="aspect-[16/10] h-full w-full rounded-[18px] object-cover lg:aspect-auto"
            />
          </div>
        </section>
      </main>

      <footer className="closing border-t border-line">
        <p className="wrap py-5 text-xs text-muted">
          Photograph: Shixart1985, CC BY 2.0, via Wikimedia Commons.
        </p>
      </footer>
    </div>
  )
}
