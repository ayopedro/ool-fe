import { useLayoutEffect, useRef, useState } from 'react';
import { Loading } from '../../components/Loading';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Church,
  Clock,
  MapPin,
  MonitorPlay,
  PlayCircle,
} from 'lucide-react';
import { gsap } from 'gsap';
import { communityPhoto, churchLogo } from '../../data/homeContent';
import { useContent } from '../../content/ContentContext';
import { getHomepageSettings } from '../../content/homepageApi';
import { VerseOfTheDay } from '../../bible/components/VerseOfTheDay';
import { useReveal } from '../../hooks/useReveal';
import { HomeContent } from '../components/HomeContent';
import { DailyLife } from '../components/DailyLife';
import { EditorialHighlights } from '../components/EditorialHighlights';
import { useQuery } from '@tanstack/react-query';

const defaultHero = {
  src: communityPhoto,
  alt: 'The Oasis of Life church family gathered together',
};
// Past this, show the bundled photo rather than leave the hero empty.
const HERO_SETTINGS_TIMEOUT_MS = 2500;

/** The admin-chosen hero photo, or the bundled one. Null until known, so the default never flashes before a custom photo. */
function useHeroImage() {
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

export function Home() {
  const page = useReveal<HTMLDivElement>();
  const hero = useRef<HTMLElement>(null);
  const {
    content: { groups, services },
    directoryStatus,
    retryDirectory,
  } = useContent();
  const { image: heroImage, fallBack } = useHeroImage();
  const heroSrc = heroImage?.src;

  useLayoutEffect(() => {
    if (!heroSrc) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-image', { scale: 1.08, duration: 2.4, ease: 'power2.out' });
    }, hero);
    return () => ctx.revert();
  }, [heroSrc]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power4.out' } })
          .from('.hero-word', { yPercent: 110, duration: 1, stagger: 0.12 })
          .from(
            '.hero-o',
            { rotate: -120, scale: 0.6, duration: 0.9, ease: 'back.out(1.6)' },
            '-=0.6',
          )
          .from(
            '.hero-sub, .hero-cta',
            { y: 24, opacity: 0, duration: 0.8, stagger: 0.12 },
            '-=0.5',
          )
          .from('.hero-schedule', { x: 30, opacity: 0, duration: 0.9 }, '-=0.7');
      });
    }, hero);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={page}>
      <section className="hero" ref={hero}>
        {heroImage && (
          <img
            className="hero-image"
            src={heroImage.src}
            alt={heroImage.alt}
            onError={heroImage.src === communityPhoto ? undefined : fallBack}
          />
        )}
        <span className="hero-glow" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-content">
            <h1>
              <span className="hero-line">
                <span className="hero-word">A place to</span>
              </span>
              <span className="hero-line">
                <span className="hero-word">belong, believe</span>
              </span>
              {/* The church's logo stands in for the "o" in "become"; screen readers still hear the word. */}
              <span className="hero-line">
                <span className="hero-word">
                  <span className="hero-gradient">&amp; bec</span>
                  <span className="hero-o-wrap">
                    <img
                      className="hero-o"
                      src={churchLogo}
                      alt=""
                      aria-hidden="true"
                      width="64"
                      height="64"
                    />
                    <span className="sr-only">o</span>
                  </span>
                  <span className="hero-gradient">me.</span>
                </span>
              </span>
            </h1>
            <p className="hero-sub">
              An international, multicultural family where the undiluted word of God is preached.
              Holiness is our watchword.
            </p>
            <div className="hero-cta">
              <Link className="btn hero-btn-primary" to="/visit">
                Plan your visit <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btn hero-btn-ghost" to="/live">
                <PlayCircle size={18} aria-hidden="true" />
                Watch online
              </Link>
            </div>
          </div>
          <aside className="hero-schedule" aria-labelledby="hero-schedule-title">
            <p className="hero-schedule-eyebrow">Everyone is welcome</p>
            <h2 id="hero-schedule-title">This week at Oasis</h2>
            <ul>
              {services.map((s) => (
                <li key={s.id}>
                  <span className="hero-schedule-day" aria-hidden="true">
                    {s.day ? s.day.slice(0, 3) : <CalendarDays size={18} />}
                  </span>
                  <div>
                    <strong>{s.name}</strong>
                    <span>
                      {s.day ? `${s.day} · ` : ''}
                      {s.times.split('\n').filter(Boolean).join(' & ')}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hero-schedule-footnote">
              <p>
                <MapPin size={15} aria-hidden="true" />
                Church premises · Livestream on our website
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section" id="visit">
        <div className="section-heading" data-reveal>
          <h2>Join us this week.</h2>
          <p className="muted">
            Join us in person or online for every service, unless stated otherwise.
          </p>
        </div>
        <div className="service-grid" data-stagger>
          {services.map((s, index) => (
            <article
              className={`service-tile${index === 0 ? ' service-tile-featured' : ''}`}
              key={s.id}
            >
              <div className="service-tile-top">
                {s.day ? (
                  <span className="service-tile-day">
                    <small aria-hidden="true">Every</small>
                    <span aria-hidden="true">{s.day.slice(0, 3)}</span>
                    <span className="sr-only">{s.day}</span>
                  </span>
                ) : (
                  <span className="service-tile-day" aria-hidden="true">
                    <CalendarDays size={26} />
                  </span>
                )}
                <span className="service-tile-badge">
                  <Church size={14} aria-hidden="true" />
                  {s.exception || 'In person & online'}
                </span>
              </div>
              <h3>{s.name}</h3>
              <ul className="service-tile-times">
                {s.times
                  .split('\n')
                  .filter(Boolean)
                  .map((t) => (
                    <li key={t}>
                      <Clock size={16} aria-hidden="true" />
                      {t}
                    </li>
                  ))}
              </ul>
              {(s.where || s.online) && (
                <div className="service-tile-where">
                  {s.where && (
                    <p>
                      <MapPin size={16} aria-hidden="true" />
                      {s.where}
                    </p>
                  )}
                  {s.online
                    ?.split('\n')
                    .filter((line) => line && !/zoom/i.test(line))
                    .map((line) => (
                      <p key={line}>
                        <MonitorPlay size={16} aria-hidden="true" />
                        {line}
                      </p>
                    ))}
                </div>
              )}
            </article>
          ))}
        </div>
        <p className="center" data-reveal>
          <Link className="link" to="/visit">
            Plan your visit
          </Link>
        </p>
      </section>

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

      <section className="section">
        <div className="row" data-reveal>
          <h2>Find your people</h2>
          <Link to="/groups" className="link">
            All groups
          </Link>
        </div>
        {directoryStatus.groups === 'loading' && <Loading>Loading groups…</Loading>}
        {directoryStatus.groups === 'error' && (
          <div role="alert">
            <p>Unable to load groups. Please try again.</p>
            <button className="btn" type="button" onClick={() => retryDirectory('groups')}>
              Try again
            </button>
          </div>
        )}
        {directoryStatus.groups === 'ready' && groups.length === 0 && (
          <p className="muted">No groups are listed yet.</p>
        )}
        <div className="chips" data-stagger>
          {groups.map((g) => (
            <Link
              key={g.id}
              to={`/groups/${encodeURIComponent(g.id)}`}
              className="chip"
              style={{ '--hue': g.hue || '40' } as React.CSSProperties}
            >
              {g.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
