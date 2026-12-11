import { createContext, useContext } from 'react';
import type { AuthUser } from './api/auth';

export type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  googleLogin: (idToken: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  clearSession: () => void;
  /** Changes the signed-in member's profile details here too, e.g. after a new photo. */
  updateProfile: (changes: Partial<NonNullable<AuthUser['profile']>>) => void;
  /** Notes here that they agreed to the terms of use, after the API recorded it. */
  markTermsAccepted: () => void;
  request: <T>(
    path: string,
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    body?: object,
  ) => Promise<T>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
