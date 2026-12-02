import { useEffect, useState } from 'react'
import { Loading } from '../components/Loading'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import './AdminDashboard.css'
import { AdminPageHeader } from '../components/AdminPageHeader'
import { Pagination } from '../components/Pagination'
import { PAGE_SIZE } from '../components/pageSize'

type AuditEvent = { id: string; action: string; actor?: string; targetLabel?: string | null; targetId?: string | null; createdAt: string }
type ActionCount = { action: string; count: number }
const limit = PAGE_SIZE

/** Plain-English names for recorded actions. Anything not listed is shown tidied up. */
const ACTION_LABELS: Record<string, string> = {
  login: 'Signed in',
  logout: 'Signed out',
  password_change: 'Changed their password',
  password_reset: 'Reset their password',
  access_profile_create: 'Created an access profile',
  access_profile_update: 'Updated an access profile',
  access_profile_delete: 'Deleted an access profile',
  access_role_assign: 'Changed someone’s access',
  member_profile_update: 'Updated their profile',
  member_admin_update: 'Updated a member',
  member_suspension_update: 'Suspended or restored a member',
  member_delete: 'Deleted a member',
  member_self_delete: 'Deleted their own account',
  group_create: 'Created a group',
  group_update: 'Updated a group',
  group_archive: 'Archived a group',
  group_delete: 'Deleted a group',
  group_join: 'Joined a group',
  group_leave: 'Left a group',
  group_member_add: 'Added a group member',
  group_member_remove: 'Removed a group member',
  group_request_approve: 'Approved a group request',
  group_request_reject: 'Declined a group request',
  group_post_delete: 'Deleted a group post',
  department_create: 'Created a department',
  department_update: 'Updated a department',
  department_archive: 'Archived a department',
  department_delete: 'Deleted a department',
  department_restore: 'Restored a department',
  department_member_add: 'Added a department member',
  department_member_remove: 'Removed a department member',
  department_post_delete: 'Deleted a department post',
  fellowship_create: 'Created a house fellowship',
  fellowship_update: 'Updated a house fellowship',
  fellowship_membership_request: 'Asked to join a fellowship',
  fellowship_membership_approve: 'Approved a fellowship request',
  fellowship_membership_reject: 'Declined a fellowship request',
  fellowship_post_create: 'Posted in a fellowship',
  fellowship_reply_create: 'Replied in a fellowship',
  fellowship_post_delete: 'Deleted a fellowship post',
  manual_lesson_create: 'Added a manual lesson',
  manual_lesson_update: 'Updated a manual lesson',
  manual_lesson_delete: 'Deleted a manual lesson',
  quiz_update: 'Updated a quiz',
  newcomer_create: 'Added a new member',
  newcomer_update: 'Updated a new member',
  newcomer_invite: 'Invited a new member',
  event_create: 'Created an event',
  event_update: 'Updated an event',
  roster_save: 'Saved a rota',
  roster_delete: 'Deleted a rota',
  announcement_create: 'Created an announcement',
  announcement_update: 'Updated an announcement',
  announcement_delete: 'Deleted an announcement',
  announcement_publish: 'Published an announcement',
  feed_post_create: 'Shared a post',
  feed_post_delete: 'Deleted a post',
  feed_comment_delete: 'Deleted a comment',
  testimony_submit: 'Submitted a testimony',
  testimony_approve: 'Approved a testimony',
  testimony_reject: 'Declined a testimony',
  auth_email_settings_update: 'Changed sign-in email settings',
  newsletter_email_settings_update: 'Changed newsletter email settings',
  livestream_settings_update: 'Changed livestream settings',
  church_settings_update: 'Changed church settings',
  homepage_settings_update: 'Changed the homepage',
  bulletin_create: 'Uploaded a bulletin',
  bulletin_replace: 'Replaced a bulletin',
}

function actionLabel(action: string) {
  if (ACTION_LABELS[action]) return ACTION_LABELS[action]
  const words = action.replace(/_/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function AdminAudit() {
  const { user, loading, request } = useAuth()
  const allowed = hasAdminScope(user, 'audit:read')
  const [offset, setOffset] = useState(0)
  const [action, setAction] = useState('')
  const [actions, setActions] = useState<ActionCount[] | null>(null)
  const [events, setEvents] = useState<AuditEvent[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!allowed) return
    let active = true
    request<ActionCount[]>('audit/actions').then((data) => { if (active) setActions(data) }).catch(() => { if (active) setActions([]) })
    return () => { active = false }
  }, [allowed, request])

  useEffect(() => {
    if (!allowed) return
    let active = true
    const query = new URLSearchParams({ limit: String(limit), offset: String(offset) })
    if (action) query.set('action', action)
    request<AuditEvent[]>(`audit?${query}`).then((data) => { if (active) { setEvents(data); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load audit events.') })
    return () => { active = false }
  }, [allowed, request, offset, action, attempt])

  const options = [...(actions ?? [])].sort((a, b) => actionLabel(a.action).localeCompare(actionLabel(b.action)))

  return <div className="admin-page"><AdminPageHeader eyebrow="ADMINISTRATION" title="Audit log" description="Review administrative and account events. People are shown by first name and last initial." />
    {loading ? <Loading>Checking your access…</Loading> : !allowed ? <p role="alert">The audit:read permission is required.</p> : <>
      <div className="admin-audit-filters">
        <label>Action
          <select value={action} onChange={(event) => { setEvents(null); setOffset(0); setAction(event.target.value) }}>
            <option value="">All actions</option>
            {options.map((item) => <option key={item.action} value={item.action}>{actionLabel(item.action)} ({item.count})</option>)}
          </select>
        </label>
        {action && <button className="admin-outline-button" type="button" onClick={() => { setEvents(null); setOffset(0); setAction('') }}>Clear filter</button>}
      </div>
      {error && <p role="alert">{error} <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></p>}
      {!events && !error && <Loading>Loading audit events…</Loading>}
      {events && <><div className="admin-table-scroll" role="region" aria-label="Audit events" tabIndex={0}><table className="admin-table"><thead><tr><th scope="col">Date</th><th scope="col">Action</th><th scope="col">What</th><th scope="col">Who</th></tr></thead>
        <tbody>{events.map((event) => <tr key={event.id}>
          <td>{new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(event.createdAt))}</td>
          <th scope="row">{actionLabel(event.action)}</th>
          <td>{event.targetLabel ?? (event.targetId ? <span className="small" title={event.targetId}>ID {event.targetId.slice(0, 8)}</span> : '—')}</td>
          <td>{event.actor ?? 'Unknown'}</td>
        </tr>)}</tbody></table></div>
        {!events.length && <p>{action ? 'No events of this kind on this page.' : 'No audit events on this page.'}</p>}
        <Pagination page={offset / limit + 1} hasNext={events.length === limit} label="Audit log pages" onPage={(next) => { setEvents(null); setOffset((next - 1) * limit) }} /></>}
    </>}
  </div>
}
