import { apiRequest } from '../auth/api/auth';
import { authenticatedRequest } from '../auth/session';
import { isStreamUrl } from './livestream';

export type HomepageSettings = {
  heroImageUrl: string | null;
  heroImageAlt: string | null;
};

export const HERO_URL_MAX = 2048;
export const HERO_ALT_MAX = 200;
export const HERO_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const HERO_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export function validHomepageSettings(settings: HomepageSettings) {
  if (settings.heroImageUrl === null) return true;
  const alt = settings.heroImageAlt?.trim() ?? '';
  return (
    settings.heroImageUrl.length <= HERO_URL_MAX &&
    isStreamUrl(settings.heroImageUrl) &&
    alt.length > 0 &&
    alt.length <= HERO_ALT_MAX
  );
}

async function parseSettings(request: Promise<unknown>): Promise<HomepageSettings> {
  const value = await request;
  const url =
    value && typeof value === 'object' && 'heroImageUrl' in value ? value.heroImageUrl : undefined;
  const alt =
    value && typeof value === 'object' && 'heroImageAlt' in value ? value.heroImageAlt : undefined;
  if ((url !== null && typeof url !== 'string') || (alt !== null && typeof alt !== 'string')) {
    throw new Error('The server returned invalid homepage settings. Please try again.');
  }
  const settings = { heroImageUrl: url, heroImageAlt: alt };
  if (!validHomepageSettings(settings))
    throw new Error('The server returned invalid homepage settings. Please try again.');
  return settings;
}

export function getHomepageSettings(signal?: AbortSignal) {
  return parseSettings(apiRequest('settings/homepage', { signal }));
}

/** Sending a null URL restores the bundled photo; the API clears the alt text with it. */
export function saveHomepageSettings(settings: HomepageSettings) {
  return parseSettings(authenticatedRequest('settings/homepage', 'PUT', settings));
}

export async function uploadHeroImage(file: File) {
  const form = new FormData();
  form.append('file', file);
  const result = await authenticatedRequest<{ url?: unknown }>(
    'uploads/images?folder=homepage',
    'POST',
    form,
  );
  if (!result || typeof result.url !== 'string' || !isStreamUrl(result.url))
    throw new Error('The image upload returned an invalid URL.');
  return result.url;
}

/** Returns a message when the file can't be used, before it is uploaded. */
export function heroFileProblem(file: File): string | null {
  if (!HERO_IMAGE_TYPES.includes(file.type)) return 'Choose a JPEG, PNG or WebP image.';
  if (file.size > HERO_IMAGE_MAX_BYTES) return 'Choose an image of 5 MB or less.';
  return null;
}
