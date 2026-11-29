import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Link } from 'react-router-dom'
import { Ban, Pencil, RotateCcw } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { firstNameField, lastNameField, optionalPhoneField } from '../auth/formSchemas'
import { useConfirmation } from '../components/Confirmation'
import { canSeeAdminLink } from '../auth/navigationAccess'
import type { Member, MemberPage } from './types'
import '../pages/AdminGroups.css'
import '../pages/AdminContent.css'

type AdminMember = Member & { status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'; lastLogin: string | null }
type AdminPage = Omit<MemberPage, 'data'> & { data: AdminMember[] }
type Overview = {
  total: number
  active: number
  inactive: number
  suspended: number
  gender: { gender: string; _count: { _all: number } }[]
  ageBands: { ageBand: string; _count: { _all: number } }[]
}

function useMemberData<T>(path: string) {
  const { user, loading, request } = useAuth()
  const userId = user?.id
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(true)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (loading || !userId) return
    let active = true
    // Hide the previous query while loading a different page or filter.
    // oxlint-disable-next-line react/set-state-in-effect
    setPending(true)
    setData(null)
    setError(null)
    request<T>(path, 'GET').then((value) => { if (active) setData(value) })
      .catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load members.') })
      .finally(() => { if (active) setPending(false) })
    return () => { active = false }
  }, [loading, userId, request, path, attempt])
  return { data, error, pending, loading, user, retry: () => setAttempt((value) => value + 1) }
}

function LoadState({ state }: { state: ReturnType<typeof useMemberData<unknown>> }) {
  if (state.loading) return <p role="status">Checking your session…</p>
  if (!state.user) return null
  if (state.pending) return <p role="status">Loading member data…</p>
  if (state.error) return <p role="alert">{state.error} <button className="admin-outline-button" type="button" onClick={state.retry}>Try again</button></p>
  return null
}

