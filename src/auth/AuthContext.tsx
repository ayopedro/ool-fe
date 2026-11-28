import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ApiError, AuthError, apiRequest, authRequest, getMe } from './api'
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

function requireCurrentSession(refreshToken: string) {
  if (readTokens()?.refreshToken !== refreshToken) throw new AuthError('Your session changed. Please try again.', 401)
}

let restorePromise: Promise<AuthUser | null> | null = null
function restoreSession(): Promise<AuthUser | null> {
  if (restorePromise) return restorePromise
  restorePromise = (async () => {
    const tokens = readTokens()
    if (!tokens) return null
    try {
      const user = await getMe(tokens.accessToken)
      requireCurrentSession(tokens.refreshToken)
      return user
    } catch (error) {
      if (!(error instanceof AuthError) || error.status !== 401) throw error
      requireCurrentSession(tokens.refreshToken)
    }
    let activeRefreshToken = tokens.refreshToken
    try {
      const rotated = await authRequest<Tokens>('refresh', undefined, tokens.refreshToken)
      requireCurrentSession(tokens.refreshToken)
      saveTokens(rotated)
      activeRefreshToken = rotated.refreshToken
      const user = await getMe(rotated.accessToken)
      requireCurrentSession(rotated.refreshToken)
      return user
    } catch (error) {
      if (error instanceof AuthError && error.status === 401) {
        const current = readTokens()
        if (current?.refreshToken !== activeRefreshToken) throw error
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
      requireCurrentSession(tokens.refreshToken)
    }
    clearSession()
  }

  function clearSession() {
    sessionStorage.removeItem(storageKey)
    setUser(null)
    setError(null)
  }

  const request = useCallback(async <T,>(path: string, method: 'GET' | 'POST' | 'PATCH', body?: object): Promise<T> => {
    const tokens = readTokens()
    if (!tokens) throw new AuthError('Please sign in to continue.', 401)
    try {
      return await apiRequest<T>(path, { method, body, token: tokens.accessToken })
    } catch (failure) {
      if (!(failure instanceof ApiError) || failure.status !== 401) throw failure
      const restored = await restoreSession()
      if (!restored) {
        setUser(null)
        throw new AuthError('Your session has expired. Please sign in again.', 401)
      }
      const current = readTokens()
      if (!current) throw new AuthError('Please sign in to continue.', 401)
      setUser(restored)
      return apiRequest<T>(path, { method, body, token: current.accessToken })
    }
  }, [])

  return <AuthContext.Provider value={{ user, loading, error, login, googleLogin, logout, clearSession, request }}>{children}</AuthContext.Provider>
}
