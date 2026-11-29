import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Check, Plus, UserMinus, UserPlus, X } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { useContent } from '../content/ContentContext'
import { useConfirmation } from '../components/Confirmation'
import { FormError } from '../components/FormError'
import { addGroupMember, archiveGroup, groupFormSchema, listGroupMembers, listGroupRequests, listGroups, removeGroupMember, resolveGroupRequest, saveGroup, searchMembers } from '../groups/api'
import type { Group, GroupPerson, GroupValues } from '../groups/api'
import './AdminContent.css'
import './Newsletter.css'
import './AdminGroups.css'
import { AdminPageHeader } from '../components/AdminPageHeader'
import { Modal } from '../components/Modal'

const empty: GroupValues = { name: '', tagline: '', description: '', leader: '', activities: '', image: '', audience: '', hue: '', access: 'open' }
const fields = ['name', 'tagline', 'description', 'leader', 'activities', 'image', 'audience', 'hue', 'access'] as const
const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.'

export function AdminGroups() {
  const { user, loading } = useAuth()
  const canWrite = hasAdminScope(user, 'groups:write')
  const canReadMembers = hasAdminScope(user, 'groups:members:read')
  const canWriteMembers = hasAdminScope(user, 'groups:members:write')
  const allowed = canWrite || canReadMembers || canWriteMembers
  return <div className="admin-page">
    <AdminPageHeader eyebrow="COMMUNITY" title="Groups" description="Manage the groups in the church directory and their members." />
    {loading && <p role="status">Checking your access…</p>}
    {!loading && !allowed && <p className="newsletter-feedback">An administrator account with a group management permission is required.</p>}
    {!loading && allowed && user && <GroupManager key={user.id} canWrite={canWrite} canReadMembers={canReadMembers} canWriteMembers={canWriteMembers} />}
  </div>
}

