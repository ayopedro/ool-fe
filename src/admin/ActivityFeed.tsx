import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BookOpen, Building2, CalendarDays, Check, ClipboardList, Hand, KeyRound, LogIn, Megaphone, Minus, Pencil, Plus, Settings, ShieldCheck, UserPlus, Users, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import './ActivityFeed.css'

type Mark = 'add' | 'edit' | 'remove' | 'approve' | 'decline' | 'in'

/**
 * How each recorded action reads: what was done to the thing named, what it says when there's
 * no name, the subject's icon and a small badge for the kind of change.
 */
const ACTIONS: Record<string, { named: string; unnamed: string; icon: LucideIcon; mark: Mark }> = {
  login: { named: 'signed in', unnamed: 'signed in', icon: LogIn, mark: 'in' },
  password_change: { named: 'changed their password', unnamed: 'changed their password', icon: KeyRound, mark: 'edit' },
  password_reset: { named: 'reset their password', unnamed: 'reset their password', icon: KeyRound, mark: 'edit' },
  access_profile_create: { named: 'created the role', unnamed: 'created a role', icon: ShieldCheck, mark: 'add' },
  access_profile_update: { named: 'updated the role', unnamed: 'updated a role', icon: ShieldCheck, mark: 'edit' },
  access_profile_delete: { named: 'deleted the role', unnamed: 'deleted a role', icon: ShieldCheck, mark: 'remove' },
  access_role_assign: { named: 'changed access for', unnamed: 'changed someone’s access', icon: ShieldCheck, mark: 'edit' },
  member_profile_update: { named: 'updated their profile', unnamed: 'updated their profile', icon: Users, mark: 'edit' },
  member_admin_update: { named: 'updated the member', unnamed: 'updated a member', icon: Users, mark: 'edit' },
  member_suspension_update: { named: 'changed the suspension of', unnamed: 'suspended or restored a member', icon: Users, mark: 'edit' },
  group_create: { named: 'created the group', unnamed: 'created a group', icon: Users, mark: 'add' },
  group_update: { named: 'updated the group', unnamed: 'updated a group', icon: Users, mark: 'edit' },
  group_archive: { named: 'archived the group', unnamed: 'archived a group', icon: Users, mark: 'remove' },
  group_join: { named: 'joined', unnamed: 'joined a group', icon: Users, mark: 'add' },
  group_leave: { named: 'left', unnamed: 'left a group', icon: Users, mark: 'remove' },
  group_member_add: { named: 'added a member to', unnamed: 'added a group member', icon: UserPlus, mark: 'add' },
  group_member_remove: { named: 'removed a member from', unnamed: 'removed a group member', icon: Users, mark: 'remove' },
  group_request_approve: { named: 'approved a request to join', unnamed: 'approved a group request', icon: Users, mark: 'approve' },
  group_request_reject: { named: 'declined a request to join', unnamed: 'declined a group request', icon: Users, mark: 'decline' },
  department_create: { named: 'created the department', unnamed: 'created a department', icon: Building2, mark: 'add' },
  department_update: { named: 'updated the department', unnamed: 'updated a department', icon: Building2, mark: 'edit' },
  department_archive: { named: 'archived the department', unnamed: 'archived a department', icon: Building2, mark: 'remove' },
  department_restore: { named: 'restored the department', unnamed: 'restored a department', icon: Building2, mark: 'add' },
  department_member_add: { named: 'added a member to', unnamed: 'added a department member', icon: UserPlus, mark: 'add' },
  department_member_remove: { named: 'removed a member from', unnamed: 'removed a department member', icon: Building2, mark: 'remove' },
  fellowship_create: { named: 'started the house fellowship', unnamed: 'started a house fellowship', icon: Users, mark: 'add' },
  newcomer_create: { named: 'added the new member', unnamed: 'added a new member', icon: UserPlus, mark: 'add' },
  newcomer_update: { named: 'updated the new member', unnamed: 'updated a new member', icon: UserPlus, mark: 'edit' },
  newcomer_invite: { named: 'invited to Oasis Connect', unnamed: 'invited a new member to Oasis Connect', icon: UserPlus, mark: 'add' },
  event_create: { named: 'created the event', unnamed: 'created an event', icon: CalendarDays, mark: 'add' },
  event_update: { named: 'updated the event', unnamed: 'updated an event', icon: CalendarDays, mark: 'edit' },
  roster_save: { named: 'saved the rota for', unnamed: 'saved a rota', icon: ClipboardList, mark: 'edit' },
  roster_delete: { named: 'deleted the rota for', unnamed: 'deleted a rota', icon: ClipboardList, mark: 'remove' },
  announcement_create: { named: 'drafted the announcement', unnamed: 'drafted an announcement', icon: Megaphone, mark: 'add' },
  announcement_update: { named: 'updated the announcement', unnamed: 'updated an announcement', icon: Megaphone, mark: 'edit' },
  announcement_delete: { named: 'deleted the announcement', unnamed: 'deleted an announcement', icon: Megaphone, mark: 'remove' },
  announcement_publish: { named: 'published the announcement', unnamed: 'published an announcement', icon: Megaphone, mark: 'approve' },
  testimony_submit: { named: 'shared a testimony', unnamed: 'shared a testimony', icon: Hand, mark: 'add' },
  testimony_approve: { named: 'approved the testimony', unnamed: 'approved a testimony', icon: Hand, mark: 'approve' },
  testimony_reject: { named: 'declined the testimony', unnamed: 'declined a testimony', icon: Hand, mark: 'decline' },
  manual_lesson_create: { named: 'added the lesson', unnamed: 'added a manual lesson', icon: BookOpen, mark: 'add' },
  manual_lesson_update: { named: 'updated the lesson', unnamed: 'updated a manual lesson', icon: BookOpen, mark: 'edit' },
  manual_lesson_delete: { named: 'deleted the lesson', unnamed: 'deleted a manual lesson', icon: BookOpen, mark: 'remove' },
  quiz_update: { named: 'updated the quiz for', unnamed: 'updated a lesson quiz', icon: BookOpen, mark: 'edit' },
  trivia_question_create: { named: 'added a trivia question', unnamed: 'added a trivia question', icon: BookOpen, mark: 'add' },
  trivia_question_update: { named: 'edited a trivia question', unnamed: 'edited a trivia question', icon: BookOpen, mark: 'edit' },
  bulletin_create: { named: 'uploaded the bulletin for', unnamed: 'uploaded a bulletin', icon: BookOpen, mark: 'add' },
  bulletin_replace: { named: 'replaced the bulletin for', unnamed: 'replaced a bulletin', icon: BookOpen, mark: 'edit' },
  church_settings_update: { named: 'changed the church settings', unnamed: 'changed the church settings', icon: Settings, mark: 'edit' },
  homepage_settings_update: { named: 'changed the homepage', unnamed: 'changed the homepage', icon: Settings, mark: 'edit' },
  livestream_settings_update: { named: 'changed the livestream settings', unnamed: 'changed the livestream settings', icon: Settings, mark: 'edit' },
  auth_email_settings_update: { named: 'changed the sign-in email settings', unnamed: 'changed the sign-in email settings', icon: Settings, mark: 'edit' },
  newsletter_email_settings_update: { named: 'changed the newsletter email settings', unnamed: 'changed the newsletter email settings', icon: Settings, mark: 'edit' },
  member_email_settings_update: { named: 'changed when member emails go out', unnamed: 'changed when member emails go out', icon: Settings, mark: 'edit' },
}

