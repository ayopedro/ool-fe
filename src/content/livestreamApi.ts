import { apiRequest } from '../auth/api/auth';
import { authenticatedRequest } from '../auth/session';
import { isStreamUrl } from './livestream';
import type { Livestream } from './schema';

export function validLivestream(settings: Livestream) {
  return (
    settings.url.length <= 2048 &&
    (settings.url === '' ? !settings.enabled : isStreamUrl(settings.url))
  );
}

async function parseSettings(request: Promise<unknown>): Promise<Livestream> {
  const value = await request;
  if (
    !value ||
    typeof value !== 'object' ||
    !('url' in value) ||
    typeof value.url !== 'string' ||
    !('enabled' in value) ||
    typeof value.enabled !== 'boolean' ||
    !validLivestream({ url: value.url, enabled: value.enabled })
  ) {
    throw new Error('The server returned invalid livestream settings. Please try again.');
  }
  return { url: value.url, enabled: value.enabled };
}

export function getLivestream(signal?: AbortSignal) {
  return parseSettings(apiRequest('settings/livestream', { signal }));
}

export function saveLivestream(settings: Livestream) {
  return parseSettings(authenticatedRequest('settings/livestream', 'PUT', settings));
}
