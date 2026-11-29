import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Plus, UserMinus, UserPlus } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { useConfirmation } from '../components/Confirmation'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { FormError } from '../components/FormError'
import { useContent } from '../content/ContentContext'
import { createDepartment, departmentSchema, getEligibleLeaders } from '../departments/create'
import type { DepartmentValues } from '../departments/create'
import './AdminContent.css'
import './Newsletter.css'
import './AdminGroups.css'
import { AdminPageHeader } from '../components/AdminPageHeader'
import { Modal } from '../components/Modal'

const empty: DepartmentValues = {
  slug: '', name: '', tagline: '', description: '', leaderUserId: '', activities: '', image: '', hue: '', isPublic: false,
}
const fields = ['slug', 'name', 'tagline', 'description', 'leaderUserId', 'activities', 'image', 'hue', 'isPublic'] as const

export function AdminDepartments() {
  const { user, loading } = useAuth()
  const canCreate = hasAdminScope(user, 'departments:create')
  const canView = hasAdminScope(user, 'departments:view')
  const canEdit = hasAdminScope(user, 'departments:edit')
  const canArchive = hasAdminScope(user, 'departments:archive')
  const canManageMembers = hasAdminScope(user, 'departments:manage-members')
  const allowed = canCreate || canView || canEdit || canArchive || canManageMembers
  return <div className="admin-page">
    <AdminPageHeader eyebrow="COMMUNITY" title="Departments" description="Manage departments, their leaders and their members." />
    {loading && <p role="status">Checking your access…</p>}
    {!loading && !allowed && <p className="newsletter-feedback">A department management permission is required.</p>}
    {!loading && allowed && user && <DepartmentManager key={user.id} canCreate={canCreate} canView={canView} canEdit={canEdit} canArchive={canArchive} canManageMembers={canManageMembers} />}
  </div>
}

type Department = { id: string; slug: string; name: string; tagline: string; description: string; leaderName: string; leaderMemberId: string | null; activities: string[]; image: string | null; hue: string | null; isPublic: boolean; archived: boolean }
type DepartmentMember = { id: string; firstName: string; lastName: string }

