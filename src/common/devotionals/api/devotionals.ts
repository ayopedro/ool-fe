import { ApiError, apiRequest } from '../../auth/api/auth';
import { authenticatedRequest } from '../../auth/session';
import type { DevotionalAudience, DevotionalDay, DevotionalImport, DevotionalYear } from './types';

export const MAX_DEVOTIONAL_FILE_SIZE = 5 * 1024 * 1024;

export const audienceLabels: Record<DevotionalAudience, string> = {
  ADULT: 'Adults',
  TEEN: 'Teens',
};

/** Today's devotional, or a given earlier day's. */
export function getDevotional(
  date: string | undefined,
  audience: DevotionalAudience,
  signal?: AbortSignal,
) {
  return apiRequest<DevotionalDay>(
    `devotionals/${date ? encodeURIComponent(date) : 'today'}?audience=${audience}`,
    { signal },
  );
}

export function devotionalPath(date?: string, audience: DevotionalAudience = 'ADULT') {
  const path = date ? `/devotionals/open-heavens/${date}` : '/devotionals';
  return audience === 'TEEN' ? `${path}?audience=teen` : path;
}

export function audienceFrom(params: URLSearchParams): DevotionalAudience {
  return params.get('audience') === 'teen' ? 'TEEN' : 'ADULT';
}

export function getDevotionalYears() {
  return authenticatedRequest<DevotionalYear[]>('devotionals/summary');
}

export function importDevotionals(file: File, audience: DevotionalAudience) {
  const body = new FormData();
  body.append('audience', audience);
  body.append('file', file);
  return authenticatedRequest<DevotionalImport>('devotionals/import', 'POST', body);
}

export function removeDevotionalYear(year: number, audience: DevotionalAudience) {
  return authenticatedRequest<{ removed: number }>(
    `devotionals/years/${year}?audience=${audience}`,
    'DELETE',
  );
}

/** The rows the server says need fixing, if that is why an import failed. */
export function importProblems(failure: unknown): string[] {
  if (!(failure instanceof ApiError)) return [];
  const { errors } = failure;
  const rows = errors && typeof errors === 'object' && 'file' in errors ? errors.file : null;
  return Array.isArray(rows) ? rows.filter((row) => typeof row === 'string') : [];
}
