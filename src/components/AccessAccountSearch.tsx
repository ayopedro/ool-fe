import { useEffect, useState } from 'react'
import { Loading } from './Loading'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { initials } from '../access/initials'

export type AccessAccount = { id: string; name: string; email: string; role?: string; permissionProfile?: string | null }
export type AccessAccountPage = { accounts: AccessAccount[]; page: number; totalPages: number }

/** Lists members straight away, then narrows the list as you type a name or email. */
export function AccessAccountSearch({ searchAccounts, onSelect, disabled }: {
  searchAccounts: (query: string, page: number) => Promise<AccessAccountPage>
  onSelect: (account: AccessAccount) => void
  disabled: boolean
}) {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [results, setResults] = useState<AccessAccountPage | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = query.trim()
      if (next !== search) { setResults(null); setPage(1); setSearch(next) }
    }, 250)
    return () => clearTimeout(timer)
  }, [query, search])

  useEffect(() => {
    let active = true
    searchAccounts(search, page).then((value) => {
      if (active) { setResults(value); setError(null) }
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'Could not load accounts.')
    })
    return () => { active = false }
  }, [search, page, attempt, searchAccounts])

  return <div className="access-search">
    <form className="access-search-bar" role="search" onSubmit={(event) => { event.preventDefault(); setResults(null); setPage(1); setSearch(query.trim()); setAttempt((n) => n + 1) }}>
      <label className="access-search-field">
        <span className="sr-only">Search accounts by name or email</span>
        <Search size={18} aria-hidden="true" />
        <input type="search" maxLength={100} placeholder="Search by name or email" value={query} onChange={(event) => setQuery(event.target.value)} autoFocus />
      </label>
    </form>
    <p className="access-search-caption">{search ? `Results for “${search}”` : 'Members, A to Z'}</p>
    {!results && !error && <Loading className="access-search-status">Loading accounts…</Loading>}
    {error && <p className="access-search-status error" role="alert">{error} <button className="access-link-button" type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></p>}
    {results && (results.accounts.length === 0
      ? <p className="access-search-status">{search ? `No accounts match “${search}”.` : 'No members yet.'}</p>
      : <ul className="access-account-list" aria-label="Accounts">
        {results.accounts.map((account) => <li key={account.id}>
          <button type="button" disabled={disabled} aria-label={`Manage access for ${account.name}, ${account.email}`} onClick={() => onSelect(account)}>
            <span className="access-avatar" aria-hidden="true">{initials(account.name)}</span>
            <span className="access-account-text"><strong>{account.name}</strong><span>{account.email}</span></span>
            {account.role && <span className={`access-badge ${account.role === 'admin' ? 'admin' : ''}`}>{account.role === 'admin' ? account.permissionProfile ?? 'Admin' : 'Member'}</span>}
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </li>)}
      </ul>)}
    {results && results.totalPages > 1 && <div className="access-pagination">
      <button className="admin-outline-button" type="button" disabled={page <= 1 || disabled} onClick={() => { setResults(null); setPage((n) => n - 1) }}><ChevronLeft size={16} aria-hidden="true" />Previous</button>
      <span>Page {results.page} of {results.totalPages}</span>
      <button className="admin-outline-button" type="button" disabled={page >= results.totalPages || disabled} onClick={() => { setResults(null); setPage((n) => n + 1) }}>Next<ChevronRight size={16} aria-hidden="true" /></button>
    </div>}
  </div>
}
