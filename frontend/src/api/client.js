/**
 * Thin wrapper around fetch for our API.
 *
 * - Adds the JWT from the current session.
 * - Turns error responses into an ApiError whose message is the API's
 *   human-readable "detail", ready to show in the UI.
 */

const SESSION_KEY = 'stub.session'

export class ApiError extends Error {
  constructor(message, { status, fieldErrors = [] } = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export function loadSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY))
    if (!session?.token || tokenExpired(session.token)) return null
    return session
  } catch {
    return null
  }
}

export function saveSession(session) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    /* storage can be unavailable (private mode); the session then lasts for this tab only */
  }
}

function tokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

// Called when the API says our token is no longer valid (set by AuthProvider).
let onUnauthorized = () => {}
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Can’t reach the server. Check that the backend is running.', { status: 0 })
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized()
    throw new ApiError(data?.detail ?? 'Something went wrong. Please try again.', {
      status: response.status,
      fieldErrors: data?.errors ?? [],
    })
  }
  return data
}

/** All endpoints in one place, so components never build URLs by hand. */
export const endpoints = {
  register: (body) => api('/api/auth/register', { method: 'POST', body }),
  login: (body) => api('/api/auth/login', { method: 'POST', body }),

  listEvents: (token) => api('/api/events', { token }),
  searchEvents: (token, params) => api(`/api/events/search?${params}`, { token }),
  getEvent: (token, id) => api(`/api/events/${id}`, { token }),
  createEvent: (token, body) => api('/api/events', { method: 'POST', body, token }),
  updateEvent: (token, id, body) => api(`/api/events/${id}`, { method: 'PUT', body, token }),
  deleteEvent: (token, id) => api(`/api/events/${id}`, { method: 'DELETE', token }),
  addSeats: (token, id, seats) =>
    api(`/api/events/${id}/add-seats`, { method: 'POST', body: { seats }, token }),

  book: (token, eventId, tickets) =>
    api(`/api/events/${eventId}/book`, { method: 'POST', body: { tickets }, token }),
  myBookings: (token) => api('/api/bookings/me', { token }),
  cancelBooking: (token, id) => api(`/api/bookings/${id}/cancel`, { method: 'POST', token }),
  restoreBooking: (token, id) => api(`/api/bookings/${id}/restore`, { method: 'POST', token }),
  salesStats: (token) => api('/api/admin/stats', { token }),
}
