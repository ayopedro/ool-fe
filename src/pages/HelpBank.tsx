import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HandHeart, Plus, Search } from 'lucide-react'
import { sampleOffers } from '../data/helpBank'
import './HelpBank.css'

export function HelpBank() {
  const [query, setQuery] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const search = query.trim().toLocaleLowerCase()
  const offers = sampleOffers.filter((offer) => offer.status === 'Approved' && `${offer.title} ${offer.type} ${offer.category} ${offer.description} ${offer.roomDetails?.location ?? ''}`.toLocaleLowerCase().includes(search))
  return (
    <div className="help-bank">
      <section className="help-bank-hero">
        <div><p>OUR COMMUNITY · SHARING WITH CARE</p><h1>Help Bank</h1><p>Little things can make a big difference. Share an item, service or room, or find a helping hand.</p>
          <div className="help-bank-actions"><Link className="help-bank-primary" to="/portal/help-bank/offer"><Plus size={18} aria-hidden="true" /> Share an offer</Link><Link className="help-bank-secondary" to="/portal/help-bank/request">Ask for help <span aria-hidden="true">→</span></Link><Link className="help-bank-secondary" to="/portal/help-bank/activity">My activity</Link></div>
        </div>
        <span className="help-bank-hero-icon" aria-hidden="true">🤝</span>
      </section>
      <p className="help-bank-notice">Example listings only. Interest is a temporary preview and isn’t sent to anyone.</p>
      <section aria-labelledby="help-bank-offers">
        <div className="help-bank-section-heading"><div><h2 id="help-bank-offers">Items, services and rooms</h2><p>Offers are approved before appearing here.</p></div><span>Sample offers</span></div>
        <label className="help-bank-search"><span className="sr-only">Search offers</span><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search offers or locations" /></label>
        <p className="sr-only" role="status">{offers.length} {offers.length === 1 ? 'offer' : 'offers'} shown</p>
        {offers.length ? <div className="help-bank-grid">{offers.map((offer) => {
          const interested = interests.includes(offer.id)
          return <article className="help-bank-card" key={offer.id}>
            {!!offer.photos?.length && <div className="help-bank-card-photos" role={offer.photos.length > 1 ? 'region' : undefined} aria-label={offer.photos.length > 1 ? `${offer.title} photos` : undefined} tabIndex={offer.photos.length > 1 ? 0 : undefined}>{offer.photos.map((photo) => <img className="help-bank-card-photo" key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />)}</div>}
            <div className="help-bank-card-top">{!offer.photos?.length && <span className="help-bank-item-icon" aria-hidden="true">{offer.icon}</span>}<span>{offer.type} · {offer.category}</span></div>
            <h3>{offer.title}</h3><p>{offer.description}</p>
            {offer.roomDetails && <div className="help-bank-room-details"><strong>{offer.roomDetails.price}</strong><span>{offer.roomDetails.location} · {offer.roomDetails.availability}</span></div>}
            <button type="button" aria-pressed={interested} onClick={() => setInterests((current) => interested ? current.filter((id) => id !== offer.id) : [...current, offer.id])}>
              <HandHeart size={17} aria-hidden="true" /> {interested ? 'Interested · preview' : 'Preview interest'}
            </button>
          </article>
        })}</div> : <p className="help-bank-empty">No sample offers match your search. Try another word.</p>}
      </section>
      <section className="help-bank-care">
        <div><h2>Need a helping hand?</h2><p>Help requests are intended for the Help Bank administrators and pastor, not the public listings.</p></div>
        <Link to="/portal/help-bank/request">Ask for help →</Link>
      </section>
    </div>
  )
}

export function HelpBankForm({ kind }: { kind: 'offer' | 'request' }) {
  const request = kind === 'request'
  return (
    <div className="help-bank-form-page">
      <Link to="/portal/help-bank" className="link">← Back to Help Bank</Link>
      <div className="help-bank-form-heading"><h1>{request ? 'Ask for help' : 'Share an offer'}</h1><p>{request ? 'A helping hand when you need one.' : 'Offer an item, service or room to someone in your community.'}</p></div>
      <p className="help-bank-notice"><strong>Preview only.</strong> This form cannot send or protect information. Please don’t enter personal details.</p>
      {request && <p className="help-bank-privacy">Requests are intended for Help Bank administrators and the pastor only. This preview is public and does not provide that protection.</p>}
      {!request && <p className="help-bank-privacy">Offers, including photos and details, must be approved before they appear in the Help Bank. For rooms, share a general location rather than a full address.</p>}
      <form className="help-bank-form" onSubmit={(event) => event.preventDefault()}>
        {!request && <label>Offer type<select disabled defaultValue=""><option value="">Choose an offer type</option><option>Item</option><option>Service</option><option>Room</option></select></label>}
        <label>{request ? 'What do you need help with?' : 'Offer title'}<input disabled /></label>
        <label>{request ? 'Tell us more' : 'Offer details'}<textarea rows={5} disabled /></label>
        {!request && <>
          <label>Photos <small>Optional, including for services</small><input type="file" accept="image/*" multiple disabled /></label>
          <fieldset className="help-bank-room-fields" disabled><legend>For room offers</legend>
            <label>Rent amount (£)<input type="number" min="0" /></label>
            <label>Price frequency<select defaultValue=""><option value="">Choose a frequency</option><option>Per month</option><option>Per week</option></select></label>
            <label>Availability<input type="text" /></label>
            <label>General location<input type="text" placeholder="e.g. Southampton" /></label>
          </fieldset>
        </>}
        <button className="btn" type="submit" disabled>{request ? 'Send request' : 'Submit for review'}</button>
      </form>
      <p className="help-bank-call">To speak with someone now, call <a className="link" href="tel:+442382549777">+44 (0) 2382549777</a>.</p>
    </div>
  )
}
