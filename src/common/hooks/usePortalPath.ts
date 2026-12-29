import { useLocation } from 'react-router-dom';

export function usePortalPath() {
  const { pathname } = useLocation();
  const prefix = pathname === '/portal' || pathname.startsWith('/portal/') ? '/portal' : '';
  return (path: string) => `${prefix}${path}`;
}

/** Whether this page is in Oasis Connect (/portal) rather than the public website. */
export function useInPortal() {
  const { pathname } = useLocation();
  return pathname === '/portal' || pathname.startsWith('/portal/');
}
