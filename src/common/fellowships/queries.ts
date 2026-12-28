import type { ManualKind } from './api/types';
import { useLoad } from '../hooks/useLoad';
import { usePagedList } from '../hooks/usePagedList';
import { loadManual } from '../content/manuals';
import {
  getFellowship,
  getFellowshipWall,
  getMeetingLocation,
  getMembershipRequests,
  listFellowshipMembers,
  listFellowships,
} from './api/fellowships';

export function useManualLessons(kind: ManualKind) {
  const { data, error, reload, query } = useLoad(
    ['manual', kind],
    () => loadManual(kind),
    'The manual could not be loaded.',
  );
  return { lessons: data ?? [], loading: query.isFetching && !data, error, retry: reload };
}

/** One fellowship, as the signed-in person sees it (their membership comes with it). */
export function useFellowship(id: string, userId: string | undefined, enabled: boolean) {
  return useLoad(
    ['fellowships', id, userId],
    () => getFellowship(id),
    'This fellowship could not be loaded.',
    { enabled },
  );
}

export function useFellowshipPosts(fellowshipId: string | undefined) {
  return usePagedList(
    ['fellowships', fellowshipId, 'wall'],
    (cursor: string | null) => getFellowshipWall(fellowshipId ?? '', cursor ?? undefined),
    (page) => page.nextCursor,
    'The fellowship wall could not be loaded.',
    { enabled: Boolean(fellowshipId) },
  );
}

/** The meeting address, shown only to signed-in people. */
export function useMeetingLocation(fellowshipId: string | undefined, enabled: boolean) {
  return useLoad(
    ['fellowships', fellowshipId, 'location'],
    () => getMeetingLocation(fellowshipId ?? '').then(({ address }) => address),
    'The meeting address could not be loaded.',
    { enabled },
  );
}

export function useMembershipRequests(fellowshipId: string | undefined, enabled: boolean) {
  return useLoad(
    ['fellowships', fellowshipId, 'requests'],
    () => getMembershipRequests(fellowshipId ?? ''),
    'Membership requests could not be loaded.',
    { enabled },
  );
}

export function useAdminFellowshipList() {
  return usePagedList(
    ['fellowships', 'admin'],
    (cursor: string | null) => listFellowships('', cursor ?? undefined),
    (page) => page.nextCursor,
    'Fellowships could not be loaded.',
  );
}

/** Every house fellowship. There are few enough to list without searching. */
export function useFellowshipList() {
  return usePagedList(
    ['fellowships', 'list', ''],
    (cursor: string | null) => listFellowships('', cursor ?? undefined),
    (page) => page.nextCursor,
    'House fellowships could not be loaded.',
  );
}

/** The full meeting location, for editing it. */
export function useMeetingLocationDetails(fellowshipId: string) {
  return useLoad(
    ['fellowships', fellowshipId, 'location'],
    () => getMeetingLocation(fellowshipId),
    'Meeting location could not be loaded.',
  );
}

/** Everyone in a fellowship, its leader first: for its leader and fellowship managers. */
export function useFellowshipMembers(fellowshipId: string) {
  return useLoad(
    ['fellowships', fellowshipId, 'members'],
    () => listFellowshipMembers(fellowshipId),
    'The fellowship’s members could not be loaded.',
  );
}