function GroupManager({ canWrite, canReadMembers, canWriteMembers }: { canWrite: boolean; canReadMembers: boolean; canWriteMembers: boolean }) {
  const confirm = useConfirmation()
  const { retryDirectory } = useContent()
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<Group | 'new' | null>(null)
  const [selected, setSelected] = useState<Group | null>(null)

  useEffect(() => {
    let active = true
    listGroups().then((items) => { if (active) { setGroups(items); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(message(failure)) })
    return () => { active = false }
  }, [attempt])

  async function archive(group: Group) {
    if (busy || !await confirm({ message: `Archive “${group.name}”? It will no longer appear in the directory.`, confirmLabel: 'Archive group' })) return
    setBusy(true)
    setError(null)
    try {
      await archiveGroup(group.id)
      setGroups((previous) => previous?.filter((item) => item.id !== group.id) ?? null)
      if (selected?.id === group.id) setSelected(null)
      if (editing !== 'new' && editing?.id === group.id) setEditing(null)
      toast.success('Group archived.')
      retryDirectory('groups')
    } catch (failure) { toast.error(message(failure)) } finally { setBusy(false) }
  }

  return <div className="admin-groups">
    <div className="admin-toolbar">
      <p className="admin-toolbar-count">{groups ? `${groups.length} group${groups.length === 1 ? '' : 's'}` : ''}</p>
      <Link className="admin-outline-button" to="/groups">View public directory</Link>
      {canWrite && <button className="btn btn-small" type="button" disabled={busy} onClick={() => setEditing('new')}><Plus size={16} aria-hidden="true" />Create group</button>}
    </div>
    {error && <div role="alert"><p className="error">{error}</p><button className="newsletter-text-button" type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Reload groups</button></div>}
    {editing && <Modal open size="large" title={editing === 'new' ? 'Create group' : `Edit ${editing.name}`} description="These details appear in the church groups directory." onClose={() => setEditing(null)}><GroupEditor key={editing === 'new' ? 'new' : editing.id} group={editing === 'new' ? null : editing} onCancel={() => setEditing(null)} onSaved={(saved) => {
      setGroups((previous) => [...(previous ?? []).filter((item) => item.id !== saved.id), saved].sort((a, b) => a.name.localeCompare(b.name)))
      if (selected?.id === saved.id) setSelected(saved)
      setEditing(null)
      toast.success('Group saved.')
      retryDirectory('groups')
    }} /></Modal>}
    {!groups && !error && <p role="status">Loading groups…</p>}
    {groups?.length === 0 && <div className="admin-empty-state"><h2>No groups yet</h2><p>Groups you create appear in the public church directory.</p></div>}
    {groups && groups.length > 0 && <div className="cms-list">
      {groups.map((group) => <article className="cms-row" key={group.id}>
        <div className="cms-row-main"><h2>{group.name}</h2><p>{group.tagline}</p></div>
        <div className="cms-actions">
          {(canReadMembers || canWriteMembers) && <button className="admin-outline-button" type="button" disabled={busy} onClick={() => setSelected(group)}>Manage members</button>}
          {canWrite && <><button className="admin-outline-button" type="button" disabled={busy} onClick={() => setEditing(group)}>Edit</button><button className="admin-outline-button" type="button" disabled={busy} onClick={() => { void archive(group) }}>Archive</button></>}
        </div>
      </article>)}
    </div>}
    {selected && <Modal open size="large" title={`Members of ${selected.name}`} description="Review join requests and add or remove members." onClose={() => setSelected(null)}><GroupMembers key={selected.id} group={selected} canRead={canReadMembers} canWrite={canWriteMembers} /></Modal>}
  </div>
}

function GroupEditor({ group, onCancel, onSaved }: { group: Group | null; onCancel: () => void; onSaved: (group: Group) => void }) {
  const defaults: GroupValues = group ? { name: group.name, tagline: group.tagline, description: group.description, leader: group.leader, activities: group.activities, image: group.image ?? '', audience: group.audience ?? '', hue: group.hue ?? '', access: group.access } : empty
  const { register, handleSubmit, setError: setFieldError, formState: { errors } } = useForm<GroupValues>({ resolver: zodResolver(groupFormSchema(group)), defaultValues: defaults })
  const [busy, setBusy] = useState(false)
  async function submit(values: GroupValues) {
    if (busy) return
    setBusy(true)
    try { onSaved(await saveGroup(values, group ?? undefined)) } catch (failure) {
      applyServerErrors(failure, fields, setFieldError)
      toast.error(formErrorMessage(failure, 'The group could not be saved.', fields))
    } finally { setBusy(false) }
  }
  return <form className="cms-editor newsletter-form admin-modal-form" onSubmit={handleSubmit(submit)} noValidate>
    <label>Name<input {...register('name')} maxLength={200} required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'group-name-error' : undefined} /><FormError id="group-name-error" message={errors.name?.message} /></label>
    <label>Tagline<input {...register('tagline')} maxLength={500} required aria-invalid={Boolean(errors.tagline)} aria-describedby={errors.tagline ? 'group-tagline-error' : undefined} /><FormError id="group-tagline-error" message={errors.tagline?.message} /></label>
    <label>Description<textarea {...register('description')} maxLength={10000} rows={4} required aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'group-description-error' : undefined} /><FormError id="group-description-error" message={errors.description?.message} /></label>
    <label>Leader<input {...register('leader')} maxLength={200} required aria-invalid={Boolean(errors.leader)} aria-describedby={errors.leader ? 'group-leader-error' : undefined} /><FormError id="group-leader-error" message={errors.leader?.message} /></label>
    <label>Activities<textarea {...register('activities')} maxLength={10000} rows={3} required aria-invalid={Boolean(errors.activities)} aria-describedby={errors.activities ? 'group-activities-hint group-activities-error' : 'group-activities-hint'} /><span className="small" id="group-activities-hint">Enter one activity per line.</span><FormError id="group-activities-error" message={errors.activities?.message} /></label>
    <label>Who is it for? (optional)<input {...register('audience')} maxLength={500} aria-invalid={Boolean(errors.audience)} aria-describedby={errors.audience ? 'group-audience-error' : undefined} /><FormError id="group-audience-error" message={errors.audience?.message} /></label>
    <label>Image URL (optional)<input {...register('image')} type="url" maxLength={2048} aria-invalid={Boolean(errors.image)} aria-describedby={errors.image ? 'group-image-error' : undefined} /><FormError id="group-image-error" message={errors.image?.message} /></label>
    <label>Hue (optional)<input {...register('hue')} maxLength={20} aria-invalid={Boolean(errors.hue)} aria-describedby={errors.hue ? 'group-hue-error' : undefined} /><FormError id="group-hue-error" message={errors.hue?.message} /></label>
    <label>Membership<select {...register('access')} aria-invalid={Boolean(errors.access)} aria-describedby={errors.access ? 'group-access-error' : undefined}>{group?.access === '' && <option value="">Contact the church</option>}<option value="open">Open to join</option><option value="closed">Requires approval</option><option value="information-only">Information only</option></select><FormError id="group-access-error" message={errors.access?.message} /></label>
    <div className="cms-actions"><button className="btn btn-small" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save group'}</button><button className="admin-outline-button" type="button" disabled={busy} onClick={onCancel}>Cancel</button></div>
  </form>
}

