import { ApiError, AuthError, apiRequest, authRequest, getMe } from './api/auth';
import type { AuthUser, Tokens } from './api/auth';

const storageKey = 'ool-auth-tokens';
let sessionVersion = 0;

export function readTokens(): Tokens | null {
  const stored = sessionStorage.getItem(storageKey);
  if (!stored) return null;
  try {
    const value: unknown = JSON.parse(stored);
    if (
      value &&
      typeof value === 'object' &&
      'accessToken' in value &&
      typeof value.accessToken === 'string' &&
      'refreshToken' in value &&
      typeof value.refreshToken === 'string'
    ) {
      return {
        accessToken: value.accessToken,
        refreshToken: value.refreshToken,
      };
    }
  } catch {
    // Discard malformed local session state.
  }
  sessionStorage.removeItem(storageKey);
  return null;
}

export function saveTokens(tokens: Tokens) {
  sessionStorage.setItem(storageKey, JSON.stringify(tokens));
}

export function removeTokens() {
  sessionStorage.removeItem(storageKey);
}

export function changeSession() {
  sessionVersion += 1;
}

export function requireCurrentSession(refreshToken: string) {
  if (readTokens()?.refreshToken !== refreshToken)
    throw new AuthError('Your session changed. Please try again.', 401);
}

const listeners = new Set<(user: AuthUser | null) => void>();
export function subscribeSession(listener: (user: AuthUser | null) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let restorePromise: Promise<AuthUser | null> | null = null;
export function restoreSession(): Promise<AuthUser | null> {
  if (restorePromise) return restorePromise;
  restorePromise = (async () => {
    const tokens = readTokens();
    if (!tokens) return null;
    try {
      const user = await getMe(tokens.accessToken);
      requireCurrentSession(tokens.refreshToken);
      return user;
    } catch (error) {
      if (!(error instanceof AuthError) || error.status !== 401) throw error;
      requireCurrentSession(tokens.refreshToken);
    }
    let activeRefreshToken = tokens.refreshToken;
    try {
      const rotated = await authRequest<Tokens>('refresh', undefined, tokens.refreshToken);
      requireCurrentSession(tokens.refreshToken);
      saveTokens(rotated);
      activeRefreshToken = rotated.refreshToken;
      const user = await getMe(rotated.accessToken);
      requireCurrentSession(rotated.refreshToken);
      return user;
    } catch (error) {
      if (error instanceof AuthError && error.status === 401) {
        if (readTokens()?.refreshToken !== activeRefreshToken) throw error;
        removeTokens();
        return null;
      }
      throw error;
    }
  })().finally(() => {
    restorePromise = null;
  });
  return restorePromise;
}

export async function authenticatedRequest<T>(
  path: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  body?: object,
): Promise<T> {
  const tokens = readTokens();
  const version = sessionVersion;
  if (!tokens) throw new AuthError('Please sign in to continue.', 401);
  try {
    return await apiRequest<T>(path, {
      method,
      body,
      token: tokens.accessToken,
    });
  } catch (failure) {
    if (!(failure instanceof ApiError) || failure.status !== 401) throw failure;
    if (version !== sessionVersion)
      throw new AuthError('Your session changed. Please try again.', 401);
    const restored = await restoreSession();
    if (version !== sessionVersion)
      throw new AuthError('Your session changed. Please try again.', 401);
    listeners.forEach((listener) => listener(restored));
    if (!restored) throw new AuthError('Your session has expired. Please sign in again.', 401);
    const current = readTokens();
    if (!current) throw new AuthError('Please sign in to continue.', 401);
    return apiRequest<T>(path, { method, body, token: current.accessToken });
  }
}

/**
 * For endpoints open to everyone that personalise for signed-in members: sends the session
 * when there is one (refreshing it if needed) and falls back to an anonymous request.
 */
export async function optionalAuthRequest<T>(
  path: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  body?: object,
): Promise<T> {
  let signedIn = false;
  try {
    signedIn = Boolean(readTokens());
  } catch {
    /* no session storage (e.g. private mode) */
  }
  if (!signedIn) return apiRequest<T>(path, { method, body });
  try {
    return await authenticatedRequest<T>(path, method, body);
  } catch (failure) {
    if (failure instanceof AuthError && failure.status === 401)
      return apiRequest<T>(path, { method, body });
    throw failure;
  }
}
