import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';

/** On the website, for signed-in people: the same page in Oasis Connect. */
export function OpenInConnect({ to }: { to: string }) {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <Link className="btn btn-ghost open-in-connect is-icon-end" to={`/portal${to}`}>
      Open in Oasis Connect
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}
