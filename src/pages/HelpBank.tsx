import { createElement, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { BedDouble, Check, ClipboardList, Hammer, HandHeart, Heart, MapPin, Package, Plus, Search } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { Modal } from '../components/Modal'
import { listOffers, offerTypeLabels, showInterest, withdrawInterest } from '../help-bank/api'
import type { Offer, OfferType } from '../help-bank/api'
import './ChurchPages.css'
import './HelpBank.css'

const typeIcons: Record<OfferType, LucideIcon> = { ITEM: Package, SERVICE: Hammer, ROOM: BedDouble }
const filters: { value: OfferType | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Everything' },
  { value: 'ITEM', label: 'Items' },
  { value: 'SERVICE', label: 'Services' },
  { value: 'ROOM', label: 'Rooms' },
]

export function OfferCover({ offer }: { offer: Pick<Offer, 'type' | 'photos' | 'title'> }) {
  if (offer.photos.length) return <div className="help-offer-photos">
    {offer.photos.map((photo, index) => <img key={photo} src={photo} alt={index === 0 ? offer.title : ''} loading="lazy" />)}
    {offer.photos.length > 1 && <span className="help-offer-photo-count">{offer.photos.length} photos</span>}
  </div>
  return <div className={`help-offer-cover help-offer-cover-${offer.type.toLowerCase()}`} aria-hidden="true">
    <span>{createElement(typeIcons[offer.type], { size: 30, strokeWidth: 1.6 })}</span>
  </div>
}

export function HelpBank() {
  const { user, loading: authLoading } = useAuth()
  const location = useLocation()
  const [type, setType] = useState<OfferType | 'ALL'>('ALL')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [offers, setOffers] = useState<Offer[] | null>(null)
  const [nextOffset, setNextOffset] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [interestFor, setInterestFor] = useState<Offer | null>(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query), 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (authLoading) return
    let active = true
    listOffers({ type: type === 'ALL' ? undefined : type, q: search }).then((page) => {
      if (!active) return
      setOffers(page.items); setNextOffset(page.nextOffset); setError(null)
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'The Help Bank could not be loaded.')
    })
    return () => { active = false }
  }, [type, search, attempt, authLoading, user?.id])

  async function loadMore() {
    if (nextOffset === null || busy) return
    setBusy('more')
    try {
      const page = await listOffers({ type: type === 'ALL' ? undefined : type, q: search, offset: nextOffset })
      setOffers((current) => [...(current ?? []), ...page.items.filter((item) => !current?.some((entry) => entry.id === item.id))])
      setNextOffset(page.nextOffset)
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'More offers could not be loaded.') } finally { setBusy(null) }
  }

  function update(id: string, result: { interested: boolean; interestCount: number }) {
    setOffers((current) => current?.map((offer) => offer.id === id ? { ...offer, ...result } : offer) ?? null)
  }

  async function confirmInterest() {
    if (!interestFor || busy) return
    setBusy(interestFor.id)
    try {
      update(interestFor.id, await showInterest(interestFor.id, note))
      toast.success(`${interestFor.sharedBy ?? 'They'} will be in touch.`)
      setInterestFor(null); setNote('')
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not register your interest.') } finally { setBusy(null) }
  }

  async function withdraw(offer: Offer) {
    if (busy) return
    setBusy(offer.id)
    try {
      update(offer.id, await withdrawInterest(offer.id))
      toast.success('Your interest was withdrawn.')
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not withdraw your interest.') } finally { setBusy(null) }
  }

  const signIn = { pathname: '/login', state: { returnTo: location.pathname } }

  return <div className="help-bank-page">
    <header className="church-page-hero help-bank-hero" data-eyebrow="Help Bank">
      <h1>Little things, shared with love.</h1>
      <p>Pass on items, offer a skill or a room, or find a helping hand from the church family.</p>
      <div className="help-bank-hero-actions">
        {user ? <>
          <Link className="btn" to="/help-bank/offer"><Plus size={18} aria-hidden="true" />Share an offer</Link>
          <Link className="btn btn-ghost" to="/help-bank/request"><HandHeart size={18} aria-hidden="true" />Ask for help</Link>
          <Link className="help-bank-activity-link" to="/help-bank/activity"><ClipboardList size={17} aria-hidden="true" />My activity</Link>
        </> : <>
          <Link className="btn" to={signIn.pathname} state={signIn.state}>Sign in to share or ask</Link>
          <p className="help-bank-hero-note">Anyone can browse. Members sign in to share, show interest or ask for help.</p>
        </>}
      </div>
    </header>

    <section className="section help-bank-body">
      <div className="help-bank-toolbar">
        <div className="directory-filters" role="group" aria-label="Filter offers">
          {filters.map((filter) => <button key={filter.value} type="button" aria-pressed={type === filter.value} onClick={() => { if (type !== filter.value) { setOffers(null); setType(filter.value) } }}>{filter.label}</button>)}
        </div>
        <label className="directory-search">
          <span className="sr-only">Search offers</span>
          <Search size={18} aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search offers or areas" />
        </label>
      </div>

      {error ? <div className="directory-empty" role="alert"><h2>The Help Bank could not be loaded</h2><p>{error}</p><button className="btn btn-small" type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></div>
        : !offers ? <p role="status">Loading offers…</p>
          : offers.length === 0 ? <div className="directory-empty"><h2>{search || type !== 'ALL' ? 'Nothing matches yet' : 'No offers yet'}</h2><p>{user ? 'Be the first to share something with the church family.' : 'Check back soon, or sign in to share something.'}</p>{user && <Link className="btn btn-small" to="/help-bank/offer">Share an offer</Link>}</div>
            : <div className="help-offer-grid">
              {offers.map((offer) => <article className="help-offer" key={offer.id}>
                <OfferCover offer={offer} />
                <div className="help-offer-body">
                  <div className="group-card-tags">
                    <span className={`group-tag help-type-${offer.type.toLowerCase()}`}>{offerTypeLabels[offer.type]}</span>
                    <span className="group-tag">{offer.category}</span>
                  </div>
                  <h3>{offer.title}</h3>
                  <p>{offer.description}</p>
                  {(offer.location || offer.roomPrice) && <dl className="help-offer-facts">
                    {offer.roomPrice && <div><dt>Price</dt><dd>{offer.roomPrice}</dd></div>}
                    {offer.roomAvailability && <div><dt>Available</dt><dd>{offer.roomAvailability}</dd></div>}
                    {offer.location && <div><dt className="sr-only">Area</dt><dd><MapPin size={14} aria-hidden="true" />{offer.location}</dd></div>}
                  </dl>}
                  <div className="help-offer-footer">
                    <span className="help-offer-by">{offer.sharedBy ? `Shared by ${offer.sharedBy}` : 'Shared by a member'}{offer.interestCount > 0 && ` · ${offer.interestCount} interested`}</span>
                    {offer.isMine ? <Link className="help-offer-action" to="/help-bank/activity">Your offer</Link>
                      : !user ? <Link className="help-offer-action" to={signIn.pathname} state={signIn.state}>Sign in to show interest</Link>
                        : offer.interested ? <button className="help-offer-action is-active" type="button" disabled={busy === offer.id} onClick={() => { void withdraw(offer) }} aria-label={`Withdraw interest in ${offer.title}`}><Check size={16} aria-hidden="true" />Interested</button>
                          : <button className="help-offer-action" type="button" disabled={busy === offer.id} onClick={() => { setNote(''); setInterestFor(offer) }}><Heart size={16} aria-hidden="true" />I’m interested</button>}
                  </div>
                </div>
              </article>)}
            </div>}
      {offers && nextOffset !== null && <button className="prayer-wall-more" type="button" disabled={busy === 'more'} onClick={() => { void loadMore() }}>{busy === 'more' ? 'Loading…' : 'Show more offers'}</button>}

      <aside className="help-bank-care">
        <span aria-hidden="true"><HandHeart size={26} /></span>
        <div>
          <h2>Need a helping hand?</h2>
          <p>Ask privately. Only the Help Bank team and the pastor see requests, never the public listings.</p>
        </div>
        <Link className="btn" to={user ? '/help-bank/request' : signIn.pathname} state={user ? undefined : { returnTo: '/help-bank/request' }}>Ask for help</Link>
      </aside>
    </section>

    {interestFor && <Modal open title={`Interested in “${interestFor.title}”?`} description={`${interestFor.sharedBy ?? 'The person sharing it'} will see your name and email so they can get in touch.`} onClose={() => setInterestFor(null)}
      footer={<>
        <button className="btn btn-ghost btn-small" type="button" onClick={() => setInterestFor(null)}>Cancel</button>
        <button className="btn btn-small" type="button" disabled={busy === interestFor.id} onClick={() => { void confirmInterest() }}><Heart size={16} aria-hidden="true" />{busy === interestFor.id ? 'Sending…' : 'Send my interest'}</button>
      </>}>
      <label className="help-modal-field">Add a short note <span className="prayer-optional">Optional</span>
        <textarea rows={3} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} placeholder="e.g. This would really help us. I can collect at the weekend." autoFocus />
      </label>
    </Modal>}
  </div>
}
