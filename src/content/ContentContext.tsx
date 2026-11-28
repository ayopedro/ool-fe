import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { initialContent } from './seed'
import { fetchEditorial, sanityConfigured, sanityIncomplete, type RichBodies } from './sanity'
import type { Content } from './schema'

type Status = 'sample' | 'loading' | 'ready' | 'error'
type ContentState = { content: Content; richBodies: RichBodies; editorialStatus: Status; retry: () => void }
const emptyEditorial = { ...initialContent, posts: [], pastorDesk: [], devotionals: [], messages: [] }
const ContentContext = createContext<ContentState>({ content: initialContent, richBodies: {}, editorialStatus: 'sample', retry: () => {} })

export function ContentProvider({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<Omit<ContentState, 'retry'>>({
    content: sanityConfigured || sanityIncomplete ? emptyEditorial : initialContent,
    richBodies: {},
    editorialStatus: sanityIncomplete ? 'error' : sanityConfigured ? 'loading' : 'sample',
  })

  useEffect(() => {
    if (!sanityConfigured) return
    const controller = new AbortController()
    fetchEditorial(controller.signal).then(({ entries, bodies }) => {
      setState({ content: { ...initialContent, ...entries }, richBodies: bodies, editorialStatus: 'ready' })
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      console.error('Unable to load Sanity editorial content:', error)
      setState({ content: emptyEditorial, richBodies: {}, editorialStatus: 'error' })
    })
    return () => controller.abort()
  }, [attempt])

  function retry() {
    if (!sanityConfigured) return
    setState({ content: emptyEditorial, richBodies: {}, editorialStatus: 'loading' })
    setAttempt((current) => current + 1)
  }

  return <ContentContext.Provider value={{ ...state, retry }}>{children}</ContentContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContent() {
  return useContext(ContentContext)
}
