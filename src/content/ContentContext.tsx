import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { initialContent } from './seed';
import { fetchEditorial, sanityConfigured, sanityIncomplete, type RichBodies } from './sanity';
import type { Content } from './schema';
import { apiRequest } from '../auth/api';
import { eventEntry, type Announcement, type CommunityEvent } from './community';
import { fetchDirectory, type DirectoryKind } from './directory';
import { getLivestream } from './livestreamApi';

type Status = 'unavailable' | 'loading' | 'ready' | 'error';
type ContentState = {
  content: Content;
  richBodies: RichBodies;
  editorialStatus: Status;
  retry: () => void;
  eventsStatus: Status;
  announcementsStatus: Status;
  announcements: Announcement[];
  retryCommunity: () => void;
  directoryStatus: Record<DirectoryKind, Status>;
  retryDirectory: (kind: DirectoryKind) => void;
  livestreamStatus: Status;
  retryLivestream: () => void;
};
const emptyEditorial = {
  ...initialContent,
  posts: [],
  pastorDesk: [],
  devotionals: [],
  messages: [],
  recordings: [],
  csr: [],
};
const ContentContext = createContext<ContentState>({
  content: initialContent,
  richBodies: {},
  editorialStatus: 'ready',
  retry: () => {},
  eventsStatus: 'unavailable',
  announcementsStatus: 'unavailable',
  announcements: [],
  retryCommunity: () => {},
  directoryStatus: { groups: 'loading', departments: 'loading' },
  retryDirectory: () => {},
  livestreamStatus: 'loading',
  retryLivestream: () => {},
});

function useDirectory(kind: DirectoryKind) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{
    items: Content[DirectoryKind];
    status: Status;
  }>({ items: [], status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetchDirectory(kind, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setState({ items, status: 'ready' });
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        console.error(`Unable to load ${kind}:`, failure);
        setState({ items: [], status: 'error' });
      });
    return () => controller.abort();
  }, [kind, attempt]);

  function retry() {
    setState({ items: [], status: 'loading' });
    setAttempt((current) => current + 1);
  }

  return { ...state, retry };
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<
    Pick<ContentState, 'content' | 'richBodies' | 'editorialStatus'>
  >({
    content: sanityConfigured || sanityIncomplete ? emptyEditorial : initialContent,
    richBodies: {},
    editorialStatus: sanityIncomplete ? 'error' : sanityConfigured ? 'loading' : 'ready',
  });
  const [communityAttempt, setCommunityAttempt] = useState(0);
  const [events, setEvents] = useState<{
    items: CommunityEvent[];
    status: Status;
  }>({ items: [], status: 'loading' });
  const [announcements, setAnnouncements] = useState<{
    items: Announcement[];
    status: Status;
  }>({ items: [], status: 'loading' });
  const [livestreamAttempt, setLivestreamAttempt] = useState(0);
  const [livestream, setLivestream] = useState<{
    value: Content['livestream'];
    status: Status;
  }>({ value: initialContent.livestream, status: 'loading' });
  const groups = useDirectory('groups');
  const departments = useDirectory('departments');

  useEffect(() => {
    const controller = new AbortController();
    getLivestream(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setLivestream({ value, status: 'ready' });
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        console.error('Unable to load livestream settings:', failure);
        setLivestream({ value: initialContent.livestream, status: 'error' });
      });
    return () => controller.abort();
  }, [livestreamAttempt]);

  useEffect(() => {
    let active = true;
    apiRequest<CommunityEvent[]>('events')
      .then((items) => {
        if (!Array.isArray(items)) throw new Error('Unexpected events response.');
        if (active) setEvents({ items, status: 'ready' });
      })
      .catch((failure: unknown) => {
        if (active) {
          console.error('Unable to load events:', failure);
          setEvents({ items: [], status: 'error' });
        }
      });
    apiRequest<Announcement[]>('announcements')
      .then((items) => {
        if (!Array.isArray(items)) throw new Error('Unexpected announcements response.');
        if (active) setAnnouncements({ items, status: 'ready' });
      })
      .catch((failure: unknown) => {
        if (active) {
          console.error('Unable to load announcements:', failure);
          setAnnouncements({ items: [], status: 'error' });
        }
      });
    return () => {
      active = false;
    };
  }, [communityAttempt]);

  useEffect(() => {
    if (!sanityConfigured) return;
    const controller = new AbortController();
    fetchEditorial(controller.signal)
      .then(({ entries, bodies }) => {
        setState({
          content: { ...initialContent, ...entries },
          richBodies: bodies,
          editorialStatus: 'ready',
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error('Unable to load Sanity editorial content:', error);
        setState({
          content: emptyEditorial,
          richBodies: {},
          editorialStatus: 'error',
        });
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    if (!sanityConfigured) return;
    setState({
      content: emptyEditorial,
      richBodies: {},
      editorialStatus: 'loading',
    });
    setAttempt((current) => current + 1);
  }

  function retryCommunity() {
    setEvents((current) => ({ ...current, status: 'loading' }));
    setAnnouncements((current) => ({ ...current, status: 'loading' }));
    setCommunityAttempt((current) => current + 1);
  }

  const content = {
    ...state.content,
    events: events.items.map(eventEntry),
    groups: groups.items,
    departments: departments.items,
    livestream: livestream.value,
  };
  const directoryStatus = {
    groups: groups.status,
    departments: departments.status,
  };
  function retryDirectory(kind: DirectoryKind) {
    if (kind === 'groups') groups.retry();
    else departments.retry();
  }
  function retryLivestream() {
    setLivestream({ value: initialContent.livestream, status: 'loading' });
    setLivestreamAttempt((current) => current + 1);
  }
  return (
    <ContentContext.Provider
      value={{
        ...state,
        content,
        retry,
        eventsStatus: events.status,
        announcementsStatus: announcements.status,
        announcements: announcements.items,
        retryCommunity,
        directoryStatus,
        retryDirectory,
        livestreamStatus: livestream.status,
        retryLivestream,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContent() {
  return useContext(ContentContext);
}
