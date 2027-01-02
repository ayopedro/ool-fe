import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { audienceLabels, devotionalPath } from '../../../common/devotionals/api/devotionals';
import type { Devotional } from '../../../common/devotionals/api/types';

/** Switches between the adult and teen devotional, on days that have both. */
export function AudienceLinks({ devotional, today }: { devotional: Devotional; today: string }) {
  if (devotional.audiences.length < 2) return null;
  const date = devotional.date === today ? undefined : devotional.date;
  return (
    <nav className="devotional-audiences" aria-label="Who it is for">
      {devotional.audiences.map((audience) => (
        <Link
          key={audience}
          to={devotionalPath(date, audience)}
          aria-current={audience === devotional.audience ? 'page' : undefined}
        >
          {audienceLabels[audience]}
        </Link>
      ))}
    </nav>
  );
}

/** The days before and after, as far as today. */
export function DayLinks({ devotional, today }: { devotional: Devotional; today: string }) {
  const { previousDate, nextDate, audience } = devotional;
  if (!previousDate && !nextDate) return null;
  return (
    <nav className="devotional-days" aria-label="Other days">
      {previousDate && (
        <Link className="btn btn-ghost" to={devotionalPath(previousDate, audience)}>
          <ChevronLeft size={20} aria-hidden="true" /> Previous day
        </Link>
      )}
      {nextDate && (
        <Link
          className="btn btn-ghost devotional-next is-icon-end"
          to={devotionalPath(nextDate === today ? undefined : nextDate, audience)}
        >
          Next day <ChevronRight size={20} aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
