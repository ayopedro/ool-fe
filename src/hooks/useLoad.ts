import { type DependencyList, useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../lib/errors'

/**
 * Loads data when `deps` change, and again on `reload()`. A reply that comes
 * back after the deps have changed (or the component has gone) is ignored, so
 * a slow request can't overwrite a newer one. The last data stays on screen
 * while a reload is under way.
 */
export function useLoad<T>(load: () => Promise<T>, deps: DependencyList, fallback: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    load().then((value) => { if (active) { setData(value); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(errorMessage(failure, fallback)) })
    return () => { active = false }
    // The caller's deps decide when to load again; `load` is a new function each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt])

  const reload = useCallback(() => { setError(null); setAttempt((n) => n + 1) }, [])
  return { data, setData, error, reload }
}
