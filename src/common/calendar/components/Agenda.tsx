import type { CalendarItem } from '../api/calendar';
import { iconFor, categoryOf } from '../categories';
import { Link } from 'react-router-dom';
import { MapPin, Users, Repeat } from 'lucide-react';
import { EmptyState } from '../../components/StateMessage';

export function Agenda({ items, empty }: { items: CalendarItem[]; empty: string }) {
  if (!items.length) return empty ? <EmptyState size="inline">{empty}</EmptyState> : null;
  return (
    <ul className="calendar-items">
      {items.map((item) => {
        const Icon = iconFor(item);
        return (
          <li key={item.id} className={`is-${categoryOf(item)}`}>
            <span className="calendar-item-icon" aria-hidden="true">
              <Icon size={16} />
            </span>
            <div>
              {item.path ? (
                <Link className="calendar-item-title" to={item.path}>
                  {item.title}
                </Link>
              ) : (
                <span className="calendar-item-title">{item.title}</span>
              )}
              <p className="calendar-item-meta">
                <span>{item.time ?? 'All day'}</span>
                {item.location && (
                  <span>
                    <MapPin size={16} aria-hidden="true" />
                    {item.location}
                  </span>
                )}
                {item.host && (
                  <span>
                    <Users size={16} aria-hidden="true" />
                    {item.host.name}
                  </span>
                )}
                {item.repeats && item.kind === 'event' && (
                  <span>
                    <Repeat size={16} aria-hidden="true" />
                    Regular
                  </span>
                )}
                {item.replaces && (
                  <span className="calendar-special">Instead of the usual {item.replaces}</span>
                )}
                {item.private && item.kind === 'event' && (
                  <span className="calendar-private">Members only</span>
                )}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
