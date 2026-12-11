import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, PlayCircle } from 'lucide-react';
import { gsap } from 'gsap';
import { communityPhoto, churchLogo } from '../../common/data/homeContent';
import { useContent } from '../../common/content/ContentContext';
import { useHeroImage } from '../useHeroImage';

/** The homepage's opening: the welcome, the photo behind it and this week's services. */
export function HomeHero() {
  const hero = useRef<HTMLElement>(null);
  const {
    content: { services },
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
  );
}