function DepartmentManager({ canCreate, canView, canEdit, canArchive, canManageMembers }: { canCreate: boolean; canView: boolean; canEdit: boolean; canArchive: boolean; canManageMembers: boolean }) {
  const { request } = useAuth()
  const { retryDirectory } = useContent()
  const confirm = useConfirmation()
  const [departments, setDepartments] = useState<Department[] | null>(null)
  const [archived, setArchived] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [selected, setSelected] = useState<Department | null>(null)
  useEffect(() => {
    let active = true
    request<Department[]>(archived ? 'departments?archived=true' : 'departments').then((items) => { if (active) { setDepartments(items); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load departments.') })
    return () => { active = false }
  }, [request, archived, attempt])
  async function toggleArchive(item: Department) {
    if (busy || !await confirm({ message: `${item.archived ? 'Restore' : 'Archive'} ${item.name}?`, confirmLabel: item.archived ? 'Restore department' : 'Archive department' })) return
    setBusy(true); setError(null)
    try { await request(`departments/${encodeURIComponent(item.id)}/${item.archived ? 'restore' : 'archive'}`, 'PUT'); toast.success(item.archived ? 'Department restored.' : 'Department archived.'); setAttempt((n) => n + 1); setSelected(null); retryDirectory('departments') }
    catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not update the department.') } finally { setBusy(false) }
  }
  return <div className="admin-groups">
    <div className="admin-toolbar">
      {canView ? <label className="admin-switch"><input type="checkbox" checked={archived} onChange={(event) => { setArchived(event.target.checked); setDepartments(null); setSelected(null); setEditing(null) }} /> Show archived departments</label> : <span />}
      <Link className="admin-outline-button" to="/departments">View public directory</Link>
      {canCreate && <button className="btn btn-small" type="button" onClick={() => setCreating(true)}><Plus size={16} aria-hidden="true" />Create department</button>}
    </div>
    {creating && <Modal open size="large" title="Create department" description="Departments can be shown in the public directory or kept internal." onClose={() => setCreating(false)}><DepartmentForm onCreated={() => { setCreating(false); setAttempt((n) => n + 1) }} /></Modal>}
    {error && <p role="alert">{error} <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></p>}
    {!departments && !error && <p role="status">Loading departments…</p>}
    {departments?.length === 0 && <div className="admin-empty-state"><h2>{archived ? 'No archived departments' : 'No departments yet'}</h2><p>{archived ? 'Archived departments will appear here.' : 'Create a department to organise teams and their members.'}</p></div>}
    {departments && <div className="cms-list">{departments.map((item) => <article className="cms-row" key={item.id}><div className="cms-row-main"><h2>{item.name}{!item.isPublic && <span className="admin-status">Internal</span>}{item.archived && <span className="admin-status">Archived</span>}</h2><p>{item.tagline}</p></div><div className="cms-actions">
      {canManageMembers && !item.archived && <button className="admin-outline-button" type="button" onClick={() => setSelected(item)}>Manage members</button>}
      {canEdit && !item.archived && <button className="admin-outline-button" type="button" onClick={() => setEditing(item)}>Edit</button>}
      {canArchive && <button className="admin-outline-button" type="button" disabled={busy} onClick={() => { void toggleArchive(item) }}>{item.archived ? 'Restore' : 'Archive'}</button>}
    </div></article>)}</div>}
    {editing && <Modal open size="large" title={`Edit ${editing.name}`} onClose={() => setEditing(null)}><DepartmentEditor key={editing.id} department={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setAttempt((n) => n + 1); retryDirectory('departments') }} /></Modal>}
    {selected && <Modal open size="large" title={`Members of ${selected.name}`} description="Search for active members to add them, or remove existing members." onClose={() => setSelected(null)}><DepartmentMembers key={selected.id} department={selected} /></Modal>}
  </div>
}

function DepartmentEditor({ department, onClose, onSaved }: { department: Department; onClose: () => void; onSaved: () => void }) {
  const { request } = useAuth()
  const [values, setValues] = useState({ slug: department.slug, name: department.name, tagline: department.tagline, description: department.description, leaderName: department.leaderName, activities: department.activities.join('\n'), image: department.image ?? '', hue: department.hue ?? '', isPublic: department.isPublic })
  const [members, setMembers] = useState<DepartmentMember[] | null>(null)
  const [leader, setLeader] = useState('keep')
  const [membersError, setMembersError] = useState<string | null>(null)
  const [membersAttempt, setMembersAttempt] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let active = true
    request<{ members: DepartmentMember[] }>(`departments/${encodeURIComponent(department.id)}`).then((data) => { if (active) { setMembers(data.members); setMembersError(null) } })
      .catch((failure: unknown) => { if (active) setMembersError(failure instanceof Error ? failure.message : 'Could not load department members.') })
    return () => { active = false }
  }, [department.id, request, membersAttempt])
  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (busy) return
    const parsed = departmentSchema.omit({ leaderUserId: true }).safeParse(values)
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check the department details.'); return }
    if (!values.leaderName.trim() || values.leaderName.length > 200) { setError('Enter a leader name of at most 200 characters.'); return }
    setBusy(true); setError(null)
    try {
      await request(`departments/${encodeURIComponent(department.id)}`, 'PATCH', { ...parsed.data, leaderName: values.leaderName.trim(), ...(leader !== 'keep' ? { leaderMemberId: leader === 'unlink' ? null : leader } : {}), activities: parsed.data.activities.split('\n').map((line) => line.trim()).filter(Boolean), image: parsed.data.image || null, hue: parsed.data.hue || null })
      toast.success('Department saved.')
      onSaved()
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not save the department.') } finally { setBusy(false) }
  }
  return <form className="cms-editor newsletter-form admin-modal-form" onSubmit={(event) => { void save(event) }}>
    {(['name', 'slug', 'tagline', 'leaderName', 'image', 'hue'] as const).map((field) => <label key={field}>{({ name: 'Name', slug: 'Slug', tagline: 'Tagline', leaderName: 'Leader name', image: 'Image URL', hue: 'Hue' })[field]}<input value={values[field]} required={['name', 'slug', 'tagline', 'leaderName'].includes(field)} onChange={(event) => setValues({ ...values, [field]: event.target.value })} /></label>)}
    <label>Linked leader<select value={leader} onChange={(event) => setLeader(event.target.value)}><option value="keep">Keep current leader</option><option value="unlink">Use leader name only</option>{members?.map((member) => <option key={member.id} value={member.id}>{member.firstName} {member.lastName}</option>)}</select></label>
    {!members && !membersError && <p role="status">Loading department members…</p>}
    {membersError && <p role="alert">{membersError} <button type="button" onClick={() => { setMembersError(null); setMembersAttempt((n) => n + 1) }}>Try again</button></p>}
    <label>Description<textarea required value={values.description} onChange={(event) => setValues({ ...values, description: event.target.value })} /></label>
    <label>Activities (one per line)<textarea value={values.activities} onChange={(event) => setValues({ ...values, activities: event.target.value })} /></label>
    <label className="cms-checkbox"><input type="checkbox" checked={values.isPublic} onChange={(event) => setValues({ ...values, isPublic: event.target.checked })} /> Show in the public directory</label>
    {error && <p role="alert" className="error">{error}</p>}
    <div className="cms-actions"><button className="btn btn-small" disabled={busy}>Save department</button><button className="admin-outline-button" type="button" disabled={busy} onClick={onClose}>Cancel</button></div>
  </form>
}

