/**
 * Test utilities for page-level tests.
 *
 * Only the network is faked (fetch is the app's boundary with the API); every
 * component, context and router underneath is the real one.
 */
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { vi } from 'vitest'
import { AuthProvider } from '../auth/AuthContext'
import { ToastProvider } from '../components/Toast'

// A token whose payload says it expires in 2100, so the session counts as valid.
const PAYLOAD = btoa(JSON.stringify({ sub: '1', role: 'user', exp: 4102444800 }))
export const TOKEN = `header.${PAYLOAD}.signature`

export const USER = { id: 1, name: 'Asha Rao', email: 'asha@example.com', role: 'user' }
export const ADMIN = { id: 2, name: 'Admin', email: 'admin@example.com', role: 'admin' }

export function logIn(user = USER) {
  localStorage.setItem('stub.session', JSON.stringify({ token: TOKEN, user }))
}

/** An event exactly as GET /api/events returns it. */
export function apiEvent(overrides = {}) {
  return {
    id: 1,
    code: 'HAMLET-PRI',
    name: 'Hamlet',
    description: '',
    venue: 'Prithvi Theatre, Mumbai',
    category: 'theatre',
    starts_at: '2027-01-15T14:30:00+00:00',
    price: 750,
    seats_available: 120,
    capacity: 220,
    image_url: null,
    has_started: false,
    is_bookable: true,
    ...overrides,
  }
}

/** A booking exactly as GET /api/bookings/me returns it. */
export function apiBooking(overrides = {}) {
  const event = overrides.event ?? apiEvent()
  return {
    id: 10,
    tickets: 2,
    unit_price: event.price,
    total_price: event.price * (overrides.tickets ?? 2),
    status: 'confirmed',
    booked_at: '2026-12-01T10:00:00+00:00',
    cancelled_at: null,
    can_cancel: true,
    ...overrides,
    event,
  }
}

/**
 * Replace fetch with a tiny fake API. `routes` maps "METHOD /path" (query string
 * ignored unless the key includes it) to a JSON body, or to a function
 * (request) => body | { status, body }.
 */
export function fakeApi(routes) {
  const calls = []
  const fetchMock = vi.fn(async (url, options = {}) => {
    const method = options.method ?? 'GET'
    const body = options.body ? JSON.parse(options.body) : undefined
    calls.push({ method, url, body })
    const handler =
      routes[`${method} ${url}`] ?? routes[`${method} ${url.split('?')[0]}`]
    if (handler === undefined) {
      return jsonResponse(404, { detail: `No fake for ${method} ${url}` })
    }
    const result = typeof handler === 'function' ? handler({ url, body }) : handler
    if (result && typeof result === 'object' && 'status' in result && 'body' in result) {
      return jsonResponse(result.status, result.body)
    }
    return jsonResponse(method === 'POST' && /\/(book|events)$/.test(url) ? 201 : 200, result)
  })
  vi.stubGlobal('fetch', fetchMock)
  return calls
}

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

/** Render a page inside the app's real providers at a given route. */
export function renderPage(element, { route = '/', path = '*' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path={path} element={element} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}
