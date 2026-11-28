import { Link } from 'react-router-dom'
import './PortalActivity.css'

const offers = [
  { title: 'Example household items', status: 'Pending review', detail: 'Awaiting review before it could appear in listings.' },
  { title: 'Example gardening help', status: 'Approved', detail: '1 example expression of interest.' },
  { title: 'Example room offer', status: 'Changes requested', detail: 'Example: add a general location and availability.' },
  { title: 'Example books', status: 'Declined', detail: 'Example decision only; no offer was submitted.' },
]

export function HelpBankActivity() {
  return (
    <div className="portal-activity">
      <Link to="/portal/help-bank" className="link">← Back to Help Bank</Link>
      <h1>My Help Bank activity</h1>
      <p>Keep track of offers and requests in one place.</p>
      <p className="activity-notice">Fictional examples only. These are not your offers or requests; nothing has been submitted or shared.</p>
      <section aria-labelledby="my-offers"><div className="activity-heading"><h2 id="my-offers">My offers</h2><Link className="link" to="/portal/help-bank/offer">Share an offer →</Link></div>
        <div className="activity-list">{offers.map((offer) => <article className="activity-card" key={offer.title}><div><span className="activity-status">{offer.status} · sample</span><h3>{offer.title}</h3><p>{offer.detail}</p></div></article>)}</div>
      </section>
      <section aria-labelledby="my-requests"><div className="activity-heading"><h2 id="my-requests">My requests</h2><Link className="link" to="/portal/help-bank/request">Ask for help →</Link></div>
        <article className="activity-card"><div><span className="activity-status">Under review · sample</span><h3>Example request</h3><p>Requests are intended for designated Help Bank administrators and the pastor only. This public preview cannot protect request details.</p></div></article>
      </section>
    </div>
  )
}
