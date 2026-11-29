import type { Entry } from './schema'

export function upcomingEvents(events: Entry[], now = new Date()): Entry[] {
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return events.filter((event) => /^\d{4}-\d{2}-\d{2}$/.test(event.date) && event.date >= today)
    .slice().sort((a, b) => a.date.localeCompare(b.date))
}

export function formatEventDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, day)))
}

export function announcementPreview(body: string): string {
  const characters = Array.from(body.replace(/\s+/g, ' ').trim())
  return characters.length > 200 ? `${characters.slice(0, 200).join('').trimEnd()}…` : characters.join('')
}
