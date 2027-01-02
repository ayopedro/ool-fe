import { Link } from 'react-router-dom';
import { Cake, CalendarDays, Heart } from 'lucide-react';
import { useAuth } from '../../../../common/auth/useAuth';
import { canSeeAdminLink } from '../../../../common/auth/navigationAccess';
import { eventTiming } from '../../../../common/content/events';
import type { AdminDashboard } from '../../dashboard';
import { shortDate } from '../../dashboardFormat';
import { OverviewPanel } from './OverviewPanel';
import { EmptyState } from '../../../../common/components/StateMessage';

type Props = Pick<AdminDashboard, 'upcomingEvents' | 'celebrations'>;

/** Events in the next two weeks, and this week's birthdays and anniversaries: each part needs its own permission. */
export function ComingUpPanel({ upcomingEvents, celebrations }: Props) {
  const { user } = useAuth();
  const events = upcomingEvents ?? [];
  const days = celebrations ?? [];
  return (
    <OverviewPanel
      id="coming-title"
      title="Coming up"
      subtitle={
        upcomingEvents && celebrations
          ? 'Events, birthdays and anniversaries'
          : upcomingEvents
            ? 'Events in the next two weeks'
            : 'Birthdays and anniversaries this week'
      }
      aside={canSeeAdminLink('/admin/events', user) && <Link to="/admin/events">Events</Link>}
    >
      {events.length === 0 && days.length === 0 ? (
        <EmptyState size="inline">Nothing scheduled yet.</EmptyState>
      ) : (
        <ul className="overview-feed">
          {events.map((event) => (
            <li key={event.id}>
              <span className="overview-feed-icon is-event" aria-hidden="true">
                <CalendarDays size={16} />
              </span>
              <div>
                <strong>{event.title}</strong>
                <span>
                  {eventTiming(event.date).today ? 'Today' : shortDate(event.date)}
                  {event.team ? ` · ${event.team}` : ''}
                  {event.location ? ` · ${event.location}` : ''}
                </span>
              </div>
            </li>
          ))}
          {days.map((item) => {
            const birthday = item.type === 'BIRTHDAY';
            return (
              <li key={`${item.memberId}-${item.type}`}>
                <span
                  className={`overview-feed-icon ${birthday ? 'is-birthday' : 'is-wedding'}`}
                  aria-hidden="true"
                >
                  {birthday ? <Cake size={16} /> : <Heart size={16} />}
                </span>
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    {birthday ? 'Birthday' : 'Wedding anniversary'} ·{' '}
                    {item.daysAway === 0
                      ? 'Today'
                      : item.daysAway === 1
                        ? 'Tomorrow'
                        : shortDate(item.date)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </OverviewPanel>
  );
}