function GroupMembers({ group, canRead, canWrite }: { group: Group; canRead: boolean; canWrite: boolean }) {
  const confirm = useConfirmation()
  const [members, setMembers] = useState<GroupPerson[] | null>(null)
  const [requests, setRequests] = useState<GroupPerson[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<string | null>(null)
  const [searchAttempt, setSearchAttempt] = useState(0)
  const [page, setPage] = useState(1)
  const [results, setResults] = useState<Awaited<ReturnType<typeof searchMembers>> | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([canRead ? listGroupMembers(group.id) : Promise.resolve(null), canWrite ? listGroupRequests(group.id) : Promise.resolve(null)])
      .then(([loadedMembers, loadedRequests]) => { if (active) { setMembers(loadedMembers); setRequests(loadedRequests); setLoadError(null) } })
      .catch((failure: unknown) => { if (active) setLoadError(message(failure)) })
    return () => { active = false }
  }, [group.id, canRead, canWrite, attempt])
  useEffect(() => {
    if (search === null) return
    let active = true
    searchMembers(search, page).then((data) => { if (active) { setResults(data); setSearchError(null) } })
      .catch((failure: unknown) => { if (active) setSearchError(message(failure)) })
    return () => { active = false }
  }, [search, page, searchAttempt])

  async function change(action: () => Promise<null>, question?: string) {
    if (busy || (question && !await confirm({ message: question, confirmLabel: 'Continue' }))) return
    setBusy(true)
    try { await action(); toast.success('Group membership updated.'); setAttempt((n) => n + 1) } catch (failure) { toast.error(message(failure)) } finally { setBusy(false) }
  }
  const name = (person: GroupPerson) => `${person.member.firstName} ${person.member.lastName}`

  return <div className="admin-group-members">
    {loadError && <p role="alert">{loadError} <button className="newsletter-text-button" type="button" onClick={() => { setLoadError(null); setAttempt((n) => n + 1) }}>Try again</button></p>}
    {canRead && <section><h3>Current members</h3>{!members && !loadError ? <p role="status">Loading members…</p> : members?.length === 0 ? <p>No members yet.</p> : members && <table className="admin-group-table" aria-label="Current members">
      <thead><tr><th scope="col">Member</th>{canWrite && <th scope="col">Actions</th>}</tr></thead>
      <tbody>{members.map((person) => <tr key={person.member.id}><th scope="row">{name(person)}</th>{canWrite && <td><button className="admin-group-icon" type="button" aria-label={`Remove ${name(person)}`} title="Remove member" disabled={busy} onClick={() => { void change(() => removeGroupMember(group.id, person.member.id), `Remove ${name(person)} from ${group.name}?`) }}><UserMinus size={18} aria-hidden="true" /></button></td>}</tr>)}</tbody>
    </table>}</section>}
    {canWrite && <><section><h3>Join requests</h3>{!requests && !loadError ? <p role="status">Loading requests…</p> : requests?.length === 0 ? <p>No pending requests.</p> : requests && <table className="admin-group-table" aria-label="Join requests">
      <thead><tr><th scope="col">Member</th><th scope="col">Actions</th></tr></thead>
      <tbody>{requests.map((person) => <tr key={person.member.id}><th scope="row">{name(person)}</th><td><div className="admin-group-actions"><button className="admin-group-icon" type="button" aria-label={`Approve ${name(person)}`} title="Approve request" disabled={busy} onClick={() => { void change(() => resolveGroupRequest(group.id, person.member.id, true)) }}><Check size={18} aria-hidden="true" /></button><button className="admin-group-icon" type="button" aria-label={`Reject ${name(person)}`} title="Reject request" disabled={busy} onClick={() => { void change(() => resolveGroupRequest(group.id, person.member.id, false), `Reject ${name(person)}’s request?`) }}><X size={18} aria-hidden="true" /></button></div></td></tr>)}</tbody>
    </table>}</section>
      {group.access !== 'information-only' && <section><h3>Add a member</h3>
        <form className="admin-group-search" onSubmit={(event) => { event.preventDefault(); setResults(null); setSearchError(null); setPage(1); setSearch(query.trim()); setSearchAttempt((n) => n + 1) }}>
          <label>Search active members<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} /></label><button className="admin-outline-button" type="submit">Search</button>
        </form>
        {search !== null && !results && !searchError && <p role="status">Searching members…</p>}
        {searchError && <p role="alert">{searchError} <button className="newsletter-text-button" type="button" onClick={() => { setSearchError(null); setSearchAttempt((n) => n + 1) }}>Try again</button></p>}
        {results && <>{results.data.length === 0 ? <p>No members found.</p> : <table className="admin-group-table" aria-label="Member search results">
          <thead><tr><th scope="col">Member</th><th scope="col">Actions</th></tr></thead>
          <tbody>{results.data.map((person) => { const isMember = Boolean(members?.some((entry) => entry.member.id === person.id)); return <tr key={person.id}><th scope="row">{person.name}</th><td><button className="admin-group-icon" type="button" aria-label={isMember ? `${person.name} is already a member` : `Add ${person.name}`} title={isMember ? 'Already a member' : 'Add member'} disabled={busy || isMember} onClick={() => { void change(() => addGroupMember(group.id, person.id)) }}><UserPlus size={18} aria-hidden="true" /></button></td></tr> })}</tbody>
        </table>}
          {results.totalPages > 1 && <div className="cms-actions"><button className="admin-outline-button" type="button" disabled={page <= 1} onClick={() => { setResults(null); setPage((n) => n - 1) }}>Previous</button><span>Page {results.page} of {results.totalPages}</span><button className="admin-outline-button" type="button" disabled={page >= results.totalPages} onClick={() => { setResults(null); setPage((n) => n + 1) }}>Next</button></div>}
        </>}
      </section>}
    </>}
  </div>
}
