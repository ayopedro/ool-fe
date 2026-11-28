import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { initialContent } from './seed'
import { fetchEditorial, sanityConfigured, sanityIncomplete, type RichBodies } from './sanity'
import type { Content } from './schema'
import { apiRequest } from '../auth/api'
import { communityApiEnabled, eventEntry, type Announcement, type CommunityEvent } from './community'

type Status = 'unavailable' | 'loading' | 'ready' | 'error'
type ContentState = { content: Content; richBodies: RichBodies; editorialStatus: Status; retry: () => void; eventsStatus: Status; announcementsStatus: Status; announcements: Announcement[]; retryCommunity: () => void }
const emptyEditorial = { ...initialContent, posts: [], pastorDesk: [], devotionals: [], messages: [] }
const ContentContext = createContext<ContentState>({ content: initialContent, richBodies: {}, editorialStatus: 'ready', retry: () => {}, eventsStatus: 'unavailable', announcementsStatus: 'unavailable', announcements: [], retryCommunity: () => {} })

export function ContentProvider({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<Pick<ContentState, 'content' | 'richBodies' | 'editorialStatus'>>({
    content: sanityConfigured || sanityIncomplete ? emptyEditorial : initialContent,
    richBodies: {},
    editorialStatus: sanityIncomplete ? 'error' : sanityConfigured ? 'loading' : 'ready',
  })
  const [communityAttempt, setCommunityAttempt] = useState(0)
  const [events, setEvents] = useState<{ items: CommunityEvent[]; status: Status }>({ items: [], status: communityApiEnabled ? 'loading' : 'unavailable' })
  const [announcements, setAnnouncements] = useState<{ items: Announcement[]; status: Status }>({ items: [], status: communityApiEnabled ? 'loading' : 'unavailable' })

  useEffect(() => {
    if (!communityApiEnabled) return
    let active = true
    apiRequest<CommunityEvent[]>('events').then((items) => {
      if (!Array.isArray(items)) throw new Error('Unexpected events response.')
      if (active) setEvents({ items, status: 'ready' })
    }).catch((failure: unknown) => {
      if (active) {
        console.error('Unable to load events:', failure)
        setEvents({ items: [], status: 'error' })
      }
    })
    apiRequest<Announcement[]>('announcements').then((items) => {
      if (!Array.isArray(items)) throw new Error('Unexpected announcements response.')
      if (active) setAnnouncements({ items, status: 'ready' })
    }).catch((failure: unknown) => {
      if (active) {
        console.error('Unable to load announcements:', failure)
        setAnnouncements({ items: [], status: 'error' })
      }
    })
    return () => { active = false }
  }, [communityAttempt])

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

  function retryCommunity() {
    if (!communityApiEnabled) return
    setEvents((current) => ({ ...current, status: 'loading' }))
    setAnnouncements((current) => ({ ...current, status: 'loading' }))
    setCommunityAttempt((current) => current + 1)
  }

  const content = communityApiEnabled ? { ...state.content, events: events.items.map(eventEntry) } : state.content
  return <ContentContext.Provider value={{ ...state, content, retry, eventsStatus: events.status, announcementsStatus: announcements.status, announcements: announcements.items, retryCommunity }}>{children}</ContentContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContent() {
  return useContext(ContentContext)
}
