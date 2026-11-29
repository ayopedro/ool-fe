import { authenticatedRequest } from '../auth/session'

export type AdminDashboard = {
  members: {
    total: number
    active: number
    inactive: number
    suspended: number
    gender: { gender: string; _count: { _all: number } }[]
    ageBands: { ageBand: string; _count: { _all: number } }[]
    lastSeen: { week: number; month: number; quarter: number; older: number; never: number }
  } | null
  activity: { weekStart: string; posts: number; recognitions: number; testimonies: number }[]
  attention: { key: string; label: string; count: number; href: string }[]
  upcomingEvents: { id: string; title: string; date: string; startsAt: string | null; location: string | null }[]
  celebrations: { memberId: string; name: string; type: 'BIRTHDAY' | 'WEDDING_ANNIVERSARY'; date: string; daysAway: number }[]
  recentActivity: { id: string; action: string; actor: string; createdAt: string }[] | null
  announcements: { id: string; title: string; publishedAt: string | null }[]
}

export const getAdminDashboard = () => authenticatedRequest<AdminDashboard>('dashboard/admin')
