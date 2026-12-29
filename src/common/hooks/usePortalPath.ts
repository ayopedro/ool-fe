import { useLocation } from 'react-router-dom';

export function usePortalPath() {
  const { pathname } = useLocation();
  const prefix = pathname === '/portal' || pathname.startsWith('/portal/') ? '/portal' : '';
  return (path: string) => `${prefix}${path}`;
}
