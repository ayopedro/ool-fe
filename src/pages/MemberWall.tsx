import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { CommunityFeed, type WallFilter } from '../components/CommunityFeed'
import { useContent } from '../content/ContentContext'
import { communityPhoto } from '../data/homeContent'
import { formatEventDate, upcomingEvents } from '../content/events'
import './MemberWall.css'

export function MemberWall() {
  const [filter, setFilter] = useState<WallFilter>('All')
  const { content: { services, events } } = useContent()
  const upcoming = upcomingEvents(events).slice(0, 2)
  const hero = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(hero.current?.querySelector('img') ?? null, { scale: 1.06, duration: 1.4, ease: 'power3.out' })
    })
    return () => motion.revert()
  }, [])
  return (
    <div className="member-wall">
      <section className="wall-welcome" ref={hero}>
        <img src={communityPhoto} alt="" />
        <div className="wall-welcome-copy">
          <p>Welcome to your community</p>
          <h1>Life is better together.</h1>
          <p>Your place to catch up, grow in faith and celebrate the moments that bring us closer.</p>
          <Link to="/portal/groups" className="wall-welcome-link">Find your community</Link>
        </div>
      </section>

      <section className="wall-profile-prompt" aria-labelledby="profile-prompt-title">
        <div><p>EXAMPLE PROFILE</p><h2 id="profile-prompt-title">Complete your profile when you’re ready.</h2><p>Account details are the first step. You can add more information later.</p></div>
        <Link to="/portal/profile">Preview profile setup <span aria-hidden="true">→</span></Link>
      </section>

      <div className="wall-layout">
        <CommunityFeed filter={filter} onFilter={setFilter} />
        <aside className="wall-side" aria-label="More from your church">
          <section className="wall-side-section wall-celebrate">
            <span className="wall-side-symbol" aria-hidden="true">🎉</span>
            <h2>Moments worth celebrating</h2>
            <p>Birthdays, anniversaries and all the milestones in between.</p>
            <div className="wall-celebration-list">
              <span><Link to="/portal/members/grace-adeyemi">Grace</Link> <small>Birthday · sample</small></span>
              <span><strong><Link to="/portal/members/daniel-okafor">Daniel</Link> &amp; <Link to="/portal/members/ruth-mensah">Ruth</Link></strong> <small>Anniversary · sample</small></span>
            </div>
            <a href="#community-feed" onClick={() => setFilter('Celebrations')}>See celebrations</a>
          </section>
          <section className="wall-side-section wall-gather">
            <div className="wall-side-heading"><h2>This week &amp; beyond</h2><Link to="/visit">All services</Link></div>
            <p className="wall-side-note">Sample service information</p>
            {services.slice(0, 2).map((service) => (
              <div className="wall-service" key={service.id}>
                <strong>{service.name}</strong>
                <span>{service.times.split('\n').join(' · ')}</span>
              </div>
            ))}
            {upcoming.map((event) => (
              <div className="wall-service" key={event.id}>
                <Link className="link" to={`/events/${event.id}`}>{event.title}</Link>
                <span>{formatEventDate(event.date)} · {event.times}</span>
              </div>
            ))}
            <Link className="wall-side-button" to="/live">Watch online</Link>
          </section>
          <section className="wall-side-section wall-connect">
            <h2>Here for each other.</h2>
            <p>There’s a place for you in this family, wherever you are.</p>
            <Link to="/events">Upcoming events</Link>
            <Link to="/portal/sunday-school">Sunday School</Link>
            <Link to="/portal/people">Find people</Link>
            <Link to="/portal/help-bank">Help Bank</Link>
            <Link to="/prayer">Prayer request</Link>
            <Link to="/testimony">Share a testimony</Link>
            <Link to="/give">Give with purpose</Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
