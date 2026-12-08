import type { ManualKind } from './api/types';
import { useLoad } from '../hooks/useLoad';
import { loadManual } from '../content/manuals';

export function useManualLessons(kind: ManualKind) {
  const { data, error, reload, query } = useLoad(
    ['manual', kind],
    () => loadManual(kind),
    'The manual could not be loaded.',
  );
  return { lessons: data ?? [], loading: query.isFetching && !data, error, retry: reload };
}
