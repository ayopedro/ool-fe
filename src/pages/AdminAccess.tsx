import { useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { useConfirmation } from '../components/Confirmation'
import { AccessAccountSearch } from '../components/AccessAccountSearch'
import type { AccessAccount } from '../components/AccessAccountSearch'
import { searchAccessAccounts } from '../access/api'
import './Newsletter.css'
import './AdminContent.css'
import './AdminDashboard.css'

type Scope = { id: string; name: string }
type Profile = { id: string; name: string; description: string | null; scopes: Scope[] }
type UserAccess = { id: string; role: string; isSuperAdmin: boolean; permissionProfile: { id: string; name: string } | null }

export function AdminAccess() {
  const { user, loading } = useAuth()
  const canRead = hasAdminScope(user, 'access:read')
  const canManage = hasAdminScope(user, 'access:manage')
  return <div className="newsletter-admin"><h1>Access and roles</h1><p className="newsletter-intro">Manage permission profiles and user access.</p>
    {loading ? <p role="status">Checking your access…</p> : !canRead ? <p role="alert">The access:read permission is required to view profiles and assignments.</p> : <AccessManager canManage={canManage} />}
  </div>
}

function AccessManager({ canManage }: { canManage: boolean }) {
  const { request } = useAuth()
  const confirm = useConfirmation()
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [scopes, setScopes] = useState<Scope[]>([])
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [userId, setUserId] = useState('')
  const [target, setTarget] = useState<UserAccess | null>(null)
  const [selectedAccount, setSelectedAccount] = useState<AccessAccount | null>(null)
  const [role, setRole] = useState<'member' | 'admin'>('member')
  const [profileId, setProfileId] = useState('')
  useEffect(() => {
    let active = true
    Promise.all([request<Profile[]>('access/profiles'), request<Scope[]>('access/scopes')])
      .then(([profiles, scopes]) => { if (active) { setProfiles(profiles); setScopes(scopes); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load access settings.') })
    return () => { active = false }
  }, [request, attempt])
  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError(null); setNotice(null)
    try {
      await request(editing ? `access/profiles/${encodeURIComponent(editing)}` : 'access/profiles', editing ? 'PATCH' : 'POST', { name: name.trim(), description: description.trim() || null, scopeIds: selected })
      setName(''); setDescription(''); setSelected([]); setEditing(null); setNotice('Permission profile saved.'); setAttempt((n) => n + 1)
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not save the profile.') } finally { setBusy(false) }
  }
  async function remove(profile: Profile) {
    if (busy || !await confirm({ message: `Delete permission profile “${profile.name}”?`, confirmLabel: 'Delete profile' })) return
    setBusy(true); setError(null); setNotice(null)
    try { await request(`access/profiles/${encodeURIComponent(profile.id)}`, 'DELETE'); setNotice('Permission profile deleted.'); setAttempt((n) => n + 1) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not delete the profile.') } finally { setBusy(false) }
  }
  async function findUser(id: string, account: AccessAccount | null = null) {
    if (busy) return
    setBusy(true); setError(null); setNotice(null); setTarget(null); setSelectedAccount(null)
    try {
      const result = await request<UserAccess>(`access/users/${encodeURIComponent(id)}`)
      setSelectedAccount(account)
      setTarget(result); setRole(result.role === 'admin' ? 'admin' : 'member'); setProfileId(result.permissionProfile?.id ?? '')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not find this user.') } finally { setBusy(false) }
  }
  async function assign(event: React.FormEvent) {
    event.preventDefault()
    if (!target || busy || (role === 'admin' && !profileId)) return
    if (!await confirm({ message: `Change access for ${selectedAccount ? `${selectedAccount.name} (${selectedAccount.email})` : `user ${target.id}`}?`, confirmLabel: 'Change access' })) return
    setBusy(true); setError(null); setNotice(null)
    try {
      const result = await request<UserAccess>(`access/users/${encodeURIComponent(target.id)}/role`, 'PATCH', role === 'admin' ? { role, permissionProfileId: profileId } : { role })
      setTarget(result); setNotice('User access updated.')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not change user access.') } finally { setBusy(false) }
  }
  return <>
    {error && <p className="error" role="alert">{error} {!profiles && <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button>}</p>}
    {notice && <p role="status">{notice}</p>}
    {!profiles && !error && <p role="status">Loading access settings…</p>}
    {profiles && <>
      <section><h2>Permission profiles</h2>{profiles.length ? <div className="cms-list">{profiles.map((profile) => <article className="cms-row" key={profile.id}><div><h3>{profile.name}</h3><p>{profile.description}</p><p>{profile.scopes.map((scope) => scope.name).join(', ') || 'No permissions'}</p></div>{canManage && <div className="cms-actions"><button className="admin-outline-button" type="button" disabled={busy} onClick={() => { setEditing(profile.id); setName(profile.name); setDescription(profile.description ?? ''); setSelected(profile.scopes.map((scope) => scope.id)); setError(null) }}>Edit</button><button className="admin-outline-button" type="button" disabled={busy} onClick={() => { void remove(profile) }}>Delete</button></div>}</article>)}</div> : <p>No permission profiles yet.</p>}</section>
      {canManage && <form className="cms-editor newsletter-form" onSubmit={(event) => { void save(event) }}>
        <h2>{editing ? 'Edit permission profile' : 'Create permission profile'}</h2>
        <label>Name<input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>Description<textarea maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
        <fieldset><legend>Permissions</legend>{scopes.map((scope) => <label className="cms-checkbox" key={scope.id}><input type="checkbox" checked={selected.includes(scope.id)} onChange={(event) => setSelected((previous) => event.target.checked ? [...previous, scope.id] : previous.filter((id) => id !== scope.id))} /> {scope.name}</label>)}</fieldset>
        <div className="cms-actions"><button className="btn btn-small" disabled={busy || !name.trim()}>Save profile</button>{editing && <button className="admin-outline-button" type="button" onClick={() => { setEditing(null); setName(''); setDescription(''); setSelected([]) }}>Cancel</button>}</div>
      </form>}
      <section><h2>User access</h2>
        {canManage ? <AccessAccountSearch searchAccounts={searchAccessAccounts} disabled={busy} onSelect={(account) => { void findUser(account.id, account) }} /> : <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); void findUser(userId.trim()) }}><label>User ID<input required value={userId} onChange={(event) => setUserId(event.target.value)} /></label><button className="btn btn-small" disabled={busy}>Find user</button></form>}
        {target && <>{selectedAccount && <p><strong>{selectedAccount.name}</strong> — {selectedAccount.email}</p>}<p>Role: {target.role}; profile: {target.permissionProfile?.name ?? 'None'}{target.isSuperAdmin ? ' (super admin)' : ''}</p>
          {canManage && <form className="newsletter-form" onSubmit={(event) => { void assign(event) }}><label>Role<select value={role} onChange={(event) => setRole(event.target.value === 'admin' ? 'admin' : 'member')}><option value="member">Member</option><option value="admin">Admin</option></select></label>
            {role === 'admin' && <label>Permission profile<select required value={profileId} onChange={(event) => setProfileId(event.target.value)}><option value="">Select a profile</option>{profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name}</option>)}</select></label>}
            <button className="btn btn-small" disabled={busy}>Change access</button></form>}</>}
      </section>
    </>}
  </>
}
