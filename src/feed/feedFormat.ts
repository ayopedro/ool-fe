import { type FeedItem, REACTIONS } from './api/feed';

export function relative(value: string) {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(
    new Date(value),
  );
}

export const labels: Record<FeedItem['type'], string> = {
  ANNOUNCEMENT: 'Church announcement',
  FELLOWSHIP_POST: 'Fellowship update',
  RECOGNITION: 'Recognition',
  MEMBER_POST: 'Member post',
};

export const reactions = REACTIONS;

export function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export const avatarHues = [158, 200, 32, 280, 340, 120, 12, 230];

/** Long posts are clamped in the feed; the full text shows when the post is opened. */
export function isLongPost(text: string) {
  return text.length > 360 || text.split('\n').length > 6;
}

export function initial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?';
}

export function avatarStyle(name: string) {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  const hue = avatarHues[Math.abs(hash) % avatarHues.length];
  return { background: `hsl(${hue} 55% 92%)`, color: `hsl(${hue} 45% 28%)` };
}
