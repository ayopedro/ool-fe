import { useEffect, useState } from 'react'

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

  return <>
    <form className="newsletter-form" onSubmit={(event) => {
      event.preventDefault()
      if (query.trim().length < 2) { setResults(null); setSearch(null); setError('Enter at least 2 characters.'); return }
      setResults(null); setError(null); setPage(1); setSearch(query.trim()); setAttempt((n) => n + 1)
    }}>
      <label>Search accounts by name or email<input type="search" required maxLength={100} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <button className="btn btn-small" type="submit" disabled={disabled}>Search accounts</button>
    </form>
    {search !== null && !results && !error && <p role="status">Searching accounts…</p>}
    {error && <p role="alert">{error} {search !== null && <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button>}</p>}
    {results && (results.accounts.length === 0 ? <p>No accounts found.</p> : <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Account search results">
      <table className="admin-table" aria-label="Account search results"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Action</th></tr></thead>
        <tbody>{results.accounts.map((account) => <tr key={account.id}><th scope="row">{account.name}</th><td>{account.email}</td><td><button className="admin-outline-button" type="button" disabled={disabled} aria-label={`Manage access for ${account.name}, ${account.email}`} onClick={() => onSelect(account)}>Select</button></td></tr>)}</tbody>
      </table>
    </div>)}
    {results && results.totalPages > 1 && <div className="cms-actions">
      <button className="admin-outline-button" type="button" disabled={page <= 1 || disabled} onClick={() => { setResults(null); setPage((n) => n - 1) }}>Previous</button>
      <span>Page {results.page} of {results.totalPages}</span>
      <button className="admin-outline-button" type="button" disabled={page >= results.totalPages || disabled} onClick={() => { setResults(null); setPage((n) => n + 1) }}>Next</button>
    </div>}
  </>
}
