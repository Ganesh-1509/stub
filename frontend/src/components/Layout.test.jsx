import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '../auth/AuthContext'
import { logIn } from '../test/helpers'
import Layout from './Layout'

function renderApp(path = '/') {
  // A data router, like the app's (main.jsx), with stand-in pages.
  const router = createMemoryRouter(
    [
      {
        element: (
          <AuthProvider>
            <Layout />
          </AuthProvider>
        ),
        children: [
          { index: true, element: <h1>Events page</h1> },
          { path: 'bookings', element: <h1>Bookings page</h1> },
        ],
      },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
}

beforeEach(() => logIn())
afterEach(() => localStorage.clear())

describe('Layout background motion', () => {
  afterEach(() => delete document.documentElement.dataset.motion)

  it('lets people pause the moving background, and remembers it', async () => {
    renderApp('/')

    const toggle = screen.getByRole('button', { name: 'Pause background motion' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement.dataset.motion).toBe('paused')
    expect(localStorage.getItem('stub.motion')).toBe('paused')
  })

  it('starts paused when it was paused last time', () => {
    localStorage.setItem('stub.motion', 'paused')

    renderApp('/')

    expect(screen.getByRole('button', { name: 'Pause background motion' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(document.documentElement.dataset.motion).toBe('paused')
  })
})

describe('Layout mobile menu', () => {
  it('closes after choosing a page from it', async () => {
    renderApp('/')

    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const menu = document.getElementById('mobile-menu')
    await userEvent.click(menu.querySelector('a[href="/bookings"]'))

    expect(await screen.findByRole('heading', { name: 'Bookings page' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument()
    expect(document.getElementById('mobile-menu')).toBeNull()
  })

  it('closes when the page changes by any other link, such as the logo', async () => {
    renderApp('/bookings')

    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    await userEvent.click(screen.getByRole('link', { name: 'Stub, all events' }))

    expect(await screen.findByRole('heading', { name: 'Events page' })).toBeInTheDocument()
    expect(document.getElementById('mobile-menu')).toBeNull()
  })
})
