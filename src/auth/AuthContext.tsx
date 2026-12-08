import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AuthError, authRequest } from './api/auth';
import type { AuthSession, AuthUser } from './api/auth';
import { AuthContext } from './useAuth';
import {
  authenticatedRequest,
  changeSession,
  readTokens,
  removeTokens,
  requireCurrentSession,
  restoreSession,
  saveTokens,
  subscribeSession,
} from './session';
import { errorMessage } from '../lib/errors';
import { clearSessionQueries } from '../lib/queryClient';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () =>
      subscribeSession((next) => {
        if (!next) clearSessionQueries();
        setUser(next);
      }),
    [],
  );

  useEffect(() => {
    let active = true;
    restoreSession()
      .then((restored) => {
        if (active) setUser(restored);
      })
      .catch((failure: unknown) => {
        if (active) setError(errorMessage(failure, 'Could not restore your session.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(email: string, password: string) {
    const session = await authRequest<AuthSession>('login', { email, password });
    return acceptSession(session);
  }

  function acceptSession(session: AuthSession) {
    changeSession();
    // Nothing cached for the last account may show for this one.
    clearSessionQueries();
    saveTokens({ accessToken: session.accessToken, refreshToken: session.refreshToken });
    setUser(session.user);
    setError(null);
    return session.user;
  }

  async function googleLogin(idToken: string) {
    const session = await authRequest<AuthSession>('google', { idToken });
    return acceptSession(session);
  }

  async function logout() {
    const tokens = readTokens();
    if (tokens) {
      try {
        await authRequest('logout', undefined, tokens.refreshToken);
      } catch (failure) {
        if (!(failure instanceof AuthError) || failure.status !== 401) throw failure;
      }
      requireCurrentSession(tokens.refreshToken);
    }
    clearSession();
  }

  function updateProfile(changes: Partial<NonNullable<AuthUser['profile']>>) {
    setUser((current) =>
      current?.profile ? { ...current, profile: { ...current.profile, ...changes } } : current,
    );
  }

  function markTermsAccepted() {
    setUser((current) => (current ? { ...current, termsAccepted: true } : current));
  }

  function clearSession() {
    changeSession();
    clearSessionQueries();
    removeTokens();
    setUser(null);
    setError(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        googleLogin,
        logout,
        clearSession,
        updateProfile,
        markTermsAccepted,
        request: authenticatedRequest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
