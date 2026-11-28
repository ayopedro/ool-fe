import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { communityPhoto } from '../data/homeContent'
import { useContent } from '../content/ContentContext'
import { useReveal } from '../hooks/useReveal'
import { HomeContent } from '../components/HomeContent'
import { DailyLife } from '../components/DailyLife'
import { EditorialHighlights } from '../components/EditorialHighlights'

export function Home() {
  const page = useReveal<HTMLDivElement>()
  const hero = useRef<HTMLElement>(null)
  const { content: { groups, services }, directoryStatus, retryDirectory } = useContent()

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power4.out' } })
          .from('.hero-eyebrow', { y: 20, opacity: 0, duration: 0.6 })
          .from('.hero-word', { yPercent: 110, duration: 1, stagger: 0.12 }, '-=0.3')
          .from('.hero-sub, .hero-cta', { y: 24, opacity: 0, duration: 0.8, stagger: 0.12 }, '-=0.5')
          .from('.hero-image', { scale: 1.06, opacity: 0, duration: 1 }, '-=0.9')
      })
    }, hero)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={page}>
      <section className="hero" ref={hero}>
        <div className="hero-content">
          <p className="hero-eyebrow"><span aria-hidden="true">🌿</span> A church family in Southampton</p>
          <h1>
            {['A place to', 'belong, believe', '& become.'].map((w) => (
              <span className="hero-line" key={w}>
                <span className="hero-word">{w}</span>
              </span>
            ))}
          </h1>
          <p className="hero-sub">
            An international, multicultural family where the undiluted word of God is preached.
            Holiness is our watchword.
          </p>
          <div className="hero-cta">
            <Link className="btn" to="/visit">Plan your visit</Link>
            <Link className="btn btn-ghost" to="/groups">Find a group</Link>
          </div>
        </div>
        <div className="hero-media">
          <img className="hero-image" src={communityPhoto} alt="The Oasis of Life church family gathered together" />
          <div className="hero-caption"><span>Everyone is welcome here</span><strong>Come as you are.</strong></div>
        </div>
      </section>

      <section className="section" id="visit">
        <div className="section-heading" data-reveal>
          <h2>Join us this week.</h2>
          <p className="muted">Join us in person or online for every service, unless stated otherwise.</p>
        </div>
        <div className="cards" data-stagger>
          {services.map((s) => (
            <article className="card service-card" key={s.id}>
              <span className="service-mark" aria-hidden="true">🕊️</span>
              <h3>{s.name}</h3>
              <div className="service-times">
                {s.times.split('\n').filter(Boolean).map((t) => (
                  <p className="time" key={t}>{t}</p>
                ))}
              </div>
              <p className="service-attendance">{s.exception || 'In person & online'}</p>
            </article>
          ))}
        </div>
        <p className="center" data-reveal><Link className="link" to="/visit">Plan your visit</Link></p>
      </section>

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
          “Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost.”
          <cite>Matthew 28:19</cite>
        </blockquote>
      </section>

      <section className="section">
        <div className="row" data-reveal>
          <h2>Find your people</h2>
          <Link to="/groups" className="link">All groups</Link>
        </div>
        {directoryStatus.groups === 'loading' && <p role="status">Loading groups…</p>}
        {directoryStatus.groups === 'error' && <div role="alert"><p>Unable to load groups. Please try again.</p><button className="btn" type="button" onClick={() => retryDirectory('groups')}>Try again</button></div>}
        {directoryStatus.groups === 'ready' && groups.length === 0 && <p className="muted">No groups are listed yet.</p>}
        <div className="chips" data-stagger>
          {groups.map((g) => (
            <Link key={g.id} to={`/groups/${encodeURIComponent(g.id)}`} className="chip" style={{ '--hue': g.hue || '40' } as React.CSSProperties}>
              {g.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
