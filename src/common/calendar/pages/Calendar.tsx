import { CalendarDays } from 'lucide-react';
import { ChurchCalendar } from '../components/ChurchCalendar';
import '../../site/pages/ChurchPages.css';
import './Calendar.css';

/** The public church calendar. */
export function Calendar() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Church calendar">
        <h1>What&apos;s on at Oasis.</h1>
        <p>
          Services, events and outreach across the church family. Add it to your own calendar to
          stay up to date.
        </p>
      </div>
      <section className="section calendar-page">
        <ChurchCalendar variant="public" />
      </section>
    </>
  );
}

/** The calendar in Oasis Connect, with the member's own departments, groups, fellowship and celebrations. */
export function PortalCalendar() {
  return (
    <div className="portal-calendar">
      <header className="portal-calendar-header">
        <span aria-hidden="true">
          <CalendarDays size={24} />
        </span>
        <div>
          <h1>Calendar</h1>
          <p>
            Church events, plus your departments, groups and house fellowship, and the church
            family&apos;s celebrations.
          </p>
        </div>
      </header>
      <ChurchCalendar variant="portal" />
    </div>
  );
}
