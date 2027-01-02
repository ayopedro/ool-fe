import { afterServerChange } from '../../lib/queryClient';

export type AuthUser = {
  id: string;
  email: string;
  /** Primary role (admin first); `roles` holds every role the user has. */
  role: string;
  roles?: string[];
  scopes: string[];
  isSuperAdmin?: boolean;
  /** `id` is the member id (absent from older API versions). */
  profile: {
    id?: string;
    firstName: string;
    lastName: string;
    photoUrl?: string | null;
    onboardedAt?: string | null;
    /** Absent from older API versions. */
    title?: string | null;
    addressByTitle?: boolean;
  } | null;
  /** False until they agree to the current terms of use (absent from older API versions). */
  termsAccepted?: boolean;
};

export type Tokens = { accessToken: string; refreshToken: string };
export type AuthSession = Tokens & { user: AuthUser };

export class ApiError extends Error {
  status: number;
  errors: unknown;

  constructor(message: string, status = 0, errors?: unknown) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export class AuthError extends ApiError {}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: object;
  token?: string;
  signal?: AbortSignal;
};

function resolveApiUrl(path: string, ErrorType: typeof ApiError): string {
  const configuredUrl = import.meta.env.VITE_API_URL?.trim();
  const unavailable =
    ErrorType === AuthError ? 'Sign-in is unavailable.' : 'This feature is unavailable.';
  if (!configuredUrl) throw new ErrorType(`${unavailable} The API has not been configured.`);
  let base: URL;
  try {
    base = new URL(configuredUrl);
  } catch {
    throw new ErrorType(`${unavailable} The API address is invalid.`);
  }
  if (base.username || base.password || base.search || base.hash) {
    throw new ErrorType(`${unavailable} The API address is invalid.`);
  }
  if (
    base.protocol !== 'https:' &&
    !(base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))
  ) {
    throw new ErrorType(`${unavailable} The API must use HTTPS.`);
  }
  return `${base.href.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

export function apiUrl(path: string): string {
  return resolveApiUrl(path, ApiError);
}

async function request<T>(
  path: string,
  { method = 'GET', body, token, signal }: RequestOptions,
  ErrorType: typeof ApiError,
): Promise<T> {
  const url = resolveApiUrl(path, ErrorType);
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        ...(body !== undefined && !(body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined
        ? { body: body instanceof FormData ? body : JSON.stringify(body) }
        : {}),
      ...(signal ? { signal } : {}),
    });
  } catch (failure) {
    if (failure instanceof DOMException && failure.name === 'AbortError') throw failure;
    throw new ErrorType('Could not reach the server. Check your connection and try again.');
  }
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error =
      payload && typeof payload === 'object' && 'error' in payload ? payload.error : null;
    const rawMessage =
      error && typeof error === 'object' && 'message' in error ? error.message : undefined;
    const message =
      typeof rawMessage === 'string'
        ? rawMessage
        : Array.isArray(rawMessage) &&
            rawMessage.every((item) => typeof item === 'string') &&
            rawMessage.length
          ? rawMessage.join(' ')
          : 'Something went wrong. Please try again.';
    const errors =
      error && typeof error === 'object' && 'errors' in error ? error.errors : undefined;
    const root = errors && typeof errors === 'object' && '$' in errors ? errors.$ : undefined;
    const rootMessage = Array.isArray(root)
      ? root.filter((item): item is string => typeof item === 'string').join(' ')
      : '';
    throw new ErrorType(
      rootMessage ? `${message} ${rootMessage}` : message,
      response.status,
      errors,
    );
  }
  if (!payload || typeof payload !== 'object' || !('data' in payload)) {
    throw new ErrorType('The server returned an unexpected response. Please try again.');
  }
  if (method !== 'GET') afterServerChange(path);
  return payload.data as T;
}

export async function authRequest<T>(path: string, body?: object, token?: string): Promise<T> {
  return request<T>(
    `auth/${path}`,
    { method: path === 'me' ? 'GET' : 'POST', body, token },
    AuthError,
  );
}

export function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return request<T>(path, options, ApiError);
}

export function getAccessToken(): string | null {
  const stored = sessionStorage.getItem('ool-auth-tokens');
  if (!stored) return null;
  try {
    const value: unknown = JSON.parse(stored);
    if (
      value &&
      typeof value === 'object' &&
      'accessToken' in value &&
      typeof value.accessToken === 'string'
    ) {
      return value.accessToken;
    }
  } catch {
    return null;
  }
  return null;
}

export function getMe(token: string): Promise<AuthUser> {
  return authRequest<AuthUser>('me', undefined, token);
}
