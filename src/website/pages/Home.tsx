import { useReveal } from '../../common/hooks/useReveal';
import { DailyLife } from '../components/DailyLife';
import { HomeAbout } from '../components/HomeAbout';
import { HomeConnect } from '../components/HomeConnect';
import { HomeHero } from '../components/HomeHero';
import { HomeLatest } from '../components/HomeLatest';
import { ServiceTiles } from '../components/ServiceTiles';

/**
 * Six sections: who, when and where first, then what's new, a verse with
 * ways to reach out, Oasis Connect, and who we are. Sections with nothing published hide.
 */
export function Home() {
  const page = useReveal<HTMLDivElement>();
  return (
    <div ref={page}>
      <HomeHero />
      <ServiceTiles />
      <HomeLatest />
      <DailyLife />
      <HomeConnect />
      <HomeAbout />
    </div>
  );
}
