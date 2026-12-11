import { communityPhoto } from '../common/data/homeContent';
import { useQuery } from '@tanstack/react-query';
import { getHomepageSettings } from '../common/content/homepageApi';
import { useState } from 'react';

export const defaultHero = {
  src: communityPhoto,
  alt: 'The Oasis of Life church family gathered together',
};

// Past this, show the bundled photo rather than leave the hero empty.
export const HERO_SETTINGS_TIMEOUT_MS = 2500;

/** The admin-chosen hero photo, or the bundled one. Null until known, so the default never flashes before a custom photo. */
export function useHeroImage() {
  const hero = useQuery({
    queryKey: ['homepage', 'hero'],
    retry: false,
    staleTime: Infinity,
    queryFn: async ({ signal }) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), HERO_SETTINGS_TIMEOUT_MS);
      signal.addEventListener('abort', () => controller.abort());
      try {
        const settings = await getHomepageSettings(controller.signal);
        return settings.heroImageUrl && settings.heroImageAlt
          ? { src: settings.heroImageUrl, alt: settings.heroImageAlt }
          : defaultHero;
      } finally {
        clearTimeout(timeout);
      }
    },
  });
  // The chosen photo failed to load in the browser.
  const [broken, setBroken] = useState(false);
  const image = broken || hero.isError ? defaultHero : (hero.data ?? null);
  return { image, fallBack: () => setBroken(true) };
}
