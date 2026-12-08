export type CommunityEvent = {
  id: string;
  title: string;
  date: string;
  times: string;
  location: string | null;
  description: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  calendarUrl: string | null;
  registrationUrl: string | null;
  startsAt: string | null;
  startTimezone: string | null;
  sendReminder?: boolean;
  isCsr?: boolean;
  showOnWebsite?: boolean;
  department?: { name: string; slug: string } | null;
  group?: { name: string; slug: string | null } | null;
  repeat?: 'WEEKLY' | 'FORTNIGHTLY' | 'MONTHLY' | null;
  repeatUntil?: string | null;
  skipDates?: string[];
  durationMinutes?: number | null;
  /** Last day of an event over several days. */
  endDate?: string | null;
  level?: string;
  replacesEventId?: string | null;
  replaces?: { id: string; title: string } | null;
  /** The next date it happens on (its own date for one-off events); null once a repeating event has ended. */
  nextDate?: string | null;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  date: string | null;
  time?: string | null;
  location: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  eventId: string | null;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'PUBLISHED';
};

export function eventEntry(event: CommunityEvent) {
  return {
    id: event.id,
    title: event.title,
    date: event.date,
    times: event.times,
    location: event.location ?? '',
    description: event.description ?? '',
    image: event.imageUrl ?? '',
    imageAlt: event.imageAlt ?? '',
    calendarUrl: event.calendarUrl ?? '',
    registrationUrl: event.registrationUrl ?? '',
    startsAt: event.startsAt ?? '',
    startTimezone: event.startTimezone ?? '',
    sendReminder: event.sendReminder === false ? 'no' : 'yes',
    isCsr: event.isCsr ? 'yes' : '',
    hostName: event.department?.name ?? event.group?.name ?? '',
    hostPath: event.department
      ? `/departments/${encodeURIComponent(event.department.slug)}`
      : event.group?.slug
        ? `/groups/${encodeURIComponent(event.group.slug)}`
        : '',
    repeat: event.repeat ?? '',
    repeatUntil: event.repeatUntil ?? '',
    skipDates: (event.skipDates ?? []).join(','),
    durationMinutes: event.durationMinutes ? String(event.durationMinutes) : '',
    endDate: event.endDate ?? '',
    level: event.level ?? 'PARISH',
    replacesEventId: event.replacesEventId ?? '',
    replacesTitle: event.replaces?.title ?? '',
    nextDate: event.nextDate === undefined ? event.date : (event.nextDate ?? ''),
  };
}
