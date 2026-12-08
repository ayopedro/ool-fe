import { apiRequest, apiUrl } from '../../auth/api/auth';
import { authenticatedRequest } from '../../auth/session';

export type Bulletin = {
  id: string;
  sundayDate: string;
  title: string | null;
  createdAt: string;
};

export const MAX_BULLETIN_SIZE = 10 * 1024 * 1024;

export function getBulletins(signal?: AbortSignal) {
  return apiRequest<Bulletin[]>('bulletins', { signal });
}

export function bulletinPdfUrl(id: string, download = false) {
  return apiUrl(`bulletins/${encodeURIComponent(id)}/pdf${download ? '?download=1' : ''}`);
}

export function uploadBulletin(sundayDate: string, title: string, file: File) {
  const body = new FormData();
  body.append('sundayDate', sundayDate);
  body.append('title', title);
  body.append('file', file);
  return authenticatedRequest<Bulletin>('bulletins', 'POST', body);
}

export function replaceBulletin(id: string, file: File) {
  const body = new FormData();
  body.append('file', file);
  return authenticatedRequest<Bulletin>(`bulletins/${encodeURIComponent(id)}/pdf`, 'PUT', body);
}

export function deleteBulletin(id: string) {
  return authenticatedRequest<Bulletin>(`bulletins/${encodeURIComponent(id)}`, 'DELETE');
}

export type BulletinSunday = { sundayDate: string; bulletins: Bulletin[] };

/** Groups bulletins by their Sunday, keeping the order they came in (newest Sunday first). */
export function groupBySunday(bulletins: Bulletin[]): BulletinSunday[] {
  const sundays: BulletinSunday[] = [];
  for (const bulletin of bulletins) {
    const last = sundays.at(-1);
    if (last?.sundayDate === bulletin.sundayDate) last.bulletins.push(bulletin);
    else sundays.push({ sundayDate: bulletin.sundayDate, bulletins: [bulletin] });
  }
  return sundays;
}

/** A name for one bulletin, such as "First service, 29 November 2026". */
export function describeBulletin(bulletin: Bulletin) {
  const date = formatSunday(bulletin.sundayDate);
  return bulletin.title ? `${bulletin.title}, ${date}` : `the bulletin for ${date}`;
}

export function isSunday(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    date.getUTCDay() === 0
  );
}

export function formatSunday(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
}