const MARKS: Record<Mark, { icon: LucideIcon; label: string }> = {
  add: { icon: Plus, label: 'Added' },
  edit: { icon: Pencil, label: 'Changed' },
  remove: { icon: Minus, label: 'Removed' },
  approve: { icon: Check, label: 'Approved' },
  decline: { icon: X, label: 'Declined' },
  in: { icon: ArrowUpRight, label: 'Signed in' },
}

/** Actions about the person themselves, where the target adds nothing. */
const SELF = new Set(['login', 'password_change', 'password_reset', 'member_profile_update', 'testimony_submit'])

function guess(action: string): { named: string; unnamed: string; icon: LucideIcon; mark: Mark } {
  const words = action.replace(/_/g, ' ')
  const mark: Mark = /delete|remove|archive/.test(action) ? 'remove' : /create|add|submit/.test(action) ? 'add' : /approve|publish/.test(action) ? 'approve' : /reject|decline/.test(action) ? 'decline' : 'edit'
  return { named: words, unnamed: words, icon: Settings, mark }
}

export type ActivityItem = { id: string; action: string; actor: string; target?: string | null; createdAt: string; href?: string }

/** "1 Dec at 20:27", or "Today at 20:27". */
function stamp(value: string) {
  const date = new Date(value)
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(date)
  const today = new Date()
  const yesterday = new Date(today.getTime() - 86_400_000)
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
  const day = sameDay(date, today) ? 'Today' : sameDay(date, yesterday) ? 'Yesterday' : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date)
  return <><strong>{day}</strong> at {time}</>
}

const initials = (name: string) => name.includes('@') ? name.charAt(0).toUpperCase() : name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('')

/** Recent admin and member activity, as sentences. */
export function ActivityFeed({ items, empty = 'No recent activity.' }: { items: ActivityItem[]; empty?: string }) {
  if (!items.length) return <p className="chart-empty">{empty}</p>
  return <ol className="activity-feed">{items.map((item) => {
    const kind = ACTIONS[item.action] ?? guess(item.action)
    const Icon = kind.icon
    const Mark = MARKS[kind.mark].icon
    const target = !SELF.has(item.action) && item.target ? item.target : null
    const sentence: ReactNode = target
      ? <>{item.actor} {kind.named} <strong>{target}</strong></>
      : <>{item.actor} {kind.unnamed}</>
    return <li key={item.id}>
      <span className="activity-icon" aria-hidden="true"><Icon size={18} /><span className={`activity-mark is-${kind.mark}`}><Mark size={11} strokeWidth={3} /></span></span>
      <div className="activity-body">
        <p className="activity-meta"><time dateTime={item.createdAt}>{stamp(item.createdAt)}</time><span className="activity-avatar" aria-hidden="true" title={item.actor}>{initials(item.actor)}</span><span className="sr-only">{MARKS[kind.mark].label}</span></p>
        <p className="activity-text">{sentence}</p>
      </div>
      {item.href && <Link className="activity-open" to={item.href} aria-label={`Open: ${item.target ?? item.action}`}><ArrowUpRight size={16} aria-hidden="true" /></Link>}
    </li>
  })}</ol>
}
