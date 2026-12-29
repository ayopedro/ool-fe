import { useEffect, useState } from 'react';
import { ApiError } from '../auth/api/auth';
import { errorMessage } from './errors';

/**
 * For a page opened from a link in an email that carries a one-time token:
 * reads the token once and takes it out of the address bar, so it isn't
 * shared by accident, then runs `action` with it when asked.
 */
export function useEmailLink<T>(
  action: (token: string) => Promise<T>,
  messages: { invalid: string; failed: string },
) {
  const [token, setToken] = useState(() =>
    new URLSearchParams(window.location.search).get('token'),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ value: T } | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('token')) return;
    url.searchParams.delete('token');
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, []);

  /** Runs the action; resolves true when it worked. */
  async function run() {
    if (!token || busy) return false;
    setBusy(true);
    setError(null);
    try {
      const value = await action(token);
      setToken(null);
      setResult({ value });
      return true;
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 400
          ? messages.invalid
          : errorMessage(failure, messages.failed),
      );
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { token, busy, error, result, run };
}
