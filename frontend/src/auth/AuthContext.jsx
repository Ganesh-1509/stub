import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { endpoints, loadSession, saveSession, setUnauthorizedHandler } from '../api/client'

const AuthContext = createContext(null)

/** Holds the logged-in user and their token, and keeps them in localStorage. */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)

  const update = useCallback((next) => {
    saveSession(next)
    setSession(next)
  }, [])

  const login = useCallback(
    async (email, password) => {
      const { access_token: token, user } = await endpoints.login({ email, password })
      update({ token, user })
      return user
    },
    [update],
  )

  const register = useCallback(
    async (name, email, password) => {
      await endpoints.register({ name, email, password })
      return login(email, password)
    },
    [login],
  )

  const logout = useCallback(() => update(null), [update])

  // If the API rejects our token (expired, user removed), sign out.
  useEffect(() => setUnauthorizedHandler(logout), [logout])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAdmin: session?.user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