function DepartmentMembers({ department }: { department: Department }) {
  const { request } = useAuth()
  const confirm = useConfirmation()
  const [members, setMembers] = useState<DepartmentMember[] | null>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<{ id: string; name: string }[] | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [search, setSearch] = useState<string | null>(null)
  const [searchAttempt, setSearchAttempt] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    request<{ members: DepartmentMember[] }>(`departments/${encodeURIComponent(department.id)}`).then((data) => { if (active) { setMembers(data.members); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load members.') })
    return () => { active = false }
  }, [request, department.id, attempt])
  useEffect(() => {
    if (search === null) return
    let active = true
    request<{ data: { id: string; name: string }[]; totalPages: number }>(`members?${new URLSearchParams({ search, page: String(page), pageSize: '20' })}`)
      .then((data) => { if (active) { setResults(data.data); setTotalPages(data.totalPages); setSearchError(null) } })
      .catch((failure: unknown) => { if (active) setSearchError(failure instanceof Error ? failure.message : 'Could not search members.') })
    return () => { active = false }
  }, [request, search, page, searchAttempt])
  async function change(memberId: string, adding: boolean, name: string) {
    if (busy || (!adding && !await confirm({ message: `Remove ${name} from ${department.name}?`, confirmLabel: 'Remove member' }))) return
    setBusy(true); setError(null)
    try { await request(`departments/${encodeURIComponent(department.id)}/members/${encodeURIComponent(memberId)}`, adding ? 'PUT' : 'DELETE'); toast.success(adding ? 'Member added.' : 'Member removed.'); setAttempt((n) => n + 1) }
    catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not update membership.') } finally { setBusy(false) }
  }
  return <div className="admin-group-members">
    {error && <p role="alert">{error} <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Reload members</button></p>}
    {!members && !error ? <p role="status">Loading members…</p> : members?.length === 0 ? <p>No members yet.</p> : members && <table className="admin-group-table" aria-label="Department members"><thead><tr><th scope="col">Member</th><th scope="col">Actions</th></tr></thead><tbody>{members.map((member) => <tr key={member.id}><th scope="row">{member.firstName} {member.lastName}</th><td><button className="admin-group-icon" disabled={busy} type="button" aria-label={`Remove ${member.firstName} ${member.lastName}`} title="Remove member" onClick={() => { void change(member.id, false, `${member.firstName} ${member.lastName}`) }}><UserMinus size={18} aria-hidden="true" /></button></td></tr>)}</tbody></table>}
    <form className="admin-group-search" onSubmit={(event) => { event.preventDefault(); setResults(null); setSearchError(null); setPage(1); setSearch(query.trim()); setSearchAttempt((n) => n + 1) }}><label>Search active members<input type="search" maxLength={100} value={query} onChange={(event) => setQuery(event.target.value)} /></label><button className="admin-outline-button">Search</button></form>
    {searchError && <p role="alert">{searchError} <button type="button" onClick={() => { setSearchError(null); setSearchAttempt((n) => n + 1) }}>Try again</button></p>}
    {search !== null && !results && !searchError && <p role="status">Searching…</p>}
    {results && (results.length ? <table className="admin-group-table" aria-label="Member search results"><thead><tr><th scope="col">Member</th><th scope="col">Actions</th></tr></thead><tbody>{results.map((member) => { const isMember = Boolean(members?.some((item) => item.id === member.id)); return <tr key={member.id}><th scope="row">{member.name}</th><td><button className="admin-group-icon" type="button" aria-label={isMember ? `${member.name} is already a member` : `Add ${member.name}`} title={isMember ? 'Already a member' : 'Add member'} disabled={busy || isMember} onClick={() => { void change(member.id, true, member.name) }}><UserPlus size={18} aria-hidden="true" /></button></td></tr> })}</tbody></table> : <p>No members found.</p>)}
    {results && totalPages > 1 && <div className="cms-actions"><button className="admin-outline-button" type="button" disabled={page <= 1} onClick={() => { setResults(null); setPage((n) => n - 1) }}>Previous</button><span>Page {page} of {totalPages}</span><button className="admin-outline-button" type="button" disabled={page >= totalPages} onClick={() => { setResults(null); setPage((n) => n + 1) }}>Next</button></div>}
  </div>
}

function DepartmentForm({ onCreated }: { onCreated: () => void }) {
  const { retryDirectory } = useContent()
  const { register, handleSubmit, reset, setError: setFieldError, formState: { errors } } = useForm<DepartmentValues>({
    resolver: zodResolver(departmentSchema), defaultValues: empty,
  })
  const [busy, setBusy] = useState(false)
  const [showDirectoryLink, setShowDirectoryLink] = useState(false)
  const [leaders, setLeaders] = useState<Awaited<ReturnType<typeof getEligibleLeaders>> | null>(null)
  const [leadersError, setLeadersError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getEligibleLeaders().then((result) => {
      if (active) setLeaders(result)
    }).catch((failure: unknown) => {
      if (active) setLeadersError(failure instanceof Error ? failure.message : 'Could not load department leaders. Please try again.')
    })
    return () => { active = false }
  }, [attempt])

  async function submit(values: DepartmentValues) {
    if (busy || !leaders?.some((leader) => leader.id === values.leaderUserId)) return
    setBusy(true)
    setShowDirectoryLink(false)
    try {
      await createDepartment(values)
      onCreated()
      setShowDirectoryLink(values.isPublic)
      toast.success(values.isPublic ? 'Department created and visible in the public directory.' : 'Department created. It is not visible in the public directory.')
      reset(empty)
      if (values.isPublic) retryDirectory('departments')
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError)
      toast.error(formErrorMessage(failure, 'Could not create the department.', fields))
    } finally {
      setBusy(false)
    }
  }

  return <>
      {showDirectoryLink && <p className="newsletter-feedback"><Link className="link" to="/departments">View public directory</Link></p>}
      <form className="cms-editor newsletter-form admin-modal-form" onSubmit={handleSubmit(submit)} noValidate>
        <label>Name<input {...register('name')} required maxLength={200} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'department-name-error' : undefined} /><FormError id="department-name-error" message={errors.name?.message} /></label>
        <label>Slug<input {...register('slug')} required maxLength={100} aria-invalid={Boolean(errors.slug)} aria-describedby={errors.slug ? 'department-slug-hint department-slug-error' : 'department-slug-hint'} /><span className="small" id="department-slug-hint">Used in the public URL; lowercase letters, numbers and hyphens only.</span><FormError id="department-slug-error" message={errors.slug?.message} /></label>
        <label>Tagline<input {...register('tagline')} required maxLength={500} aria-invalid={Boolean(errors.tagline)} aria-describedby={errors.tagline ? 'department-tagline-error' : undefined} /><FormError id="department-tagline-error" message={errors.tagline?.message} /></label>
        <label>Description<textarea {...register('description')} required maxLength={5000} rows={4} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'department-description-error' : undefined} /><FormError id="department-description-error" message={errors.description?.message} /></label>
        <label>Department leader<select {...register('leaderUserId')} required disabled={!leaders?.length || busy} aria-invalid={Boolean(errors.leaderUserId)} aria-describedby={errors.leaderUserId ? 'department-leader-error' : undefined}>
          <option value="">Select an administrator</option>
          {leaders?.map((leader) => <option key={leader.id} value={leader.id}>{leader.name}</option>)}
        </select><FormError id="department-leader-error" message={errors.leaderUserId?.message} /></label>
        {!leaders && !leadersError && <p role="status">Loading administrators…</p>}
        {leadersError && <div><p className="error" role="alert">{leadersError}</p><button className="newsletter-text-button" type="button" onClick={() => { setLeadersError(null); setAttempt((value) => value + 1) }}>Try again</button></div>}
        {leaders?.length === 0 && <p role="status">No eligible administrators are available. An active administrator is needed to lead a department.</p>}
        <label>Activities (optional)<textarea {...register('activities')} rows={4} aria-invalid={Boolean(errors.activities)} aria-describedby={errors.activities ? 'department-activities-hint department-activities-error' : 'department-activities-hint'} /><span className="small" id="department-activities-hint">Enter one activity per line.</span><FormError id="department-activities-error" message={errors.activities?.message} /></label>
        <label>Image URL (optional)<input {...register('image')} type="url" maxLength={2048} aria-invalid={Boolean(errors.image)} aria-describedby={errors.image ? 'department-image-error' : undefined} /><FormError id="department-image-error" message={errors.image?.message} /></label>
        <label>Hue (optional)<input {...register('hue')} maxLength={20} aria-invalid={Boolean(errors.hue)} aria-describedby={errors.hue ? 'department-hue-error' : undefined} /><FormError id="department-hue-error" message={errors.hue?.message} /></label>
        <label className="cms-checkbox"><input type="checkbox" {...register('isPublic')} aria-invalid={Boolean(errors.isPublic)} aria-describedby={errors.isPublic ? 'department-public-error' : undefined} /> Show in the public directory</label>
        <FormError id="department-public-error" message={errors.isPublic?.message} />
        <button className="btn btn-small" type="submit" disabled={busy || !leaders?.length}>{busy ? 'Creating…' : 'Create department'}</button>
      </form>
  </>
}
