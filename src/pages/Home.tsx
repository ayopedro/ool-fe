import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { church, groups, services } from '../data/site'
import { useReveal } from '../hooks/useReveal'

export function Home() {
  const page = useReveal<HTMLDivElement>()
  const hero = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power4.out' } })
          .from('.hero-eyebrow', { y: 20, opacity: 0, duration: 0.6 })
          .from('.hero-word', { yPercent: 110, duration: 1, stagger: 0.12 }, '-=0.3')
          .from('.hero-sub, .hero-cta', { y: 24, opacity: 0, duration: 0.8, stagger: 0.12 }, '-=0.5')
        gsap.to('.orb-a', { y: 60, x: 30, duration: 8, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        gsap.to('.orb-b', { y: -50, x: -40, duration: 10, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        gsap.to('.hero-content', {
          yPercent: 18,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
    }, hero)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={page}>
      <section className="hero" ref={hero}>
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="hero-content">
          <p className="hero-eyebrow">Southampton · Since {church.since}</p>
          <h1>
            {['A', 'place', 'to', 'belong,', 'believe', '& become.'].map((w) => (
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
            <a className="btn" href="#visit">Plan your visit</a>
            <Link className="btn btn-ghost" to="/groups">Find a group</Link>
          </div>
        </div>
      </section>

      <section className="section" id="visit">
        <h2 data-reveal>Join us this week</h2>
        <div className="cards" data-stagger>
          {services.map((s) => (
            <article className="card" key={s.name}>
              <h3>{s.name}</h3>
              {s.times.map((t) => (
                <p className="time" key={t}>{t}</p>
              ))}
              <p className="muted">{s.where}</p>
            </article>
          ))}
        </div>
        <p className="muted center" data-reveal>{church.address} · {church.phone}</p>
      </section>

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
          <Link to="/groups" className="link">All groups →</Link>
        </div>
        <div className="chips" data-stagger>
          {groups.map((g) => (
            <Link key={g.slug} to={`/groups/${g.slug}`} className="chip" style={{ '--hue': g.hue } as React.CSSProperties}>
              {g.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
