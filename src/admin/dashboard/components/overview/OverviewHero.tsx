import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../../../common/auth/useAuth';
import { canSeeAdminLink } from '../../../../common/auth/navigationAccess';
import { greetingFor } from '../../../../common/feed/celebrations';

/** The greeting at the top of the overview. attention is null until the overview loads. */
export function OverviewHero({ attention }: { attention: number | null }) {
  const { user, loading } = useAuth();
  const [now] = useState(() => new Date());
  const firstName = user?.profile?.firstName;
  return (
    <header className="overview-hero">
      <div>
        <p className="overview-date">
          {new Intl.DateTimeFormat(undefined, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          }).format(now)}
        </p>
        <h1>
          {greetingFor(now)}
          {firstName ? `, ${firstName}` : ''}
        </h1>
        <p>
          {attention === null
            ? 'Here’s what’s happening across the church family.'
            : attention > 0
              ? `${attention} ${attention === 1 ? 'thing needs' : 'things need'} your attention today.`
              : 'You’re all caught up. Here’s how the church family is doing.'}
        </p>
      </div>
      {canSeeAdminLink('/admin/members', loading ? null : user) && (
        <Link to="/admin/members" className="overview-hero-link is-icon-end">
          Explore members <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </header>
  );
}
