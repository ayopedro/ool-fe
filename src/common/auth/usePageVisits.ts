import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';

/**
 * Tells the server which page a signed-in person opened (the path only), so admins can see
 * where someone got stuck. The server keeps one visit per page every ten minutes. Never fails
 * the page: a lost visit doesn't matter.
 */
export function usePageVisits() {
  const { user, request } = useAuth();
  const { pathname } = useLocation();
  const signedIn = Boolean(user);
  useEffect(() => {
    if (!signedIn) return;
    const timer = window.setTimeout(() => {
      request('activity/visit', 'POST', { path: pathname.slice(0, 200) }).catch(() => {});
    }, 800);
    return () => window.clearTimeout(timer);
  }, [signedIn, pathname, request]);
}
