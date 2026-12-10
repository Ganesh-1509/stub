import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fakeApi, renderPage, TOKEN, USER } from '../test/helpers'
import AuthPage from './AuthPage'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

function renderAuth(mode) {
  return renderPage(
    <>
      <AuthPage mode={mode} />
    </>,
    { route: `/${mode}`, path: `/${mode}` },
  )
}

describe('AuthPage', () => {
  it('logs in and keeps the session', async () => {
    const calls = fakeApi({ 'POST /api/auth/login': { access_token: TOKEN, token_type: 'bearer', user: USER } })
    renderAuth('login')

    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 's3cret-pass')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    await vi.waitFor(() => expect(localStorage.getItem('stub.session')).not.toBeNull())
    expect(JSON.parse(localStorage.getItem('stub.session')).user.email).toBe('asha@example.com')
    expect(calls[0].body).toEqual({ email: 'asha@example.com', password: 's3cret-pass' })
  })

  it('shows the API message when the password is wrong', async () => {
    fakeApi({ 'POST /api/auth/login': { status: 401, body: { detail: 'Invalid email or password' } } })
    renderAuth('login')

    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-pass')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
    expect(localStorage.getItem('stub.session')).toBeNull()
  })

  it('registers, then logs straight in', async () => {
    const calls = fakeApi({
      'POST /api/auth/register': { status: 201, body: USER },
      'POST /api/auth/login': { access_token: TOKEN, token_type: 'bearer', user: USER },
    })
    renderAuth('register')

    await userEvent.type(screen.getByLabelText('Your name'), 'Asha Rao')
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 's3cret-pass')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await vi.waitFor(() => expect(localStorage.getItem('stub.session')).not.toBeNull())
    expect(calls.map((c) => c.url)).toEqual(['/api/auth/register', '/api/auth/login'])
  })

  it('shows why registration was refused', async () => {
    fakeApi({ 'POST /api/auth/register': { status: 409, body: { detail: 'Email is already registered' } } })
    renderAuth('register')

    await userEvent.type(screen.getByLabelText('Your name'), 'Asha Rao')
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 's3cret-pass')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email is already registered')
  })

  it('logs straight in as the demo guest', async () => {
    const calls = fakeApi({ 'POST /api/auth/login': { access_token: TOKEN, token_type: 'bearer', user: USER } })
    renderAuth('login')

    await userEvent.click(screen.getByRole('button', { name: 'Try as guest' }))

    await vi.waitFor(() => expect(localStorage.getItem('stub.session')).not.toBeNull())
    expect(calls[0].body).toEqual({ email: 'guest@stub.example', password: 'stub-guest-demo' })
  })

  it('logs straight in as the demo admin', async () => {
    const calls = fakeApi({ 'POST /api/auth/login': { access_token: TOKEN, token_type: 'bearer', user: USER } })
    renderAuth('login')

    await userEvent.click(screen.getByRole('button', { name: 'Try as admin' }))

    await vi.waitFor(() => expect(calls).toHaveLength(1))
    expect(calls[0].body).toEqual({ email: 'admin@stub.example', password: 'stub-admin-demo' })
  })
})
