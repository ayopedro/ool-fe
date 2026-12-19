import type { Entry } from './schema';
import { placeName, type ChurchProfile } from '../settings/churchProfile';

/** The profile's services as the site's service-time cards show them. */
export function profileServices(profile: ChurchProfile): Entry[] {
  const where = placeName(profile);
  return profile.services.map((service, index) => ({
    id: `service-${index + 1}`,
    name: service.name,
    day: service.day,
    times: service.times.join('\n'),
    where,
    online: service.online ? 'Livestream on our website' : '',
    exception: service.note ?? '',
  }));
}
