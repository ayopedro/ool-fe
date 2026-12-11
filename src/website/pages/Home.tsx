import { VerseOfTheDay } from '../../common/bible/components/VerseOfTheDay';
import { useReveal } from '../../common/hooks/useReveal';
import { HomeContent } from '../components/HomeContent';
import { DailyLife } from '../components/DailyLife';
import { EditorialHighlights } from '../components/EditorialHighlights';
import { HomeHero } from '../components/HomeHero';
import { ServiceTiles } from '../components/ServiceTiles';
import { HomeGroups } from '../components/HomeGroups';

export function Home() {
  const page = useReveal<HTMLDivElement>();
  return (
    <div ref={page}>
      <HomeHero />

      <ServiceTiles />

      <VerseOfTheDay variant="home" />
      <DailyLife />
      <EditorialHighlights />
      <HomeContent />

      <section className="section split">
        <div data-reveal>
          <h2>Our mission</h2>
          <ol className="mission">
            <li>To make heaven.</li>
            <li>To take as many people with us.</li>
            <li>To accomplish No. 1 above, holiness will be our lifestyle.</li>
          </ol>
        </div>
        <blockquote data-reveal>
          “Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of
          the Son, and of the Holy Ghost.”
          <cite>Matthew 28:19</cite>
        </blockquote>
      </section>

      <HomeGroups />
    </div>
  );
}
