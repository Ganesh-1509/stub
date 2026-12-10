import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ADMIN, apiEvent, fakeApi, logIn, renderPage } from '../test/helpers'
import AdminPage from './AdminPage'

const hamlet = apiEvent({ id: 1, name: 'Hamlet', seats_available: 6, capacity: 220 })

beforeEach(() => logIn(ADMIN))
afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

function row(name) {
  return screen.getByRole('heading', { name }).closest('li')
}

describe('AdminPage', () => {
  it('adds seats inline and shows the new count', async () => {
    const calls = fakeApi({
      'GET /api/events': [hamlet],
      'POST /api/events/1/add-seats': ({ body }) => ({
        ...hamlet,
        seats_available: 6 + body.seats,
        capacity: 220 + body.seats,
      }),
    })
    renderPage(<AdminPage />)
    await screen.findByRole('heading', { name: 'Hamlet' })

    await userEvent.click(within(row('Hamlet')).getByRole('button', { name: 'Add seats' }))
    const input = screen.getByLabelText('Seats to add')
    await userEvent.clear(input)
    await userEvent.type(input, '30')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(await screen.findByText('36 / 250 left')).toBeInTheDocument()
    expect(calls.find((c) => c.method === 'POST').body).toEqual({ seats: 30 })
  })

  it('deletes an event only after confirmation', async () => {
    const calls = fakeApi({ 'GET /api/events': [hamlet], 'DELETE /api/events/1': null })
    renderPage(<AdminPage />)
    await screen.findByRole('heading', { name: 'Hamlet' })

    await userEvent.click(within(row('Hamlet')).getByRole('button', { name: 'Delete' }))
    expect(calls.some((c) => c.method === 'DELETE')).toBe(false)
    await userEvent.click(screen.getByRole('button', { name: 'Delete event' }))

    await vi.waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Hamlet' })).not.toBeInTheDocument(),
    )
    expect(calls.some((c) => c.method === 'DELETE' && c.url === '/api/events/1')).toBe(true)
  })

  it('shows a duplicate event code under the code field', async () => {
    fakeApi({
      'GET /api/events': [hamlet],
      'POST /api/events': { status: 409, body: { detail: "Event code 'HAMLET-PRI' already exists" } },
    })
    renderPage(<AdminPage />)
    await screen.findByRole('heading', { name: 'Hamlet' })

    await userEvent.click(screen.getByRole('button', { name: 'Add event' }))
    const dialog = screen.getByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Name'), 'Hamlet again')
    await userEvent.type(within(dialog).getByLabelText('Event code'), 'HAMLET-PRI')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add event' }))

    const code = within(dialog).getByLabelText('Event code')
    expect(code).toHaveAttribute('aria-invalid', 'true')
    expect(within(dialog).getByText("Event code 'HAMLET-PRI' already exists")).toBeInTheDocument()
  })
})
