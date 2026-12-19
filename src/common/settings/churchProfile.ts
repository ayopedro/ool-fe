import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../auth/api/auth';
import { authenticatedRequest } from '../auth/session';
import { queryClient } from '../lib/queryClient';
import { fallbackProfile } from '../data/site';

export type ChurchService = {
  name: string;
  day: string;
  times: string[];
  /** Also livestreamed. */
  online: boolean;
  note: string | null;
};

/** Who the church is and where and when it meets, as admins set it in Church settings. */
export type ChurchProfile = {
  name: string;
  formalName: string;
  venueName: string | null;
  streetAddress: string;
  town: string;
  postcode: string;
  email: string | null;
  phone: string | null;
  mapUrl: string;
  foundedYear: number | null;
  services: ChurchService[];
  /** The whole address on one line. */
  address: string;
};

export type ChurchProfileInput = Omit<ChurchProfile, 'phone' | 'address' | 'mapUrl'> & {
  mapUrl: string | null;
};

export const CHURCH_PROFILE_KEY = ['church-profile'];

/** "Oasis of Life Centre, 118-120 Lodge Road": where to find the church, without the town. */
export function placeName(profile: Pick<ChurchProfile, 'venueName' | 'streetAddress'>) {
  return [profile.venueName, profile.streetAddress].filter(Boolean).join(', ');
}

/** The church profile. Until it loads, or if it can't, the details the site has always shown. */
export function useChurchProfile(): ChurchProfile {
  return (
    useQuery({
      queryKey: CHURCH_PROFILE_KEY,
      queryFn: () => apiRequest<ChurchProfile>('settings/church/profile'),
      staleTime: 5 * 60_000,
    }).data ?? fallbackProfile
  );
}

export function getChurchProfile() {
  return apiRequest<ChurchProfile>('settings/church/profile');
}

export async function saveChurchProfile(profile: ChurchProfileInput) {
  const saved = await authenticatedRequest<ChurchProfile>(
    'settings/church/profile',
    'PUT',
    profile,
  );
  queryClient.setQueryData(CHURCH_PROFILE_KEY, saved);
  await queryClient.invalidateQueries({ queryKey: ['church-settings'] });
  return saved;
}