function MemberRows({ members, canEdit, onChanged }: { members: AdminMember[]; canEdit: boolean; onChanged: () => void }) {
  const { request } = useAuth()
  const confirm = useConfirmation()
  const [editing, setEditing] = useState<AdminMember | null>(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState<Member['gender']>('UNSPECIFIED')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (!editing || busy) return
    const invalid = [firstNameField.safeParse(firstName), lastNameField.safeParse(lastName), optionalPhoneField.safeParse(phone)].find((result) => !result.success)
    if (invalid && !invalid.success) { setError(invalid.error.issues[0]?.message ?? 'Check the member details.'); return }
    setBusy(true); setError(null)
    try {
      await request(`members/admin/${encodeURIComponent(editing.id)}`, 'PATCH', { firstName: firstName.trim(), lastName: lastName.trim(), phone: phone.trim() || null, gender })
      setEditing(null); toast.success('Member saved.'); onChanged()
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not save this member.') } finally { setBusy(false) }
  }
  async function suspend(member: AdminMember) {
    const isSuspended = member.status !== 'SUSPENDED'
    if (busy || !await confirm({ message: `${isSuspended ? 'Suspend' : 'Restore'} ${member.name}'s account?`, confirmLabel: isSuspended ? 'Suspend account' : 'Restore account' })) return
    setBusy(true); setError(null)
    try { await request(`members/admin/${encodeURIComponent(member.id)}/suspension`, 'PATCH', { isSuspended }); toast.success(isSuspended ? 'Account suspended.' : 'Account restored.'); onChanged() }
    catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not change suspension.') } finally { setBusy(false) }
  }
  return <>
    {error && <p role="alert" className="error">{error}</p>}
    {editing && <form className="cms-editor newsletter-form admin-member-editor" onSubmit={(event) => { void save(event) }}>
      <h2>Edit {editing.name}</h2>
      <label>First name<input value={firstName} required maxLength={100} onChange={(event) => setFirstName(event.target.value)} /></label>
      <label>Last name<input value={lastName} required maxLength={100} onChange={(event) => setLastName(event.target.value)} /></label>
      <label>Phone<input value={phone} type="tel" maxLength={40} onChange={(event) => setPhone(event.target.value)} /></label>
      <label>Gender<select value={gender} onChange={(event) => setGender(event.target.value as Member['gender'])}><option value="UNSPECIFIED">Not specified</option><option value="FEMALE">Female</option><option value="MALE">Male</option></select></label>
      <div className="cms-actions"><button className="btn btn-small" disabled={busy}>Save member</button><button className="admin-outline-button" type="button" disabled={busy} onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}
    <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Member directory">
    <table className="admin-table admin-table-detailed">
      <thead><tr><th>Member</th><th>Email</th><th>Phone</th><th>Status</th><th>Last login</th>{canEdit && <th>Actions</th>}</tr></thead>
      <tbody>{members.map((member) => <tr key={member.id}>
        <th scope="row">{member.name}</th><td data-label="Email">{member.email}</td><td data-label="Phone">{member.phone ?? 'Not provided'}</td>
        <td data-label="Status">{member.status.toLowerCase()}</td><td data-label="Last login">{member.lastLogin ? new Date(member.lastLogin).toLocaleString('en-GB') : 'Not available'}</td>
        {canEdit && <td data-label="Actions"><div className="admin-group-actions"><button className="admin-group-icon" type="button" aria-label={`Edit ${member.name}`} title="Edit member" disabled={busy} onClick={() => { setEditing(member); setFirstName(member.firstName); setLastName(member.lastName); setPhone(member.phone ?? ''); setGender(member.gender); setError(null) }}><Pencil size={18} aria-hidden="true" /></button><button className="admin-group-icon" type="button" aria-label={`${member.status === 'SUSPENDED' ? 'Restore' : 'Suspend'} ${member.name}`} title={member.status === 'SUSPENDED' ? 'Restore account' : 'Suspend account'} disabled={busy} onClick={() => { void suspend(member) }}>{member.status === 'SUSPENDED' ? <RotateCcw size={18} aria-hidden="true" /> : <Ban size={18} aria-hidden="true" />}</button></div></td>}
      </tr>)}</tbody>
    </table>
    {!members.length && <p className="admin-empty">No members match these filters.</p>}
  </div></>
}

export function OverviewDemographics({ gender, ageBands }: Pick<Overview, 'gender' | 'ageBands'>) {
  return <section className="admin-panel admin-demographics-overview" aria-labelledby="community-demographics-heading">
    <div className="admin-panel-heading">
      <div><h2 id="community-demographics-heading">Community demographics</h2><p>Age counts include only members who chose to share their age band.</p></div>
    </div>
    <div className="admin-demographics-overview-grid">
      <section>
        <h3>Gender</h3>
        {gender.length ? <ul>{gender.map((item) => <li key={item.gender}><span>{item.gender.replaceAll('_', ' ')}</span><strong>{item._count._all}</strong></li>)}</ul> : <p>No gender data available.</p>}
      </section>
      <section>
        <h3>Age bands</h3>
        {ageBands.length ? <ul>{ageBands.map((item) => <li key={item.ageBand}><span>{item.ageBand.replaceAll('_', ' ')}</span><strong>{item._count._all}</strong></li>)}</ul> : <p>No shared age bands.</p>}
      </section>
    </div>
  </section>
}

export function LiveAdminOverview() {
  const state = useMemberData<Overview>('members/admin/overview')
  const overview = state.data
  return <div className="admin-page">
    <div className="admin-page-heading"><div><p className="admin-overline">WORKSPACE</p><h1>Overview</h1><p>A view of your church community.</p></div>{canSeeAdminLink('/admin/members', state.loading ? null : state.user) && <Link to="/admin/members" className="admin-outline-button">Explore members</Link>}</div>
    <LoadState state={state} />
    {overview && <>
      <section className="admin-metrics" aria-label="Community summary">
        {([['Members', overview.total], ['Active', overview.active], ['Inactive', overview.inactive], ['Suspended', overview.suspended]] as const).map(([label, count]) => <article className="admin-metric" key={label}><span>{label}</span><strong>{count}</strong></article>)}
      </section>
      <OverviewDemographics gender={overview.gender} ageBands={overview.ageBands} />
    </>}
  </div>
}

export function LiveAdminDirectory() {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const params = new URLSearchParams({ page: String(page), pageSize: '20' })
  if (search) params.set('search', search)
  if (status) params.set('status', status)
  const state = useMemberData<AdminPage>(`members/admin?${params}`)
  return <div className="admin-page">
    <div className="admin-page-heading"><div><p className="admin-overline">COMMUNITY</p><h1>Members</h1><p>Find your church community.</p></div></div>
    <section className="admin-panel admin-members-panel">
      <form className="admin-table-tools" onSubmit={(event) => { event.preventDefault(); setPage(1); setSearch(query.trim()) }}>
        <label>Search members<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} placeholder="Name or email" /></label>
        <label>Status<select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value) }}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="SUSPENDED">Suspended</option></select></label>
        <button className="admin-outline-button" type="submit">Search</button>
      </form>
      <LoadState state={state} />
      {state.data && <><p className="admin-members-count" role="status">{state.data.total} {state.data.total === 1 ? 'member' : 'members'} found</p><MemberRows members={state.data.data} canEdit={hasAdminScope(state.user, 'member:edit') || hasAdminScope(state.user, 'member:manage')} onChanged={state.retry} />
        {state.data.totalPages > 1 && <div className="directory-pagination"><button className="admin-outline-button" type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><span>Page {state.data.page} of {state.data.totalPages}</span><button className="admin-outline-button" type="button" disabled={page >= state.data.totalPages} onClick={() => setPage((value) => value + 1)}>Next</button></div>}
      </>}
    </section>
  </div>
}
