import { createContext, useContext, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { initialContent } from './seed';
import { fetchEditorial, sanityConfigured, sanityIncomplete, type RichBodies } from './sanity';
import type { Content } from './schema';
import { apiRequest } from '../auth/api/auth';
import { eventEntry, type Announcement, type CommunityEvent } from './community';
import { fetchDirectory, type DirectoryKind } from './directory';
import { getLivestream } from './livestreamApi';
import { profileServices } from './profileServices';
import { CHURCH_PROFILE_KEY, getChurchProfile } from '../settings/churchProfile';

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

/** The provider's view of a query: errors are logged here and the page shows its own fallback. */
function useContentQuery<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
  enabled = true,
) {
  const query = useQuery({
    queryKey: ['content', key],
    enabled,
    queryFn: ({ signal }) =>
      load(signal).catch((failure: unknown) => {
        if (!signal.aborted) console.error(`Unable to load ${key}:`, failure);
        throw failure;
      }),
  });
  const status: Status = query.isSuccess
    ? 'ready'
    : query.isError && !query.isFetching
      ? 'error'
      : 'loading';
  return {
    data: query.data,
    status,
    retry: () => {
      void query.refetch();
    },
  };
}

const list =
  <T,>(path: string) =>
  () =>
    apiRequest<T[]>(path).then((items) => {
      if (!Array.isArray(items)) throw new Error(`Unexpected ${path} response.`);
      return items;
    });

export function ContentProvider({ children }: { children: ReactNode }) {
  const editorial = useContentQuery('editorial content', fetchEditorial, sanityConfigured);
  const events = useContentQuery('events', list<CommunityEvent>('events'));
  const announcements = useContentQuery('announcements', list<Announcement>('announcements'));
  const livestream = useContentQuery('livestream settings', getLivestream);
  const profile = useQuery({
    queryKey: CHURCH_PROFILE_KEY,
    queryFn: getChurchProfile,
    staleTime: 5 * 60_000,
  });
  const groups = useContentQuery('groups', (signal) => fetchDirectory('groups', signal));
  const departments = useContentQuery('departments', (signal) =>
    fetchDirectory('departments', signal),
  );

  const editorialStatus: Status = sanityIncomplete
    ? 'error'
    : sanityConfigured
      ? editorial.status
      : 'ready';
  const base = editorial.data
    ? { ...initialContent, ...editorial.data.entries }
    : sanityConfigured || sanityIncomplete
      ? emptyEditorial
      : initialContent;
  const content = {
    ...base,
    events: (events.data ?? []).map(eventEntry),
    groups: groups.data ?? [],
    departments: departments.data ?? [],
    livestream: livestream.data ?? initialContent.livestream,
    services: profile.data ? profileServices(profile.data) : base.services,
  };
  const state = { content: base, richBodies: editorial.data?.bodies ?? {}, editorialStatus };
  const directoryStatus = { groups: groups.status, departments: departments.status };
  function retry() {
    if (sanityConfigured) editorial.retry();
  }
  function retryCommunity() {
    events.retry();
    announcements.retry();
  }
  function retryDirectory(kind: DirectoryKind) {
    if (kind === 'groups') groups.retry();
    else departments.retry();
  }
  const retryLivestream = livestream.retry;
  return (
    <ContentContext.Provider
      value={{
        ...state,
        content,
        retry,
        eventsStatus: events.status,
        announcementsStatus: announcements.status,
        announcements: announcements.data ?? [],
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
