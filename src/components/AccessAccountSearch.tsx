import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { initials } from '../access/initials'

export type AccessAccount = { id: string; name: string; email: string }
export type AccessAccountPage = { accounts: AccessAccount[]; page: number; totalPages: number }

export function AccessAccountSearch({ searchAccounts, onSelect, disabled }: {
  searchAccounts: (query: string, page: number) => Promise<AccessAccountPage>
  onSelect: (account: AccessAccount) => void
  disabled: boolean
}) {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [results, setResults] = useState<AccessAccountPage | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (search === null) return
    let active = true
    searchAccounts(search, page).then((value) => {
      if (active) { setResults(value); setError(null) }
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'Could not search accounts.')
    })
    return () => { active = false }
  }, [search, page, attempt, searchAccounts])

  return <div className="access-search">
    <form className="access-search-bar" role="search" onSubmit={(event) => {
      event.preventDefault()
      if (query.trim().length < 2) { setResults(null); setSearch(null); setError('Enter at least 2 characters.'); return }
      setResults(null); setError(null); setPage(1); setSearch(query.trim()); setAttempt((n) => n + 1)
    }}>
      <label className="access-search-field">
        <span className="sr-only">Search accounts by name or email</span>
        <Search size={18} aria-hidden="true" />
        <input type="search" required maxLength={100} placeholder="Search by name or email" value={query} onChange={(event) => setQuery(event.target.value)} autoFocus />
      </label>
      <button className="btn btn-small" type="submit" disabled={disabled}>Search</button>
    </form>
    {search !== null && !results && !error && <p className="access-search-status" role="status">Searching accounts…</p>}
    {error && <p className="access-search-status error" role="alert">{error} {search !== null && <button className="access-link-button" type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button>}</p>}
    {results && (results.accounts.length === 0
      ? <p className="access-search-status">No accounts match “{search}”.</p>
      : <ul className="access-account-list" aria-label="Account search results">
        {results.accounts.map((account) => <li key={account.id}>
          <button type="button" disabled={disabled} aria-label={`Manage access for ${account.name}, ${account.email}`} onClick={() => onSelect(account)}>
            <span className="access-avatar" aria-hidden="true">{initials(account.name)}</span>
            <span className="access-account-text"><strong>{account.name}</strong><span>{account.email}</span></span>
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
