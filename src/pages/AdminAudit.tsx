import { useEffect, useState } from 'react'
import { Loading } from '../components/Loading'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import './AdminDashboard.css'
import { AdminPageHeader } from '../components/AdminPageHeader'

type AuditEvent = { id: string; action: string; userId: string; createdAt: string }
const limit = 50
export function AdminAudit() {
  const { user, loading, request } = useAuth()
  const allowed = hasAdminScope(user, 'audit:read')
  const [offset, setOffset] = useState(0)
  const [events, setEvents] = useState<AuditEvent[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!allowed) return
    let active = true
    request<AuditEvent[]>(`audit?limit=${limit}&offset=${offset}`).then((data) => { if (active) { setEvents(data); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load audit events.') })
    return () => { active = false }
  }, [allowed, request, offset, attempt])
  return <div className="admin-page"><AdminPageHeader eyebrow="ADMINISTRATION" title="Audit log" description="Review administrative and account events." />
    {loading ? <Loading>Checking your access…</Loading> : !allowed ? <p role="alert">The audit:read permission is required.</p> : <>
      {error && <p role="alert">{error} <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></p>}
      {!events && !error && <Loading>Loading audit events…</Loading>}
      {events && <><div className="admin-table-scroll" role="region" aria-label="Audit events" tabIndex={0}><table className="admin-table"><thead><tr><th scope="col">Date</th><th scope="col">Action</th><th scope="col">User ID</th></tr></thead><tbody>{events.map((event) => <tr key={event.id}><td>{new Date(event.createdAt).toLocaleString('en-GB')}</td><th scope="row">{event.action}</th><td>{event.userId}</td></tr>)}</tbody></table></div>
        {!events.length && <p>No audit events on this page.</p>}
        <div className="cms-actions"><button className="admin-outline-button" type="button" disabled={offset === 0} onClick={() => { setEvents(null); setOffset((n) => Math.max(0, n - limit)) }}>Previous</button><button className="admin-outline-button" type="button" disabled={events.length < limit} onClick={() => { setEvents(null); setOffset((n) => n + limit) }}>Next</button></div></>}
    </>}
  </div>
}
