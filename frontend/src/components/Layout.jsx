import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import credits from '../../public/img/credits.json'
import { loadMotionPaused, saveMotionPaused } from '../lib/motion'
import Backdrop3D from './Backdrop3D'

export function Logo({ inverted = false }) {
  return (
    <span className={`flex items-center gap-2 font-display text-xl tracking-tight ${inverted ? 'text-white' : 'text-ink'}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <path
          fill={inverted ? '#fff' : 'var(--color-ink)'}
          d="M4 8a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v4a4 4 0 0 0 0 8v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4a4 4 0 0 0 0-8z"
        />
        <path
          stroke={inverted ? 'var(--color-ink)' : 'var(--color-petrol)'}
          strokeWidth="2"
          strokeDasharray="2 2.5"
          d="M20 8v16"
        />
      </svg>
      Stub
    </span>
  )
}

const navClass = ({ isActive }) =>
  `relative inline-flex min-h-11 items-center px-3 text-sm transition after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:rounded-full after:bg-accent after:transition-transform after:duration-200 ${
    isActive
      ? 'font-medium text-ink after:scale-x-100'
      : 'text-muted hover:text-ink after:scale-x-0 hover:after:scale-x-100'
  }`

export default function Layout() {
  const { user, isAdmin, logout } = useAuth()
  const { pathname } = useLocation()
  const [motionPaused, setMotionPaused] = useMotionPause()
  // The menu is open only on the page it was opened on, so any page change closes it.
  const [menuOpenOn, setMenuOpenOn] = useState(null)
  const menuOpen = menuOpenOn === pathname
  const setMenuOpen = (open) => setMenuOpenOn(open ? pathname : null)

  return (
    <div className="flex min-h-dvh flex-col">
      <Backdrop3D />
      <a
        href="#main"
        className="sr-only z-[70] rounded-md bg-accent px-3 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-petrol/80 backdrop-blur-xl [view-transition-name:site-header]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" viewTransition className="inline-flex min-h-11 items-center rounded-md" aria-label="Stub, all events">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
            <NavLink to="/" end viewTransition className={navClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" viewTransition className={navClass}>
              My bookings
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" viewTransition className={navClass}>
                Manage events
              </NavLink>
            )}
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            <span className="text-sm text-muted">
              {user.name}
              {isAdmin && <span className="ml-2 rounded-full bg-saffron px-2 py-0.5 text-xs font-semibold text-petrol">Admin</span>}
            </span>
            <button type="button" className="btn-ghost" onClick={logout}>
              Log out
            </button>
          </div>

          <button
            type="button"
            className="btn-ghost size-11 p-0 sm:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Main"
            className="border-t border-line bg-petrol/95 px-4 pb-4 backdrop-blur-xl sm:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <NavLink to="/" end viewTransition className={navClass}>Events</NavLink>
            <NavLink to="/bookings" viewTransition className={navClass}>My bookings</NavLink>
            {isAdmin && <NavLink to="/admin" viewTransition className={navClass}>Manage events</NavLink>}
            <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
              <span className="text-sm text-muted">{user.name}</span>
              <button type="button" className="btn-quiet" onClick={logout}>Log out</button>
            </div>
          </nav>
        )}
      </header>

      {/* key: each route remounts, so pages without View Transitions still get the entrance animation */}
      <main id="main" key={pathname} className="page mx-auto w-full max-w-7xl flex-1 px-4 pb-20 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-petrol-700/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-muted sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Logo />
            <button
              type="button"
              className="btn-ghost min-h-11 gap-2 text-xs"
              aria-pressed={motionPaused}
              onClick={() => setMotionPaused(!motionPaused)}
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
                {motionPaused ? <path d="M4 3l9 5-9 5z" /> : <path d="M4 3h3v10H4zM9 3h3v10H9z" />}
              </svg>
              Pause background motion
            </button>
          </div>
          <p>
            Photographs via Wikimedia Commons:{' '}
            {credits.map((photo, index) => (
              <span key={photo.id}>
                <a href={photo.page} className="underline decoration-line underline-offset-2 hover:text-ink" target="_blank" rel="noreferrer">
                  {photo.by}
                </a>{' '}
                ({photo.licence}){index < credits.length - 1 ? ', ' : '.'}
              </span>
            ))}
          </p>
        </div>
      </footer>
    </div>
  )
}

/** The visitor's choice to pause ambient motion: applied to <html data-motion> and remembered. */
function useMotionPause() {
  const [paused, setPaused] = useState(loadMotionPaused)
  useEffect(() => {
    if (paused) document.documentElement.dataset.motion = 'paused'
    else delete document.documentElement.dataset.motion
    saveMotionPaused(paused)
  }, [paused])
  return [paused, setPaused]
}
