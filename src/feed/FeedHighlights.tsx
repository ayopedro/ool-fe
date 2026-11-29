import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../auth/useAuth'
import { Link } from 'react-router-dom'
import { BookOpen, Cake, HandHeart, Heart, MessageSquareQuote, Moon, PartyPopper, Radio, Sun, Sunrise } from 'lucide-react'
import { celebrationLabel, celebrationWhen, getCelebrations, greetingFor, wishesFor } from './celebrations'
import type { Celebration } from './celebrations'
import type { Mention } from './mentions'

export function FeedGreeting({ firstName }: { firstName?: string }) {
  const [now] = useState(() => new Date())
  const greeting = greetingFor(now)
  const Icon = greeting === 'Good morning' ? Sunrise : greeting === 'Good afternoon' ? Sun : Moon
  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(now)
  const isSunday = now.getDay() === 0
  return <header className="feed-greeting">
    <div className="feed-greeting-text">
      <p className="feed-greeting-date"><Icon size={16} aria-hidden="true" />{today}</p>
      <h1>{greeting}{firstName ? `, ${firstName}` : ''}</h1>
      <p>{isSunday ? 'Have a blessed Sunday. Here’s what’s happening across the church family.' : 'Here’s what’s happening across the church family today.'}</p>
    </div>
    <nav className="feed-quick-links" aria-label="Quick actions">
      <Link to="/prayer"><HandHeart size={17} aria-hidden="true" />Prayer request</Link>
      <Link to="/portal/testimony"><MessageSquareQuote size={17} aria-hidden="true" />Share a testimony</Link>
      <Link to="/live"><Radio size={17} aria-hidden="true" />Watch live</Link>
      <Link to="/bulletins"><BookOpen size={17} aria-hidden="true" />Bulletins</Link>
    </nav>
  </header>
}

/** Whether the signed-in member already shares their special days (null while unknown). */
function useSharesCelebrations(enabled: boolean) {
  const auth = useContext(AuthContext)
  const userId = auth?.user?.id
  const request = auth?.request
  const [state, setState] = useState<{ userId?: string; value: boolean | null }>({ value: null })
  useEffect(() => {
    if (!enabled || !userId || !request) return
    let active = true
    request<{ celebrationsVisible?: boolean }>('members/me').then((member) => { if (active) setState({ userId, value: Boolean(member.celebrationsVisible) }) }).catch(() => { /* leave the prompt hidden */ })
    return () => { active = false }
  }, [enabled, userId, request])
  return state.userId === userId ? state.value : null
}

function CelebrationIcon({ type }: { type: Celebration['type'] }) {
  return <span className={`feed-celebration-icon ${type === 'BIRTHDAY' ? 'birthday' : 'wedding'}`} aria-hidden="true">
    {type === 'BIRTHDAY' ? <Cake size={18} /> : <Heart size={18} />}
  </span>
}

export function FeedCelebrations({ enabled, onSendWishes }: { enabled: boolean; onSendWishes: (message: string, mention: Mention) => void }) {
  const sharing = useSharesCelebrations(enabled)
  const [items, setItems] = useState<Celebration[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let active = true
    getCelebrations(7).then((value) => { if (active) setItems(value) }).catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [enabled])

  if (!enabled || failed) return null
  const today = items?.filter((item) => item.daysAway === 0) ?? []
  const upcoming = items?.filter((item) => item.daysAway > 0) ?? []

  return <section className="feed-panel feed-celebrations" aria-labelledby="feed-celebrations-title">
    <div className="feed-panel-heading">
      <h2 id="feed-celebrations-title"><PartyPopper size={18} aria-hidden="true" />Celebrations</h2>
      <Link className="feed-panel-link" to="/portal/celebrations">See all</Link>
    </div>
    {!items ? <p className="feed-panel-muted" role="status">Loading celebrations…</p> : items.length === 0 ? <p className="feed-panel-muted">No birthdays or anniversaries this week.</p> : <>
      {today.length > 0 && <ul className="feed-celebration-today">
        {today.map((item) => <li key={`${item.memberId}-${item.type}`}>
          <CelebrationIcon type={item.type} />
          <div>
            <strong>{item.name}</strong>
            <span>{item.type === 'BIRTHDAY' ? 'Celebrating a birthday today' : 'Celebrating their wedding anniversary today'}</span>
          </div>
          <button type="button" onClick={() => onSendWishes(wishesFor(item), { id: item.memberId, name: item.name })} aria-label={`Send wishes to ${item.name}`}>Send wishes</button>
        </li>)}
      </ul>}
      {upcoming.length > 0 && <>
        {today.length > 0 && <h3 className="feed-panel-subheading">Coming up</h3>}
        <ul className="feed-celebration-list">
          {upcoming.map((item) => <li key={`${item.memberId}-${item.type}`}>
            <CelebrationIcon type={item.type} />
            <div><strong>{item.name}</strong><span>{celebrationLabel(item.type)}</span></div>
            <time dateTime={item.date}>{celebrationWhen(item)}</time>
          </li>)}
        </ul>
      </>}
    </>}
    {sharing === false && <p className="feed-panel-footnote">Want your special days here? <Link to="/portal/profile">Turn on celebrations</Link> in your profile.</p>}
  </section>
}
