export type AuthUser = {
  id: string
  email: string
  role: string
  scopes: string[]
  profile: { firstName: string; lastName: string } | null
}

export type Tokens = { accessToken: string; refreshToken: string }
export type AuthSession = Tokens & { user: AuthUser }

export class AuthError extends Error {
  status: number

  constructor(message: string, status = 0) {
    super(message)
    this.status = status
  }
}

export async function apiRequest<T>(path: string, method: 'GET' | 'POST' | 'PATCH', body?: object, token?: string): Promise<T> {
  const configuredUrl = import.meta.env.VITE_API_URL?.trim()
  if (!configuredUrl) throw new AuthError('Sign-in is unavailable. The API has not been configured.')
  let base: URL
  try {
    base = new URL(configuredUrl)
  } catch {
    throw new AuthError('Sign-in is unavailable. The API address is invalid.')
  }
  if (base.username || base.password || base.search || base.hash) {
    throw new AuthError('Sign-in is unavailable. The API address is invalid.')
  }
  if (base.protocol !== 'https:' && !(base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))) {
    throw new AuthError('Sign-in is unavailable. The API must use HTTPS.')
  }

  let response: Response
  try {
    response = await fetch(`${base.href.replace(/\/$/, '')}/${path}`, {
      method,
      headers: {
        ...(body !== undefined && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}),
    })
  } catch {
    throw new AuthError('Could not reach the server. Check your connection and try again.')
  }
  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const error = payload && typeof payload === 'object' && 'error' in payload ? payload.error : null
    const message = error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
      ? error.message : 'Something went wrong. Please try again.'
    throw new AuthError(message, response.status)
  }
  if (!payload || typeof payload !== 'object' || !('data' in payload)) {
    throw new AuthError('The server returned an unexpected response. Please try again.')
  }
  return payload.data as T
}

export function authRequest<T>(path: string, body?: object, token?: string): Promise<T> {
  return apiRequest<T>(`auth/${path}`, path === 'me' ? 'GET' : 'POST', body, token)
}

export function getMe(token: string): Promise<AuthUser> {
  return authRequest<AuthUser>('me', undefined, token)
}
