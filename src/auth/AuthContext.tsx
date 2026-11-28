import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthError, authRequest, getMe } from './api'
import type { AuthSession, AuthUser, Tokens } from './api'
import { AuthContext } from './useAuth'

const storageKey = 'ool-auth-tokens'

function readTokens(): Tokens | null {
  const stored = sessionStorage.getItem(storageKey)
  if (!stored) return null
  try {
    const value: unknown = JSON.parse(stored)
    if (value && typeof value === 'object' && 'accessToken' in value && typeof value.accessToken === 'string' && 'refreshToken' in value && typeof value.refreshToken === 'string') {
      return { accessToken: value.accessToken, refreshToken: value.refreshToken }
    }
  } catch {
    // Discard malformed local session state.
  }
  sessionStorage.removeItem(storageKey)
  return null
}

function saveTokens(tokens: Tokens) {
  sessionStorage.setItem(storageKey, JSON.stringify(tokens))
}

let restorePromise: Promise<AuthUser | null> | null = null
function restoreSession(): Promise<AuthUser | null> {
  if (restorePromise) return restorePromise
  restorePromise = (async () => {
    const tokens = readTokens()
    if (!tokens) return null
    try {
      return await getMe(tokens.accessToken)
    } catch (error) {
      if (!(error instanceof AuthError) || error.status !== 401) throw error
    }
    try {
      const rotated = await authRequest<Tokens>('refresh', undefined, tokens.refreshToken)
      saveTokens(rotated)
      return await getMe(rotated.accessToken)
    } catch (error) {
      if (error instanceof AuthError && error.status === 401) {
        sessionStorage.removeItem(storageKey)
        return null
      }
      throw error
    }
  })().finally(() => { restorePromise = null })
  return restorePromise
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    restoreSession().then((restored) => {
      if (active) setUser(restored)
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'Could not restore your session.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  async function login(email: string, password: string) {
    const session = await authRequest<AuthSession>('login', { email, password })
    return acceptSession(session)
  }

  function acceptSession(session: AuthSession) {
    saveTokens({ accessToken: session.accessToken, refreshToken: session.refreshToken })
    setUser(session.user)
    setError(null)
    return session.user
  }

  async function googleLogin(idToken: string) {
    const session = await authRequest<AuthSession>('google', { idToken })
    return acceptSession(session)
  }

  async function logout() {
    const tokens = readTokens()
    if (tokens) {
      try {
        await authRequest('logout', undefined, tokens.refreshToken)
      } catch (failure) {
        if (!(failure instanceof AuthError) || failure.status !== 401) throw failure
      }
    }
    clearSession()
  }

  function clearSession() {
    sessionStorage.removeItem(storageKey)
    setUser(null)
    setError(null)
  }

  return <AuthContext.Provider value={{ user, loading, error, login, googleLogin, logout, clearSession }}>{children}</AuthContext.Provider>
}
