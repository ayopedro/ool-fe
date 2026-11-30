export type CommunityEvent = {
  id: string
  title: string
  date: string
  times: string
  location: string | null
  description: string | null
  imageUrl: string | null
  imageAlt: string | null
  calendarUrl: string | null
  registrationUrl: string | null
  startsAt: string | null
  startTimezone: string | null
  sendReminder?: boolean
  isCsr?: boolean
  showOnWebsite?: boolean
  department?: { name: string; slug: string } | null
}

export type Announcement = {
  id: string
  title: string
  body: string
  date: string | null
  time?: string | null
  location: string | null
  imageUrl: string | null
  imageAlt: string | null
  eventId: string | null
  status: 'DRAFT' | 'PUBLISHED'
}

export function eventEntry(event: CommunityEvent) {
  return {
    id: event.id, title: event.title, date: event.date, times: event.times,
    location: event.location ?? '', description: event.description ?? '',
    image: event.imageUrl ?? '', imageAlt: event.imageAlt ?? '',
    calendarUrl: event.calendarUrl ?? '', registrationUrl: event.registrationUrl ?? '',
    startsAt: event.startsAt ?? '',
    startTimezone: event.startTimezone ?? '',
    sendReminder: event.sendReminder === false ? 'no' : 'yes',
    isCsr: event.isCsr ? 'yes' : '',
    departmentName: event.department?.name ?? '',
    departmentSlug: event.department?.slug ?? '',
  }
}
