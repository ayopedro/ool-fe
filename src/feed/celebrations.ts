import { authenticatedRequest } from '../auth/session'

export type CelebrationType = 'BIRTHDAY' | 'WEDDING_ANNIVERSARY'

export type Celebration = {
  memberId: string
  firstName: string
  lastName: string
  name: string
  type: CelebrationType
  month: number
  day: number
  date: string
  daysAway: number
}

export function localDate(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function getCelebrations(days = 14, now = new Date()) {
  const query = new URLSearchParams({ days: String(days), from: localDate(now) })
  return authenticatedRequest<Celebration[]>(`members/celebrations?${query}`)
}

export function greetingFor(now = new Date()) {
  const hour = now.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function celebrationWhen(item: Pick<Celebration, 'date' | 'daysAway'>) {
  if (item.daysAway === 0) return 'Today'
  if (item.daysAway === 1) return 'Tomorrow'
  const date = new Date(`${item.date}T12:00:00`)
  return new Intl.DateTimeFormat(undefined, item.daysAway < 7 ? { weekday: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' }).format(date)
}

export function celebrationLabel(type: CelebrationType) {
  return type === 'BIRTHDAY' ? 'Birthday' : 'Wedding anniversary'
}

/** A ready-made wish that mentions the person, so they are notified when it is shared. */
export function wishesFor(item: Pick<Celebration, 'name' | 'type' | 'daysAway'>) {
  const when = item.daysAway === 0 ? '' : ' in advance'
  return item.type === 'BIRTHDAY'
    ? `Happy birthday${when}, @${item.name}! 🎉 Praying God blesses you richly in this new year.`
    : `Happy anniversary${when}, @${item.name}! 💍 May God keep strengthening your marriage.`
}
